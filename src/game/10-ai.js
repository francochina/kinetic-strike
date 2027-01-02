/* ---------- AI ---------- */
// Build orders. Normal/Easy use WANT, Hard/Vicious use WANT_V (more defence, earlier airfield).
const WANT=[['pp',1],['bk',1],['wf',1],['gt',1],['pp',2],['ny',1],['af',1],['sam',1],['pp',3],['tc',1],['sfc',1],['rd',1],['cb',1],['pp',4],['rl',1],['gt',2],['pp',5],['sam',2],['gt',3],['cb',2],['pp',6]];
const WANT_V=[['pp',1],['bk',1],['wf',1],['pp',2],['gt',1],['af',1],['sam',1],['pp',3],['ny',1],['tc',1],['gt',2],['rd',1],['gt',3],['sam',2],['sfc',1],['pp',4],['af',2],['cb',1],['rl',1],['gt',4],['sam',3],['pp',5],['rdr',1],['gt',5],['rl',2],['cb',2],['pp',6],['sam',4],['gt',6],['pp',7]];
// no land route to any enemy: navy and air come first, plus a bridge layer
const WANT_ISL=[['pp',1],['bk',1],['wf',1],['pp',2],['ny',1],['af',1],['gt',1],['sam',1],['pp',3],['tc',1],['af',2],['ny',2],['rd',1],['sam',2],['pp',4],['cb',1],['gt',2],['rl',1],['pp',5],['sam',3],['cb',2],['pp',6]];
function aiVicious(AI,army){const T=AI.T;
 // infantry ride in APCs; APCs drop them off close to the target or when hit hard
 for(const A of army){if(A.type!=='apc'||!A.cargoU)continue;
  if(A.cargoU.length&&A.ord&&A.ord.t==='amove'&&(hyp(A.ord.x-A.x,A.ord.y-A.y)<360||A.hp<A.max*.5||A.tgt))unload(A);
  else if(!A.ord&&A.cargoU.length<A.d.cap){let free=A.d.cap-A.cargoU.length;/* four of one kind bring out their weapon, so fill up with the kind there is most of */
   const C=army.filter(u=>u.d.arm==='inf'&&!u.ord&&!u.d.cyb&&!u.aiRole&&hyp(u.x-A.x,u.y-A.y)<=320),N=apcCount(A);for(const u of C)N[u.type]=(N[u.type]||0)+1;let k=null;for(const t in N)if(D[t].range>0&&(!k||N[t]>N[k]))k=t;
   for(const own of[true,false])for(const u of C){if(free<=0)break;if((u.type===k)!==own)continue;order(u,{t:'load',id:A.id});free--}}}
 // aircraft hunt as a pack: artillery, trucks, power and production, away from known air defence
 if(time>AI.airT){const air=army.filter(u=>u.d.air&&!u.d.kami&&!u.ord&&!u.rtb&&!u.d.cdr);if(air.length>=3){const aa=aiKnownEnts(AI,q=>isAA(q));const AAo=e=>{let n=0;for(const q of aa){const R=(q.d.w2&&q.d.w2.aa?q.d.w2.range:q.d.range)||200;if(hyp(q.x-e.x,q.y-e.y)<R+70)n+=q.b?2:1}return n};
   let best=null,bs=-1e9;for(const e of aiKnownEnts(AI,e=>!conc(e)&&!e.d.sub&&!e.d.air)){const v=e.type==='mlrs'||e.type==='cg'?9:e.d.truck?7:e.type==='pp'?7:e.type==='rl'||e.type==='af'||e.type==='sc'?6:e.type==='mbt'?5:e.b?3:2;const sc=v*10-AAo(e)*14;if(sc>bs){bs=sc;best=e}}
   if(best&&bs>-40){cmdRoute(air,[{x:best.x,y:best.y}],true);for(const u of air){u.aiTg={x:best.x,y:best.y,id:best.id};u.aiWp=0}AI.airT=time+20}else AI.airT=time+8}}
 // keep one APC for every four infantry so they can ride to the fight
 {const inf=army.filter(u=>u.d.arm==='inf'&&!u.d.cyb).length,apcs=army.filter(u=>u.type==='apc').length+ents.filter(b=>!b.dead&&b.team===T&&b.type==='wf').reduce((n,b)=>n+b.queue.filter(k=>k==='apc').length,0),tm=teams[T];
  if(inf>=4&&apcs<Math.min(4,inf/4)&&tm.money>=D.apc.cost+400){const wf=ents.find(b=>!b.dead&&b.team===T&&b.type==='wf'&&b.done&&b.queue.length<2);if(wf){tm.money-=D.apc.cost;wf.queue.push('apc')}}}}
const UW={f47:1.2,mor:1,snp:.7,tlt:0,med:.5,cyb:.8,sdr:0,rdog:1.2,stinger:.6,d9:0,mbr:0,sf:.9,dcs:1.2,eng:.3,apc:1,rifle:2,atgm:2,fpv:1.3,scout:.8,ifv:3,mbt:3,shorad:1,mlrs:1.5,loiter:1.2,ucav:2,heli:2,pb:2,aav:1,ffg:1.6,ddg:2,ss:1.2,cg:1.2,truck:0};
const AIF=[];  // per team: true when its AI picks targets carefully (Hard and Vicious)
const isAA=q=>q.d.wt==='aa'||q.d.laser||(q.d.w2&&q.d.w2.aa)||q.type==='ifv'||q.type==='heli'||q.type==='shorad'||q.type==='stinger'||q.type==='sam';

