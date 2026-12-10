# Working on the game

- The readable source is `src/`:
  - `src/page.html`: the page's HTML (menus, panels, buttons)
  - `src/style.css`: all the CSS
  - `src/game/*.js`: the game script, split by topic; `src/game/ORDER` sets the order they are joined in.
    All parts share one scope, so anything defined in one part can be used in another.
- `node tools/assemble.mjs` joins `src/` into `public/index.html` (the playable page; also what the
  Claude artifact shows). Don't edit `public/index.html` by hand: it is overwritten.
- `node tools/lint.mjs` checks for undefined names, duplicate keys and leftovers across all the parts.
- The version label lives in `src/VERSION` only: the assembler puts it in the title, the on-screen
  labels and the code (every `@VERSION@`). Bump it for every new version.

# Publishing rule

- Netlify gets `dist/`, made by `node tools/build.mjs` (it assembles `src/` first): the game code is
  lightly scrambled (minified, local names shortened), carries a copyright notice, and only runs on
  kinetic-strike.netlify.app (and deploy previews), the NUC server (*.ts.net, port 8790) and localhost.
- After building: run the test suite against `dist/`, upload, then play-test the live site.
