# Rally & Touge 3D — Master Build Plan (v2)

## 1. Updated Project Vision & Dual-Discipline Core

This project combines two distinct, drift-heavy driving disciplines inside one unified 1080p Three.js engine, playable in 1P and 2P Top/Bottom Split-Screen on a MacBook Neo using Android and iOS phones as gyro steering wheels:

**WRC Rally Mode (Point-to-Point Stages):**

- Real-world WRC stages across tarmac, gravel, and snow/ice.
- High-speed Scandinavian flicks, crests, jumps, loose-surface power slides, and co-driver pacenotes.

**Touge Drift Mode (Initial D–Style Mountain Passes):**

- Narrow, twisting two-lane Japanese mountain passes at dusk and midnight (e.g., Mt. Haruna / Akina, Irohazaka, Hakone).
- Drifting as a core gameplay loop: controllable high-angle slides, counter-steer stability tuning, clutch-kick / handbrake initiation, concrete gutter-hook physics (dropping inside tires into the roadside drainage ditch to rail hairpins), glowing brake rotors, headlight beams cutting through dark hairpins, and Lead/Chase Cat-and-Mouse Touge Battles.

## 2. Current Asset Inventory (Phase 0 — Complete)

We already have our rendering standard and two iconic vehicles that naturally bridge both WRC Rally and Initial D Touge culture:

- `standard_reference_v1.md` — Locked architectural standard for watertight bodies, un-mirrored UVs, Z-axis wheels, clearance-clamped interiors, and the unified car rig API (`setSteerAngle`, `setRideHeight`, `setTireSetup`, `setLivery`, `setHeadlights`, `setBrakes`, `setLightPod`).
- **1995 Subaru Impreza 555 (GC8)** (`impreza_555_viewer.html`) — McRae #4 Rally & Clean Sonic Blue (also Bunta's GC8 Touge legend).
- **1999 Mitsubishi Lancer Evo VI (CP9A)** (`evo_vi_viewer.html`) — Mäkinen #1 Rally & Clean Passion Red (also Emperor-team Touge icon).

## 3. Core Technical Standards & Modular Architecture

To eliminate truncation and syntax errors permanently, the game will be developed as a modular Vite project where every file stays focused and compact (~150–300 lines each):

```
rally-touge-3d/
├── index.html                  # Host game shell (1080p canvas + HUD overlays)
├── controller.html             # Standalone Android/iOS gyro wheel + pedals UI
├── package.json                # Vite, Three.js, Electron build scripts
├── src/
│   ├── main.js                 # App entry, state machine (Menu, Garage, Race)
│   ├── config/
│   │   └── constants.js        # Shared data contracts (CarState, InputPacket, Tuning)
│   ├── engine/
│   │   ├── renderer.js         # 1080p buffer, 1P & 2P top/bottom scissor manager
│   │   ├── physics.js          # 120 Hz 4-wheel raycast, drift slip-angle & gutter-hook
│   │   ├── camera.js           # Dynamic chase camera (drift swing, FOV, Touge low-cam)
│   │   ├── particles.js        # Pooled instanced tire smoke, gravel dust, snow spray
│   │   └── audio.js            # Web Audio engine synth (Boxer, 4G63T, tire screech)
│   ├── cars/
│   │   ├── carSpecs.js         # Real stats, Tier 1-3 upgrades & Rally/Drift tuning ranges
│   │   ├── wheelBuilder.js     # Shared Z-axis wheel generator (Speedline, OZ, Watanabe)
│   │   ├── carFactory.js       # Loads procedural cars (or future .glb models)
│   │   └── models/
│   │       ├── impreza555.js   # Extracted from impreza_555_viewer.html
│   │       └── evoVI.js        # Extracted from evo_vi_viewer.html
│   ├── tracks/
│   │   ├── trackLoader.js      # Spline road, elevation terrain, gutters, instanced props
│   │   ├── pacenotes.js        # Auto corner-severity calculator (Rally calls / Touge signs)
│   │   └── data/               # Preprocessed JSON stages (WRC + Japanese Touge)
│   ├── modes/
│   │   ├── rallyMode.js        # Stage timer, sectors, ghost car, co-driver HUD
│   │   └── tougeMode.js        # Drift scoring, gutter bonus, 2P Cat-and-Mouse battle bar
│   └── net/
│       ├── rtcHost.js          # QR code pairing + WebRTC P2P DataChannel receiver
│       └── rtcController.js    # Phone gyro calibration, 8-byte binary sender, haptics
├── tools/
│   └── gpx_to_stage.py         # Offline GPX + elevation converter (WRC & Touge)
└── electron/                   # Phase 9: Standalone macOS .app & Windows .exe wrapper
    └── main.js
```