// the AI only knows what its own units and buildings have seen, plus where each enemy started
function aiSee(AI){const T=AI.T,V=AI.vis||(AI.vis=new Uint8Array(NT));V.fill(0);
 for(const e of ents){if(e.dead||e.team!==T||e.pile)continue;const r=Math.ceil(e.d.sight||6)+(e.b?1:0),cx=tile(e.x),cy=tile(e.y),r2=r*r;for(let dy=-r;dy<=r;dy++){const y=cy+dy;if(y<0||y>=MH)continue;for(let dx=-r;dx<=r;dx++){const x=cx+dx;if(x<0||x>=MW||dx*dx+dy*dy>r2)continue;V[y*MW+x]=1}}}
 const K=AI.known;for(const e of ents){if(e.dead||e.pile||!foe(T,e.team))continue;if(!V[tile(e.y)*MW+tile(e.x)]||hidden(e,T))continue;K.set(e.id,{id:e.id,x:e.x,y:e.y,b:!!e.b,type:e.type,team:e.team,t:time})}
 for(const[id,k]of K){const e=byId.get(id);if(!e||e.dead){if(!k.b||V[tile(k.y)*MW+tile(k.x)]||!e)K.delete(id);continue}if(!k.b&&time-k.t>25)K.delete(id)}}
const aiKnownEnts=(AI,f)=>{const L=[];for(const k of AI.known.values()){const e=byId.get(k.id);if(!e||e.dead)continue;/* a hidden unit (submarine, camouflage) counts where it was last seen, not where it is */const q=hidden(e,AI.T)?Object.create(e,{x:{value:k.x},y:{value:k.y}}):e;if(!f||f(q,k))L.push(q)}return L};
function aiReach(AI){const T=AI.T,tm=teams[T],R=AI.reach||(AI.reach=new Uint8Array(NT));R.fill(0);const s=tile(tm.cy)*MW+tile(tm.cx);
 const q=aiReach.q&&aiReach.q.length>=NT?aiReach.q:(aiReach.q=new Int32Array(NT));let n=0;q[n++]=s;R[s]=1;
 while(n){const i=q[--n],x=i%MW,y=(i/MW)|0;
  if(x+1<MW){const j=i+1;if(!R[j]&&PASS_V[terr[j]]){R[j]=1;q[n++]=j}}
  if(x>0){const j=i-1;if(!R[j]&&PASS_V[terr[j]]){R[j]=1;q[n++]=j}}
  if(y+1<MH){const j=i+MW;if(!R[j]&&PASS_V[terr[j]]){R[j]=1;q[n++]=j}}
  if(y>0){const j=i-MW;if(!R[j]&&PASS_V[terr[j]]){R[j]=1;q[n++]=j}}}
 AI.land=teams.some((t,i)=>i!==T&&foe(T,i)&&t.blds&&R[tile(t.cy)*MW+tile(t.cx)]);AI.reachT=time}
const reachable=(AI,x,y)=>!!(AI.reach&&AI.reach[tile(y)*MW+tile(x)]);
// pick the most valuable known target that is weakest defended
function aiBestTarget(AI,ax,ay){let best=null,bs=-1e9;const VAL={pp:6,wf:5,af:5,tc:5,rl:5,sc:5,bk:3,ny:3,rd:3,cc:4,sfc:3,stc:4};
 for(const e of aiKnownEnts(AI,e=>e.b&&!conc(e))){if(!AI.land&&!e.d.coastal&&!nearSea(e)&&AI.navy)continue;let def=0;for(const q of ents){if(q.dead||q.team!==e.team||q.pile||!(q.d.range>0)||q.d.air)continue;if(hyp(q.x-e.x,q.y-e.y)<420)def+=q.b?3:1}
  const sc=(VAL[e.type]||1)*10-def*4-hyp(e.x-ax,e.y-ay)/250;if(sc>bs){bs=sc;best=e}}return best}
function aiSpot(T,type,near){const AI=teams[T].ai,tm=teams[T],base=nearestOf({x:tm.cx,y:tm.cy},e=>e.b&&e.team===T&&e.type==='cc')||nearestOf({x:tm.cx,y:tm.cy},e=>e.b&&e.team===T);if(!base)return null;const m=D[type].coastal?0:1,RR=D[type].coastal?64:22,spread=AI&&AI.diff>1&&!D[type].coastal;
 const ox=near?tile(near.x):base.tx,oy=near?tile(near.y):base.ty,gap=(tx,ty)=>{const d=D[type];for(const e of ents){if(e.dead||!e.b||e.team!==T||e.d.gar)continue;const gx=Math.max(e.tx-(tx+d.w),tx-(e.tx+e.d.w),0),gy=Math.max(e.ty-(ty+d.h),ty-(e.ty+e.d.h),0);if(Math.max(gx,gy)<2)return false}return true};
 const ex=tm.dx||1,ey=tm.dy||1;
 for(let r=near?0:2;r<=(near?7:RR);r++){const c=[];for(let dy=-r;dy<=r+2;dy++)for(let dx=-r;dx<=r+2;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))<r)continue;const tx=ox+dx,ty=oy+dy;if(canPlace(T,type,tx,ty,m)&&(!spread||gap(tx,ty)))c.push([tx,ty])}
  if(c.length){if(near)return c.sort((a,b)=>hyp(a[0]-ox,a[1]-oy)-hyp(b[0]-ox,b[1]-oy))[0];
   if(D[type].range){c.sort((a,b)=>((b[0]-ox)*ex+(b[1]-oy)*ey)-((a[0]-ox)*ex+(a[1]-oy)*ey));return c[(rnd()*Math.min(3,c.length))|0]}return c[(rnd()*c.length)|0]}}return null}
