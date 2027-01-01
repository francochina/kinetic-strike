# Rocket Artillery (type `mlrs`), eighth painted unit
Lynx-style look (Isaac): 8x8 truck, square cab, two separate boxes of six. Game model only.
- `python3 shape.py OUT` detailed model + pictures. `python3 light.py`, then `python3 tools/pack_unit.py models/rocket-artillery/unit.json` = game data.
- 380 triangles + legs, cradle and rocket tips as extra instanced pieces (MLP, mlrsPut in 16e-painted-units.js).
- Behaviour in 07c-rocket-artillery.js: `u.dep` 0..1 = legs and boxes (2.4 s to set up, 1.7 s to pack up); fires only at 1, drives only at 0.
  Guard area `u.ga={x,y,r}`, sizes GA_R, units with `gua:1` in 01-unit-types.js; the legs need `dep:1`.
- Check: `python3 tests/rocket_artillery.py`.
