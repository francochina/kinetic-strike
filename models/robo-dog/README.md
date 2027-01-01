# Robo Dog (type `rdog`), ninth painted unit
Isaac's note: the gun stands over the shoulders so it cannot hit its own head. Game model only.
- `python3 shape.py OUT` detailed model + pictures; `python3 light.py`, then `python3 tools/pack_unit.py models/robo-dog/unit.json` = body and gun.
- Legs, walking, icon legs and wreck legs: src/game/16g-robo-dog.js (feet first, joints follow; trot by distance covered, no sliding feet).
