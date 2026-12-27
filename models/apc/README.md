# APC (type `apc`), eight-wheeled carrier
Made in Blender like `../light-tank` (see its README). Master: `KS_apc_v0.1.blend`, light version: `KS_apc_v0.2.blend` in Documents\Kinetic Strike
models on Isaac's PC. 468 triangles, one 28 KB picture. Rebuild: `python3 tools/pack_unit.py models/apc/unit.json`.
Wheeled vehicles have no track mesh: geometry.json holds one `wheel`, unit.json `wheel3d` says where it stands, and the packer copies it to
all places in `wheels` on both sides. The gear that shows who is inside (rifles, missile box, tubes, crane) stays in `case'apc'` (16-models.js).
