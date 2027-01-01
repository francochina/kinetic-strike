/* ---------- input ---------- */
const dMax=()=>document.body.classList.contains('mview')?(W<H?6400:4200):W<H?3200:1700;
function clampCam(){cam.d=clamp(cam.d,230,dMax());camUpdate();
 const L=Math.min(W*.22,60),R=W-Math.min(W*.3,(mm.offsetWidth||136)+14),T=Math.min(96,H*.18),Bt=H-8;
 /* usable part of the screen as a box on the ground around the camera point: right / up as seen on the screen */
 const box=()=>{const ca=Math.cos(cam.a),sa=Math.sin(cam.a),f=(x,y)=>{const p=s2w(x,y);if(!p)return null;const dx=p.x-cam.x,dy=p.y-cam.y;return{r:dx*ca-dy*sa,u:-dx*sa-dy*ca}},a=f(L,Bt),b=f(R,Bt),t=f(W/2,T),m=f(W/2,Bt-46);return a&&b&&t&&m?{l:-a.r,r:b.r,t:t.u,b:-m.u}:null};
 let q=box();if(q&&q.l+q.r>WORLD){cam.d=Math.max(230,cam.d*WORLD/(q.l+q.r)*.999);camUpdate();q=box()}
 if(q){const m=camMargins(q,cam.a),fit=(v,lo,hi)=>lo>hi?WORLD/2:clamp(v,lo,hi);cam.x=fit(cam.x,m[3],WORLD-m[1]);cam.y=fit(cam.y,m[0],WORLD-m[2])}
 camUpdate()}
/* how close the camera point may come to each map edge (north, east, south, west). North up: the edges stop at the edges of the
   usable box. Turned: as close as needed to bring every map corner into the box */
function camMargins(q,a){const ca=Math.cos(a),sa=Math.sin(a),
  N=[[0,-1],[1,0],[0,1],[-1,0]].map(([x,y])=>({r:x*ca-y*sa,u:-x*sa-y*ca})),ins=(r,u)=>Math.min(1,r>1e-6?q.r/r:r<-1e-6?q.l/-r:1,u>1e-6?q.t/u:u<-1e-6?q.b/-u:1),
  M=N.map(n=>{const k=Math.min(n.r>1e-6?q.r/n.r:n.r<-1e-6?q.l/-n.r:1e9,n.u>1e-6?q.t/n.u:n.u<-1e-6?q.b/-n.u:1e9);return Math.max(0,k)}),
  C=[0,1,2,3].map(i=>{const j=(i+1)%4;return Math.max(0,ins(N[i].r*M[i]+N[j].r*M[j],N[i].u*M[i]+N[j].u*M[j]))});
 return M.map((m,i)=>m*Math.min(C[i],C[(i+3)%4]))}
/* ---------- camera movement: glide after a drag, slide to a place, smooth wheel zoom, turning ---------- */
const CM={vx:0,vy:0,go:null,zg:0,ag:null};
const angN=a=>{a%=TAU;return a>PI?a-TAU:a<=-PI?a+TAU:a};
function camHalt(){CM.vx=CM.vy=0;CM.go=null}
function camStop(){camHalt();CM.zg=0;CM.ag=null}
function camPan(r,u){const c=Math.cos(cam.a),s=Math.sin(cam.a);cam.x+=r*c-u*s;cam.y+=-r*s-u*c}
function camGo(x,y){camHalt();const L=hyp(x-cam.x,y-cam.y);if(!running||L<2){cam.x=x;cam.y=y;clampCam();return}CM.go={x0:cam.x,y0:cam.y,x,y,t:0,T:clamp(.2+L/cam.d*.1,.22,.5)}}
/* turn the map by da, keeping the ground under screen point (sx,sy) where it is */
function camTurn(da,sx,sy){const p=sx===undefined?null:s2w(sx,sy);cam.a=angN(cam.a+da);camUpdate();if(p){const n=s2w(sx,sy);if(n){cam.x+=p.x-n.x;cam.y+=p.y-n.y}}clampCam()}
let cmpA=9;function cmpSync(){if(cmpA===cam.a)return;cmpA=cam.a;const b=$('cmp'),on=Math.abs(cam.a)>.01;b.classList.toggle('on',on);if(on)b.firstElementChild.style.transform='rotate('+(cam.a*180/PI).toFixed(1)+'deg)'}
$('cmp').onclick=()=>{CM.ag=0;sfx('ui');buzz(8)};
function camTick(dt){if(RP||(XR&&XR.mode==='follow')){camStop();cmpSync();return}let ch=false;
 if(CM.go){const g=CM.go;g.t+=dt;const k=clamp(g.t/g.T,0,1),e=1-Math.pow(1-k,3);cam.x=g.x0+(g.x-g.x0)*e;cam.y=g.y0+(g.y-g.y0)*e;ch=true;if(k>=1)CM.go=null}
 else if(CM.vx||CM.vy){cam.x+=CM.vx*dt;cam.y+=CM.vy*dt;const f=Math.exp(-dt*5.5);CM.vx*=f;CM.vy*=f;if(hyp(CM.vx,CM.vy)<cam.d*.03)CM.vx=CM.vy=0;ch=true}
 if(CM.zg){cam.d+=(CM.zg-cam.d)*(1-Math.exp(-dt*13));if(Math.abs(CM.zg-cam.d)<CM.zg*.004){cam.d=CM.zg;CM.zg=0}ch=true}
 const ks=(keys[']']?1:0)-(keys['[']?1:0);if(ks&&!paused){CM.ag=null;cam.a=angN(cam.a+ks*dt*1.5*SET.cs/100);ch=true}
 if(CM.ag!==null){const d=angN(CM.ag-cam.a);if(Math.abs(d)<.004){cam.a=CM.ag;CM.ag=null}else cam.a=angN(cam.a+d*(1-Math.exp(-dt*11)));ch=true}
 if(ch){const d0=cam.d;clampCam();if(CM.zg&&cam.d<d0-.01)CM.zg=0}cmpSync()}
