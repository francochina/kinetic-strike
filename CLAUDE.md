# Kinetic Strike — working brief

Isaac's mobile-first 3D real-time strategy game (C&C Generals style, modern military), Three.js r187, plays in the
browser on phones and PCs, with online multiplayer through a small Node server. Isaac reviews by playing and sends
numbered lists of notes (often dictated); he is not a programmer, so answers stay in plain language.

## Where things are
- Code: this repo (github.com/francochina/kinetic-strike, branch main). Readable source in `src/`
  (`page.html`, `style.css`, `game/*.js` joined in the order of `game/ORDER`, one shared scope). `tools/README.md`
  explains the build. Never edit `public/index.html` or `dist/` by hand.
- Version: `src/VERSION` only (shown in the title and menus). Bump it for every release (v9.1 → v9.2 …).
- Claude artifact (Isaac's test copy): slug `c328d12c-aca7-462a-bac9-54df4e339f7d`. Publish `public/index.html` as
  `index.html` with publish_files (other files stay). Check get_artifact first: Isaac sometimes edits the page from
  inside it; if its version moved since our last publish, read its index.html and merge those edits into `src/`.
- Netlify: site kinetic-strike (https://kinetic-strike.netlify.app), serves `dist/`.
- Multiplayer server: `server/` (runs on Isaac's NUC; not online yet, waiting for him to run SETUP.cmd/ONLINE.cmd).

## Isaac's standing rules
1. Every release gets a new version number.
2. Upload to Netlify only when he asks (credits). Pushing to GitHub is fine.
3. Netlify gets the lightly scrambled, domain-locked build (`dist/`), tested; after uploading, check the live game.
4. Close any browser tabs you open. Never put secrets (tokens) in commands, files or git.
5. Runway credits (music/sound): be frugal — several sounds per generation, cut into pieces afterwards.

## Workflow
- Fresh workspace: `sh tools/setup.sh` (≈1 min).
- After editing `src/`: `node tools/lint.mjs && node tools/assemble.mjs`.
- Check: `python3 tests/ks.py all` (smoke on 4 maps + golden replay, ≈30 s). Before a release, also
  `node tools/build.mjs && python3 tests/ks.py all --dist`.
- Golden: changes meant to alter the simulation (movement, combat, economy, AI) change the hashes — confirm they are
  intended, then `python3 tests/ks.py golden record` and commit `tests/golden.json` with the change. Visual or UI-only
  changes must still MATCH.
- Pictures for review or self-checks: `python3 tests/ks.py shot mbt cc ships --name review` → `tests/out/review.jpg`.
  Send Isaac only what he needs to judge; look at renders yourself before claiming a visual fix works.
- Extra: `python3 tests/high_ground.py 3` after terrain/height changes.
- Release: bump VERSION → lint/assemble/tests → commit + push → publish artifact → (only if asked) Netlify.
- Netlify upload (only when Isaac asks): use the Netlify connector's deploy-site operation (site id
  b6caf47c-6b52-4173-8ba7-2740b169cc55). It returns a one-time `npx -y @netlify/mcp@latest ...` command; run it in a
  clean copy (`git archive HEAD | tar -x -C <empty dir>`, no node_modules). Netlify then builds remotely from
  netlify.toml (`node tools/build.mjs` -> dist, plus netlify/functions). Don't save that command anywhere. Afterwards
  open https://kinetic-strike.netlify.app in Chrome, check the version and start a battle, then close the tab.

## Code conventions that have bitten before
- In one-line code use `/* */` comments, never `//` (it swallows the rest of the line; lint catches most cases).
- New page elements must sit before the game `<script>` in `page.html` (the script runs at load and looks them up).
- Units and buildings are built from primitives in `16-models.js` / `15b-buildings.js` and drawn through BatchedMesh;
  moving parts are named kits. Visual-only per-frame logic lives in `18*-*.js`; the simulation must stay deterministic
  (use `rnd()`, never Math.random, in simulation code).
- Ship parts: three.js `ry` rotates +x toward −z; check side-mounted parts on both sides in a render.

## Open items (update when they change)
- Terrain/editor plan agreed with Isaac (Dec 2026), in stages. Done: v9.2 ground looks (16a-ground.js detail patterns,
  ragged edges, smooth roads/towns, wavy shores + wet sand, D9 spoil ridges); v9.3 hills (04b-hills.js: RH relief
  added to VH; built-in maps get symmetric hash-noise hills seeded by the match seed; custom maps use editor M.h corner
  bytes, 40 = flat, 0.75 units/step; hills scale hgB/upP via lvlOf, hillF slows vehicles uphill, canPlace needs <=10
  units relief under a footprint, >16 units across a tile = rock) + editor v1.6 (hill brushes, contours, steep marks,
  3D pane = index.html?embed=1 fed by postMessage, Grid = elevation wireframe, also on the map view bar).
  Next: scenery placement, line/rect/ellipse tools, symmetry choice, random map generator with sliders.
  Keep trees/rocks geometric (Isaac likes the look; watch phone performance). Hexagons rejected: stay on squares.
  Resource mechanics changes: separate later task. Hills don't block line of sight (possible later idea).
- v9.4 (22 Dec 2026, main + artifact, NOT on Netlify yet): F-47 (2 per Airfield, stands, take-off/attack runs/return/rearm,
  MISSILES or ROCKETS button), Heavy Lifter `tlt` (6 inf via ramp or 1 vehicle on cables, not d9/mbr/truck; speed x.55 heavy,
  x.78 light), Sniper `snp` (req SOF Compound, ghillie camo after 2 s still, keeps firing) and Mortar `mor` (lob, minR 90),
  soldier pose kits (16c-figures.js squadKits: st/w0-3/r0-3/dn/gh; kneel/prone = -25% damage; run x1.35 toward a fight),
  X-BAT UCAV attack runs + tail-sitting hover, Merkava MBT, armoured hauler (600 HP, 6 crates fill in order), deaths: soldiers
  fall, aircraft spin down. Design tools: tests/design.py, tests/drawing.py; scenario tests tests/v94_air.py, v94_lift.py,
  perf_battle.py (big battle v9.4 vs v9.3: 84 vs 80 draw calls, 589k vs 482k tris). Possible follow-up: far-distance soldier LOD.
- v9.5 (22 Dec): fixes for v9.4 — Cyborg legs crashed the render loop (map went dark ~1 min in); soldiers walk with
  smoothly swinging leg groups again (kits st/dn/wk/rn/gh + legs, 18-effects.js); death falls/crashes stay in entRoot
  (userData.fall) so the BatchedMesh draws them. VERSION must be vX.Y (assemble.mjs rejects vX.Y.Z).
- v9.6 (22 Dec): build menus are fixed lists (20-ui.js CATS) — added f47, tlt (Aircraft) and mor, snp (Infantry); new units
  must go in CATS too. UCAV no longer orbits when idle (only loiter does), so it hovers upright.
- v9.7 (22 Dec): build tabs light only when a card in them is buildable (lockWhy); icons framed by visible bounding box
  for infantry and the patrol boat (visBox), soldiers get a light outline (haloIcon), mortar icon without its crate;
  soldier legs step by distance covered (stride from swing angle), walk/run picked from measured speed with hold times;
  prone deaths switch to a fallen kit K.dd (arms out, rifle dropped).
- v9.8 (22 Dec): FOG BUG since v9.3 — hill sight bonus made sightOf fractional and stampVis then wrote fractional
  typed-array indices (no-ops): units on slopes revealed nothing (also broke HV uphill targeting). stampVis rounds r now.
  Also fogAlign() (19-hud-overlay.js) shifts the floating fog textures (draped +25, unexplored sheet at 54) along the
  view so they sit over their own ground. Golden re-recorded.
- v9.9 (22 Dec): jet attack runs (jetPass): fire from range, then break away (u.brk, never overfly), come round again;
  F-47 rockets = one 8-rocket salvo per sortie from range 300 (F47AM.ag=1), rockets keep launching while it turns home.
  Crash recorder: window error -> localStorage ks_lastErr, shown once on the main menu (#lastErr). Note: updating the
  artifact reloads Isaac's open page to the menu (looks like a crash).
- v10.0 (23 Dec): debug menu (27b-debug.js): 7 taps on any version tag (.vtag or #ver) -> money, instant build (DBG.fast
  x30 for team 0), reveal, god mode, pause AI, speed, spawn any unit (mine/enemy), heal/kill, veteran, win/lose, FPS/stats,
  FULL BUILD-OUT (one of each building + power, N of each unit). Off online. Heavy Lifter shuttle runs (08-unit-systems.js
  setShuttle/shuttleStep, SHR 110): PICKUP ZONE / LANDING ZONE buttons, tap map or minimap (lzMode), units in the PZ go in
  arrival order (first vehicle alone or up to 6 soldiers), any new order or STOP ends the runs; zones drawn on map + minimap.
  Lifter pods are leg groups hinged at the wingtips (tilt 0..90 deg with speed, ~1.5 s), rotors spin (order ZYX).
  Fixed: base-life door animations reused across matches by entity id (crash on a second match in one session).
- v10.1 (23 Dec): units circling on group attacks fixed (formation following, 08-unit-systems.js formPlace/formStep): places are
  measured back along the leader's own track (no rigid grid swinging round), members ahead of their place wait instead of
  running back, gaps are filed in staggered pairs (true single file only via the player's toggle), and while the leader is
  shooting (g.en) armed members that can hit his target fight on their own, re-forming 1.5 s after. Checks:
  tests/nav_loops.py (loop-seconds: 740 before, ~40 now) and tests/nav_arrive.py (arrival / joins the fight; Metro needs ~3 min, a detour).
- v10.2 (27 Dec): column-mode freeze fixed (v10.1 made units ahead of their place stand and wait, restarting with every order):
  they now set off at once at ~half pace in their own lane and slide into the column (formStep/trackAt/formGo). D9 follows group
  orders (updDozer -> formStep). Fleets: ships keep an attack route until the target moves 40+, at most 5 route plots per step
  (plotOK), fleet move routes plotted lazily (u.wq), straight line when los is clear (setPath), ring searches walk only the ring.
  Foam: ~6 ships' worth shared by all ships on screen (FOAM, 18-effects.js).
  Checks: tests/nav_base.py (build-out army from inside the base: frozen unit-seconds 2001 -> 12), nav_column.py, perf_fleet.py,
  perf_fleet_draw.py, perf_fleet_real.py. NOTE: the golden battles do NOT cover formations or fleets (v10.0-v10.2 all MATCH);
  run the nav_* tests after any movement change.
- v10.3 (27 Dec): first painted unit, made in Blender: light tank (type `ifv`, 496 triangles instead of 2,492, one 39 KB picture;
  models/light-tank/README.md has the recipe). 16d data, 16e-painted-units.js: TXU = 3 InstancedMeshes outside the BatchedMesh; e.m is
  still the usual group (posed by 18-effects.js, `userData.tx`), txSync copies it and adds track roll per side, wheel spin, hull
  dip, barrel recoil; txGeo = plain-coloured version for icons; TXU.wk = burnt wreck. Isaac's choices: phones need very light
  models, a little darker paint, thick near-black barrel readable from far away. Other teams' tanks are tinted (vTm.a), blue is not.
  16f-track-marks.js: ground marks + dust from the back of the tracks for TRKV types (ifv mbt aav d9 mbr); add new tracked units there.
  Before converting many units, pack several into one shared picture. Isaac's trial page: artifact 6031a408-816d-41f3-9a67-275e0fca9372.
- Live on Netlify: v9.3 (deployed 2026-12-21 through the Netlify connector).
- Sound effects: batch 1 (welding, winch, clunk/rattle, mid part, rumble) awaiting his verdict; batches 2–3 on hold.
- Ideas discussed, not started: model editor (plan: convert models to parts lists first, ~2–3 days), procedural surface detail, more distinct ship silhouettes.
- Known: online clients don't see factory exit animations.
- v10.4 (28 Dec): Merkava (`mbt`) is the second painted unit: 648 triangles instead of 4,112, 25% larger at Isaac's request (r 19, `ri:15` =
  soldiers may walk as close as before). 16e-painted-units.js handles any number of types: TXU[type]=txType(DATA). Data files are written
  by tools/pack_unit.py from models/NAME/ (unit.json, geometry.json, col.png, mask.png). nav_loops.py is noisy: compare several runs.
- v10.4 vehicle spacing: columns keep about 1/3 of a vehicle's length free (Isaac). VSZ in 08-unit-systems.js
  = drawn length/width per ground vehicle: ADD NEW VEHICLES THERE. Rows/files use it (g.sp back, g.sl sideways, F.bk/F.fb), headway()
  keeps off the vehicle in front (only yields to lower idx, so no deadlock), sepPair pushes by real shape, each vehicle gets its own
  parking place, long files gather in threes, arrivals roll to a stop. Check: tests/nav_gap.py (12 Merkavas touching 97% -> 19%).
- v10.5 (28 Dec): APC (`apc`) in the style of the IDF Eitan, third painted unit, 466 triangles, first with wheels (wheel3d in unit.json). Isaac's rules:
  no turret, small hatch gun; 4 of the same soldier inside (APN) bring out their weapon, fewer only ride; 2 medics = crosses, 2 engineers =
  welding arm; circles grow with each. Weapons rise through a roof door that closes under them (mortar stays open). Engineers inside also repair
  buildings (half pace). All details, parts and how to add a soldier type: models/apc/README.md. New infantry needs an entry there.
  Isaac tested it on his phone and PC: works well.
- v10.6 (28 Dec), Isaac's HUD notes: one top row (#chips now inside #top: swords, +1, squads 1-5, deselect | money, power, clock | settings,
  fullscreen, speed). Pause, sound, main menu and the version tag (7 taps = debug) moved into the settings window; opening settings pauses. #pause
  stays in the page, hidden (P key, Back button). +1: tap = nearest of the same type, double tap no longer selects all, HOLD + tap units =
  add / remove (addTap in 21-input.js; Ctrl/Cmd+click on PC; lasso adds too). plusB is one lasting element: never rebuild it, the finger would be
  lost. HUD buttons: no blur, light tint, text shadow (end of style.css). Check: tests/hud_v106.py (real two-finger touch, 5 screen sizes).
- v10.7 (28 Dec): powers without their building are hidden (strip order scan, strike, swarm, sweep = F1-F4; minimap size is fixed for four);
  command bar MORE (moreOpen, 20-ui.js) holds COLUMNS and TYPES, TYPES only with 2+ kinds selected, SINGLE FILE stays visible while on;
  "N selected / hold = commands" only in the first 3 battles per device (ks_bat, newbie()). Check: tests/hud_v107.py.
  Other suggestions given to Isaac, not chosen yet: follow a squad (hold its button), left-handed layout, PC mouse
  (right-click orders, box select, building follows the mouse).
- v10.8 (29 Dec): Supply Hauler (`truck`), fourth painted unit, Isaac's own design (revisions B-F), 428 triangles instead of 4,240, 20% smaller at his
  request; crates (instanced, cratePut in 16e) come down into the bed one by one; models/hauler/README.md. Behaviour in 07b-haulers.js: own
  places at piles and hub, piles shared out, real steering (haulDrive, also for move orders; do not add sideways pushes, they made trucks circle),
  30% faster empty, runs over infantry that shoots at it (not Cyborgs), flees from the rest to another pile / base / friends. HARVEST = haulCmd,
  orders every selected hauler, also in the hold menu. Checks: tests/haulers.py, hauler_crowd.py (40 haulers), hauler_meet.py (head-on).
  Isaac approved it on 29 Dec. Test page (artifact 6031a408-...) = Tank test v0.14.
- v10.9 (30 Dec): Combat Dozer (`d9`), fifth painted unit, armoured D9R look, 582 triangles; models/d9/README.md. Isaac's notes: only the FRONT of the
  blade polished steel and not too bright (steelMat in 16e), ripper with three big teeth; blade lifts while driving and drops to push, ripper digs in
  for trenches (dozPose); turns slowly on the spot (`trn` = radians a second, turnTo in 06; any heavy vehicle can get it; tests/d9_turn.py).
  Test page (artifact 6031a408-...) = Tank test v0.18. Asked him whether tanks should turn slower too: no answer yet.
- Known: the golden battle desert-hard has TWO possible outcomes (also in v10.3; hashes 6ff45b4c / 5987eccc in v10.4, others since), timing dependent, splits
  within the first second. If it DIFFERS, run it again before suspecting a change. Ruled out: outside rnd() calls, terrain, page load order.
  Cause not found; could make a replay drift. Worth a proper look before online play goes live.
- v11.0 (1 Jan 2027): Bridge Layer (`mbr`), sixth painted unit, long and low, 396 triangles + 88 per section on board; models/bridge-layer/README.md. Bridges: 4 sections =
  8 tiles, 8 directions (6 tiles on a diagonal), RETRACT from either bank, extend from an open end in any direction (07-bridges.js). Both can be destroyed: laid bridge =
  MB_HP 450 per section, target P.ft (team -3), falls as a whole (mbFall) and takes units on it down; the layer then has noB=1 and buys a new bridge at a War Factory
  (order 'newb', $600, 8 s). Tap an enemy bridge = attack it; own bridge through ATTACK HERE; the AI sends up to 4 units (aiBridgeHit). Wrecks and soldiers on water sink.
  Old bug: a unit with .brg (layer whose bridge was out) passed all damage to the bridge = could not be hurt; test `T.brg&&T.brg.ft===T` for a real bridge target.
  Checks: tests/bridges.py, tests/bridge_fight.py. Blender now runs here too: `pip install bpy scipy`, models/ks_lib.py. Test page = Tank test v0.20.
- v11.1 (1 Jan 2027): amphibious carrier (`aav`), seventh painted unit, eight wheels, in the style of the ACV 1.1 (Isaac's wish), 498 triangles; models/aav/README.md.
  Front board opens before the water and folds back on land, propellers turn, hull sits deep (aavPose in 16e). No sound for entering the water: Isaac did not like
  the shell splash used at first. Only this vehicle has three-colour camouflage; asked him about the others, no answer yet. Test page = Tank test v0.21.
- v11.2 (1 Jan 2027), camera + screen (Isaac chose 1 2 3 5 6 of the list). cam.a = map turned, radians, 0 = north up, + = map turned clockwise. NEVER assume screen
  up = north: use camPan(right,up), camSide(x,y), s2w. Camera sinks from 52 to 34 degrees below zoom 500 (camLow, 15-renderer.js); normal view unchanged.
  21-input.js: CM / camTick (runs each frame, also paused) = glide after a drag, camGo slides (squads, alert, H), wheel zoom, compass (#cmp, only while turned);
  camStop() before setting cam directly. Twist needs 15 degrees (24 while zooming) before it turns, settles on north within 8; [ ] on PC. camMargins = map
  edge limits at any angle, every corner reachable. The minimap stays north up, its white outline turns. Settings: Minimap S/M/L (mms), Turn map on/off (rot).
  Left column icons only, names while a build menu is open or in the first 3 battles (#cats.names). Low view draws about as much as the normal view.
  Checks: tests/camera_v112.py [WxH] (slow: one size per run). Not tried on a real phone yet.
- v11.3 (1 Jan 2027): Rocket Artillery (`mlrs`), eighth painted unit, Lynx-style 8x8 (Isaac's wish), 380 triangles; models/rocket-artillery/README.md. Isaac's rules:
  stabiliser legs go down before it fires and fold before it drives (u.dep, 07c-rocket-artillery.js); GUARD AREA (circle in range, fires at enemy UNITS that enter it;
  needs someone to see them). 4 rockets per salvo kept (asked him twice: 4 or 12, no answer). Check tests/rocket_artillery.py.
  Rockets must act like real ones: projectile kind `mrk`, flight mrkLaunch/mrkStep in 07c (leaves at the box angle ML_UP, speeds up, arc, dive, 2-3 s, leads a driving
  target), drawing in 18e-rocket-flight.js (rocket, flame, back-blast, RTR = all smoke trails in one ribbon mesh, own clock, 72 trails, 9 s). Isaac: smoke must stay where
  it was made and only drift slowly with the wind and dissipate, never follow the rocket (fixed pattern, wind x .22); rocket 20% smaller (.92). Asked him about the same
  trails for other missiles: no answer yet. Golden re-recorded (the test armies contain mlrs). Test page = Tank test v0.24.
- v11.4 (2 Jan 2027): Rocket Artillery fires 4, short pause, 4, pause, 4, then reloads (Isaac; sal/salp/rel in 01, salvoCd in 07c: 12 rockets in 21 s = same average as before).
  Smoke of every missile like the real kind (Isaac: "it depends on the type"): TRK table in 18e, kind from trkOf (07c), sent to replays and online players (p.tr). Cruise / anti-ship =
  booster smoke, then none; ship and SAM anti-air = thick then thin; soldiers' AA = thin; fighter air-to-air, UCAV, anti-tank = nearly smokeless; fighter rockets = short streak;
  Rocket Battery = thick and wide. 150 trail slots, only changed ones are sent to the graphics chip. New missile types need a TRK kind.
- v11.5 (2 Jan 2027): Robo Dog (`rdog`), ninth painted unit, 686 triangles instead of 1,144: models/robo-dog/README.md, legs in 16g-robo-dog.js. Isaac: gun over the
  shoulders, not behind the head; clearly smaller than a light tank (size .62: soldier height, half the tank's length, r 8). Extra icon parts of a painted unit go in
  DATA.icn. Golden re-recorded (size). Test page = Tank test v0.26. Still old look: Laser SHORAD, Recon UGV.
- v11.6 (2 Jan 2027): country flags. STANDING RULE from Isaac: every unit has a place for the player's country flag, the team colour stays.
  After adding or changing a unit run `python3 tests/flag_spots.py` (finds one place per side, plus one on top of aircraft and ships; ground vehicles on the SIDES ONLY, Isaac 2 Jan; writes 16i; on ground vehicles right beside the team-colour rectangle and about its size, Isaac 2 Jan: add new painted units to FILES in it; HINT / FIX = help by hand) and look
  at it. 16h = picture sheet of 200 flags (73 KB, models/flags/make_sheet.py), 16j = drawing (one InstancedMesh, one draw call), 27d = picker (top 20 armies first = FLTOP, Global Firepower 2026, update yearly; Settings > Interface and Battle setup, each
  row). SET.flag = own flag ('' = none, the default); computer players get a random one only if the player has one. Cloth flags on the base poles follow. Online: slot field `fl` (server.js too,
  so the server must be updated with the page). Isaac: units where it is too difficult are skipped (NONE in flag_spots.py: rdog, scout, loiter; soldiers too). Check: tests/flags.py.
- Laser Container (branch `laser-container`, not in the game yet): base defence, Isaac 2 Jan: NO tower, "a container sized object with 2 rotating laser heads on top".
  Revision B sent (models/laser-container/shape.py) after "check the design of the iron beam, try to make it the same": heads at the two ends, flat walls with doors,
  sand colour, coated lens (cyan, green, orange rim). Lens effects to choose from: models/laser-container/lens-test.html (A real glass, B + turning rings, C energy
  core; charge, fire, cool down), the shader goes into the game later. Waiting for his choice; then light painted version + behaviour (anti-air, each head its own target, needs power).
  Still proposed: laser on the Destroyer, SHORAD truck with missiles and a small cannon instead of the laser.
