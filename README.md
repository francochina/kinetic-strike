# Kinetic Strike

Browser RTS. The game's readable source is `src/` (see `tools/README.md`); `node tools/assemble.mjs`
joins it into `public/index.html`. `public/` also holds the Map Editor (editor.html) and the assets.
`netlify/functions/` holds the share-link, match-card and replay-link functions.

Netlify deploys this repository. A new version goes live when it is pushed to `main`.
