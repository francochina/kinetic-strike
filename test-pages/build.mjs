// Builds a private test page: the whole game plus a small test panel. node test-pages/build.mjs <outdir>
import {readFileSync,writeFileSync,cpSync,mkdirSync,readdirSync} from 'node:fs';import {execSync} from 'node:child_process';
const out=process.argv[2],T='test-pages/99-voice-test.js';mkdirSync(out,{recursive:true});execSync('node tools/assemble.mjs');
for(const f of['art','mus','three.r187.min.js','poster.jpg','icon192.png','manifest.webmanifest'])cpSync('public/'+f,out+'/'+f,{recursive:true});const V=readFileSync('src/VERSION','utf8').trim(),src=readFileSync(T,'utf8'),L=src.match(/VT_V='([^']+)'/)[1];
let h=readFileSync('public/index.html','utf8');const game=readFileSync('src/game/28-hooks.js','utf8');if(h.split(game).length!==2)throw 'hooks not found';
const k=game.lastIndexOf('})();');/* the panel goes inside the game's own scope */h=h.split(game).join(game.slice(0,k)+'\n'+src+game.slice(k)).split(V).join(V+' - '+L);h=h.replace('</title>','</title>\n<meta name="claude:search" content="Test copy of the Kinetic Strike real-time strategy game for trying unit radio voices. Press Submarine voice test on the menu, select and order submarines, add enemy ships and hear the radio replies and sonar ping.">');
// pack the many small sounds into one file and serve the game's fetch() calls from it
const pack={};for(const d of['vo','sfx','uv'])for(const f of readdirSync('public/'+d))pack[d+'/'+f]=readFileSync('public/'+d+'/'+f).toString('base64');
writeFileSync(out+'/sounds.json',JSON.stringify(pack));
const shim=`<script>{const F=window.fetch.bind(window);let P=null;window.fetch=(u,o)=>typeof u==='string'&&/^(vo|sfx|uv)\\//.test(u)?(P=P||F('sounds.json').then(r=>r.json())).then(p=>p[u]?new Response(Uint8Array.from(atob(p[u]),c=>c.charCodeAt(0))):new Response(null,{status:404})):F(u,o)}</script>\n`;
const i=h.lastIndexOf('<script>');writeFileSync(out+'/index.html',h.slice(0,i)+shim+h.slice(i));
console.log(V+' - '+L);
