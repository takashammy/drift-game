# Rally & Touge 3D

1080p Three.js rally and touge game with a 10-car roster, Proving Ground plus eight high-fidelity stages, live GPX import, a 3D garage, phone gyro controllers, and 2P split-screen.

## Cars

- 1995 Subaru Impreza 555
- 1999 Mitsubishi Lancer Evo VI
- 1985 Toyota AE86 Trueno
- 1993 Mazda RX-7 FD3S
- 2020 Porsche 718 Cayman GT4
- Nissan Skyline GT-R R32
- 2024 Toyota GR Yaris Rally1 Hybrid
- 1985 Audi Sport Quattro S1 E2
- 1975 Lancia Stratos HF
- 2022 Mercedes-AMG GT Track Series

Each car has its own procedural Web Audio engine voice.

## Stages

- Proving Ground
- Mt. Haruna (Real Route 33)
- Fafe Gravel (WRC)
- Col de Turini (Monte Carlo)
- Irohazaka Downhill (Nikko)
- Ouninpohja (Rally Finland)
- Pikes Peak Upper (1987)
- Hakone Turnpike (MF Ghost)
- Gunsai Touge (Closed Loop)
- Live **Import .GPX** from the track menu

Haruna and Irohazaka start at night. Gunsai is a closed loop with a lap counter, best lap, and a fastest-lap ghost.

## Garage

Press **G** for the 3D garage bay. The mood button switches between the WRC Service Bay and the Midnight Touge Shop. The bay keeps custom paint, liveries, wings, tires, and upgrades for each car.

## Controls

- 1P: WASD or arrows, Space handbrake
- 2P: P1 WASD + Space, P2 arrows + Right Shift
- Phone: scan the QR code, tilt to steer, touch throttle / brake / handbrake
- Tab swap car, G garage, F2 split-screen, N night, C camera, M mute, R restart, Esc pause, F11 fullscreen
- Quality: **High** or **Eco 2P**

2P split-screen renders one shared shadow map for both viewports. Eco 2P uses a 512 shadow map, drops small roadside flora shadows, and tightens the far plane to 480 on night and forest stages.

## Local play

```bash
npm install
npm run dev:all
```

Open the local HTTPS Vite URL. Local HTTPS is on by default so phones on the same Wi-Fi can unlock the gyroscope. Set `VITE_NO_HTTPS=1` only when a plain HTTP session is required. On the phone, trust the local certificate with Advanced → Proceed.

`npm run signal` starts the pairing relay on port 8787. Vite proxies `/ws-signal` and `/api/lan-ip`.

## Hosted web build

```bash
npm run build
npm run preview
```

See `DEPLOYMENT.md` for Cloudflare Pages / Vercel hosting and the signaling Worker.

## Desktop app

```bash
npm run desktop:dev
npm run build:mac
npm run build:win
```

`desktop:dev` opens Electron against the Vite server (`npm run dev:all` first). `build:mac` packages an Apple Silicon app, and `build:win` packages a Windows x64 portable exe and installer. The desktop app serves the built game over local HTTPS and runs the phone signaling relay with no terminal window.
