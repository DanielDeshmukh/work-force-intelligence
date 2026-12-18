# OWI Frontend (Vite + React)

## Setup

```powershell
cd Frontend
npm install
```

## Run

Default dev server uses port **5174** (see `vite.config.ts`). If that port is busy, pick another:

```powershell
npm run dev -- --host 127.0.0.1 --port 5175
```

Set `vite.config.ts` `server.proxy['/api'].target` to match your Backend port (default `8001`).

## Routes

Mirrors legacy `vercel.json` HR and screening paths. Root `index.html` / `screening.html` remain reference until full UI parity.