# APC (type `apc`), eight-wheeled carrier
Made in Blender like `../light-tank` (see its README). In the style of the IDF Eitan (Isaac's wish, 28 Dec): 8.0 x 3.0 m,
tall flat sides, long sharp nose without windscreens, V armour between the wheels, no turret (removed at his wish, 28 Dec: too much like a tank), only a small hatch machine gun. Master: `KS_apc_v0.3.blend`,
light version: `KS_apc_v0.4.blend` (v0.1/v0.2 = the first design, replaced) in Documents\Kinetic Strike
models on Isaac's PC. 466 triangles, one 24 KB picture. Rebuild: `python3 tools/pack_unit.py models/apc/unit.json`.
Wheeled vehicles have no track mesh: geometry.json holds one `wheel`, unit.json `wheel3d` says where it stands, and the packer copies it to
all places in `wheels` on both sides. The gear that shows who is inside (rifles, missile box, tubes, crane) stays in `case'apc'` (16-models.js).
Rear roof is level (Isaac, 28 Dec). `KS_apc_v0.7.blend` holds everything: detailed, light, the ten add-ons (GAME_mods) and a labelled line-up.

## Add-ons (`models/apc-mods/`, `python3 tools/pack_mods.py`) - Isaac's rules, 28 Dec
- APN = 4 of one kind inside bring out their weapon; fewer only ride along and do not shoot. Six seats, so one weapon at a time.
- Rifle squad: 4 side guns. All others rise through the two-sided door in the rear roof: atgm (4 rockets, ORANGE tips), stinger (8, WHITE
  tips), mor, fpv, snp, sf, cyb. Shots leave from the weapon (`mz`, muzzleW with u.mk).
- 2+ medics: red crosses, heal infantry in a circle that grows per medic. 1 medic heals passengers only.
- 2+ engineers: welding arm (apmPut, 16e) reaches for the nearest damaged vehicle in the repair circle, sparks on contact; everything in
  the circle is repaired. When idle the APC drives up to that vehicle, at most 90 units from where it was parked (apcWeldGo, 08). 1 = self-repair.
- The computer player fills an APC with the kind it has most of nearby (10-ai.js). A new infantry type needs an entry here.

v0.11 (Isaac's second round, 28 Dec):
- Door sequence (apmDoor, 16e): door opens, weapon rises, door CLOSES under it, weapon settles; reversed when the crew leaves. Only the mortar
  keeps the door open. The first shot waits until the weapon is out (A.wkT, 08).
- atgm and stinger share one launcher (2 x 4 rockets), only the tip colour differs. Sniper scope: orange front lens, blue eyepiece.
  sf = Gatling gun, barrels are their own part (`sfb`) and spin when firing. Hatch gun has a longer barrel.
- Rifle guns (`rgun`, APM.guns) each cover the half circle on their own side; only the side facing the target fires.
- Welding arm has three links and turns to any side; engineers in an APC also repair BUILDINGS in the circle, at half the pace (weldable, weldPt).
- Medics' healing circle is drawn like the repair circle when the APC is selected.
