# Supply Hauler (`truck`), v10.6
Isaac's own design (armoured dump hauler, revisions B to F), rebuilt in Blender: `KS_hauler_v0.1.blend` on his PC (master NEW_hauler and
NEW_crate, light version GAME_hauler, text blocks hauler_shape.py and bake.py). 428 triangles instead of 4,240, plus 10 per crate.
- `python3 tools/pack_unit.py models/hauler/unit.json` writes `src/game/16d-hauler-data.js`.
- 20% smaller than the first version at Isaac's request (`size` 0.8; r 10, VSZ, TRKV follow). Behaviour: src/game/07b-haulers.js, check with tests/haulers.py. No turret (geometry.json has an empty one).
- `crates` in unit.json = places in the bed, filled in order as the load grows; `floor` = height of the bed floor. Drawn by `cratePut`.
- `tnt` = how much other teams' colour shows in the paint (low: it stays yellow; hubs and side stripe carry the team colour).