function zoomBy(f,raw){if(!raw)f=Math.pow(f,SET.zs/100);cam.d=clamp(cam.d/f,230,dMax());clampCam()}
function pick(sx,sy){const g=s2wT(sx,sy),g2=g&&s2w(sx,sy,GH(g.x,g.y)+16),pp=ppu();let best=null,bd=1e9;
 for(const e of ents){if(e.dead||!seen(e)||e.d.nosel)continue;let d;
  if(e.b||e.pile){const hw=(e.b?e.d.w*TS/2:TS/2)+3,hh=(e.b?e.d.h*TS/2:TS/2)+3,inF=p=>p&&Math.abs(p.x-e.x)<=hw&&Math.abs(p.y-e.y)<=hh;if(!inF(g)&&!inF(g2))continue;d=60+(inF(g)?0:5)}
  else{const s=w2sA(e.x,e.y,altOf(e));d=hyp(s.x-sx,s.y-sy);if(d>e.r*pp+17)continue}
  if(d<bd){bd=d;best=e}}return best}
let demMode=false,lastTap={t:0,type:null},lastDbl={t:0,type:null},selAllT={n:0,t:-9e9};
const onScr=u=>{const s=w2sA(u.x,u.y,altOf(u));return s.x>0&&s.y>0&&s.x<W&&s.y<H};
function ghostTo(sx,sy){const g=s2wT(sx,sy);if(!g||!placing)return;const d=D[placing.type],tx=clamp(tile(g.x)-(d.w>>1),0,MW-d.w),ty=clamp(tile(g.y)-(d.h>>1),0,MH-d.h);if(tx!==placing.fx0||ty!==placing.fy0){placing.fx0=tx;placing.fy0=ty;placing.tx=tx;placing.ty=ty;placing.ok=canPlace(0,placing.type,tx,ty,0);if(!placing.ok&&(d.coastal||d.shore))snapPlace(tx,ty)}}
function snapPlace(tx,ty){const d=D[placing.type];let best=null,bd=1e9;for(let dy=-5;dy<=5;dy++)for(let dx=-5;dx<=5;dx++){const x=clamp(tx+dx,0,MW-d.w),y=clamp(ty+dy,0,MH-d.h),q=dx*dx+dy*dy;if(q<bd&&canPlace(0,placing.type,x,y,0)){bd=q;best=[x,y]}}if(best){placing.tx=best[0];placing.ty=best[1];placing.ok=true}}
function cmdPath(us,pts,am){const thin=[pts[0]];for(let i=1;i<pts.length;i++){const l=thin[thin.length-1];if(hyp(pts[i].x-l.x,pts[i].y-l.y)>=46||i===pts.length-1)thin.push(pts[i])}if(thin.length>1)cmdRoute(us,thin.slice(1),am)}
function inPoly(x,y,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){if((p[i].y>y)!==(p[j].y>y)&&x<(p[j].x-p[i].x)*(y-p[i].y)/(p[j].y-p[i].y)+p[i].x)c=!c}return c}
let lastG={t:0,x:0,y:0,us:null};
/* adding to the selection: +1 held on the screen, or Ctrl (Cmd) with the mouse. A tap adds a unit or takes it out again; the
   ground, enemies and buildings are ignored, so no order is given by accident */
const addFree=()=>!placing&&!targeting&&!exMode&&!brMode&&!padMode&&!lzMode&&!gaMode&&!demMode&&!wpMode;
function addTap(sx,sy){if(plusH)plusH.used=true;lastG={t:0,x:0,y:0,us:null};lastTap={t:0,type:null};const e=pick(sx,sy);if(!e||e.team!==0||e.b||e.pile)return;
 const us=selU();sel=us.includes(e)?us.filter(u=>u!==e):us.concat(e);amMode=false;uiDirty=true;sfx('ui');buzz(10)}
