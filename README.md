# Rally & Touge 3D

1080p Three.js + Vite proving ground for WRC Rally and Touge drift.

```bash
npm install
npm run dev:all
```

Open the local HTTPS Vite URL. Drive with WASD or arrows, Space for handbrake, Tab to swap cars, N for night, H for debug.

Local HTTPS is on by default so phones on the same Wi-Fi can unlock the gyroscope. Set `VITE_NO_HTTPS=1` only when a plain HTTP session is required. On the phone, trust the local dev certificate with Advanced → Proceed.

Convert a real GPX route into a stage file:

```bash
python3 tools/gpx_to_stage.py route.gpx --out src/tracks/data/custom.json --discipline touge
```

`npm run signal` starts the WebRTC pairing relay on port 8787. Vite proxies `/ws-signal` and `/api/lan-ip` so phones can use the same origin. For a self-hosted HTTPS deploy, terminate TLS in front of the built app, proxy `/ws-signal` to the relay, and set `VITE_SIGNAL_URL` only when the socket lives on another origin (`wss://` in production). iOS and Android expose the gyroscope only on HTTPS or localhost.
