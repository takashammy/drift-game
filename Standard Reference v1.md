# Standard Reference v1 — Procedural Rally Car Architecture

**Baseline Reference Model:** `impreza_555_viewer.html` (1995 Subaru Impreza 555 GC8 Group A)

**Target Platform:** Three.js r170 · 1080p 1P & 2P Top/Bottom Split-Screen on MacBook Neo (Apple A18 Pro, fanless 5-core GPU)

Every future procedural rally car in this project must follow the engineering rules, coordinate conventions, and modular API defined in this specification.

## 1. Coordinate System & Real-World Proportions (CAR_SPECS)

- Scale: 1.0 Three.js unit = 1.0 meter.
- Orientation:
  - +Z = Front of car, -Z = Rear of car.
  - +X = Left side (driver's right in RHD / left in LHD), -X = Right side.
  - Y = 0 = Studio floor / tire contact patch.
- Verified Real Dimensions: Every car starts with a `CAR_SPECS` object containing real-world length, width, height, wheelbase, `zFront`, `zRear`, `frontTrackHalf`, `rearTrackHalf`, `archRadius`, `archCenterY`, engine specs, drivetrain, weight, and paint hex codes.

## 2. Watertight Shared-Vertex Lower Body Shell (Zero Gaps)

Never assemble body panels from disconnected boxes. Loft the lower shell from unified parametric profile functions:

- Authoritative Profile Functions:
  - `getHalfWidth(z)` — Plan-view nose/tail taper.
  - `getBeltY(z)` — Piecewise linear beltline, bonnet slope, trunk deck, and bumper step ledges.
  - `getBottomY(z)` — Sill height (`sillY`) seamlessly blended into circular wheel-arch cutouts via `getArchCutoutY(d)` (no vertical cliffs or step discontinuities).
  - `getCrown(z)` — Centerline hood and trunk crown (drops to 0 at front/rear edges for flush seams).
  - `getSideX(z, y)` — Unified height-based body half-width combining `getHalfWidth(z)` and tumblehome `getSideXScale(hFrac)`.
- Corner-Sealed Bumper End-Caps: Front and rear fascia caps must share the exact same `sideRows` vertical Y-stops and `getSideX(z, y)` cross-section as the left/right side skins, split into distinct horizontal bands to preserve sharp bumper shelf creases with zero corner slits.
- Tapered Underbody Trays: Build floor trays (`buildUnderbodyStrip`) using `getSideX(z, y)` outside the arches and `wellInnerX` along the center spine so the floor never pokes through tapered bumper corners.
- Fully Enclosed Wheelhouses: For all four arches (`getArchZList(zAx)`), generate:
  1. An inner wheelhouse arch tunnel sharing the exact outer vertices of the side skin (`xOut` to `wellInnerX`).
  2. A polygonal vertical inboard backing wall from `sillY` to the arch peak (zero floor or cabin exposure).
  3. A contour-following painted arch lip framing the cutout.

## 3. Shared-Vertex Greenhouse & Disjoint Sunstrip Banner

- 5 Shared Transverse Curves: Define `cowlCurve`, `wsTopCurve`, `roofMidCurve`, `rwTopCurve`, and `rearDeckCurve` stitched directly to the bonnet cowl and rear trunk deck.
- Disjoint 2-Band Windscreen (Zero Z-Fighting): Split the windscreen loft cleanly at `vSplit` (e.g., 0.77) into two non-overlapping, edge-sharing meshes:
  - Lower band: Semi-transparent clearcoat glass (`mats.glass`, `depthWrite: false`).
  - Upper band: Opaque sunstrip banner (`mats.sunstrip`, `depthWrite: true`), with UV `u = j / N_LAT` so lettering reads left-to-right from the front.
- Pillars & Weatherstrip: Connect side greenhouse edges seamlessly with painted A-pillar/roof-rail/C-pillar struts, matte-black B-pillar mullions, and TubeGeometry rubber weatherstrip seals along all glass perimeters.

## 4. Contoured Surface-Offset Fascia, Grille & Lights

- Exact Slope Functions: Derive `getFrontNoseZ(x, y)` and `getRearTailZ(x, y)` directly from `getBeltY(z)` so all surface details hug the true rake angle.
- Standardized Fascia Builders:
  - `buildContouredPatch()` — Subdivided grid offset outward along the fascia normal (+3mm to +17mm) for grilles, intercoolers, plates, reflector dishes, and fluted lenses.
  - `buildSolidFasciaBox()` & `buildSolidFrame()` — Slope-exact extruded 3D bezels, slats, and perimeter seals (eliminates diagonal clipping).
  - `buildSideCornerWrap()` — Fender-hugging wrap-around lens patches mitered flush to the front/rear corner seams.
- Optical Depth: Align internal circular light optics to the exact fascia slope angle (`frontSlopeAngle`), layered behind a custom canvas-textured fluted/ribbed glass lens.

## 5. Direct UV-Mapped Livery System (Zero Floating Decals)

- No Floating Decal Planes: All sponsor logos, race numbers, door plates, and shut lines are painted onto high-resolution CanvasTexture sheets mapped directly to the body shell UVs.
- Un-Mirrored Left & Right Side Sheets: Generate dedicated `sideLeftRallyTex` (+X) and `sideRightRallyTex` (-X) using a `mapU(uRight)` helper, paired with `u = side > 0 ? 1 - uRaw : uRaw` on the side skin geometry. Text and numbers must always read left-to-right on both sides of the car.
- Top Deck Sheet & Clean Mode: Provide `topRallyTex` (bonnet, roof, trunk) and matching clean factory-paint variants (`sideLeftCleanTex`, `sideRightCleanTex`, `topCleanTex`, `sunstripCleanTex`) for instant livery switching.

## 6. Symmetrical Z-Axis Wheel & Brake Rig (buildWheel)

- Strict Local Z-Axis Orientation: Every wheel is built with its face in the XY plane and +Z pointing strictly outward.
- Open-Center Lathe Construction: Build both the tire and the rim barrel via LatheGeometry rotated X = +PI/2 so the wheel center is 100% hollow.
- Radial Spoke Symmetry: Place tapered extruded 3D spokes inside `spokeArm` groups rotated evenly around Z (`(i / numSpokes) * 2π`), paired with a central hub, center cap, and lug bolts.
- Non-Spinning Inboard Brakes: Mount the brake rotor and painted caliper inboard (`z = -0.025`) on `sideGroup` (rotated ±PI/2 on `steerPivot`), separate from the spinning `wheelMount`.
- Swappable Rally Setups: Support gravel, tarmac, and snow (studded) profiles with automatic axle height updates.

## 7. Clearance-Clamped, Performance-Optimized Interior

- Strict Clearance: Clamp main floor pan, rear compartment floor, and shock towers strictly inboard of `wellInnerX` and clear of front/rear wheel arches.
- Performance Rule (MacBook Neo 2P Budget): Omit heavy non-essential interior geometry (such as an internal spare wheel) to keep triangle counts and draw calls lean for 60 FPS split-screen.
- Standard Rally Cabin Kit: Stripped painted steel floor, driveshaft tunnel, firewall/bulkhead, dashboard + steering wheel, tall hydraulic handbrake & sequential shifter, twin bucket seats with 4-point harnesses, and weld-in FIA roll cage with rear X-brace.

## 8. Zero-Clipping Mudflaps & Public Car Rig API

- Mudflap Clearance Formula: Place mudflaps strictly behind wheel arches (`zAx - archHalfSpan - 0.015`), tucked inboard of the outer sills, with bottom edge at `y >= 0.095m` so they never clip tires at ±28° steering lock or the floor at minimum tarmac ride height (`-0.04m`).
- Standardized Public Rig Return Contract: Every car builder (`build<CarName>()`) must return:

```js
return {
  root,          // Top-level THREE.Group
  chassisGroup,  // Sprung body + interior (moves with ride height / pitch / roll)
  wheelRig,      // { steerPivots, allPivots, sideGroups }
  setLivery,     // ('rally' | 'clean')
  setTireSetup,  // ('gravel' | 'tarmac' | 'snow')
  setRideHeight, // (offsetMeters)
  setSteerAngle, // (degrees)
  setSpoiler,    // (car-specific wing styles)
  setLightPod,   // (boolean)
  setHeadlights, // (boolean)
  setBrakes,     // (boolean)
  setWireframe   // (boolean)
};
```

## 9. Bright Daylight Automotive Studio & Viewer Standard

- Environment: Bright `#dce4ee` backdrop + matching fog, matte `#e8edf2` studio floor with subtle reference grid, RoomEnvironment PMREM reflections, ACES Filmic tone mapping (exposure: 1.12), and 3-point + hemisphere daylight lighting.
- Controls & Performance: Manual OrbitControls with damping (`autoRotate = false`), pixel ratio capped at `Math.min(window.devicePixelRatio, 1.5)`, collapsible spec/inspection HUD displaying live Triangles and Draw Calls, and bottom camera presets (3/4 Hero, Grille & Lights, Rear Lights, Windscreen Banner, Rear Interior, Wheel Close-Up, Rear 3/4, Side Profile).
