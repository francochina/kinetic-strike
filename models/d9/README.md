# Combat Dozer (`d9`), v10.9
Armoured D9R look. Blender: `KS_d9_v0.2.blend` on Isaac's PC (master NEW_d9, light version GAME_d9, text blocks d9_shape.py and bake_d9.py).
582 triangles. No weapon. `python3 tools/pack_unit.py models/d9/unit.json` writes `src/game/16d-d9-data.js`.
- Isaac (29 Dec): the front in shiny metal like stainless steel, the ripper more pronounced and a little bigger (now three teeth).
- The "turret" of the data file is the blade with its arms: it turns up and down round the pins (`tp`). `steel` = which of its triangles are
  polished steel: only the FRONT face of the blade (Isaac, 29 Dec: just the front silver, and shiny) (steelMat / steelNormals in 16e: a simple sky, horizon and ground mirrored per pixel, no extra pictures).
- `rip` = hinge of the ripper, which is part of the body and swings by iM.w. Movements: `dozPose` in 16e (visual only).
- Turns slowly, on the spot (Isaac, 29 Dec: something this slow cannot turn that fast): `trn` in 01-unit-types.js = radians a second, used by
  turnTo/stepMove (06), formGo (08) and the digging (07). Any heavy vehicle can get it. Check: tests/d9_turn.py.
