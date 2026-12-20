# Grok Handoff Pack #1 — Modular Repo, Car Integration & Rally/Touge Drift Physics

Use this pack to onboard Grok cleanly into the project without breaking our 3D car renders or creating incompatible file structures.

## 1. Files to Download from This Workspace & Send to Grok

You currently have 7 files in this workspace (download/copy each one from the right-hand editor switcher):

| File | Send to Grok Now? | Purpose |
| --- | --- | --- |
| `rally_touge_master_plan.md` | YES | Full project vision, folder tree, and 9-phase roadmap |
| `standard_reference_v1.md` | YES | Coordinate system (+Z forward, 1u = 1m) & Car Rig API contract |
| `impreza_555_viewer.html` | YES | Source of truth for the high-detail 1995 Subaru Impreza 555 |
| `evo_vi_viewer.html` | YES | Source of truth for the high-detail 1999 Mitsubishi Lancer Evo VI |
| `grok_handoff_pack_01.md` (this file) | YES | Master system prompt, locked contracts, and Sprint 1 build tickets |
| `phase1_proving_ground.html` | Optional ref | Lightweight playable reference showing zone layout & gutter-hook concept |
| `3d_asset_production_list.md` | Keep here | Our 3D rendering queue (for Gemini + you) |

### Golden Rules for This Two-AI Workflow

- **One Ticket Per Grok Prompt:** Feed Grok one ticket at a time (Tickets 1 through 6 below). Don't paste all 6 tickets in a single message—that causes truncation and syntax errors.
- **Never Let Grok Modify 3D Car Geometry:** Tell Grok to treat the geometry inside `impreza555.js` and `evoVI.js` as read-only black boxes.
- **Commit After Every Working Ticket:** On your MacBook Neo, run `git init` after Ticket 1, test `npm run dev` after every single ticket, and run `git commit` whenever a ticket works cleanly.

## 2. Master System Prompt for Grok (Paste This First!)

Copy and paste everything inside the block below as your very first message to Grok along with `rally_touge_master_plan.md` and `standard_reference_v1.md`:

```
You are the Lead Systems & Physics Engineer for "Rally & Touge 3D", a Three.js (r170+) + Vite racing game combining WRC Rally (tarmac/gravel/snow) and Initial D–style Touge Drifting (gutter-hook physics, counter-steer slides, night mountain passes).

WORKFLOW SPLIT:
- Another AI (the 3D Art Director) builds and verifies all 3D car and environment prop meshes in Three.js.
- YOU are responsible for the modular Vite application architecture, 120 Hz vehicle/drift physics, camera, track loader, HUD, audio, WebRTC phone gyro controller, 2P split-screen, and Electron packaging.

NON-NEGOTIABLE ENGINEERING RULES:
1. Target Hardware: MacBook Neo (Apple A18 Pro, fanless 5-core GPU, 8GB RAM). Always lock internal WebGL render resolution to 1920x1080 (pixelRatio = 1) and keep draw calls lean for future 2P top/bottom split-screen at 60 FPS.
2. Strict Coordinate System:
   - 1 Three.js unit = 1.0 meter.
   - +Z = Forward, -Z = Rear.
   - +X = Left side of car, -X = Right side of car.
   - +Y = Up (Y = 0 is road/tire contact patch).
3. Small Modular Files Only: Keep every JS module focused (150-350 lines). NEVER output placeholders like "// ... rest of code ..." or truncate functions. Output complete, syntax-verified files only.
4. Read-Only 3D Car Geometry: Never rewrite or simplify the 3D car mesh math provided from `impreza_555_viewer.html` or `evo_vi_viewer.html`. Only wrap them cleanly as ES modules and call their public Rig API.
5. One Ticket at a Time: Wait for my confirmation after each ticket before moving to the next.

Reply "READY FOR TICKET 1" once you have read the master plan, standard reference, and locked interface contracts below.
```

## 3. Locked Interface Contracts (Paste Right Below the System Prompt)