const nearSea=e=>seaD[tile(e.y)*MW+tile(e.x)]<=8;
// enemy start areas, known from the outset (the same as for the player)
const aiStarts=T=>teams.filter((t,i)=>i!==T&&foe(T,i)&&t.blds).map(t=>({x:t.cx,y:t.cy,team:t.i}));
/* economy: hubs next to supply, trucks and drones spread over several piles */
function aiEconomy(AI,cnt,trucks,drones){const T=AI.T,tm=teams[T],diff=AI.diff,hubs=ents.filter(b=>!b.dead&&b.team===T&&(b.type==='sc'||b.type==='cc')&&b.done);if(!hubs.length)return;
 const piles=ents.filter(p=>!p.dead&&p.pile&&p.amt>200),served=piles.filter(p=>hubs.some(h=>hyp(h.x-p.x,h.y-p.y)<TS*11)),haulers=ents.filter(u=>!u.dead&&u.team===T&&u.d.truck);
 const want=Math.min(diff>2?16:diff>1?11:diff>0?7:5,Math.max(4,served.length*(diff>2?4:3)+(diff>2?3:1)));AI.wantH=want;
 // rebalance: send idle or crowded haulers to the least busy served pile, safe ones first
 if(time>(AI.balT||0)){AI.balT=time+6;const load=new Map(served.map(p=>[p.id,0]));for(const u of haulers)if(u.ord&&u.ord.t==='harv'&&load.has(u.ord.pile))load.set(u.ord.pile,load.get(u.ord.pile)+1);
  const danger=p=>aiKnownEnts(AI,e=>!e.b&&e.d.ag&&hyp(e.x-p.x,e.y-p.y)<420).length;
  for(const u of haulers){const cur=u.ord&&u.ord.t==='harv'?u.ord.pile:null;if(!u.d.sdr){/* haulers share out the piles themselves */if(cur===null&&!u.rx){const p=haulPile(u);if(p)order(u,{t:'harv',pile:p.id})}continue}if(cur!==null&&load.has(cur)&&load.get(cur)<=(diff>1?3:4))continue;if(u.st==='load'||u.st==='unload')continue;
   let best=null,bs=1e9;for(const p of served){const sc=load.get(p.id)*500+hyp(p.x-u.x,p.y-u.y)*.2+(diff>1?danger(p)*900:0);if(sc<bs){bs=sc;best=p}}
   if(best&&best.id!==cur){if(cur!==null&&load.has(cur))load.set(cur,load.get(cur)-1);load.set(best.id,load.get(best.id)+1);order(u,{t:'harv',pile:best.id})}}}
 // more haulers: Hard and Vicious mix in supply drones
 const scs=ents.filter(b=>!b.dead&&b.team===T&&b.type==='sc'&&b.done&&b.queue.length<2);let q=0;for(const b of ents)if(!b.dead&&b.team===T&&b.type==='sc')q+=b.queue.filter(k=>D[k].truck).length;
 if(scs.length&&trucks+drones+q<want){const k=diff>1&&tm.has.tc&&drones<(trucks+drones)*(diff>2?.45:.3)?'sdr':'truck';if(tm.money>=D[k].cost){const b=scs.sort((a,c)=>a.queue.length-c.queue.length)[0];tm.money-=D[k].cost;b.queue.push(k)}}
 // a new hub next to the nearest unserved supply (Hard and Vicious expand early)
 if(diff>0&&!AI.expT)AI.expT=diff>2?100:diff>1?160:300;
 if(diff>0&&time>AI.expT&&tm.money>=D.sc.cost+(diff>2?200:600)&&!ents.some(b=>!b.dead&&b.team===T&&b.b&&!b.done)){const un=piles.filter(p=>!served.includes(p)&&(!AI.reach||reachable(AI,p.x,p.y)||diff<2)&&!aiKnownEnts(AI,e=>e.b&&hyp(e.x-p.x,e.y-p.y)<TS*16).length);
  if(!un.length){AI.expT=time+60;AI.expNone=1;return}AI.expNone=0;un.sort((a,b)=>hyp(a.x-tm.cx,a.y-tm.cy)-hyp(b.x-tm.cx,b.y-tm.cy));const p=un[0];const s=aiSpot(T,'sc',p);
  if(s){tm.money-=D.sc.cost;placeB(T,'sc',s[0],s[1]);AI.expT=time+(diff>2?110:200)}
  else{// creep toward it: a tower or reactor at the edge of the build zone, closest to the pile
   const k=tm.money>=D.gt.cost+D.sc.cost?'gt':'pp';let best=null,bd=1e9;const R=10;for(let dy=-R;dy<=R;dy+=1)for(let dx=-R;dx<=R;dx+=1){const tx=tile(p.x)+dx*2,ty=tile(p.y)+dy*2;if(tx<0||ty<0||tx>=MW||ty>=MH)continue;if(!canPlace(T,k,tx,ty,1))continue;const d=hyp(tx-tile(p.x),ty-tile(p.y));if(d<bd){bd=d;best=[tx,ty]}}
   const curD=Math.min(...ents.filter(b=>!b.dead&&b.team===T&&b.b).map(b=>hyp(b.x-p.x,b.y-p.y)/TS));if(best&&bd<curD-2&&tm.money>=D[k].cost){tm.money-=D[k].cost;placeB(T,k,best[0],best[1]);AI.expT=time+25}else AI.expT=time+50}}}