function tap(sx,sy,ts){if(over||!running)return;const g=s2wT(sx,sy);if(!g)return;let wx=g.x,wy=g.y;
 if(placing){ghostTo(sx,sy);return}
 if(targeting){if(wx<0||wy<0||wx>WORLD||wy>WORLD)return;usePower(0,targeting,wx,wy);targeting=null;uiDirty=true;buzz(25);return}
 if(wx<0||wy<0||wx>WORLD||wy>WORLD){if(sel.length&&!sel[0].b)borderFlash(wx,wy);wx=clamp(wx,12,WORLD-12);wy=clamp(wy,12,WORLD-12)}
 if(exMode){exTap(wx,wy);return}
    if(brMode){brTap(wx,wy);return}
    if(padMode){padTap(wx,wy);return}
    if(gaMode){gaTap(wx,wy);return}
    if(lzMode){lzTap(wx,wy);return}
 if(demMode){demMode=false;uiDirty=true;const B=mbAt(wx,wy)||brgAt(wx,wy);if(!B||B.dead){toast('Tap an intact bridge');return}const us=selU().filter(u=>canHit(u.d,B.ft)&&u.d.range>0);for(const u of us)order(u,{t:'atk',id:B.ft.id});toast(us.length?us.length+' unit'+(us.length>1?'s':'')+' targeting the bridge':'None of these units can hit a bridge');sfx('ui');buzz(15);return}
 {const B=brgAt(wx,wy),en=selU().filter(u=>u.d.eng);if(B&&B.ft&&(B.broken||B.hp<B.ft.max)&&en.length){for(const u of en)order(u,{t:'fixb',b:bridges.indexOf(B)});toast(en.length+' engineer'+(en.length>1?'s':'')+' heading to repair the bridge');sfx('ok');return}}
 {const M=!wpMode&&!amMode&&mbAt(wx,wy);if(M&&foe(0,M.otm)&&!pick(sx,sy)){const us=selU().filter(u=>u.d.range>0&&canHit(u.d,M.ft));if(us.length){forceFire(us,wx,wy);addFx({k:'ring',x:wx,y:wy,t:0,life:.4,c:'#ff5a4a'});toast('Attacking the enemy bridge · to cross it, tap the far bank');sfx('ui');buzz(15);return}}}
 if(wpMode){if(wx>=0&&wy>=0&&wx<=WORLD&&wy<=WORLD){const L=wps[wps.length-1];if(L&&L.k==='fol'){toast('FOLLOW ends the route · press GO');return}
   const t=pick(sx,sy),us=selU();
   if(t&&!t.pile&&foe(0,t.team)){wps.push({k:'atk',id:t.id,x:t.x,y:t.y});addFx({k:'ring',x:t.x,y:t.y,t:0,life:.4,c:'#ff5a4a'});toast('Attack waypoint: destroy '+short(t.d.n)+', then move on')}
   else if(t&&t.team===0&&!t.b&&!t.pile&&!us.includes(t)){wps.push({k:'fol',id:t.id,x:t.x,y:t.y});addFx({k:'ring',x:t.x,y:t.y,t:0,life:.4,c:'#5fd38a'});toast('Follow waypoint: escort the '+short(t.d.n))}
   else{wps.push({k:'pt',x:wx,y:wy});addFx({k:'ring',x:wx,y:wy,t:0,life:.4,c:'#ffd24a'})}sfx('ui');buzz(8);uiDirty=true}return}
 let e=pick(sx,sy);const us=selU(),now=ts||performance.now(),s0=sel[0];
 {const dbl=now-lastG.t<380&&hyp(sx-lastG.x,sy-lastG.y)<46,pu=lastG.us||[];
  if(dbl&&pu.some(u=>!u.dead)&&!(e&&foe(0,e.team))&&!(e&&e.team===0)&&wx>=0&&wy>=0&&wx<=WORLD&&wy<=WORLD){const mv=pu.filter(u=>!u.dead);sel=mv;cmdMove(mv,wx,wy,amMode);addFx({k:'ring',x:wx,y:wy,t:0,life:.4,c:amMode?'#ff9a3a':'#7dffa8'});sfx('ui');buzz(10);lastG={t:0,x:0,y:0,us:null};amMode=false;uiDirty=true;return}
  lastG={t:now,x:sx,y:sy,us:us.slice()}}
 if(s0&&s0.b&&s0.d.aim&&s0.team===0&&!(e&&e.team===0)){fireRL(s0,wx,wy);return}
 if(!e&&HOUSE_AT&&us.some(u=>u.d.arm==='inf')&&wx>=0&&wy>=0&&wx<WORLD&&wy<WORLD){const hi=HOUSE_AT[tile(wy)*MW+tile(wx)];if(hi>=0&&!HOUSES[hi].dead){const g=HOUSES[hi].ent&&byId.get(HOUSES[hi].ent);if(NETC&&!(g&&!g.dead&&g.team!==0)){const inf=us.filter(u=>u.d.arm==='inf');if(inf.length){netCmd({c:'gar',hi,ids:inf.map(u=>u.id)});addFx({k:'ring',x:HOUSES[hi].cx,y:HOUSES[hi].cy,t:0,life:.4,c:'#7dffa8'});sfx('ui');toast('Moving into the building');return}}if(g&&!g.dead&&g.team!==0){e=g}else e=g&&!g.dead?g:garMake(hi,0)}}
 if(e&&e.team===0&&e.d.cap&&!us.includes(e)&&us.some(u=>rideOK(u,e))){let n=0;for(const u of us){if(!rideOK(u,e)||!roomFor(e,u,true))continue;order(u,{t:'load',id:e.id});n++}if(n){addFx({k:'ring',x:e.x,y:e.y,t:0,life:.4,c:'#7dffa8'});sfx('ui');buzz(12);toast(e.d.gar?n+' squad'+(n>1?'s':'')+' moving into the building':e.d.lhd?n+' heading for the ship'+(e.ramp>=.95?'':' · land it on a beach to open the ramp'):n+' boarding the '+short(e.d.n))}else toast(e.d.gar?'Building is full':short(e.d.n)+' is full');return}
 if(e&&e.team===0&&!us.includes(e)&&e.hp<e.max&&!e.pile&&!e.d.air&&!e.d.nav&&e.d.arm!=='inf'&&us.some(u=>u.d.eng)){for(const u of us)if(u.d.eng)order(u,{t:'rep',id:e.id});addFx({k:'ring',x:e.x,y:e.y,t:0,life:.4,c:'#5fd38a'});sfx('ui');buzz(12);toast('Engineers repairing '+short(e.d.n));return}
 if(e&&e.team===0){if(!e.b&&lastTap.type===e.type&&now-lastTap.t<380){const onMap=lastDbl.type===e.type&&now-lastDbl.t<2500;sel=ents.filter(u=>!u.dead&&u.team===0&&u.type===e.type&&(onMap||onScr(u)));lastDbl={type:e.type,t:onMap?0:now};toast(onMap?'All '+sel.length+' '+short(e.d.n)+' selected (whole map)':sel.length+' '+short(e.d.n)+' on screen · double-tap again for the whole map');lastTap={t:0,type:null}}else{sel=[e];lastTap={t:now,type:e.b?null:e.type}}amMode=false;uiDirty=true;sfx('ui');buzz(8);return}
 if(e&&foe(0,e.team)&&us.length){let n=0,sb=0,cd=0;for(const u of us){if(u.d.eng&&e.b){if(u.sabCD>time){cd++;continue}order(u,{t:'sab',id:e.id});sb++;continue}if(canHit(u.d,e)&&(u.d.range>0||u.d.kami)){order(u,{t:'atk',id:e.id});n++}}
  if(sb)toast(sb>1?sb+' engineers moving to sabotage':'Engineer moving to sabotage '+short(e.d.n));else if(cd&&!n)toast('Engineer needs '+Math.ceil(Math.min(...us.filter(u=>u.d.eng).map(u=>u.sabCD-time)))+'s before sabotaging again');n+=sb;if(n){addFx({k:'ring',x:e.x,y:e.y,t:0,life:.4,c:'#ff5a4a'});sfx('ui');buzz(12)}else toast('Selected units cannot attack that target');if(amMode){amMode=false;uiDirty=true}return}
 if(e&&e.pile&&us.some(u=>u.d.truck)){for(const u of us)if(u.d.truck)order(u,{t:'harv',pile:e.id,pin:1});addFx({k:'ring',x:e.x,y:e.y,t:0,life:.4,c:'#f2b33d'});return}
 if(us.length){if(wx<0||wy<0||wx>WORLD||wy>WORLD)return;cmdMove(us,wx,wy,amMode);addFx({k:'ring',x:wx,y:wy,t:0,life:.4,c:amMode?'#ff9a3a':'#7dffa8'});sfx('ui');if(amMode){amMode=false;uiDirty=true}return}
 if(sel.length&&sel[0].b&&sel[0].done&&sel[0].d.makes&&!e){sel[0].rally={x:clamp(wx,8,WORLD-8),y:clamp(wy,8,WORLD-8)};if(NETC)netCmd({c:'ral',id:sel[0].id,x:Math.round(wx),y:Math.round(wy)});sel[0].rallyT=time+3.5;addFx({k:'ring',x:wx,y:wy,t:0,life:.4,c:'#7dffa8'});sfx('ui');toast('Rally point set');sel=[];uiDirty=true;return}
 if(sel.length){sel=[];uiDirty=true}else if(trayOpen){trayOpen=null;uiDirty=true}}
