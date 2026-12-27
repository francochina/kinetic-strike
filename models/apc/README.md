# APC (type `apc`), eight-wheeled carrier
Made in Blender like `../light-tank` (see its README). In the style of the IDF Eitan (Isaac's wish, 28 Dec): 8.0 x 3.0 m,
tall flat sides, long sharp nose without windscreens, V armour between the wheels, low angular remote turret. Master: `KS_apc_v0.3.blend`,
light version: `KS_apc_v0.4.blend` (v0.1/v0.2 = the first design, replaced) in Documents\Kinetic Strike
models on Isaac's PC. 498 triangles, one 27 KB picture. Rebuild: `python3 tools/pack_unit.py models/apc/unit.json`.
Wheeled vehicles have no track mesh: geometry.json holds one `wheel`, unit.json `wheel3d` says where it stands, and the packer copies it to
all places in `wheels` on both sides. The gear that shows who is inside (rifles, missile box, tubes, crane) stays in `case'apc'` (16-models.js).
Rear roof is level (Isaac, 28 Dec). `KS_apc_v0.5.blend` holds everything: detailed, light, the ten add-ons (GAME_mods) and a labelled line-up.

## Add-ons (`models/apc-mods/`, `python3 tools/pack_mods.py`)
Every kind of soldier inside puts its own equipment on the vehicle; all ten fit together for mixed crews. rifle 4 side guns, atgm 2 missile
boxes on the turret, stinger tilted missile box, mor mortar + shells, fpv drone rack, snp long rifle + leaf net, sf rotary gun + dish dome,
med crosses + stretcher, eng blade + crane arm, cyb twin heavy guns + power cells. Drawn by APX/apmPut (16e-painted-units.js), one draw call
per kind in use. Shots leave from the add-on (`mz`, muzzleW with u.mk). A new infantry type needs an entry here.