/* garrisons: Normal puts the odd soldier in a house, Hard and Vicious fill houses on the routes into their base */
function aiGarrison(AI,army){const T=AI.T,diff=AI.diff;if(diff<1||!HOUSES||!HOUSES.length||time<(AI.garT||0))return;AI.garT=time+(diff>1?12:45);const tm=teams[T],en=aiStarts(T);if(!en.length)return;
 const onRoute=H=>{const hx=H.cx,hy=H.cy;let best=1e9;for(const s of en){const vx=s.x-tm.cx,vy=s.y-tm.cy,L=hyp(vx,vy)||1,t=((hx-tm.cx)*vx+(hy-tm.cy)*vy)/(L*L);if(t<.05||t>.6)continue;const px=tm.cx+vx*t,py=tm.cy+vy*t;best=Math.min(best,hyp(hx-px,hy-py))}return best};
 const maxH=diff>2?5:diff>1?3:1,per=diff>1?99:1;const cand=[];HOUSES.forEach((H,hi)=>{if(H.dead)return;const g=H.ent&&byId.get(H.ent);if(g&&!g.dead&&g.team!==T)return;const dB=hyp(H.cx-tm.cx,H.cy-tm.cy);if(dB>TS*(diff>1?40:14))return;
  const r=diff>1?onRoute(H):dB/4;if(r<TS*(diff>1?9:6))cand.push({hi,H,g,r})});
 cand.sort((a,b)=>a.r-b.r);for(const c of cand.slice(0,maxH)){let g=c.g&&!c.g.dead?c.g:null;const have=g?g.cargoU.length+ents.filter(x=>!x.dead&&x.ord&&x.ord.t==='load'&&x.ord.id===g.id).length:0,cap=g?Math.min(per,g.d.cap):Math.min(per,4);if(have>=cap)continue;
  const free=army.filter(u=>u.d.arm==='inf'&&!u.d.cyb&&!u.d.eng&&!u.d.medic&&!u.ord&&!u.aiTg&&!u.aiRole&&u.type!=='med').sort((a,b)=>hyp(a.x-c.H.cx,a.y-c.H.cy)-hyp(b.x-c.H.cx,b.y-c.H.cy));if(!free.length)return;
  if(!g){g=garMake(c.hi,T)}let n=cap-have;for(const u of free){if(n<=0)break;u.aiRole='gar';order(u,{t:'load',id:g.id});n--}}}
/* spread idle units in a loose screen in front of the base instead of a clump */
function aiSpread(AI,army){if(AI.diff<2||time<(AI.sprT||0))return;AI.sprT=time+3;const T=AI.T,tm=teams[T],B=blk;
 for(const u of army){if(u.ord||u.tgt||u.aiTg||u.aiRole||u.d.air||u.d.nav||u.rtb)continue;let crowd=0;for(const q of army)if(q!==u&&hyp(q.x-u.x,q.y-u.y)<46)crowd++;if(crowd<2)continue;
  for(let k=0;k<12;k++){const a=Math.atan2(tm.dy,tm.dx)+(rnd()-.5)*2.2,r=TS*(5+rnd()*6),x=tm.cx+Math.cos(a)*r,y=tm.cy+Math.sin(a)*r;if(x<20||y<20||x>WORLD-20||y>WORLD-20)continue;const i=tile(y)*MW+tile(x);if(B[i]||!PASS_V[terr[i]])continue;
   if(army.some(q=>q!==u&&hyp((q.ord?q.ord.x:q.x)-x,(q.ord?q.ord.y:q.y)-y)<64))continue;order(u,{t:'move',x,y});break}}}
/* production mix: counter what has been seen of the enemy, plus an air quota */
function aiMix(AI,army){const k={inf:0,veh:0,air:0,nav:0,heavy:0};for(const e of aiKnownEnts(AI,e=>!e.b)){const c=e.d.air?'air':e.d.nav?'nav':e.d.arm==='inf'?'inf':'veh';k[c]++;if(e.d.arm==='heavy')k.heavy++}
 const tot=k.inf+k.veh+k.air+k.nav||1,own={air:0,all:0};for(const u of army){own.all++;if(u.d.air)own.air++}return{f:{inf:k.inf/tot,veh:k.veh/tot,air:k.air/tot,heavy:k.heavy/tot,nav:k.nav/tot},air:own.all?own.air/own.all:0}}
function aiWeight(AI,k,mix,army){if(k==='lhd')return 0;const diff=AI.diff,f=mix.f;let w=UW[k]||1;if(diff<2)return w;const s=diff>2?1:.5;
 if(f.veh>.35){if(k==='atgm')w*=1+1.5*s;if(k==='mbt')w*=1+.6*s;if(k==='ucav'||k==='heli')w*=1+.5*s}
 if(f.heavy>.25&&(k==='atgm'||k==='ucav'))w*=1+.8*s;
 if(f.inf>.4){if(k==='ifv'||k==='rdog')w*=1+.7*s;if(k==='mlrs')w*=1+.5*s;if(k==='cyb')w*=1+.6*s}
 if(f.air>.08){if(k==='shorad')w*=1+3*s;if(k==='stinger')w*=1+2*s;if(k==='ifv')w*=1+.4*s}
 const quota=diff>2?.32:.16;if(D[k].air&&!D[k].kami){w*=mix.air<quota?(diff>2?3:1.8):.4}
 if(!AI.land){if(D[k].air)w*=2.2;else if(D[k].nav)w*=2;else if(k!=='mbr'&&!D[k].truck)w*=.35}
 if(k==='rifle'&&army.filter(u=>u.type==='rifle').length>8)w*=.3;return w}
