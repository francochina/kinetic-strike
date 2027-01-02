/* ---------- loop ---------- */
function update(dt){if(VIEW_)return;if(NETC){netUpdate(dt);return}time+=dt;grdBuild();if(time-REC.lt>=.1){REC.lt=time;recSnap()}if(FR){if(time-FR.lp>=.25){FR.lp=time;frProj()}if(time-FR.lt>=.5){FR.lt=time;frSnap()}}if(blockDirty)rebuildBlock();updGroups();updMB(dt);
 for(let i=0,n=ents.length;i<n;i++){const e=ents[i];if(e.dead||e.pile)continue;if(e.b)updBldg(e,dt);else updUnit(e,dt)}
 separate();updProjs(dt);updStrikes(dt);updSweeps(dt);
 for(let i=fx.length-1;i>=0;i--){fx[i].t+=dt;if(fx[i].t>=fx[i].life)fx.splice(i,1)}
 for(let i=scans.length-1;i>=0;i--)if((scans[i].t-=dt)<=0){scans.splice(i,1);tickT=0}for(let i=FLS.length-1;i>=0;i--)if((FLS[i].t-=dt)<=0)FLS.splice(i,1);
 for(let i=pings.length-1;i>=0;i--)if((pings[i].t-=dt)<=0)pings.splice(i,1);
 for(const t of teams)for(const k in t.pcd)if(t.pcd[k]>0)t.pcd[k]=Math.max(0,t.pcd[k]-dt);
 if(ents.length>40&&(time*4|0)%8===0){let d=0;for(const e of ents)if(e.dead)d++;if(d>20){ents=ents.filter(e=>!e.dead);GRD.arr=null}}
 tickT-=dt;if(tickT<=0){tickT=.25;calcTeams();calcDet();huntTick();calcVis();updSpot();if(!uiDirty)refreshBar();drawMini();
  if(placing)placing.ok=canPlace(0,placing.type,placing.tx,placing.ty,0);
  if(!over){if(NETS)nsCheckEnd();else checkEnd()}}
 updRadar(dt);if(!DBG.noAI)for(const t of teams)if(t.ai&&(t.blds||t.units)){const A_=t.ai;A_.t-=dt;if(A_.t<=0){A_.t=A_.diff>2?.5:A_.diff>1?.7:1;aiThink(A_)}}}
function edgeScroll(dt){if(!placing||!G||G.mode!=='ghost'||!G.moved)return;const m=Math.min(56,W*.08);let vx=0,vy=0;if(G.x<m)vx=-1;else if(G.x>W-m)vx=1;if(G.y<m+34)vy=-1;else if(G.y>H-m)vy=1;if(!vx&&!vy)return;
 const k=Math.min(W,H)*1.15*dt*SET.cs/100;grab(W/2,H/2,W/2-vx*k,H/2-vy*k);ghostTo(G.x,G.y-(G.go||0))}
let last=0;
/* game time follows the wall clock on every device: a slow frame is made up with extra simulation steps of at most
   50 ms each (up to a quarter second per frame), so a phone at 60 fps and a busy PC at 15 fps play at the same speed */
function frame(t){if(SRVMODE)return;requestAnimationFrame(frame);const cap=+SET.fps;if(cap&&t-last<1000/cap-1.5)return;const real=Math.min(Math.max(0,(t-last)/1000),.25),ns=Math.max(1,Math.ceil(real/.05-1e-6)),dt=real/ns;last=t;if(!running)return;camTick(Math.min(real,.1));
 if(XR&&!NETC){xrStep(Math.min(real,.05));render(Math.min(real,.05));xrHud();return}
 if(RP){hlStep(Math.min(real,.05));render(Math.min(real,.05));hlCap();return}
 if(!paused){const ks=cam.d*1.1*real*SET.cs/100;let mv=false;if(keys.arrowleft){camPan(-ks,0);mv=true}if(keys.arrowright){camPan(ks,0);mv=true}if(keys.arrowup){camPan(0,ks);mv=true}if(keys.arrowdown){camPan(0,-ks);mv=true}if(mv)camHalt();if(mv)clampCam();edgeScroll(real);for(let k=0;k<(NETC?1:speed)*ns;k++)update(dt);coachTick(real)}
 if(uiDirty)rebuildBar();render(Math.min(real,.1))}
requestAnimationFrame(frame);


