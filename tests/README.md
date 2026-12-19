# Browser tests

Start here: `python3 tests/ks.py` (run with no arguments for help). It covers the routine checks in one command:
`smoke` (load, start skirmishes on four maps, run them), `golden check|record` (fixed battles replayed and compared
with `tests/golden.json`), `shot` (close-up pictures of any unit, building or ship into `tests/out/`) and `all`.
Add `--dist` to test the release build. First time in a fresh workspace: `sh tools/setup.sh`.


Run from the repository root after `node tools/assemble.mjs`. They need Python with Playwright and Google Chrome
(set `CHROME` if it isn't at /usr/bin/google-chrome).

- `python3 tests/high_ground.py [map]` puts every unit type on a plateau (also with a stale stored height, as after
  being pushed or unloaded), drives every ground unit up the ramps, and places every building on the plateau.
  Ground units must stand on the ground and aircraft must fly well above it. Exit code 1 on a problem.
  Maps 3 (Desert) and 7 (Twin Rivers) have good plateaus.