/* waves: scouting, feints, flanking and raids */
function aiWaypoint(AI,from,tg,side){const vx=tg.x-from.x,vy=tg.y-from.y,L=hyp(vx,vy)||1,nx=-vy/L,ny=vx/L,R=Math.min(900,L*.45);
 for(const sg of[side,-side]){const x=clamp(tg.x-vx/L*R*.55+nx*R*sg,40,WORLD-40),y=clamp(tg.y-vy/L*R*.55+ny*R*sg,40,WORLD-40);if(reachable(AI,x,y)&&!blk[tile(y)*MW+tile(x)])return{x,y}}return null}
function aiSend(AI,us,tg,via){us.forEach((u,i)=>{const ox=(i%5-2)*34,oy=((i/5|0)-1)*34;u.aiTg={x:tg.x+ox,y:tg.y+oy,id:tg.id};if(via&&!u.d.air){u.aiWp=1;order(u,{t:'move',x:via.x+ox,y:via.y+oy})}else{u.aiWp=0;order(u,{t:'amove',x:tg.x+ox,y:tg.y+oy})}})}
function aiFollow(AI,army){for(const u of army){if(!u.aiTg)continue;const t=u.aiTg;if(u.aiWp&&!u.ord){u.aiWp=0;order(u,{t:'amove',x:t.x,y:t.y})}else if(!u.aiWp&&!u.ord&&!u.tgt){const e=t.id&&byId.get(t.id);if(e&&!e.dead&&!hidden(e,AI.T))order(u,{t:'amove',x:e.x,y:e.y});else u.aiTg=null}}}
function aiScout(AI,army){if(AI.diff<1||time<(AI.scoutT||0))return;AI.scoutT=time+(AI.diff>2?110:AI.diff>1?160:260);const en=aiStarts(AI.T);if(!en.length)return;
 let s=army.find(u=>u.aiRole==='scout'&&!u.dead);if(!s){s=army.filter(u=>(u.type==='scout'||u.type==='rdog'||u.type==='rifle'||u.type==='heli')&&!u.ord&&!u.aiRole&&!u.aiTg).sort((a,b)=>b.d.spd-a.d.spd)[0];if(!s)return;s.aiRole='scout'}
 const t=en[(rnd()*en.length)|0],a=rnd()*TAU,r=TS*(6+rnd()*8);order(s,{t:'move',x:clamp(t.x+Math.cos(a)*r,30,WORLD-30),y:clamp(t.y+Math.sin(a)*r,30,WORLD-30)})}
function aiRaid(AI,army){if(AI.diff<2||time<(AI.raidT||0)||time<AI.first-30)return;AI.raidT=time+(AI.diff>2?55:100);
 const tgs=aiKnownEnts(AI,e=>!e.dead&&(e.d.truck&&!e.d.air||e.type==='pp'||e.type==='sc')&&!conc(e));if(!tgs.length)return;
 const fast=army.filter(u=>(u.type==='scout'||u.type==='rdog'||u.type==='heli'||u.type==='ifv'||u.type==='fpv')&&!u.ord&&!u.aiTg&&!u.aiRole&&u.hp>u.max*.7).slice(0,AI.diff>2?5:3);if(fast.length<2)return;
 let cx=0,cy=0;for(const u of fast){cx+=u.x;cy+=u.y}cx/=fast.length;cy/=fast.length;
 const tg=tgs.map(e=>({e,s:(e.d.truck?6:e.type==='pp'?7:5)*100-hyp(e.x-cx,e.y-cy)/6-aiKnownEnts(AI,q=>!q.b&&q.d.ag&&hyp(q.x-e.x,q.y-e.y)<350).length*120})).sort((a,b)=>b.s-a.s)[0];
 if(!tg||tg.s<0)return;if(!fast.some(u=>u.d.air)&&!reachable(AI,tg.e.x,tg.e.y))return;for(const u of fast){u.aiRole='raid';u.aiTg={x:tg.e.x,y:tg.e.y,id:tg.e.id};order(u,{t:'atk',id:tg.e.id})}}
function aiRetreat(AI,army){if(AI.diff<2)return;const T=AI.T,tm=teams[T],rd=nearestOf({x:tm.cx,y:tm.cy},e=>e.b&&e.team===T&&e.done&&e.type==='rd'),th=AI.diff>2?.35:.28;
 for(const u of army){if(u.rtb||u.aiRole==='gar'||u.d.nav)continue;if(u.hp>u.max*th)continue;if(u.d.arm==='inf'){const md=nearestOf(u,e=>e.team===T&&e.type==='med'&&!e.dead);const p=md||{x:tm.cx,y:tm.cy};u.rtb=1;u.aiTg=null;u.aiRole=null;order(u,{t:'move',x:p.x+(rnd()-.5)*60,y:p.y+(rnd()-.5)*60});continue}
  if(u.d.air){u.rtb=1;u.aiTg=null;order(u,{t:'move',x:tm.cx+(rnd()-.5)*80,y:tm.cy+(rnd()-.5)*80});continue}if(rd){u.rtb=1;u.aiTg=null;u.aiRole=null;order(u,{t:'move',x:rd.x+(rnd()-.5)*50,y:rd.y+40+(rnd()-.5)*30})}}
 for(const u of army)if(u.rtb&&u.hp>=u.max*(u.d.arm==='inf'?.8:.95)){u.rtb=0;u.ord=null}
 for(const u of army)if(u.rtb&&u.d.arm==='inf'&&!u.ord&&time>(u.rtbT||0)){u.rtbT=time+20;if(u.hp<u.max*.8)continue;u.rtb=0}}