### Key Platform Commitments

**1080p Performance Budget (MacBook Neo — Fanless A18 Pro 5-Core GPU):**

- Fixed internal render target of 1920×1080 in 1P and two 1920×540 widescreen viewports in 2P Top/Bottom split-screen.
- InstancedMesh for all trees, guardrails, streetlights, and barriers; pooled particles; tight car-following shadow frustum; zero heavy post-processing passes.

**Web Hosting + Ultra-Low-Latency Phone Controllers (Android & iOS):**

- Hosting on your own HTTPS domain gives iOS Safari and Android Chrome automatic trusted SSL for DeviceOrientationEvent (gyroscope).
- Uses WebRTC RTCDataChannel in UDP/unreliable mode (`{ ordered: false, maxRetransmits: 0 }`) with 8-byte binary packets at 60 Hz. Once paired via QR code, traffic stays directly on your home 5 GHz Wi-Fi LAN (2–8 ms latency—indistinguishable from a native Bluetooth controller).
- Unified `triggerHaptic()` routes native `navigator.vibrate()` patterns on Android, and crisp low-frequency audio thumps + subtle screen-edge shake on iOS.

## 4. Phased Build Roadmap

### Phase 1: Modular Project Skeleton, Car Extraction & 1080p Proving Ground

**Goal:** Get both existing cars drivable on a 1080p test track using clean modular files.

**Tasks:**

- Set up the Vite + Three.js modular folder structure and shared `constants.js` contracts.
- Extract `impreza555.js` and `evoVI.js` cleanly into `src/cars/models/` (with instant car switching).
- Build the 1080p renderer (`renderer.js`) with a toggleable Debug HUD (FPS, draw calls, speed, slip angle, active surface).
- Build a multi-discipline Test Proving Ground containing:
  - A wide asphalt skidpad & hairpin section with a recessed concrete Touge drainage gutter.
  - A sweeping gravel rally loop and a snow/ice grip patch.
  - A crest/jump ramp and slalom cones.
- Wire up Keyboard (WASD / Arrows / Space Handbrake) and Bluetooth Gamepad fallback controls for rapid testing.

### Phase 2: Unified Rally & Touge Drift Physics Engine + Dynamic Chase Camera

**Goal:** Make driving and drifting feel deeply rewarding, responsive, and controllable.

**Tasks:**

- Build a fixed-timestep (120 Hz) 4-wheel raycast suspension & Pacejka-lite tire slip model in `physics.js`.
- Implement weight transfer (braking loads the front for crisp turn-in; throttle/handbrake kicks the rear out) and chassis pitch/roll/heave driving `chassisGroup` visually.
- Build distinct traction & drift curves for Tarmac (Grip vs. Drift), Gravel, and Snow/Ice, plus AWD vs. RWD drivetrain behavior (so AWD cars like the Impreza & Evo can pull hard out of four-wheel power drifts, while future RWD cars like the AE86/Stratos hold big counter-steer angles).
- Add Smart Counter-Steer Assist (tunable 0–100%)—essential for making high-angle Touge drifts smooth and intuitive on a phone gyroscope without spinning out constantly.
- Implement the Touge Gutter-Hook Mechanic: detect when inner tires drop into the inside concrete drainage trench, adding mechanical lateral resistance so skilled players can carry higher cornering speed around tight hairpins.
- Build the spring-damped Third-Person Chase Camera (`camera.js`) that swings smoothly into drift angles, pulls back under turbo boost, and offers a quick toggle between Rally High-Chase and Initial D Low-Chase angles.

