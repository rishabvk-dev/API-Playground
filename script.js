/* ============================================================
   API Playground — script.js
   Full functionality: requests, JSON viewer, tabs, theme toggle
   ============================================================ */

'use strict';

// ---------- State ----------
const state = {
  method: 'GET',
  lastResponse: null,
  lastHeaders: null,
  expanded: true
};

// ---------- Elements ----------
const $ = id => document.getElementById(id);

const elThemeToggle   = $('themeToggle');
const elMethodBtns    = document.querySelectorAll('.method-btn');
const elUrlInput      = $('urlInput');
const elUrlBadge      = $('urlMethodBadge');
const elHeadersInput  = $('headersInput');
const elBodyInput     = $('bodyInput');
const elBodyGroup     = $('bodyGroup');
const elSendBtn       = $('sendBtn');
const elStatusDot     = document.querySelector('.status-dot');
const elStatusText    = $('statusText');
const elStatusCode    = $('statusCodeChip');
const elTimeChip      = $('timeChip');
const elSizeChip      = $('sizeChip');
const elResponseMeta  = $('responseMeta');
const elEmptyState    = $('emptyState');
const elLoadingState  = $('loadingState');
const elResponseContent = $('responseContent');
const elErrorState    = $('errorState');
const elJsonViewer    = $('jsonViewer');
const elHeadersTable  = $('headersTable');
const elCopyBtn       = $('copyBtn');
const elExpandBtn     = $('expandBtn');
const elRetryBtn      = $('retryBtn');
const elToast         = $('toast');
const elExampleBtns   = document.querySelectorAll('.example-btn');
const elRespTabs      = document.querySelectorAll('.resp-tab');

// ---------- Theme ----------
const savedTheme = localStorage.getItem('api-pg-theme') || 'dark';
document.documentElement.dataset.theme = savedTheme;

elThemeToggle.addEventListener('click', () => {
  const current = document.documentElement.dataset.theme;
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('api-pg-theme', next);
  elThemeToggle.querySelector('.theme-icon').textContent = next === 'dark' ? '◐' : '●';
});

// ---------- Method selection ----------
function setMethod(method) {
  state.method = method;
  elUrlBadge.textContent = method;
  elUrlBadge.style.color = getMethodColor(method);

  // Show/hide body field
  const hasBody = ['POST', 'PUT', 'PATCH'].includes(method);
  elBodyGroup.style.display = hasBody ? 'block' : 'none';

  // Update active button
  elMethodBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.method === method);
  });
}

function getMethodColor(method) {
  const colors = {
    GET: 'var(--green)',
    POST: 'var(--accent)',
    PUT: 'var(--orange)',
    DELETE: 'var(--red)',
    PATCH: 'var(--purple)'
  };
  return colors[method] || 'var(--text-muted)';
}

elMethodBtns.forEach(btn => {
  btn.addEventListener('click', () => setMethod(btn.dataset.method));
});

setMethod('GET'); // init

// ---------- Quick Examples ----------
elExampleBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const url    = btn.dataset.url;
    const method = btn.dataset.method;
    const body   = btn.dataset.body || '';

    elUrlInput.value = url;
    setMethod(method);

    if (body) {
      elBodyInput.value = prettyPrintRaw(body);
    }

    showToast(`Loaded: ${method} ${new URL(url).pathname}`);
  });
});

function prettyPrintRaw(str) {
  try {
    return JSON.stringify(JSON.parse(str), null, 2);
  } catch {
    return str;
  }
}

// ---------- Tabs ----------
elRespTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;
    elRespTabs.forEach(t => t.classList.toggle('active', t.dataset.tab === target));
    document.querySelectorAll('.tab-content').forEach(tc => {
      tc.classList.toggle('active', tc.id === `tab-${target}`);
    });
  });
});

// ---------- Request ----------
async function sendRequest() {
  const url = elUrlInput.value.trim();

  if (!url) {
    showToast('⚠ Please enter a URL first');
    elUrlInput.focus();
    return;
  }

  if (!isValidUrl(url)) {
    showToast('⚠ Invalid URL — must start with http:// or https://');
    return;
  }

  // Parse custom headers
  let customHeaders = {};
  const headersRaw = elHeadersInput.value.trim();
  if (headersRaw) {
    try {
      customHeaders = JSON.parse(headersRaw);
    } catch {
      showToast('⚠ Invalid JSON in Headers field');
      return;
    }
  }

  // Parse body
  let bodyRaw = null;
  if (['POST', 'PUT', 'PATCH'].includes(state.method)) {
    bodyRaw = elBodyInput.value.trim();
    if (bodyRaw) {
      try {
        JSON.parse(bodyRaw); // validate
      } catch {
        showToast('⚠ Invalid JSON in Request Body field');
        return;
      }
    }
  }

  // Transition to loading
  showLoading();
  const startTime = performance.now();

  try {
    const options = {
      method: state.method,
      headers: {
        'Content-Type': 'application/json',
        ...customHeaders
      }
    };

    if (bodyRaw) options.body = bodyRaw;

    const response = await fetch(url, options);
    const elapsed  = Math.round(performance.now() - startTime);
    const text     = await response.text();

    // Determine size
    const bytes = new TextEncoder().encode(text).length;
    const size  = formatSize(bytes);

    // Try parse JSON
    let parsed = null;
    let isJson = false;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('json') || looksLikeJson(text)) {
      try {
        parsed = JSON.parse(text);
        isJson = true;
      } catch {
        /* not json */
      }
    }

    // Store for copy/expand
    state.lastResponse = text;
    state.lastHeaders  = response.headers;

    // Show result
    showResponse({
      status:    response.status,
      statusText: response.statusText,
      elapsed,
      size,
      isJson,
      parsed,
      text,
      headers:   response.headers
    });

  } catch (err) {
    const elapsed = Math.round(performance.now() - startTime);
    showError(err, elapsed);
  }
}