/* islands: plan and lay bridges toward the enemy with one or more bridge layers */
function aiBridgePlan(AI){const T=AI.T,R=AI.reach;if(!R)return null;const en=aiStarts(T);if(!en.length)return null;const tgt=en[0];
 // land the enemy can reach on foot from its base
 const E=new Uint8Array(NT),s=tile(tgt.y)*MW+tile(tgt.x),q=[s];E[s]=1;while(q.length){const i=q.pop(),x=i%MW,y=(i/MW)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=MW||yy>=MH)continue;const j=yy*MW+xx;if(E[j]||!PASS_V[terr[j]])continue;E[j]=1;q.push(j)}}
 let best=null;const LIM=30;for(let i=0;i<NT;i++){if(!R[i]||blk[i])continue;const x=i%MW,y=(i/MW)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){let n=0,xx=x+dx,yy=y+dy;while(n<=LIM&&xx>=0&&yy>=0&&xx<MW&&yy<MH&&mbWet(yy*MW+xx)){n++;xx+=dx;yy+=dy}
   if(!n||n>LIM||xx<0||yy<0||xx>=MW||yy>=MH)continue;const j=yy*MW+xx;if(!E[j])continue;const sc=n*100+hyp(x-tile(teams[T].cx),y-tile(teams[T].cy));if(!best||sc<best.sc)best={sc,x,y,dx,dy,n}}}
 return best}
/* enemy bridges within reach get shot at by a few units that have nothing better to do; a bridge layer without a bridge fetches a new one */
function aiBridgeHit(AI,army){for(const u of army)if(u.noB&&!(u.ord&&u.ord.t==='newb')&&teams[AI.T].money>MB_NEW+400){order(u,{t:'newb'});if(AI.bp){AI.bp=null;AI.bpT=time+40}}
 for(const P of MBS){if(P.st!=='up'||!foe(P.otm,AI.T))continue;let n=0;for(const u of army)if(u.ord&&u.ord.t==='atk'&&u.ord.id===P.ft.id)n++;if(n>=4)continue;const S=mbSpot(P),L=P.Ls*P.m,D_=u=>{const s=clamp((u.x-S.bx)*S.ux+(u.y-S.by)*S.uy,24,L-24);return hyp(S.bx+S.ux*s-u.x,S.by+S.uy*s-u.y)};
  for(const u of army){if(n>=4)break;if(u.tgt||u.rtb||u.aiRole==='gar'||u.d.brl||!(u.d.range>0)||u.d.minR||(u.ord&&u.ord.t!=='amove')||!canHit(u.d,P.ft)||mult(u.d.wt,P.ft)<.3||D_(u)>u.d.range+110)continue;if(!n)mbAimAt(P,u.x,u.y);order(u,{t:'atk',id:P.ft.id});n++}}}
function aiBridges(AI,army){if(AI.land||AI.diff<1)return;const T=AI.T,tm=teams[T];if(!AI.bp&&time>(AI.bpT||0)){AI.bpT=time+60;AI.bp=aiBridgePlan(AI);if(AI.bp)AI.bp.k=0}const P=AI.bp;if(!P)return;
 const need=Math.ceil(P.n/MB_MAX),have=army.filter(u=>u.d.brl),q=ents.filter(b=>!b.dead&&b.team===T&&b.type==='wf').reduce((n,b)=>n+b.queue.filter(k=>k==='mbr').length,0);
 if(have.length+q<need-P.k&&tm.money>=D.mbr.cost){const wf=ents.find(b=>!b.dead&&b.team===T&&b.type==='wf'&&b.done&&b.queue.length<2);if(wf){tm.money-=D.mbr.cost;wf.queue.unshift('mbr')}}
 const busy=have.some(u=>u.ord&&u.ord.t==='brg'||u.bdep&&u.bdep.st==='dep');if(busy)return;
 const free=have.filter(u=>!u.brg&&!u.noB);if(!free.length)return;
 // the next layer drives to the current bank (or the end of the last bridge) and lays the next stretch in a straight line
 const sx=P.x+P.dx*P.k*MB_MAX,sy=P.y+P.dy*P.k*MB_MAX;const u=free[0];u.aiRole='brl';u.x0=u.x0||u.x;const plan=planDir(u,[P.dx,P.dy],[sx,sy]);if(plan.err){AI.bp=null;AI.bpT=time+40;return}
 order(u,{t:'brg',plan});P.k++;if(P.k*MB_MAX>=P.n)AI.bpDone=time}