```
=== LOCKED INTERFACE CONTRACTS (DO NOT RENAME EXPORTS OR FIELDS) ===

1. CAR MODULE CONTRACT (src/cars/models/*.js):
   Exports:
   - `export const CAR_SPECS = { id, name, chassis, weightKg, powerHp, torqueNm, drivetrain, dim: { length, halfLength, width, halfWidth, zFront, zRear, frontTrackHalf, rearTrackHalf, archRadius, archCenterY }, colors }`
   - `export function buildCar()` -> returns:
     {
       root,          // THREE.Group placed at car world (x, y, z) and yaw
       chassisGroup,  // THREE.Group inside root (apply heave Y, pitch X, roll Z here)
       wheelRig,      // { steerPivots: [FL, FR], allPivots: [FL, FR, RL, RR], sideGroups: [mountFL, mountFR, mountRL, mountRR] }
       setLivery(mode),      // 'rally' | 'clean'
       setTireSetup(type),   // 'gravel' | 'tarmac' | 'snow'
       setRideHeight(m),     // meters offset on chassisGroup.position.y
       setSteerAngle(deg),   // degrees (+ = left turn, - = right turn)
       setSpoiler(style),
       setLightPod(bool),
       setHeadlights(bool),
       setBrakes(bool),
       setWireframe(bool)
     }

2. INPUT CONTRACT (src/engine/input.js & future Phase 3 WebRTC controller):
   `InputState`:
   {
     steer: number,      // -1.0 (full right) to +1.0 (full left)
     throttle: number,   // 0.0 to 1.0
     brake: number,      // 0.0 to 1.0
     handbrake: number,  // 0.0 to 1.0
     source: 'KEYBOARD' | 'GAMEPAD' | 'PHONE_RTC'
   }
   (Future Phase 3 WebRTC 8-byte Int16Array packet maps directly to [steer*32767, throttle*32767, brake*32767, handbrake*32767].)

3. VEHICLE TUNING CONTRACT (src/config/constants.js):
   `TuningConfig`:
   {
     centerDiffRearBias: number, // 0.30..0.90 (0.55 = Rally AWD, 0.80 = Drift AWD, 1.0 = RWD)
     driftAssist: number,        // 0.0..1.0 (Smart Counter-Steer Assist for smooth keyboard/gyro drifts)
     maxSteerDeg: number,        // 28..48 (higher angle for Touge drifting)
     rideHeightOffset: number,   // -0.04..+0.05 m
     springStiffness: number,    // 0.7..1.4 multiplier
     brakeBiasFront: number,     // 0.45..0.75
     finalDrive: number          // 0.85..1.25 (acceleration vs top speed)
   }

4. TRACK QUERY CONTRACT (src/tracks/*.js):
   Every track (Proving Ground, WRC Stage, Touge Pass) must return:
   {
     group: THREE.Group,
     spawns: Record<string, { x, z, yaw }>,
     sampleHeight(x, z): number,
     sampleSurface(x, z): { surfaceId: 'tarmac'|'gravel'|'snow'|'gutter', gutterDirX?: number, gutterDirZ?: number },
     collideBounds(pos: THREE.Vector3, vel: THREE.Vector3): { hit: boolean, impulse: number }
   }

5. VEHICLE TELEMETRY STATE (output of physics.js each frame):
   {
     pos: THREE.Vector3,
     vel: THREE.Vector3,
     yaw: number,
     yawRate: number,
     steerAngleDeg: number,
     forwardSpeedMs: number,
     lateralSpeedMs: number,
     speedKmh: number,
     slipAngleDeg: number,
     rpm: number,
     gear: number | 'R',
     pitch: number,
     roll: number,
     heave: number,
     airborne: boolean,
     gutterHooked: boolean,
     surfaceId: 'tarmac' | 'gravel' | 'snow' | 'gutter',
     isDrifting: boolean,
     wallHitImpulse: number
   }
```

## 4. Sprint 1 Atomic Build Tickets (Send One By One to Grok)

### Ticket 1 — Modular Vite Project Scaffold & 1080p Renderer

