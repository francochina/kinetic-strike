// Builds the public Netlify copy of Kinetic Strike into dist/:
// first joins src/ into the readable public/index.html (tools/assemble.mjs), then lightly scrambles the
// game's code (minified, local names shortened) and locks it to the official web addresses.
// Edit src/ (the readable source); public/index.html and dist/ are generated.
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { minify } from 'terser';
import { assemble } from './assemble.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = process.argv[2] || join(root, 'public');
const out = process.argv[3] || join(root, 'dist');
const NOTICE = '/* Kinetic Strike © 2026. All rights reserved. Copying, re-hosting or redistributing this game without permission is prohibited. */';

// runs only on the official site, its deploy previews, the NUC game server and local test servers
const LOCK = `const __ksH=location.hostname;if(!(/(^|--)kinetic-strike\\.netlify\\.app$/.test(__ksH)||/\\.ts\\.net$/.test(__ksH)||/^(localhost|127\\.0\\.0\\.1|\\[::1\\])$/.test(__ksH)||location.port==='8790')){document.title='Kinetic Strike';document.body.innerHTML='<div style="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#0b0f12;color:#e8eef0;font:16px system-ui;text-align:center;padding:24px"><div><b style="font-size:22px;letter-spacing:.08em">KINETIC STRIKE</b><p>This copy is not authorised.<br>Play the official game at <a style="color:#f2b33d" href="https://kinetic-strike.netlify.app/">kinetic-strike.netlify.app</a></p></div></div>';return}`;

async function buildHtml(file, lock) {
  let s = readFileSync(file, 'utf8');
  const re = /<script>([\s\S]*?)<\/script>/g;
  const parts = [];
  let m;
  while ((m = re.exec(s))) parts.push(m);
  for (const p of parts.reverse()) {
    let code = p[1];
    if (lock && /\(\(\)=>\{'use strict';/.test(code)) code = code.replace("(()=>{'use strict';", "(()=>{'use strict';" + LOCK);
    const r = await minify(code, { compress: { passes: 1 }, mangle: true, format: { comments: false, preamble: NOTICE } });
    s = s.slice(0, p.index) + '<script>' + r.code + '</script>' + s.slice(p.index + p[0].length);
  }
  return s;
}

if (!process.argv[2]) console.log('assembled', assemble().bytes, 'bytes into public/index.html');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(src, out, { recursive: true });
for (const f of readdirSync(src)) {
  if (!f.endsWith('.html')) continue;
  const html = await buildHtml(join(src, f), f === 'index.html');
  writeFileSync(join(out, f), html);
}
console.log('built', out);
