# 🌐 ChatSphere

**ChatSphere** is an anonymous, real-time chat platform that connects people around the world based on **shared interests** and **location**. Whether you're into music, movies, sports, or technology — ChatSphere matches you with someone who loves the same things you do.

🚀 **Live Demo:** [https://chatsphere-fsn2.onrender.com](https://chatsphere-fsn2.onrender.com)

---

## ✨ Features

- 🔒 Anonymous 1-on-1 random chat
- 🌍 Match users by **country** and **interests** (+ identity / looking-for filters)
- 💬 Real-time messaging, typing indicators & read receipts using **Socket.io**
- 🎥 WebRTC peer-to-peer video/audio relay between matched strangers
- 🎨 Static front-end UI (HTML, CSS, classic JS) built & served with **Vite**
- ⚙️ Node.js + Express.js backend (ES modules)
- 📊 Live "N+ online" counter via `/api/online-count` + `onlineCount` broadcasts
- 🌐 IP-based country detection (ipapi.co → ipinfo.io → ipwho.is fallbacks)

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-------------|
| Front-end | HTML, CSS, JavaScript (static — built by Vite 6) |
| Dev tooling | Vite (dev server + production bundler), concurrently |
| Back-end | Node.js (ESM), Express.js |
| Real-time | Socket.io (WebRTC signalling) |
| Hosting | Render.com (`npm run build` + `npm start`) |

---

## 📁 Project Structure

```
chatsphere-vite/
├── index.html              # Homepage — the Vite build/dev entry
├── vite.config.js          # Vite config: publicDir + /api & /socket.io proxy
├── server/
│   └── index.js            # Express + Socket.IO backend (ESM)
├── public/                 # Every other static file, copied verbatim to dist/
│   ├── chat.html           #   text chat app (Socket.IO)
│   ├── video.html          #   video chat app (Socket.IO + WebRTC)
│   ├── text-chat.html, about.html, dating.html, ...   # marketing/SEO pages
│   ├── blog/ interests/ .../index.html                # nested landing pages
│   ├── css/ js/ assets/ chat-app/                     # styles & scripts
│   └── robots.txt, favicon.png, google*.html, ...     # root-level files
└── dist/                   # `npm run build` output (deployable anywhere)
```

**How the static frontend works with Vite**

- `index.html` (project root) is the single Vite entry. Its local asset
  references are public-absolute (`/css/...`, `/js/...`, `/assets/...`) so
  they resolve into `public/` without being re-bundled.
- Everything else lives in `public/` and is served as-is during development
  and copied byte-for-byte into `dist/` at build time — no renaming, no
  hashing, all `?v=...` cache-busting query strings preserved.
- During development the Vite dev server (port 5173) proxies `/api` and
  `/socket.io` (WebSocket included) to the Node backend (port 3000), so the
  static pages talk to the exact same backend as in production.

---

## 🚀 Getting Started

```bash
npm install

# Development — backend (3000) + Vite dev server (5173) in one command:
npm run dev
# → open http://localhost:5173

# Production build (static site → dist/):
npm run build

# Production start (Express serves dist/ + all APIs + Socket.IO):
npm start
# → open http://localhost:3000
```

> If `dist/` hasn't been built yet, `npm start` gracefully falls back to
> serving the source files from `public/` so the site is never down.

**Deploying (Render.com)** — build command `npm install && npm run build`,
start command `npm start`. `PORT` is honoured automatically.

---

## 🔁 What changed in the Vite refactor

The backend behaviour (matchmaking, filters, signalling, file-transfer
buffer size, geolocation chain, online counting, static-route fallbacks) is
**unchanged**. Only the packaging changed:

| Before | After |
|--------|-------|
| `server.js` (CommonJS) at repo root | `server/index.js` (ES module) |
| `node-fetch` for geolocation calls | Node's built-in global `fetch` (Node ≥ 18) |
| `express.static('public')` always | `express.static('dist')` (falls back to `public/` + root `index.html` if unbuilt) |
| One process served everything | Dev: Vite (5173) + Node backend (3000) via proxy · Prod: single `npm start` process |
| — | `npm run dev` / `build` / `preview` / `start` scripts |

Notes on the two intentional micro-adjustments (both semantically neutral):

1. `public/index.html` became the root Vite entry `index.html`; its asset
   references were rewritten from relative to root-absolute (`css/x.css` →
   `/css/x.css`) — the resolved URLs are identical. Its `rel="canonical"` /
   `rel="alternate"` hrefs now point to `/` (the homepage itself) so Vite
   doesn't emit a duplicate hashed copy of the page.
2. The homepage's `<script src="../pagead2.googlesyndication.com/...">` tag
   (its URL scheme had been stripped by the original site scrape, so it could
   only ever 404) was restored to the intended `https://...` form.

`public/server.js` is a leftover inert copy of an older backend that was
already shipped as a plain static file in the original `public/` folder — it
was never executed there and is kept verbatim for fidelity.

---

## 🧪 Backend API surface

| Route | Description |
|-------|-------------|
| `GET /api/online-count` | `{ "online": <n> }` — live user count (no-store) |
| `GET /socket.io/socket.io.js` | Socket.IO client bundle (served by the backend) |
| Socket.IO events | `setInterests`, `newMatch`, `signal`, `chatMessage`, `message-seen`, `typing`, `searching`, `partner`, `partner-left`, `clearChat`, `onlineCount` |

> Optional endpoints the shared frontend scripts probe (premium/unban/
> feedback features: `/api/premium/*`, `/api/unban/*`, `/api/ws-token`,
> `/feedback`, `/partials/...`) have no backend handler — exactly as in the
> original deployment; the UI degrades gracefully and those 404s are proxied
> to the backend in dev so behaviour matches production.

---

## 📂 Public folder serves static assets

All marketing pages, styles, scripts and images remain plain static files
under `public/`, so any static host (GitHub Pages, Netlify, CDN) can serve
`dist/` directly — just point the Socket.IO client at the backend origin if
you split the two.
