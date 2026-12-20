# Deploy Rally & Touge 3D

The production build is a static HTTPS site plus a tiny WebRTC signaling relay. Phones scan the QR code on the hosted HTTPS page, then the wheel traffic stays peer-to-peer on the local Wi-Fi.

## 1. Build the static game

```bash
npm install
npm run build
```

`dist/` contains `index.html`, `controller.html`, and relative assets (`base: './'`), so the same folder works at a domain root or a subpath.

## 2. Host `dist/` on HTTPS

Cloudflare Pages, Vercel, Netlify, or any HTTPS static host:

- Build command: `npm run build`
- Output directory: `dist`
- Do not rewrite `controller.html` away; phones open that file directly.

Local check:

```bash
npm run preview
```

## 3. Deploy the signaling relay

### Cloudflare Worker

```bash
npx wrangler deploy --config server/wrangler.toml
```

Set the game build env to the Worker socket URL:

```bash
VITE_SIGNAL_URL=wss://rally-touge-signal.<your-subdomain>.workers.dev npm run build
```

The Worker speaks the locked protocol: `create_room`, `join_room`, `signal`, two controller slots, and cleanup when the host or a phone disconnects.

### Node VPS

```bash
SIGNAL_PORT=8787 node server/signaling.js
```

Terminate TLS in front of the Node process and set `VITE_SIGNAL_URL=wss://signal.yourdomain.com` before `npm run build`. If the page and relay share one origin, leave `VITE_SIGNAL_URL` unset and proxy `/ws-signal` to the relay.

When `VITE_SIGNAL_URL` is unset, the browser falls back to `wss://` or `ws://` plus `/ws-signal` on the current host. That path is what local Vite and the Electron desktop app use.

## 4. Verify phone pairing

1. Open the hosted `https://` game URL on the Mac or PC.
2. Click **Connect Phone** and scan the QR code with iPhone Safari or Android Chrome.
3. Allow motion access. The controller should show a live ping.
4. Steer, throttle, brake, and handbrake from the phone. Both devices can stay on the same home Wi-Fi; ICE keeps that traffic on the LAN after the signaling handshake.

On a public host the QR code uses the current page origin and folder, so `controller.html?room=ABCD` opens beside the game with no LAN IP lookup.
