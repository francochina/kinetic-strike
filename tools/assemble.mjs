// Joins the game's source parts into the single playable page public/index.html.
//   src/page.html          the page (HTML), with two markers: /*@include style.css*/ and /*@include game*/
//   src/style.css          all the CSS
//   src/game/ORDER         the game script parts, in the order they are joined
//   src/game/NN-name.js    the parts themselves; together they form one script, so every part shares
//                          the same scope (a name defined in one part can be used in any other)
//   src/VERSION            the version label (e.g. v8.1); fills every @VERSION@ in the page and the code
// Edit the files in src/, then run `node tools/assemble.mjs` (tools/build.mjs runs it too).
// public/index.html is generated: don't edit it by hand.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export function assemble(outFile = join(root, 'public', 'index.html')) {
  const src = join(root, 'src');
  const order = readFileSync(join(src, 'game', 'ORDER'), 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
  const game = order.map(f => readFileSync(join(src, 'game', f), 'utf8')).join('');
  const page = readFileSync(join(src, 'page.html'), 'utf8');
  const css = readFileSync(join(src, 'style.css'), 'utf8');
  for (const m of ['/*@include style.css*/', '/*@include game*/'])
    if (page.split(m).length !== 2) throw new Error('src/page.html must contain ' + m + ' exactly once');
  // split/join instead of replace(): replace() would treat "$&" etc. in the code as special patterns
  const version = readFileSync(join(src, 'VERSION'), 'utf8').trim();
  if (!/^v\d+\.\d+$/.test(version)) throw new Error('src/VERSION should look like v8.1, got ' + version);
  const html = page.split('/*@include style.css*/').join(css).split('/*@include game*/').join(game).split('@VERSION@').join(version);
  writeFileSync(outFile, html);
  return { outFile, parts: order.length, bytes: html.length };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const r = assemble(process.argv[2]);
  console.log(`assembled ${r.parts} parts into ${r.outFile} (${r.bytes} bytes)`);
}
