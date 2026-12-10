# Browser tests

Run from the repository root after `node tools/assemble.mjs`. They need Python with Playwright and Google Chrome
(set `CHROME` if it isn't at /usr/bin/google-chrome).

- `python3 tests/high_ground.py [map]` puts every unit type on a plateau (also with a stale stored height, as after
  being pushed or unloaded), drives every ground unit up the ramps, and places every building on the plateau.
  Ground units must stand on the ground and aircraft must fly well above it. Exit code 1 on a problem.
  Maps 3 (Desert) and 7 (Twin Rivers) have good plateaus.