const ptrs=new Map();let G=null,pinch=null;
function grab(ax,ay,bx,by,k){const a=s2w(ax,ay),b=s2w(bx,by);if(a&&b){k=k||1;cam.x+=(a.x-b.x)*k;cam.y+=(a.y-b.y)*k;clampCam()}}
cv.addEventListener('pointerdown',e=>{camStop();try{cv.setPointerCapture(e.pointerId)}catch(_){}if(wheelOpen){closeWheel();return}if(trayOpen||moreOpen){trayOpen=null;moreOpen=false;uiDirty=true}/* touching the map always closes an open build or type tray */if(e.isPrimary||e.pointerType==='mouse'){if(ptrs.size){ptrs.clear();pinch=null}if(G){clearTimeout(G.lp);G=null}}ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.timeStamp});
 if(ptrs.size===1){const x=e.clientX,y=e.clientY;let mode='pan',unit=null;
  if(placing)mode='ghost';else if(brMode){mode='aim';const w=s2wT(x,y);if(w)brAim(w.x,w.y)}else if(!targeting&&running&&!over){const p=pick(x,y);if(p&&p.team===0&&!p.b){unit=p;mode=sel.includes(p)?'path':'lasso'}}
  const ad=(plusH||e.ctrlKey||e.metaKey)&&running&&!over&&addFree();if(ad&&mode==='path')mode='lasso';G={sx:x,sy:y,x,y,moved:false,mode,unit,pts:[],lp:0,add:!!ad};if(mode==='lasso')G.pts.push({x,y});if(mode==='path')G.pts.push({x:unit.x,y:unit.y});
  if(mode!=='ghost'&&mode!=='aim'&&!targeting&&!ad)G.lp=setTimeout(()=>{if(G&&!G.moved&&ptrs.size===1&&selU().length){G.held=true;openWheel(G.x,G.y)}},400)}
 else if(ptrs.size===2){if(G){clearTimeout(G.lp);G.pin=true}const p=[...ptrs.values()];pinch={d:hyp(p[0].x-p[1].x,p[0].y-p[1].y),mx:(p[0].x+p[1].x)/2,my:(p[0].y+p[1].y)/2,an:Math.atan2(p[1].y-p[0].y,p[1].x-p[0].x),tw:0,on:false};pinch.d0=pinch.d}});
