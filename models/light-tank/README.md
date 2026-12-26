# Light tank (unit type `ifv`)

Made in Blender 5.3 as a detailed master (about 26,000 triangles, never used in the game) and a very light game shape
(496 triangles) that carries the master's look as one picture.

- `col.png` 512 px picture baked from the master (colour x soft shading), team areas left grey; `mask.png` marks the team areas.
- The .blend files are on Isaac's NUC: Documents/Kinetic Strike models/KS_light_tank_v0.1 (master), v0.2 (+ light shape), v0.3 (+ movement demo).
- The game's copy is `src/game/16d-light-tank-data.js`: shape x4.727 (1 m = 4.727 game units, x forward, y up, z = -Blender y),
  barrel 1.7x thicker than in Blender, picture as WebP. Drawing code: `src/game/16e-painted-units.js`.

Recipe for the next unit: detailed master -> light shape over it (hull and turret apart, one shared picture layout) -> bake colour and
soft shadow (Cycles, selected to active, 1024 px, then halved) -> team areas to grey + mask -> export triangles with picture coordinates.
