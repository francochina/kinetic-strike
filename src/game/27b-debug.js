/* ---------- v10.0 debug menu: tap the version number 7 times (main menu or pause menu) ----------
   Single-player test tools so a feature can be tried without playing a whole build order. Off in online games. */
const DBG={fast:false,god:false,noAI:false,stats:false,used:false,n:2};
let dbgEl=null,dbgTap=0,dbgTapT=0,dbgStatsEl=null;
function dbgOK(){return running&&!over&&!NETC&&!NETS}
function dbgCss(){if($('dbgCss'))return;const st=document.createElement('style');st.id='dbgCss';st.textContent=`
#dbg{position:fixed;inset:6% 4% auto auto;width:min(560px,92vw);max-height:88vh;overflow:auto;z-index:9999;background:rgba(10,16,20,.94);border:1px solid #c9a24a;border-radius:10px;padding:10px 12px;color:#e6eef2;font:13px sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.6)}
#dbg h3{margin:2px 0 8px;font-size:14px;letter-spacing:.15em;color:#ffd27a;display:flex;align-items:center}#dbg h3 span{margin-left:auto;cursor:pointer;font-size:18px;padding:0 6px}
#dbg .sec{font-size:11px;letter-spacing:.14em;color:#8fa3ad;margin:8px 0 4px}#dbg .row{display:flex;flex-wrap:wrap;gap:6px}
#dbg button,#dbg select{background:#1d2a31;color:#e6eef2;border:1px solid #3c5260;border-radius:6px;padding:7px 10px;font:600 12px sans-serif;cursor:pointer}
#dbg button.on{background:#3d5a2a;border-color:#8fd16a}#dbg button.big{background:#5a3f12;border-color:#ffb35a;color:#ffe2b0}#dbg button:disabled{opacity:.4}
#dbg .note{font-size:11px;color:#8fa3ad;margin-top:6px}
#dbgStats{position:fixed;left:8px;top:48px;z-index:9998;background:rgba(0,0,0,.6);color:#bff7c9;font:11px monospace;padding:4px 7px;border-radius:5px;pointer-events:none;white-space:pre}`;document.head.appendChild(st)}
function dbgOpen(){dbgCss();if(dbgEl){dbgEl.remove();dbgEl=null}const ok=dbgOK();const el=document.createElement('div');el.id='dbg';dbgEl=el;
 const types=Object.keys(D).filter(k=>!D[k].b&&CATS.some(c=>c.items.includes(k)));
 el.innerHTML=`<h3>DEBUG · ${VERSION}<span id="dbgX">✕</span></h3>${ok?'':'<div class="note">Start a single-player battle to use these tools (they are off in online games).</div>'}
 <div class="sec">BUILD-OUT</div><div class="row"><button class="big" data-a="full">FULL BUILD-OUT</button><span style="align-self:center">units of each type:</span><select id="dbgN">${[1,2,3,5].map(n=>`<option${n===DBG.n?' selected':''}>${n}</option>`).join('')}</select></div>
 <div class="note">One of every building (with enough power), then that many of every unit, around your HQ.</div>
 <div class="sec">ECONOMY AND SPEED</div><div class="row"><button data-a="m10">+$10,000</button><button data-a="m100">+$100,000</button><button data-a="fast" class="${DBG.fast?'on':''}">INSTANT BUILD</button>${[1,2,4,8].map(v=>`<button data-a="sp${v}" class="${speed===v?'on':''}">${v}x</button>`).join('')}</div>
 <div class="sec">VISION AND CHEATS</div><div class="row"><button data-a="rev" class="${updFog.off?'on':''}">REVEAL MAP</button><button data-a="god" class="${DBG.god?'on':''}">GOD MODE</button><button data-a="ai" class="${DBG.noAI?'on':''}">PAUSE AI</button><button data-a="stats" class="${DBG.stats?'on':''}">FPS / STATS</button></div>
 <div class="sec">SPAWN AT SCREEN CENTRE</div><div class="row"><select id="dbgT">${types.map(k=>`<option value="${k}">${D[k].n}</option>`).join('')}</select><button data-a="spw0">MINE</button><button data-a="spw1">ENEMY</button><button data-a="spw5">MINE x5</button></div>
 <div class="sec">SELECTED / ENEMY</div><div class="row"><button data-a="heal">HEAL SELECTED</button><button data-a="kills">KILL SELECTED</button><button data-a="killv">KILL ENEMIES ON SCREEN</button><button data-a="vet">VETERAN x3</button></div>
 <div class="sec">MATCH</div><div class="row"><button data-a="win">WIN</button><button data-a="lose">LOSE</button></div>`;
 document.body.appendChild(el);$('dbgX').onclick=()=>{el.remove();dbgEl=null};$('dbgN').onchange=e=>{DBG.n=+e.target.value};
 for(const b of el.querySelectorAll('button[data-a]')){const a=b.dataset.a;if(!ok&&a!=='stats')b.disabled=true;b.onclick=()=>{dbgDo(a);if(dbgEl)dbgOpen()}}}