/* ---------- guided tips for new players: one step at a time until the first fight, with a nudge after 30 s ---------- */
const COACH={i:0,t:0,nag:30,shown:0,gen:{},next:0,el:null,fin:0};
const coachN=f=>ents.reduce((a,e)=>a+(!e.dead&&e.team===0&&!e.b&&f(e)?1:0),0);
const CSTEPS=[
 {c:'base',ok:t=>t.has.pp,h:'Build a Microreactor',x:'Open <b>Base</b> and place a <b>Microreactor</b> next to your HQ. Everything in your base runs on power.'},
 {c:'base',ok:t=>t.has.sc,h:'Build a Logistics Hub',x:'It comes with a <b>Supply Hauler</b> that starts collecting crates at once. Supplies are your money.'},
 {c:'veh',ok:()=>coachN(e=>e.d.truck)>=3,h:'Add more Supply Haulers',x:'Queue <b>2 more haulers</b> at the Logistics Hub. More trucks, more income: the richer side usually wins.'},
 {c:'base',ok:t=>t.has.bk,h:'Build a Training Center',x:'It trains infantry. Get a few <b>Riflemen</b> and <b>AT teams</b> out early to guard your trucks and base.'},
 {c:'base',ok:t=>t.has.wf,h:'Build a Vehicle Plant',x:'Tanks, APCs and laser anti-air. Keep it producing all game.'},
 {c:'',ok:()=>coachN(e=>!e.d.truck&&!e.d.nav&&!e.d.air&&e.d.range>0)>=8,h:'Build up an army',x:'Keep every factory busy. Mix it: <b>tanks</b> for armour, <b>AT teams</b> against tanks, <b>anti-air</b> against drones and helicopters.'},
 {c:'base',ok:t=>t.has.tc,h:'Build a Research Lab',x:'Unlocks the advanced units: Robo Dogs, rocket artillery, gunships, <b>Supply Drones</b>, Missile Cruisers and the <b>CRUISE</b> and <b>SWARM</b> powers.'},
 {c:'',ok:()=>stats&&(stats.k>0||stats.bk>0),h:'Go on the attack',x:'Scout first. Then tap the <b>swords</b> chip (top left) to select your army, hold on the map and slide <b>up</b> for <b>Attack Move</b>.'}];
const CGEN=[
 {k:'cash',cd:80,ok:t=>time>75&&t.money>1800,x:t=>'You have <b>$'+Math.round(t.money).toLocaleString()+'</b> unspent. Build fast: the quicker you build, the further ahead of the enemy you get.'},
 {k:'pow',cd:60,ok:t=>t.low,x:()=>'<b>Power is low.</b> Production and defences slow down. Add another Microreactor.'},
 {k:'sea',cd:1e9,ok:t=>HAS_SEA&&t.has.wf&&!t.has.ny&&time>240,x:()=>'This map has water. A <b>Shipyard</b> builds warships and the <b>Amphibious Assault Ship</b>, which carries troops and two vehicles to any smooth beach.'},
 {k:'idle',cd:90,ok:t=>time>120&&ents.some(b=>!b.dead&&b.team===0&&b.b&&b.done&&b.d.makes&&b.type!=='sc'&&!b.queue.length),x:()=>'A factory is idle. Keep every factory producing: idle factories are lost time.'}];
function coachEl(){if(COACH.el)return COACH.el;const d=document.createElement('div');d.id='coach';d.innerHTML='<div class="ch"><span class="cb">TIP</span><b class="ct"></b><button class="cx" aria-label="Close tip">×</button></div><div class="cm"></div><button class="coff">Turn off tips</button>';document.body.appendChild(d);
 d.querySelector('.cx').onclick=()=>{d.classList.remove('show');COACH.t=0};
 {let sw=null;d.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;sw={x:e.clientX,y:e.clientY,id:e.pointerId};try{d.setPointerCapture(e.pointerId)}catch(_){}d.style.transition='none'});
  d.addEventListener('pointermove',e=>{if(!sw||e.pointerId!==sw.id)return;const dx=e.clientX-sw.x,dy=Math.min(0,e.clientY-sw.y);d.style.transform='translate('+dx+'px,'+dy+'px)';d.style.opacity=String(Math.max(.15,1-Math.hypot(dx,dy)/220))});
  const end=e=>{if(!sw||e.pointerId!==sw.id)return;const dx=e.clientX-sw.x,dy=Math.min(0,e.clientY-sw.y),far=Math.hypot(dx,dy)>60;sw=null;d.style.transition='';if(!far){d.style.transform='';d.style.opacity='';return}
   d.style.transform='translate('+dx*3+'px,'+dy*3+'px)';d.style.opacity='0';clearTimeout(COACH.hide);COACH.t=0;coachPulse('');setTimeout(()=>{d.classList.remove('show');d.style.transform='';d.style.opacity=''},300)};
  d.addEventListener('pointerup',end);d.addEventListener('pointercancel',e=>{sw=null;d.style.transition='';d.style.transform='';d.style.opacity=''})}d.querySelector('.coff').onclick=()=>{SET.hint='0';saveSet();try{segSync()}catch(e){}d.classList.remove('show');coachPulse('');toast('Tips are off · turn them back on in Settings')};return COACH.el=d}