```
TICKET 1: Scaffold the modular Vite + Three.js project.
Create these exact complete files:
1. `package.json` (Vite 6, three@^0.170.0, scripts: dev, build, preview)
2. `index.html` (clean dark shell containing `#viewport-shell` and compact HUD/Debug overlay containers)
3. `src/config/constants.js` (RENDER_CONFIG 1920x1080, SURFACES physics table for tarmac/gravel/snow/gutter, DEFAULT_TUNING presets for 'rally' and 'tougeDrift', and CAR_PHYSICS_OVERRIDES for impreza555 and evoVI)
4. `src/engine/renderer.js` (WebGLRenderer locked to exact 1920x1080 internal buffer with responsive CSS letterbox fit, RoomEnvironment PMREM, car-following 1024x1024 PCFSoftShadowMap sun light, Daylight vs Night Touge lighting toggle, and helper `renderViewports(scene, views)` already structured to support 1P full-canvas or 2P top/bottom scissor split-screen in Phase 4).

Output every file completely with zero placeholders.
```

### Ticket 2 — High-Detail Car Extraction & Draw-Call Merger (carFactory.js)

(Attach `impreza_555_viewer.html` and `evo_vi_viewer.html` with this ticket.)

```
TICKET 2: Extract our two verified high-detail 3D cars into ES modules and build `carFactory.js`.
Create these 3 files:
1. `src/cars/models/impreza555.js` — Extract `CAR_SPECS`, `createLiveryTextures`, `buildWheel`, and `buildImpreza555` VERBATIM from `impreza_555_viewer.html` and export `CAR_SPECS` and `buildCar`. Do NOT alter any geometry, vertex math, or UV coordinates.
2. `src/cars/models/evoVI.js` — Extract `CAR_SPECS`, `createLiveryTextures`, `buildWheel`, and `buildEvoVI` VERBATIM from `evo_vi_viewer.html` and export `CAR_SPECS` and `buildCar`. Do NOT alter any geometry, vertex math, or UV coordinates.
3. `src/cars/carFactory.js` —
   - Imports both car modules and exposes `loadCar(carId)`.
   - Adds a `spinWheels(deltaDistMeters)` helper to the returned rig (rotating each wheel mesh inside `wheelRig.sideGroups` around its local Z axis, accounting for left/right side sign).
   - Adds a `setNightBeams(on)` SpotLight attached to `chassisGroup` pointing along +Z for Night Touge driving.
   - Adds an optional `optimizeStaticChassis(chassisGroup)` pass using `BufferGeometryUtils.mergeGeometries` grouped by material (skipping toggleable groups like wings and light pods) so each high-detail car drops from ~100 draw calls down to ~12-18 draw calls with identical visual fidelity.

Verify zero syntax errors and no missing imports.
```

### Ticket 3 — Multi-Discipline Proving Ground (provingGround.js)

```
TICKET 3: Build `src/tracks/provingGround.js` adhering strictly to the `TrackQuery` contract.
Build a 340m x 340m low-poly proving ground using `InstancedMesh` for all repeated props (trees, guardrails, chevrons, cones) with these 6 distinct test zones + teleport spawns:
1. `skidpad`: Central tarmac drift arena with 14m & 24m painted drift rings.
2. `touge`: Mountain hairpin section with entry/exit straights, yellow double centerline, galvanized outer guardrail with collision bounce, orange convex apex mirror, AND a real 3D recessed concrete drainage gutter along the inside apex (`y = -0.095m`) that returns `{ surfaceId: 'gutter', gutterDirX, gutterDirZ }`.
3. `gravel`: Wide sweeping elliptical gravel rally loop.
4. `snow`: Low-grip snow/ice skid pad.
5. `ramp`: Parabolic rally crest/jump ramp (`peakH = 1.65m`) along the south straight.
6. `slalom`: 9-cone high-speed slalom corridor.