cv.addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;
 if(ptrs.size===1&&G&&!G.pin){const x=e.clientX,y=e.clientY;if(G.held&&hyp(x-G.sx,y-G.sy)>26)G.far=true;if(!G.moved&&hyp(x-G.sx,y-G.sy)>(e.pointerType==='mouse'?5:11)){G.moved=true;clearTimeout(G.lp)}
  if(G.moved&&!G.held){if(G.mode==='pan'){const x0=cam.x,y0=cam.y,t=e.timeStamp,h=Math.max(.004,(t-(G.tm||t-16))/1000),f=Math.min(1,h*22);grab(G.x,G.y,x,y,SET.cs/100);G.vx=(G.vx||0)*(1-f)+(cam.x-x0)/h*f;G.vy=(G.vy||0)*(1-f)+(cam.y-y0)/h*f;G.tm=t}else if(G.mode==='lasso')G.pts.push({x,y});
   else if(G.mode==='path'){const w=s2wT(x,y),l=G.pts[G.pts.length-1];if(w&&hyp(w.x-l.x,w.y-l.y)>14&&G.pts.length<400)G.pts.push({x:clamp(w.x,0,WORLD),y:clamp(w.y,0,WORLD)})}
   else if(G.mode==='ghost'){G.go=e.pointerType==='mouse'?0:64;ghostTo(x,y-G.go)}
   else if(G.mode==='aim'){const w=s2wT(x,y);if(w)brAim(w.x,w.y)}}
  G.x=x;G.y=y}
 else if(ptrs.size===2&&pinch){const q=[...ptrs.values()],d=hyp(q[0].x-q[1].x,q[0].y-q[1].y),mx_=(q[0].x+q[1].x)/2,my_=(q[0].y+q[1].y)/2;grab(pinch.mx,pinch.my,mx_,my_);if(pinch.d>0&&d>0)zoomBy(d/pinch.d);/* turning starts only after a clear twist (15 degrees, 24 while the fingers are also zooming), so a normal pinch never turns the map */const an=Math.atan2(q[1].y-q[0].y,q[1].x-q[0].x),da=angN(an-pinch.an);pinch.tw+=da;if(SET.rot==='1'&&d>50){if(pinch.on)camTurn(da,mx_,my_);else{const z=d/pinch.d0;if(Math.abs(pinch.tw)>(z>1.3||z<.77?.42:.26)){pinch.on=true;buzz(8)}}}pinch.d=d;pinch.mx=mx_;pinch.my=my_;pinch.an=an}});
function pup(e){if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);if(ptrs.size<2){if(pinch&&pinch.on&&Math.abs(cam.a)<.14)CM.ag=0;/* nearly north: settle on north */pinch=null}
 if(ptrs.size===0&&G){clearTimeout(G.lp);const g=G;G=null;if(g.pin||e.type==='pointercancel')return;
  if(g.held){wheelHit(g.x,g.y,!g.far);return}
  if(g.add&&g.moved&&plusH)plusH.used=true;if(!g.moved&&g.add){addTap(g.x,g.y);return}
  if(!g.moved){tap(g.x,g.y,e.timeStamp);return}
  if(g.mode==='pan'){const v=hyp(g.vx||0,g.vy||0);if(e.timeStamp-g.tm<70&&v>cam.d*.25){const k=Math.min(1,cam.d*3/v);CM.vx=g.vx*k;CM.vy=g.vy*k}}
  else if(g.mode==='lasso'){const got=g.pts.length>2?ents.filter(u=>{if(u.dead||u.team!==0||u.b||u.d.nosel)return false;const s=w2sA(u.x,u.y,altOf(u));return inPoly(s.x,s.y,g.pts)}):[];if(g.unit&&!g.unit.dead&&!got.includes(g.unit))got.push(g.unit);
   const army=got.filter(u=>!u.d.truck);if(got.length){const add_=army.length?army:got;sel=g.add?[...new Set(selU().concat(add_))]:add_;placing=targeting=null;amMode=false;uiDirty=true;buzz(15);sfx('ui')}}
  else if(g.mode==='path'){const us=selU();if(g.pts.length>=2&&us.length){cmdPath(us,g.pts,amMode);const l=g.pts[g.pts.length-1];addFx({k:'ring',x:l.x,y:l.y,t:0,life:.4,c:amMode?'#ff9a3a':'#7dffa8'});sfx('ui');buzz(12);if(amMode){amMode=false;uiDirty=true}}}}}
