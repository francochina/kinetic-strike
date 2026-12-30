# Bridge Layer (`mbr`)
Isaac, 31 Dec 2026: flatter and longer; bridge of 4 sections = 8 tiles; 8 directions; retract from both sides; extend from the end of a bridge.
396 triangles + 88 for each bridge section on board. Unarmed. Everything is built by scripts (`pip install bpy scipy`, no Blender window needed):
- `shape.py` = detailed model (`python3 shape.py OUT` renders four pictures and saves OUT.blend), helpers in `../ks_lib.py`.
- `light.py` = light half, bake, `geometry.json`, `col.png`, `mask.png`, `unit.json`; then `python3 tools/pack_unit.py models/bridge-layer/unit.json`.
- In the data file the "turret" is the pair of lifting arms, the "ripper" the front claws, `sec` one bridge section (drawn as 'mbs' by brlPose
  and mbDraw in 16e, on the vehicle and laid, one draw call for all).
- Unfolding: mbPose / mbBuild in 07-bridges.js (starts exactly where the sections lie on the vehicle; unused ones stay on it).
- Diagonal bridges: 6 tiles (same length as 8 straight). Corner tiles beside them are in MBE: path-finding never stops there, mbKeep holds units
  on the deck. Retract: mbOther/mbFlip. Extend: mbEnds/brAnchor/planDir. After laying it parks two tiles off the approach (brAside).
- Check: `python3 tests/bridges.py` (8 directions, 6 widths, crossing, folding from the far bank, extensions with bends).
