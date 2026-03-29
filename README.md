# ◈ API Playground

A sleek, developer-focused API testing tool built with pure HTML, CSS, and JavaScript — no dependencies, no build step.

---

## ✨ Features

- **Multiple HTTP Methods** — GET, POST, PUT, DELETE, PATCH
- **Custom Headers** — Send any headers as JSON
- **Request Body** — JSON body editor for POST/PUT/PATCH requests
- **Syntax-Highlighted JSON Viewer** — Color-coded, readable responses
- **Response Headers Tab** — Inspect all response headers
- **Status Code Display** — Color-coded HTTP status chips
- **Response Time & Size** — Instant performance metrics
- **Copy Response** — One-click clipboard copy
- **Expand / Collapse** — Toggle JSON view mode
- **Quick Examples** — Pre-loaded endpoints to test immediately
- **Dark / Light Theme Toggle** — Persisted via localStorage
- **Loading Animation** — Animated dual-ring spinner
- **Error Handling** — Clear, actionable error messages with retry
- **Keyboard Shortcut** — `Ctrl+Enter` / `Cmd+Enter` to send
- **Responsive Layout** — Works on desktop and mobile

---

## 🚀 How to Use

### 1. Open the App
Open `index.html` in any modern browser — no server required.

### 2. Configure Your Request

| Field | Description |
|-------|-------------|
| **Method** | Click GET, POST, PUT, DELETE, or PATCH |
| **URL** | Enter the full API endpoint URL |
| **Headers** | Optional: paste a JSON object of headers |
| **Body** | Available for POST/PUT/PATCH — paste a JSON body |

### 3. Send the Request
Click **Send Request** or press `Ctrl+Enter` (`Cmd+Enter` on Mac).

### 4. Inspect the Response
- **Response tab** — Syntax-highlighted JSON (or raw text)
- **Headers tab** — All response headers
- Status chip shows the HTTP status code (green = 2xx, orange = 3xx, red = 4xx/5xx)
- Time and size chips show performance info

### 5. Copy or Share
Click **Copy** to copy the raw response to your clipboard.

---

## 📡 API Explanation

### What is an API?
An **API (Application Programming Interface)** is a contract that lets two programs communicate. When you make an HTTP request, you're asking a server to:

- **GET** → Return data (read-only, no body)
- **POST** → Accept data and create something new
- **PUT** → Replace an existing resource entirely
- **PATCH** → Partially update an existing resource
- **DELETE** → Remove a resource

### HTTP Status Codes

| Range | Meaning |
|-------|---------|
| `2xx` | ✅ Success |
| `3xx` | ↪ Redirect |
| `4xx` | ❌ Client error (bad request, unauthorized, not found) |
| `5xx` | 🔥 Server error |

### CORS Note
If you see a "Failed to fetch" error, the target API may not allow cross-origin requests from browsers. This is a browser security restriction (CORS), not a bug in API Playground. Use a CORS-enabled API or a local server proxy.

---

## 🏗 Project Structure

```
api-playground/
├── index.html    # Main HTML layout
├── style.css     # Styles, themes, animations
├── script.js     # All functionality and logic
├── README.md     # This file
└── LICENSE       # MIT License
```

---

## 🔧 Tech Stack

- **HTML5** — Semantic structure
- **CSS3** — Custom properties, animations, responsive grid
- **Vanilla JS** — Fetch API, DOM manipulation, localStorage
- **Google Fonts** — JetBrains Mono + Syne

---

## 👤 Author

**Rishab Vishwakarma**
GitHub: [github.com/rishab-vishwakarma](https://github.com/rishab-vishwakarma)

---

## 📄 License

MIT — free to use, modify, and distribute.