### Phase 3: Cross-Platform Phone Gyro Controller (WebRTC + Android & iOS)

**Goal:** Scan a QR code on the MacBook Neo and steer smoothly with 2–8 ms LAN latency.

**Tasks:**

- Build the lightweight WebRTC signaling handshake + QR code / 4-letter Room Code overlay in the host menu.
- Build `controller.html` in landscape steering-wheel layout:
  - One-tap "Connect & Calibrate" gate (handles iOS `DeviceOrientationEvent.requestPermission()` and zeros neutral tilt angle).
  - Non-linear steering curve with adjustable 3°–5° deadzone and one-tap Recenter button.
  - Multi-touch PointerEvents thumb zones for Throttle, Brake/Reverse, and Handbrake / Clutch-Kick (for initiating drifts mid-corner).
  - Live telemetry mirrored on the phone screen: Gear, RPM shift-light border flash, Drift Angle meter, and Rally Pacenote arrow.
- Build the cross-platform haptic feedback engine sending events back to the phone:
  - Gravel washboard rumble, tire scrub vibration during drifts, sharp thump when dropping into a Touge gutter, gear-shift kick, and wall/guardrail impact.

### Phase 4: 1P & 2P Top/Bottom Local Split-Screen + Battle Modes

**Goal:** Two players on any mix of Android/iOS phones (or keyboards) racing/drifting simultaneously at locked 60 FPS.

**Tasks:**

- Extend `rtcHost.js` and `physics.js` to run two independent cars and two simultaneous phone controllers (Player 1 Top, Player 2 Bottom).
- Implement Three.js `setViewport` and `setScissor` rendering for dual 1920×540 widescreen viewports with independent chase cameras and compact split HUDs.
- Implement three selectable 2P Modes:
  - Rally Ghost Time Attack (non-colliding semi-transparent rival, pure clock race).
  - Head-to-Head Arcade (car-to-car collision ON).
  - Touge Cat-and-Mouse Battle (Initial D Style) — One car Leads, one Chases, with a live distance-gap tug-of-war bar. Lead wins by pulling a set gap; Chase wins by overtaking or staying glued to the bumper to the finish (then swap roles if tied).
- Profile frame times and draw calls on your MacBook Neo to verify sustained 60 FPS with no thermal throttling.

### Phase 5: Real-World Track Pipeline (WRC Stages + Japanese Touge Passes)

**Goal:** Drive real-world elevation profiles for both iconic WRC stages and famous Japanese mountain passes.

**Tasks:**

- Write `tools/gpx_to_stage.py` to convert real GPX routes + SRTM/OpenTopography elevation data into lightweight Three.js JSON stage files.
- Build `trackLoader.js` to extrude the spline road with banking/camber, surface zones, chunked low-poly terrain, and biome-matched InstancedMesh scenery:
  - WRC Biomes: Pine forests, rock embankments, snow banks, red/white spectator tape, start/finish arches, and auto-calculated Pacenotes (Left 3 Tightens, Over Crest).
  - Touge Biomes: Narrow two-lane mountain asphalt with centerline markings, 3D recessed inside drainage gutters, galvanized metal guardrails, orange convex hairpin mirrors, cliffside netting, distant city lights below, and warm sodium streetlights for night runs.
- Ship initial real-world track pack:
  - WRC: Col de Turini (Monte Carlo tarmac/snow) & Fafe (Portugal gravel & jump).
  - Touge: Mt. Haruna / Akina Downhill (5 consecutive hairpins + gutters) & Irohazaka (steep one-way switchbacks).

### Phase 6: Garage, Car Roster Expansion, Upgrades & Rally/Drift Tuning

**Goal:** Build a deep, tactile 3D Garage where upgrading and tuning visibly and physically transforms how each car drives.

**Tasks:**

- Expand the car roster using Standard Reference v1, balancing WRC icons and Initial D Touge legends:
  - Already Built: Subaru Impreza 555 (GC8), Mitsubishi Lancer Evo VI (CP9A).
  - Touge Drift Icons: Toyota Sprinter Trueno AE86 (lightweight FR drift king), Mazda RX-7 FD3S (agile twin-turbo FR) or Nissan Skyline GT-R R32 (ATTESA AWD monster).
  - WRC Icons: Lancia Stratos HF (Group 4 MR), Audi Sport Quattro S1 (Group B AWD), Toyota GR Yaris Rally1 (Modern hybrid aero).