function isValidUrl(str) {
  try {
    const u = new URL(str);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function looksLikeJson(str) {
  const s = str.trim();
  return (s.startsWith('{') && s.endsWith('}')) ||
         (s.startsWith('[') && s.endsWith(']'));
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

// ---------- UI State helpers ----------
function hideAll() {
  elEmptyState.style.display    = 'none';
  elLoadingState.style.display  = 'none';
  elResponseContent.style.display = 'none';
  elErrorState.style.display    = 'none';
}

function showLoading() {
  hideAll();
  elLoadingState.style.display = 'flex';
  elSendBtn.disabled = true;
  setStatus('loading', 'Sending...');
  elResponseMeta.style.display = 'none';
}

function showResponse({ status, statusText, elapsed, size, isJson, parsed, text, headers }) {
  hideAll();
  elResponseContent.style.display = 'flex';
  elSendBtn.disabled = false;

  // Status chip
  const cClass = status < 300 ? 'success' : status < 400 ? 'redirect' : 'error';
  elStatusCode.className = `meta-chip ${cClass}`;
  elStatusCode.textContent = `${status} ${statusText}`;

  elTimeChip.textContent = `${elapsed}ms`;
  elSizeChip.textContent = size;
  elResponseMeta.style.display = 'flex';

  // Status indicator
  setStatus(cClass === 'success' ? 'success' : 'error',
    `${status} ${statusText} — ${elapsed}ms`);

  // Render JSON or plain text
  if (isJson && parsed !== null) {
    elJsonViewer.innerHTML = syntaxHighlight(parsed);
  } else {
    elJsonViewer.innerHTML = escapeHtml(text);
  }

  // Render response headers
  renderHeaders(headers);

  // Reset to JSON tab
  elRespTabs.forEach(t => t.classList.toggle('active', t.dataset.tab === 'json'));
  document.querySelectorAll('.tab-content').forEach(tc => {
    tc.classList.toggle('active', tc.id === 'tab-json');
  });
}

function showError(err, elapsed) {
  hideAll();
  elErrorState.style.display = 'flex';
  elSendBtn.disabled = false;
  elResponseMeta.style.display = 'none';

  $('errorTitle').textContent = 'Request Failed';
  $('errorMessage').textContent = err.message || String(err);

  setStatus('error', `Error — ${elapsed}ms`);
}

function setStatus(type, text) {
  elStatusDot.className = `status-dot ${type}`;
  elStatusText.textContent = text;
}

// ---------- JSON Syntax Highlighting ----------
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function syntaxHighlight(json) {
  const formatted = JSON.stringify(json, null, 2);
  return formatted.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(?:\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
    match => {
      if (/^"/.test(match)) {
        if (/:$/.test(match)) {
          return `<span class="json-key">${escapeHtml(match)}</span>`;
        }
        return `<span class="json-string">${escapeHtml(match)}</span>`;
      }
      if (/true|false/.test(match)) {
        return `<span class="json-boolean">${match}</span>`;
      }
      if (/null/.test(match)) {
        return `<span class="json-null">${match}</span>`;
      }
      return `<span class="json-number">${match}</span>`;
    }
  );
}

// ---------- Headers Table ----------
function renderHeaders(headers) {
  let html = '';
  headers.forEach((value, key) => {
    html += `
      <div class="header-row">
        <div class="header-key">${escapeHtml(key)}</div>
        <div class="header-value">${escapeHtml(value)}</div>
      </div>`;
  });
  elHeadersTable.innerHTML = html || '<p style="color:var(--text-muted);font-size:12px;">No headers received.</p>';
}

// ---------- Copy ----------
elCopyBtn.addEventListener('click', () => {
  if (!state.lastResponse) return;
  navigator.clipboard.writeText(state.lastResponse).then(() => {
    elCopyBtn.classList.add('copied');
    elCopyBtn.innerHTML = `
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
      Copied!`;
    showToast('✓ Response copied to clipboard');
    setTimeout(() => {
      elCopyBtn.classList.remove('copied');
      elCopyBtn.innerHTML = `
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
        Copy`;
    }, 2000);
  }).catch(() => showToast('⚠ Copy failed — check browser permissions'));
});

// ---------- Expand / Collapse All ----------
elExpandBtn.addEventListener('click', () => {
  state.expanded = !state.expanded;
  elExpandBtn.innerHTML = state.expanded
    ? `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg> Expand All`
    : `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="10" y1="14" x2="3" y2="21"/><line x1="21" y1="3" x2="14" y2="10"/></svg> Collapse`;
});

// ---------- Retry ----------
elRetryBtn.addEventListener('click', sendRequest);

// ---------- Send button & keyboard shortcut ----------
elSendBtn.addEventListener('click', sendRequest);

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    sendRequest();
  }
});

// ---------- Toast ----------
let toastTimer;
function showToast(message) {
  elToast.textContent = message;
  elToast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => elToast.classList.remove('show'), 2500);
}

// ---------- URL input enter key ----------
elUrlInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') sendRequest();
});

// ---------- Init ----------
setMethod('GET');
