# Publishing rule

- Edit only `public/` (readable source; also what the Claude artifact shows).
- Netlify gets `dist/`, made by `node tools/build.mjs`: the game code is lightly scrambled
  (minified, local names shortened), carries a copyright notice, and only runs on
  kinetic-strike.netlify.app (and deploy previews), the NUC server (*.ts.net, port 8790) and localhost.
- After building: run the test suite against `dist/`, upload, then play-test the live site.
