# Amphibious carrier (`aav`) in the style of the ACV 1.1 (Isaac's wish, 1 Jan 2027)
Eight wheels, undercut boat nose, three-colour camouflage, small roof gun. 498 triangles. Built by scripts (`pip install bpy scipy`):
`shape.py` = detailed model (pictures + .blend), `light.py` = light half + bake, then `python3 tools/pack_unit.py models/aav/unit.json`.
- Front board (the "ripper" part, `vane` in unit.json) opens forward just before the water and folds back on land: aavPose in 16e. iM.w carries
  10 x board step + gun recoil. It leans far forward (about 25 degrees up) because the game camera sees an upright board edge-on.
- Afloat the hull is drawn 5.4 units deeper and bobs; two propellers (instanced 'prop') turn, faster while moving; splash (no sound, Isaac's choice) on entering and leaving.
- r 14 (was 13), VSZ [50,17], tyre marks in TRKV. Strength, speed, gun and seats unchanged.