cv.addEventListener('pointerup',pup);cv.addEventListener('pointercancel',pup);
cv.addEventListener('lostpointercapture',e=>{if(ptrs.has(e.pointerId))pup({pointerId:e.pointerId,type:'pointercancel',timeStamp:e.timeStamp})});
addEventListener('pointerup',e=>{if(e.target!==cv&&ptrs.has(e.pointerId))pup(e)},true);addEventListener('pointercancel',e=>{if(e.target!==cv&&ptrs.has(e.pointerId))pup(e)},true);
addEventListener('touchend',e=>{if(!e.touches.length&&ptrs.size){const g=G;setTimeout(()=>{if(ptrs.size&&G===g){ptrs.clear();pinch=null;if(G){clearTimeout(G.lp);G=null}}},60)}},{passive:true,capture:true});
addEventListener('blur',()=>{ptrs.clear();pinch=null;if(G){clearTimeout(G.lp);G=null}});document.addEventListener('visibilitychange',()=>{if(document.hidden){ptrs.clear();pinch=null;if(G){clearTimeout(G.lp);G=null}}});
cv.addEventListener('wheel',e=>{e.preventDefault();CM.zg=clamp((CM.zg||cam.d)/Math.pow(e.deltaY<0?1.12:.89,SET.zs/100),230,dMax())},{passive:false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('contextmenu',e=>{const t=e.target;if(!(t&&t.closest&&t.closest('input,textarea')))e.preventDefault()},true);
document.addEventListener('selectstart',e=>{const t=e.target;if(!(t&&t.closest&&t.closest('input,textarea')))e.preventDefault()},true);
document.addEventListener('dragstart',e=>e.preventDefault(),true);
// Back button: during a battle it pauses instead of leaving; closing/reloading asks first
let leaving=false;
function armBack(){try{if(!(history.state&&history.state.ks))history.pushState({ks:1},'',location.href)}catch(e){}}
addEventListener('popstate',()=>{if(!running||over)return;armBack();if($('pmenu').classList.contains('hide')){$('pause').onclick();$('ptext').textContent='Back was pressed, so the battle is paused. Resume to keep playing, or choose Main menu to leave.'}buzz(20)});
addEventListener('beforeunload',e=>{if(running&&!over&&!leaving){e.preventDefault();e.returnValue='';return''}});
cv.addEventListener('webglcontextlost',e=>e.preventDefault());
const keys={};
const ctxClick=re_=>{const b=[...tabs.querySelectorAll('button')].find(x=>re_.test((x.textContent||'').trim().toUpperCase()));if(b){b.click();return true}return false};
const wcmd=lbl=>{if(!selU().length)return false;const w=WCMDS.find(c=>c[0].replace('\n',' ').startsWith(lbl));if(!w)return false;w[2]();uiDirty=true;sfx('ui');return true};
const KCAT={z:'inf',x:'veh',c:'air',v:'nav',n:'base',m:'def'};
function kbIdle(){const L=ents.filter(e=>armyF(e)&&!e.ord&&!e.path&&!e.rte&&!e.hold);if(!L.length){toast('No idle units');return}kbIdle.i=((kbIdle.i||0)+1)%L.length;const u=L[kbIdle.i];sel=[u];placing=targeting=null;center([u]);uiDirty=true;sfx('ui')}
function kbBase(){const b=ents.find(e=>!e.dead&&e.team===0&&e.b&&e.type==='cc')||ents.find(e=>!e.dead&&e.team===0&&e.b);if(b)camGo(b.x,b.y)}
function kbSquad(i,mode){const chips=$('chips').querySelectorAll('button.sq'),b=chips[i];if(!b)return;
 if(mode==='save'){const us=selU();if(!us.length){toast('Select units first');return}squads[i]=us.map(u=>u.id);litSq.clear();litSq.add(i);toast('Squad '+(i+1)+' saved');uiDirty=true;sfx('ok');return}
 if(mode==='add'){const add=sqLive(i);if(!add.length)return;sel=[...new Set(selU().concat(add))];uiDirty=true;sfx('ui');return}
 sqTap(i)}
addEventListener('keydown',e=>{const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;const k=e.key.toLowerCase();keys[k]=1;
 if(e.key==='Escape'){if(trayOpen){trayOpen=null;uiDirty=true;return}placing=targeting=null;amMode=false;wpMode=false;wps=[];sel=[];closeWheel();uiDirty=true;return}
 if(!running||over||e.repeat&&!/^arrow/.test(k))return;
 if(/^f[1-4]$/.test(k)){e.preventDefault();const b=$('pows').querySelectorAll('button.pw')[+k[1]-1];if(b)b.click();return}
 if(e.ctrlKey||e.metaKey){if(/^[1-5]$/.test(k)){e.preventDefault();kbSquad(+k-1,'save')}return}
 if(/^[1-9]$/.test(e.code.replace('Digit',''))&&e.code.startsWith('Digit')){const n=+e.code.slice(5);if(trayOpen&&trayOpen!=='types'){const c=tray.querySelectorAll('.card')[n-1];if(c)c.click();return}if(n<=5)kbSquad(n-1,e.shiftKey?'add':'sel');return}
 if(KCAT[k]){const b=catBtn[KCAT[k]];if(b)b.click();return}
 switch(k){
  case'q':{const b=$('chips').querySelector('button.chip');if(b)b.click();break}
  case'tab':e.preventDefault();kbIdle();break;
  case'a':if(wcmd('ATTACK'))toast('Attack Move: click the target area');break;
  case's':wcmd('STOP');break;
  case'g':ctxClick(/^GUARD/)||wcmd('GUARD');break;
  case'e':wcmd('SCATTER');break;
  case'w':ctxClick(/^WAYPOINT/);break;
  case'enter':ctxClick(/^GO\b/);break;
  case'f':ctxClick(/^(ALERT|FOCUS|MIXED)/);break;
  case't':if(selU().length)typesTog();break;
  case'r':ctxClick(/^REPAIR/);break;
  case'b':ctxClick(/^(BRIDGE|RETRACT)/);break;
  case'delete':ctxClick(/^(SELL|CONFIRM)/);break;
  case' ':e.preventDefault();if(alertB.style.display!=='none')alertB.click();break;
  case'h':kbBase();break;
  case'p':$('pause').click();break;
  case'+':case'=':setSpeed(2);break;
  case'-':case'_':setSpeed(1);break}});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0});