function dbgDo(a){if(a==='stats'){DBG.stats=!DBG.stats;return}if(!dbgOK())return;DBG.used=true;const tm=teams[0];
 if(a==='m10'||a==='m100'){tm.money+=a==='m10'?1e4:1e5;uiDirty=true}
 else if(a==='fast')DBG.fast=!DBG.fast;else if(a.startsWith('sp')&&!a.startsWith('spw'))speed=+a.slice(2);
 else if(a==='rev'){updFog.off=!updFog.off;if(updFog.off)expl.fill(1)}else if(a==='god')DBG.god=!DBG.god;else if(a==='ai')DBG.noAI=!DBG.noAI;
 else if(a.startsWith('spw')){const k=$('dbgT').value,tmI=a==='spw1'?1:0,n=a==='spw5'?5:1;for(let i=0;i<n;i++)dbgSpawn(k,tmI,cam.x+(i%3-1)*40,cam.y+(Math.floor(i/3))*40)}
 else if(a==='heal'){for(const u of sel)u.hp=u.max}else if(a==='kills'){for(const u of sel.slice())if(!u.dead)kill(u)}
 else if(a==='killv'){for(const e of ents.slice())if(!e.dead&&foe(0,e.team)&&!e.pile){const q=w2s(e.x,e.y,0);if(q.x>0&&q.y>0&&q.x<W&&q.y<H)kill(e)}}
 else if(a==='vet'){for(const u of sel)if(!u.b)u.rank=3}
 else if(a==='win'||a==='lose'){if(dbgEl){dbgEl.remove();dbgEl=null}endGame(a==='win')}
 else if(a==='full')dbgFull();calcTeams();uiDirty=true}
/* a free spot near (x,y) for unit k: water for ships, open ground otherwise */
function dbgSpot(k,x,y){const d=D[k],tx=clamp(tile(x),1,MW-2),ty=clamp(tile(y),1,MH-2);if(d.air)return{x:clamp(x,40,WORLD-40),y:clamp(y,40,WORLD-40)};
 for(let r=0;r<40;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const X=tx+dx,Y=ty+dy;if(X<1||Y<1||X>=MW-1||Y>=MH-1)continue;const wx=(X+.5)*TS,wy=(Y+.5)*TS;
  if(d.nav){if(onWater(wx,wy)&&navOK&&navOK[Y*MW+X])return{x:wx,y:wy};continue}const B=d.arm==='inf'?blkI:blk;if(!B[Y*MW+X]&&!onWater(wx,wy))return{x:wx,y:wy}}return null}
function dbgSpawn(k,tmI,x,y){if(k==='f47'){const f=freeAF(tmI,null);if(f)return spawn(f.b,'f47')}const p=dbgSpot(k,x,y);if(!p){if(tmI===0)toast('No room for '+D[k].n+' here');return null}const u=mk(k,tmI,p.x,p.y);if(u&&D[k].jet){f47Lo(u,'aa');u.am=F47AM.aa;u.js='fly'}return u}
function dbgFull(){const tm=teams[0],hq=nearestOf({x:tm.cx,y:tm.cy},e=>e.b&&e.team===0&&e.type==='cc')||{x:tm.cx,y:tm.cy};let nb=0,nu=0;
 const place=k=>{const s=aiSpot(0,k);if(!s)return false;const b=placeB(0,k,s[0],s[1]);b.build=D[k].bt;b.done=true;b.hp=b.max;nb++;calcTeams();return true};
 const bl=[...new Set(CATS.filter(c=>c.k==='base'||c.k==='def').flatMap(c=>c.items))].filter(k=>D[k]&&D[k].b);
 for(let pass=0;pass<3;pass++)for(const k of bl){if(tm.has[k])continue;if(D[k].req&&!tm.has[D[k].req]&&pass<2)continue;if(D[k].pw<0){calcTeams();let g=0;while(tm.use-D[k].pw>tm.mk&&g++<8)if(!place('pp'))break}place(k)}
 calcTeams();{let g=0;while(tm.use>tm.mk&&g++<10)if(!place('pp'))break}
 const ul=[...new Set(CATS.filter(c=>c.k!=='base'&&c.k!=='def').flatMap(c=>c.items))].filter(k=>D[k]&&!D[k].b);let i=0;
 for(const k of ul)for(let n=0;n<DBG.n;n++){const a=i++*.61,r=160+Math.sqrt(i)*28,near=D[k].nav?(nearestOf(hq,e=>e.b&&e.team===0&&e.type==='ny')||hq):hq;if(dbgSpawn(k,0,near.x+Math.cos(a)*r,near.y+Math.sin(a)*r))nu++}
 calcTeams();calcVis();uiDirty=true;toast('Build-out: '+nb+' buildings, '+nu+' units');sfx('ok')}
function dbgVerTap(){const n=performance.now();if(n-dbgTapT>1500)dbgTap=0;dbgTapT=n;if(++dbgTap>=7){dbgTap=0;dbgOpen()}}
for(const v of document.querySelectorAll('.vtag,#ver'))v.addEventListener('click',dbgVerTap);
setInterval(()=>{if(!DBG.stats){if(dbgStatsEl){dbgStatsEl.remove();dbgStatsEl=null}return}dbgCss();if(!dbgStatsEl){dbgStatsEl=document.createElement('div');dbgStatsEl.id='dbgStats';document.body.appendChild(dbgStatsEl)}
 const f=dbgFps.n/((performance.now()-dbgFps.t)/1000);dbgFps.n=0;dbgFps.t=performance.now();const i=REN.info.render;dbgStatsEl.textContent=`FPS ${f.toFixed(0)}  calls ${i.calls}  tris ${(i.triangles/1000).toFixed(0)}k\nunits ${ents?ents.filter(e=>!e.dead&&!e.b&&!e.pile).length:0}  fx ${fx?fx.length:0}  proj ${projs?projs.length:0}`},500);
const dbgFps={n:0,t:performance.now()};(function f(){dbgFps.n++;requestAnimationFrame(f)})();