Ensure `collideBounds(pos, vel)` returns `{ hit, impulse }` cleanly for guardrail impacts.
```

### Ticket 4 — 120 Hz Unified Rally & Touge Drift Physics (physics.js)

```
TICKET 4: Build `src/engine/physics.js` running at a fixed 120 Hz timestep, implementing the `VehicleTelemetryState` and `TuningConfig` contracts.
Key physics features required:
1. 4-corner load/weight transfer: braking shifts grip forward (sharp turn-in), throttle shifts weight rearward, lateral G rolls the chassis visually (`pitch`, `roll`, `heave`).
2. Pacejka-lite slip-angle tire curves tuned separately for `tarmac`, `gravel`, `snow`, and `gutter`.
3. True Touge Drifting feel:
   - Initiate slides via handbrake (`Space`), aggressive weight-transfer flick, or rear-biased throttle (`centerDiffRearBias`).
   - Implement tunable `driftAssist` (0.0 to 1.0): subtle counter-steer stabilization that keeps 20°-50° drifts smooth, catchable, and rewarding without feeling "on rails".
   - Implement the **Touge Gutter-Hook Mechanic**: when `surfaceId === 'gutter'` and speed > 25 km/h, apply mechanical inward lateral rail force along `(gutterDirX, gutterDirZ)` plus slight inward body roll so players can rail tight hairpins like Initial D.
4. Parabolic crest jump launch, gravity, and suspension compression on landing (`heaveVel`).
5. 6-speed sequential gearbox + RPM curve (affected by `finalDrive`) and automatic rev-matching on downshifts.
```

### Ticket 5 — Dynamic Chase Camera, Pooled Particles, Skidmarks & Input

```
TICKET 5: Create these 3 focused modules:
1. `src/engine/camera.js` — Supports 3 instant modes (`Rally Chase`, `Touge Low-Chase`, `Orbit Inspector`). In chase modes, blend camera yaw toward the car's velocity vector during drifts so you can see around corners, add subtle speed-based FOV expansion, and add mild surface vibration on gravel/gutter.
2. `src/engine/particles.js` — Single-draw-call `InstancedMesh` particle pool (200 puffs) emitting dense white tire smoke on tarmac drifts, brown gravel plumes on gravel, and white spray on snow, PLUS a pooled flat skidmark ribbon/quad buffer (`250` decals) that leaves dark rubber marks on tarmac and ruts on gravel/snow when slipping.
3. `src/engine/input.js` — Unified Keyboard (`WASD` / Arrows / `Space` handbrake) + Bluetooth Gamepad API polling returning the locked `InputState` contract, with a clean hook `setExternalInput(packet)` ready for Phase 3 WebRTC phone controllers.
```

### Ticket 6 — Main Loop, Live Tuning Drawer & Debug HUD (src/main.js)

```
TICKET 6: Build `src/main.js` wiring everything together into a playable 1080p vertical slice:
1. Fixed 120 Hz physics accumulator + smooth render loop.
2. Instant car switcher (`Tab`) between the full-detail **Subaru Impreza 555** and **Mitsubishi Lancer Evo VI**, plus Livery (`Rally` / `Clean`), Tire Setup (`Gravel` / `Tarmac` / `Snow`), Light Pod, and Daylight / Night Touge (`N`) toggles.
3. Collapsible **Live Tuning Panel** with sliders for `centerDiffRearBias` (Rally AWD <-> Drift AWD), `driftAssist`, `maxSteerDeg`, and `rideHeightOffset`, plus 1-click **Rally Setup** and **Touge Drift Setup** presets.
4. Compact motorsport HUD (Speed km/h, Gear, RPM bar, Surface badge, live Drift Angle badge, pulsing `GUTTER HOOK!` indicator) and toggleable Debug HUD (`H`) showing FPS, frame time (ms), internal resolution (1920x1080), draw calls, triangles, and slip angle.
```

## 5. Sprint 1 MacBook Neo Verification Checklist

Before coming back here for Grok Handoff Pack #2 (Phase 3: Cross-Platform WebRTC Phone Gyro Controller), verify these 5 things locally with `npm run dev`:

- [ ] Both the Impreza 555 and Evo VI render at full detail with ≤ 35 total scene draw calls.
- [ ] Sustained 60 FPS at 1920×1080 on your MacBook Neo with no thermal stutter.
- [ ] Switching between Rally Setup (`centerDiffRearBias: 0.55`) and Touge Drift Setup (`0.80`) noticeably transforms how easily the cars hold sustained drifts.
- [ ] Dropping the inside wheels into the Touge Hairpin concrete trench triggers `GUTTER HOOK!` and pulls the car cleanly around the apex.
- [ ] Switching to Night Touge (`N`) turns on the forward headlight beam and taillight glow cleanly.