const KTIP=[[/^WAYPOINT/,'W'],[/^GO\b/,'Enter'],[/^(ALERT|FOCUS|MIXED)/,'F'],[/^STOP/,'S'],[/^GUARD/,'G'],[/^TYPES/,'T'],[/^REPAIR/,'R'],[/^(BRIDGE|RETRACT)/,'B'],[/^(SELL|CONFIRM)/,'Delete']],KCATN={inf:'Z',veh:'X',air:'C',nav:'V',base:'N',def:'M'};
let ktipQ=0;function fitCards(){for(const b of tray.querySelectorAll('.card b')){if(b.dataset.fit===b.textContent)continue;b.style.fontSize='';b.style.overflow='hidden';let fs=parseFloat(getComputedStyle(b).fontSize)||9.5;while(b.scrollWidth>b.clientWidth+1&&fs>6.5){fs-=.5;b.style.fontSize=fs+'px'}b.dataset.fit=b.textContent}}
function kbTips(){ktipQ=0;fitCards();if(!matchMedia('(hover:hover)').matches||SET.hint==='0')return;
 for(const b of tabs.querySelectorAll('button')){const t=(b.textContent||'').trim().toUpperCase(),m=KTIP.find(q=>q[0].test(t));b.title=m?t.split('\n')[0]+'  ['+m[1]+']':t}
 for(const c of CATS)if(catBtn[c.k])catBtn[c.k].title=c.n+'  ['+KCATN[c.k]+']';
 tray.querySelectorAll('.card').forEach((c,i)=>{if(i<9)c.title=(c.textContent||'').trim()+'  ['+(i+1)+']'});
 const ch=$('chips').querySelectorAll('button');ch.forEach(b=>{if(b.classList.contains('sq')){const n=b.querySelector('.sqn');if(n)b.title='Squad '+n.textContent+'  ['+n.textContent+' · Ctrl+'+n.textContent+' to save · Shift+'+n.textContent+' to add]'}});if(ch[0])ch[0].title='Select army  [Q]';
 $('pows').querySelectorAll('button.pw').forEach((b,i)=>b.title=(b.textContent||'').trim()+'  [F'+(i+1)+']');alertB.title='Jump to alert  [Space]';$('pause').title='Pause  [P]';$('spd').title='Game speed  [+ / -]'}
new MutationObserver(()=>{if(!ktipQ)ktipQ=requestAnimationFrame(kbTips)}).observe(document.body,{childList:true,subtree:true});
function mmGo(e){camHalt();const r=mm.getBoundingClientRect();cam.x=(e.clientX-r.left)/r.width*WORLD;cam.y=(e.clientY-r.top)/r.height*WORLD;clampCam()}
// waypoint mode: a tap on the minimap drops a waypoint there instead of moving the view
function mmWaypoint(e){const r=mm.getBoundingClientRect(),wx=clamp((e.clientX-r.left)/r.width*WORLD,8,WORLD-8),wy=clamp((e.clientY-r.top)/r.height*WORLD,8,WORLD-8),L=wps[wps.length-1];
 if(L&&L.k==='fol'){toast('FOLLOW ends the route · press GO');return}wps.push({k:'pt',x:wx,y:wy});addFx({k:'ring',x:wx,y:wy,t:0,life:.4,c:'#ffd24a'});sfx('ui');buzz(8);uiDirty=true}
