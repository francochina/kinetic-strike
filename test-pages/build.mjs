// Builds a private test page: the whole game plus a small test panel. node test-pages/build.mjs <outdir>
import {readFileSync,writeFileSync,cpSync,mkdirSync} from 'node:fs';import {execSync} from 'node:child_process';
const out=process.argv[2],T='test-pages/99-voice-test.js';mkdirSync(out,{recursive:true});execSync('node tools/assemble.mjs');
cpSync('public',out,{recursive:true});const V=readFileSync('src/VERSION','utf8').trim(),src=readFileSync(T,'utf8'),L=src.match(/VT_V='([^']+)'/)[1];
let h=readFileSync('public/index.html','utf8');const game=readFileSync('src/game/28-hooks.js','utf8');if(h.split(game).length!==2)throw 'hooks not found';
const k=game.lastIndexOf('})();');/* the panel goes inside the game's own scope */h=h.split(game).join(game.slice(0,k)+'\n'+src+game.slice(k)).split(V).join(V+' - '+L);h=h.replace('</title>','</title>\n<meta name="claude:search" content="Test copy of the Kinetic Strike real-time strategy game for trying unit radio voices. Press Submarine voice test on the menu, select and order submarines, add enemy ships and hear the radio replies and sonar ping.">');writeFileSync(out+'/index.html',h);console.log(V+' - '+L);