- Build the 3D Turntable Garage with Tier 1–3 Upgrades (Engine/Turbo, Weight Reduction, Transmission, Brakes, Tires: Gravel / Studded Snow / Tarmac Grip / Touge Drift Street).
- Build Live Tuning Sliders (saved in localStorage):
  - Suspension: Ride Height, Spring Stiffness, Camber Angle.
  - Drivetrain & Drift Setup: AWD Center Diff Split (e.g., shift Evo VI / Impreza to 20:80 rear bias for effortless Touge drifting!), Rear LSD Lock %, Max Steering Lock Angle (extra angle for deep drifts), Brake Bias, and Final Drive Gear Ratio.

### Phase 7: Drift Scoring, Night Touge Atmosphere & Audio Polish

**Goal:** Deliver the audiovisual "juice" that makes both Rally and Initial D Touge unforgettable.

**Tasks:**

- Touge Drift HUD & Scoring: Real-time drift angle, speed multiplier, continuous combo chain, proximity bonus (near guardrails or rival bumper), and "GUTTER HOOK!" indicator.
- Pooled Visual Effects (`particles.js`): Dense white tire smoke on asphalt drifts, brown gravel plumes, snow spray, persistent surface-colored skidmarks, glowing hot brake discs, exhaust backfire pops on downshifts, and crisp red taillight trails on night Touge stages.
- Night Lighting Optimization: Dynamic forward headlight cones (and switchable rally light pods) illuminating guardrails and hairpin reflectors without killing MacBook Neo FPS.
- Procedural Web Audio (`audio.js`): Distinct engine synthesis per car (uneven Boxer rumble for Impreza, sharp inline-4 + turbo blow-off flutter for Evo VI, high-revving 4A-GE for AE86), progressive tire screech tied to slip ratio, gravel chassis pings, gutter clunk, optional spoken co-driver pacenotes, and an optional custom Eurobeat/Rally soundtrack player.
- Ghost Replays: Record runs at 15 Hz so you can race your own personal bests in both Rally and Touge Time Attack.

### Phase 8: Self-Hosted Web Deployment (HTTPS + Low-Latency QR Pairing)

**Goal:** Play anywhere on your own web hosting with instant phone controller pairing.

**Tasks:**

- Configure Vite production builds (`npm run build`) to deploy cleanly to your web host over HTTPS.
- Deploy a tiny, free/low-cost WebRTC signaling endpoint (e.g., Cloudflare Worker or minimal Node script on your host) strictly for the 1-second QR code handshake—keeping all live 60 Hz driving telemetry peer-to-peer over your local Wi-Fi.
- Verify seamless phone onboarding across both iOS Safari and Android Chrome.

### Phase 9: Standalone Desktop Packaging (.app & .exe)

**Goal:** Bundle the entire game into a single double-clickable offline desktop application.

**Tasks:**

- Wrap the production web bundle + an embedded local HTTPS/WebRTC signaling server inside Electron (`electron-builder`).
- Auto-detect your MacBook's local Wi-Fi IP to generate the offline QR code immediately on launch—zero terminal commands needed.
- Configure one-command builds: `npm run build:mac` (Apple Silicon .app for your MacBook Neo) and `npm run build:win` (Windows .exe), complete with custom app icon and 1080p fullscreen/windowed toggle.

## 5. Recommended Starting Point

Start with Phase 1 & Phase 2 together as a playable vertical slice:

- Scaffold the clean modular Vite repo (`src/engine/`, `src/cars/`, `src/config/`).
- Extract both your Impreza 555 and Evo VI cleanly into separate small modules.
- Build the 1080p Proving Ground (asphalt drift hairpins with a concrete gutter + gravel loop) and the 120 Hz Rally & Touge Drift Physics so you can immediately feel the cars sliding, counter-steering, and hooking gutters on your MacBook Neo before adding the phone gyro controller in Phase 3.