let mmDown=false,mmH=null;const mmBig=document.createElement('canvas');mmBig.id='mmBig';document.body.appendChild(mmBig);const mbx=mmBig.getContext('2d');
function layoutHud(){const P=$('pows');mm.style.width=mm.style.height='';const m=mm.getBoundingClientRect();if(!m.height)return;/* room for all four powers, also while some are still hidden, so the minimap never changes size */const s_=Math.round(clamp(m.bottom-(parseFloat(getComputedStyle(P).top)+159+8),96,Math.min(W*.32,240))*({s:.52,m:.67,l:1}[SET.mms]||.67));mm.style.width=mm.style.height=s_+'px';ctxEl.style.right=(W-m.right+s_+10)+'px';$('cmp').style.bottom=(H-m.bottom+s_+8)+'px';if(trayOpen)posTray()}
function mmBigRect(){const m=mm.getBoundingClientRect(),tb=$('top').getBoundingClientRect().bottom+6,s_=Math.round(Math.max(m.width,Math.min(m.bottom-tb,m.right-8,W*.62)));return{x:Math.round(m.right-s_),y:Math.round(m.bottom-s_),s:s_}}
function mmBigOpen(){const r=mmBigRect(),d=Math.min(window.devicePixelRatio||1,2);mmBig.width=r.s*d;mmBig.height=r.s*d;Object.assign(mmBig.style,{left:r.x+'px',top:r.y+'px',width:r.s+'px',height:r.s+'px',display:'block'});mmH.big=r;buzz(20);sfx('ui');mmBigAt({clientX:mmH.lx??mmH.x,clientY:mmH.ly??mmH.y});mmBigDraw()}
function mmBigDraw(){if(!mmH||!mmH.big)return;const r=mmH.big,d=mmBig.width/r.s,S=mmBig.width;mbx.fillStyle='#05090b';mbx.fillRect(0,0,S,S);mbx.imageSmoothingEnabled=false;mbx.drawImage(mm,0,0,S,S);const us=selU();let cx=0,cy=0;for(const u of us){cx+=u.x;cy+=u.y}cx/=us.length||1;cy/=us.length||1;
 mbx.fillStyle='#7cf08a';for(const u of us){mbx.beginPath();mbx.arc(u.x/WORLD*S,u.y/WORLD*S,3*d,0,TAU);mbx.fill()}
 if(mmH.wx!==undefined){const fx_=mmH.wx/WORLD*S,fy=mmH.wy/WORLD*S;mbx.strokeStyle='rgba(124,240,138,.9)';mbx.lineWidth=2*d;mbx.setLineDash([6*d,5*d]);mbx.beginPath();mbx.moveTo(cx/WORLD*S,cy/WORLD*S);mbx.lineTo(fx_,fy);mbx.stroke();mbx.setLineDash([]);
  mbx.strokeStyle='#fff';mbx.lineWidth=2*d;mbx.beginPath();mbx.arc(fx_,fy,9*d,0,TAU);mbx.moveTo(fx_-15*d,fy);mbx.lineTo(fx_-5*d,fy);mbx.moveTo(fx_+5*d,fy);mbx.lineTo(fx_+15*d,fy);mbx.moveTo(fx_,fy-15*d);mbx.lineTo(fx_,fy-5*d);mbx.moveTo(fx_,fy+5*d);mbx.lineTo(fx_,fy+15*d);mbx.stroke()}
 mbx.fillStyle='rgba(6,12,10,.8)';mbx.fillRect(0,0,S,22*d);mbx.fillStyle='#bff7c9';mbx.font=`700 ${12*d}px sans-serif`;mbx.textAlign='center';mbx.fillText(mmH.wx===undefined?'Slide to the destination, release to move':'Release to send '+us.length+' unit'+(us.length>1?'s':''),S/2,15*d);requestAnimationFrame(mmBigDraw)}
function mmBigAt(e){const r=mmH.big,fx_=(e.clientX-r.x)/r.s,fy=(e.clientY-r.y)/r.s;if(fx_<0||fy<0||fx_>1||fy>1){mmH.wx=mmH.wy=undefined;return}mmH.wx=fx_*WORLD;mmH.wy=fy*WORLD}
mm.addEventListener('pointerdown',e=>{mmDown=true;try{mm.setPointerCapture(e.pointerId)}catch(_){}
 if(selU().length&&running){mmH={x:e.clientX,y:e.clientY,moved:false,big:null,ev:e};mmH.t=setTimeout(()=>{if(mmH&&!mmH.moved)mmBigOpen()},330)}else{mmH=null;mmGo(e)}});
mm.addEventListener('pointermove',e=>{if(!mmDown)return;if(mmH){mmH.lx=e.clientX;mmH.ly=e.clientY;if(mmH.big){mmBigAt(e);return}if(!mmH.moved&&hyp(e.clientX-mmH.x,e.clientY-mmH.y)>6){mmH.moved=true;clearTimeout(mmH.t)}if(mmH.moved)mmGo(e);return}mmGo(e)});
function mmUp(e,cancel){mmDown=false;if(!mmH)return;clearTimeout(mmH.t);const H_=mmH;mmH=null;mmBig.style.display='none';
 if(H_.big){if(!cancel&&H_.wx!==undefined){const us=selU();if(us.length){cmdMove(us,clamp(H_.wx,8,WORLD-8),clamp(H_.wy,8,WORLD-8),amMode);addFx({k:'ring',x:H_.wx,y:H_.wy,t:0,life:.5,c:amMode?'#ff9a3a':'#7dffa8'});toast(us.length+' unit'+(us.length>1?'s':'')+' moving');sfx('ui');buzz(15);if(amMode){amMode=false;uiDirty=true}}}return}
 if(!H_.moved&&!cancel){if(gaMode){const r=mm.getBoundingClientRect();gaTap(clamp((e.clientX-r.left)/r.width*WORLD,20,WORLD-20),clamp((e.clientY-r.top)/r.height*WORLD,20,WORLD-20))}else if(lzMode){const r=mm.getBoundingClientRect();lzTap(clamp((e.clientX-r.left)/r.width*WORLD,20,WORLD-20),clamp((e.clientY-r.top)/r.height*WORLD,20,WORLD-20))}else if(wpMode&&selU().length)mmWaypoint(e);else mmGo(e)}}
mm.addEventListener('pointerup',e=>mmUp(e));mm.addEventListener('pointercancel',e=>mmUp(e,true));
function resize(){dpr=Math.min(window.devicePixelRatio||1,2);W=innerWidth;H=innerHeight;hudC.width=Math.round(W*dpr);hudC.height=Math.round(H*dpr);CAMR.aspect=W/H;CAMR.updateProjectionMatrix();setGfx(gfx);layoutHud();if(running){clampCam();uiDirty=true}else camUpdate()}
addEventListener('resize',resize);resize();