function aiThink(AI){const T=AI.T,diff=AI.diff,tm=teams[T],cnt={};let constructing=false,army=[],trucks=0,drones=0;
 for(const e of ents){if(e.dead||e.team!==T)continue;if(e.b){cnt[e.type]=(cnt[e.type]||0)+1;if(!e.done)constructing=true}else if(e.d.truck){if(e.d.air)drones++;else trucks++}else if(e.life===undefined)army.push(e)}
 if(time>(AI.seeT||0)){AI.seeT=time+(diff>1?.9:1.6);aiSee(AI)}if(!AI.reach||time-AI.reachT>25)aiReach(AI);
 let tq=0;const scs=[];for(const b of ents)if(!b.dead&&b.team===T&&b.type==='sc'){tq+=b.queue.filter(k=>D[k].truck).length;if(b.done)scs.push(b)}
 if(trucks+drones+tq<3&&scs.length)while(trucks+drones+tq<3&&tm.money>=D.truck.cost){const b=scs.sort((a,c)=>a.queue.length-c.queue.length)[0];tm.money-=D.truck.cost;b.queue.unshift('truck');tq++}
 const tShort=trucks+drones+tq<3;
 if(tShort&&time>(AI.sellT||0)&&tm.money<(scs.length?D.truck.cost:D.sc.cost)){const PRI={gt:0,cb:0,sam:1,rdr:2,rd:2,rl:3,tc:3,ny:3,af:3,sfc:3,wf:4,bk:4};
  const cand=ents.filter(b=>!b.dead&&b.team===T&&b.b&&b.done&&!b.d.gar&&PRI[b.type]!==undefined&&!((b.type==='bk'||b.type==='wf')&&cnt[b.type]<2&&army.length<4)).sort((a,c)=>PRI[a.type]-PRI[c.type]||a.hp/a.max-c.hp/c.max);
  const v=cand[0];if(v){tm.money+=Math.round(v.d.cost*.5*v.hp/v.max);for(const k of v.queue)tm.money+=D[k].cost;v.queue=[];kill(v);cnt[v.type]--;AI.sellT=time+6}}
 const W=!AI.land?WANT_ISL:diff>1?WANT_V:WANT;
 let next=null;if(!cnt.cc&&tm.money>=2600)next='cc';else if(!cnt.sc)next='sc';else if(tm.low&&!constructing)next='pp';else for(const[k,n]of W){if((cnt[k]||0)<n&&!(AI.skip[k]>time)&&((k!=='ny'&&k!=='cb')||HAS_SEA)){next=k;break}}
 if(next&&D[next].req&&!tm.has[D[next].req])next=D[D[next].req].req&&!tm.has[D[D[next].req].req]?D[D[next].req].req:D[next].req;
 if(next&&!constructing&&tm.money>=D[next].cost&&(!tShort||next==='sc'||tm.money>=D[next].cost+D.truck.cost*3)){const s=aiSpot(T,next);if(s){tm.money-=D[next].cost;placeB(T,next,s[0],s[1])}else AI.skip[next]=time+45}
 aiEconomy(AI,cnt,trucks,drones);
 for(const b of ents){if(b.dead||b.team!==T||!b.b||!b.done)continue;if(b.hp<b.max*.6&&tm.money>900)b.repairing=true;if(b.d.aim&&!(b.rcd>0)&&!b.salvoQ&&!tm.low&&time>AI.first){const t=aiKnownEnts(AI,e=>e.b&&!conc(e)&&hyp(e.x-b.x,e.y-b.y)<b.d.arange)[0]||aiKnownEnts(AI,e=>!e.b&&!e.d.air&&!e.d.sub&&hyp(e.x-b.x,e.y-b.y)<b.d.arange)[0];if(t)fireRL(b,t.x,t.y)}}
 const saveExp=diff>0&&!AI.expNone&&time>(AI.expT||1e9)&&army.length>=4,reserve=(next?Math.min(700,D[next].cost*.5):0)+(saveExp?D.sc.cost:0),navN=army.filter(u=>u.d.nav).length,mix=aiMix(AI,army),cap=AI.cap;
 for(const b of ents){if(b.dead||b.team!==T||!b.b||!b.done||!b.d.makes||b.queue.length>(diff>1?1:0))continue;
  if(b.type==='sc')continue;
  if(army.length>=cap||tm.units>=CAP)continue;if(tShort&&tm.money<D.truck.cost*3+400)continue;if(b.type==='ny'&&navN>=cap*(AI.land?.4:.6))continue;const ops=b.d.makes.filter(k=>(!D[k].req||tm.has[D[k].req])&&(k!=='f47'||f47Room(T))&&!D[k].lift&&tm.money>=D[k].cost+reserve&&!D[k].truck);if(!ops.length)continue;
  let tot=0;const w=ops.map(k=>{const v=aiWeight(AI,k,mix,army)*(diff>2&&(k==='apc'||k==='med')&&army.filter(u=>u.d.arm==='inf').length>4?2.5:1);tot+=v;return v});if(tot<=0)continue;let r=rnd()*tot,pick=ops[0];for(let i=0;i<ops.length;i++){r-=w[i];if(r<=0){pick=ops[i];break}}
  tm.money-=D[pick].cost;b.queue.push(pick)}
 // spare money with a full army: Hard and Vicious add defences and tech
 if(diff>1&&army.length>=cap*.95&&tm.money>4000&&!constructing){const k=['gt','sam','pp','rl','cb'].find(k=>(!D[k].req||tm.has[D[k].req])&&(k!=='cb'||HAS_SEA)&&(cnt[k]||0)<(k==='pp'?9:k==='rl'?3:8));if(k){const s=aiSpot(T,k);if(s){tm.money-=D[k].cost;placeB(T,k,s[0],s[1])}}}
 if(diff>2)aiVicious(AI,army);
 aiRetreat(AI,army);aiGarrison(AI,army);aiScout(AI,army);aiRaid(AI,army);aiFollow(AI,army);aiBridgeHit(AI,army);aiBridges(AI,army);aiSpread(AI,army);
 for(const u of army)if(u.aiRole==='scout'&&!u.ord)u.aiRole=null;for(const u of army)if(u.aiRole==='raid'&&!u.ord&&!u.tgt){u.aiRole=null;u.aiTg=null}
 const idleAll=army.filter(u=>!u.ord&&!u.tgt&&!u.rtb&&!u.aiRole&&!u.aiTg&&!(diff>2&&u.d.air&&!u.d.kami)&&!u.d.brl),idle=idleAll.filter(u=>!u.d.nav&&(AI.land||u.d.air)),idleN=idleAll.filter(u=>u.d.nav);
 if(AI.alert&&time-AI.alert.t<3){const al=AI.alert,sea=seaD[tile(al.y)*MW+tile(al.x)]<=9;for(const u of army)if(!u.ord&&!u.rtb&&u.aiRole!=='gar'&&(!u.d.nav||sea)&&hyp(u.x-al.x,u.y-al.y)<1100)order(u,{t:'amove',x:al.x+(rnd()-.5)*60,y:al.y+(rnd()-.5)*60})}
 else if(time>AI.next&&idle.length>=AI.size){let ax=0,ay=0;for(const u of idle){ax+=u.x;ay+=u.y}ax/=idle.length;ay/=idle.length;
  let tg=(diff>1?aiBestTarget(AI,ax,ay):null)||aiKnownEnts(AI,e=>e.b&&!conc(e)).sort((a,b)=>hyp(a.x-ax,a.y-ay)-hyp(b.x-ax,b.y-ay))[0];
  if(!tg){const s=aiStarts(T).sort((a,b)=>hyp(a.x-ax,a.y-ay)-hyp(b.x-ax,b.y-ay))[0];if(s)tg={x:s.x,y:s.y,id:0,team:s.team}}
  if(tg){const land=idle.filter(u=>!u.d.air),air=idle.filter(u=>u.d.air);
   if(diff>1&&land.length>=6&&(diff>2||rnd()<.6)){const side=rnd()<.5?1:-1,via=aiWaypoint(AI,{x:ax,y:ay},tg,side);
    if(diff>2&&land.length>=8){const nF=Math.max(2,Math.round(land.length*.25)),feint=land.slice(0,nF),main=land.slice(nF);const ft=aiKnownEnts(AI,e=>e.b&&e!==tg&&hyp(e.x-tg.x,e.y-tg.y)>TS*6).sort((a,b)=>hyp(a.x-ax,a.y-ay)-hyp(b.x-ax,b.y-ay))[0]||tg;aiSend(AI,feint,ft,null);aiSend(AI,main,tg,via)}
    else aiSend(AI,land,tg,via)}
   else aiSend(AI,land,tg,null);
   if(air.length)aiSend(AI,air,tg,null);
   AI.next=time+AI.gap;AI.size=Math.min(AI.size+2,24);if(AI.waves++===0||tg.team===0)waveMsg(T,tg,0)}}
 if(time>AI.nnext&&idleN.length>=AI.nsize){let ax=0,ay=0;for(const u of idleN){ax+=u.x;ay+=u.y}ax/=idleN.length;ay/=idleN.length;
  const tg=aiKnownEnts(AI,e=>!e.d.air&&(e.b||e.d.nav)&&nearSea(e)).sort((a,b)=>hyp(a.x-ax,a.y-ay)-hyp(b.x-ax,b.y-ay))[0]||aiStarts(T).filter(s=>seaD[tile(s.y)*MW+tile(s.x)]<=12).map(s=>({x:s.x,y:s.y,team:s.team}))[0];
  if(tg){idleN.forEach((u,i)=>order(u,{t:'amove',x:tg.x+(i%4-1.5)*60,y:tg.y+((i/4|0))*60}));AI.nnext=time+AI.gap*.8;AI.nsize=Math.min(AI.nsize+1,8);if(AI.nwaves++===0)waveMsg(T,tg,1)}}
 if(diff>0&&tm.has.tc&&tm.pcd.strike<=0&&time>AI.first+60){const bs=aiKnownEnts(AI,e=>e.b&&!conc(e));if(bs.length){let t=bs[(rnd()*bs.length)|0];
   if(diff>1){let bsc=-1;for(const e of bs){let n=0;for(const q of ents)if(!q.dead&&q.team===e.team&&!q.d.air&&!q.pile&&hyp(q.x-e.x,q.y-e.y)<110)n+=q.b?2:1;const v=n+(e.type==='tc'||e.type==='af'||e.type==='rl'?3:e.type==='pp'?2:0);if(v>bsc){bsc=v;t=e}}}
   usePower(T,'strike',t.x,t.y);tm.pcd.strike=diff>2?130:diff>1?170:240}}}

let waveT=-99;
function waveMsg(T,tg,nav){const me=teams[T];if(foe(0,T)){if(tg&&tg.team>=0&&ally0(tg.team)&&time-waveT>40){waveT=time;toast(nav?me.name+' fleet sighted':(tg.team===0?me.name+' forces are moving on your base':me.name+' is attacking your ally'),1)}}
 else if(nav===0&&time-waveT>40){waveT=time;toast('Your ally '+me.name+' is launching an attack')}}
function checkEnd(){const al0=teams[0].al;
 for(let i=1;i<teams.length;i++){const t=teams[i];if(!t.out&&!t.blds){t.out=1;toast((t.al===al0?'Your ally ':'')+t.name+' has been eliminated',t.al===al0?1:0);sfx(t.al===al0?'bad':'ok')}}
 if(!teams[0].blds){endGame(false);return}if(teams.every(t=>t.al===al0||!t.blds))endGame(true)}

