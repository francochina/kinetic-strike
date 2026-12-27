# Merkava main battle tank (type `mbt`)
Made in Blender the same way as `../light-tank` (see its README). Master and light version: `KS_merkava_v0.2.blend` in
Documents\Kinetic Strike models on Isaac's PC. 648 triangles (was 4,112), one 39 KB picture.
Rebuild the game data: `python3 tools/pack_unit.py models/merkava/unit.json` (reads geometry.json, col.png, mask.png here).
Size: 25% larger than the old one (Isaac, 27 Dec): `size` in unit.json, `r:19` in 01-unit-types.js (footprint, was 15), TRKV in
16f-track-marks.js. `ri:15` = soldiers may walk as close as before. This changes movement, so the golden hashes were re-recorded.
tests/nav_loops.py is noisy: tiny changes of r give 48-134 loop-seconds at the old size, 96-156 at the new; compare several runs.
