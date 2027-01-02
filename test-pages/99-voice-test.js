/* Test page only (not in the game): a button that starts a small naval battle with submarines. */
const VT_V='Voice test v0.1';
function vtStart(){initAudio();audioKick();CFG.mode=0;CFG.map=1;CFG.seed=7;CFG.ai=[{d:0,c:1}];$('menu').classList.add('hide');newGame();DBG.noAI=true;DBG.used=true;uvLoad('ss');
 const c=teams[0],e=teams[1];let p=dbgSpot('ss',c.cx+(e.cx-c.cx)*.25,c.cy+(e.cy-c.cy)*.25);if(!p)return;VT.p=p;
 for(let i=0;i<2;i++)dbgSpawn('ss',0,p.x+i*70,p.y);cam.x=p.x;cam.y=p.y;calcTeams();uiDirty=true;toast('Tap a submarine, then give it orders');vtPanel()}
const VT={p:null};
function vtFoe(k){const u=ents.find(q=>q.type==='ss'&&q.team===0&&!q.dead)||VT.p;if(!u)return;const a=Math.atan2(teams[1].cy-u.y,teams[1].cx-u.x),r=k==='ss'?130:D.ss.range+110;const q=dbgSpawn(k,1,u.x+Math.cos(a)*r,u.y+Math.sin(a)*r);if(q&&k!=='ffg')q.hold=true;if(q&&k==='ffg')order(q,{t:'atk',id:u.id})}
function vtPanel(){if($('vtP'))return;const P=document.createElement('div');P.id='vtP';P.style.cssText='position:fixed;left:50%;top:56px;transform:translateX(-50%);z-index:60;display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:64vw';
 const B=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='background:rgba(10,20,26,.72);color:#dff1f5;border:1px solid #4a6a78;border-radius:7px;padding:8px 10px;font:600 12px sans-serif;min-height:36px';b.onclick=f;P.appendChild(b)};
 B('NEW SUB',()=>{const u=VT.p;dbgSpawn('ss',0,u.x,u.y+60)});B('ENEMY SHIP',()=>vtFoe('pb'));B('FRIGATE ATTACK',()=>vtFoe('ffg'));B('ENEMY SUB',()=>vtFoe('ss'));
 B('HIT MY SUB',()=>{const u=sel.find(q=>q.type==='ss')||ents.find(q=>q.type==='ss'&&q.team===0&&!q.dead);if(u){u.hp=Math.max(40,u.hp-u.max*.22);u.hit=.12}});document.body.appendChild(P)}
{const b=document.createElement('button');b.className='big pri';b.id='vtB';b.textContent='SUBMARINE VOICE TEST';b.onclick=vtStart;$('start').parentNode.insertBefore(b,$('start'))}
setInterval(()=>{const P=$('vtP');if(P)P.style.display=running&&!over&&!NETC?'flex':'none'},400);
window.__vt={vtStart,vtFoe,sel:a=>{sel=a},cmdMove:(u,x,y)=>cmdMove(u,x,y),D};