function coachPulse(c){for(const k in catBtn)if(catBtn[k])catBtn[k].classList.toggle('cpulse',k===c)}
function coachShow(h,x,c,nag){const d=coachEl();d.querySelector('.ct').innerHTML=h;d.querySelector('.cm').innerHTML=x;d.querySelector('.cb').textContent=nag?'STILL TO DO':'TIP';d.classList.toggle('nag',!!nag);
 try{const ch=$('chips').getBoundingClientRect(),tp=$('top').getBoundingClientRect();d.style.top=Math.round(Math.max(tp.bottom,ch.height?ch.bottom:0)+48)+'px'}catch(e){}
 d.classList.remove('show');void d.offsetWidth;d.classList.add('show');coachPulse(c||'');clearTimeout(COACH.hide);COACH.hide=setTimeout(()=>{d.classList.remove('show');coachPulse('')},10000);if(nag)sfx('ui')}
function coachReset(){COACH.i=0;COACH.t=0;COACH.shown=0;COACH.nag=30;COACH.gen={};COACH.next=2;COACH.fin=0;if(COACH.el)COACH.el.classList.remove('show');coachPulse('')}
function coachTick(dt){if(SET.hint==='0'||NETC||XR||RP||over||!teams||!teams[0]||teams[0].out||paused){if(COACH.el&&SET.hint==='0')COACH.el.classList.remove('show');return}
 const tm=teams[0];COACH.next-=dt;
 while(COACH.i<CSTEPS.length&&CSTEPS[COACH.i].ok(tm)){COACH.i++;COACH.t=0;COACH.nag=30;COACH.shown=0;if(COACH.el)COACH.el.classList.remove('show');coachPulse('');COACH.next=Math.max(COACH.next,2.5)}
 if(COACH.i<CSTEPS.length){const S=CSTEPS[COACH.i];COACH.t+=dt;
  if(COACH.t>=0&&!COACH.shown&&COACH.next<=0){coachShow('Step '+(COACH.i+1)+' of '+CSTEPS.length+' · '+S.h,S.x,S.c,false);COACH.shown=1;COACH.next=18}
  else if(COACH.t>=COACH.nag&&COACH.next<=0){coachShow('Step '+(COACH.i+1)+' · '+S.h,S.x,S.c,true);COACH.nag+=60;COACH.next=18}}
 else if(!COACH.fin&&COACH.next<=0){COACH.fin=1;coachShow('You are ready, commander','That is the core of every battle. Tips keep watching for unspent money, low power and idle factories. You can turn them off in Settings.','',false);COACH.next=14}
 if(COACH.next<=0&&time>40){for(const g of CGEN){const last=COACH.gen[g.k];if(last!==undefined&&time-last<g.cd)continue;if(g.ok(tm)){COACH.gen[g.k]=time;coachShow('Tip',g.x(tm),g.k==='pow'?'base':'',false);COACH.next=25;break}}}}

/* v9.9 crash recorder: an error during play is saved; the main menu shows it once next time so it can be reported */
addEventListener('error',e=>{try{localStorage.setItem('ks_lastErr',JSON.stringify({m:String(e.message||e).slice(0,160),at:(e.filename||'').split('/').pop().slice(-20)+':'+(e.lineno||0)+':'+(e.colno||0),v:VERSION,t:Date.now()}))}catch(_){}});
{try{const r=JSON.parse(localStorage.getItem('ks_lastErr')||'null');if(r&&Date.now()-r.t<3*864e5){const el=document.getElementById('lastErr');if(el){el.textContent='Last error ('+r.v+'): '+r.m+' @ '+r.at+'  - send this to Claude';el.style.display=''}}localStorage.removeItem('ks_lastErr')}catch(_){}}
