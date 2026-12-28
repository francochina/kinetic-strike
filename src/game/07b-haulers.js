/* ---------- Supply Haulers (v10.6): each has its own place at a pile and at the hub, keeps its distance on the road, shares out the piles,
   drives faster when empty, runs over soldiers that shoot at it and gets away from everything else. Supply drones keep updTruck (07-bridges.js) ---------- */
const HAULC=150,isHauler=e=>!e.dead&&e.type==='truck',HLQ={t:-1,L:[]};
function haulers(){if(HLQ.t!==time){HLQ.t=time;HLQ.L=ents.filter(isHauler)}return HLQ.L}
const hubOK=(u,e)=>e.b&&e.team===u.team&&e.done&&!e.dead&&(e.type==='sc'||e.type==='cc');
/* places at a pile or building: [x, y, 1 = waiting place] */
function haulSpots(e){const S=[];
 if(e.pile){const a0=(e.id%12)*.26;for(let i=0;i<6;i++){const a=a0+i*TAU/6;S.push([e.x+Math.cos(a)*43,e.y+Math.sin(a)*43,0])}for(let i=0;i<9;i++){const a=a0+.3+i*TAU/9;S.push([e.x+Math.cos(a)*98,e.y+Math.sin(a)*98,1])}for(let i=0;i<14;i++){const a=a0+i*TAU/14;S.push([e.x+Math.cos(a)*150,e.y+Math.sin(a)*150,1])}return S}
 if(e.type==='sc'){/* three bays side by side at the loading doors, waiting places in rows behind them */const r=e.rot||0,c=Math.cos(r),n=Math.sin(r),P=(x,z,w)=>S.push([e.x+x*c+z*n,e.y-x*n+z*c,w]);for(const x of[-12,22,-46])P(x,50,0);for(const z of[104,152,200])for(const x of[-12,34,-58,80,-104])P(x,z,1);return S}
 const hw=e.d.w*TS/2+20,hh=e.d.h*TS/2+20;for(let i=-1;i<=1;i++){S.push([e.x+i*(hw-18),e.y+hh,0],[e.x+i*(hw-18),e.y-hh,0])}for(let i=-.5;i<=.5;i++)S.push([e.x+hw,e.y+i*(hh-14)*1.4,0],[e.x-hw,e.y+i*(hh-14)*1.4,0]);
 for(let i=0;i<14;i++){const a=i*TAU/14,R=Math.max(hw,hh)+62;S.push([e.x+Math.cos(a)*R,e.y+Math.sin(a)*R,1])}return S}
/* can it get there at all (not on another island or behind a closed wall)? */
function haulReach(u,e){const L=getLab(blk),me=L[tile(u.y)*MW+tile(u.x)];if(me<0)return true;for(const[x,y,w]of haulSpots(e))if(!w&&x>8&&y>8&&x<WORLD-8&&y<WORLD-8&&L[tile(y)*MW+tile(x)]===me)return true;return false}
/* takes the nearest free place there; keeps the one it has unless a real one comes free while it waits */
function haulSpot(u,e){const T=haulers(),L=getLab(blk),me=L[tile(u.y)*MW+tile(u.x)];let b=null,bd=1e9;
 for(const[x,y,w]of haulSpots(e)){if(x<20||y<20||x>WORLD-20||y>WORLD-20)continue;const k=tile(y)*MW+tile(x);if(blk[k]||(me>=0&&L[k]!==me))continue;
  let d=hyp(x-u.x,y-u.y)+(w?400:0);if(d>=bd)continue;let ok=1;for(const v of T)if(v!==u&&(v.hs&&v.hs.e===e.id?hyp(v.hs.x-x,v.hs.y-y)<30:hyp(v.x-x,v.y-y)<34)){ok=0;break}/* taken, or the last one has not driven off yet */if(ok){bd=d;b={e:e.id,x,y,w,t:0}}}
 return u.hs=b}
/* where attacks on haulers came from: that side is avoided for a minute */
function haulDanger(tm,x,y,r){let n=0;if(tm.hz)for(const h of tm.hz)if(time-h.t<60&&hyp(h.x-x,h.y-y)<r)n++;return n}
/* which pile to work: near the hub and the hauler, not crowded, not where haulers were just shot at, not next to an enemy base */
function haulPile(u,not){const tm=teams[u.team],hubs=ents.filter(e=>hubOK(u,e)),cur=u.ord&&u.ord.t==='harv'?u.ord.pile:0,N={};for(const v of ents)if(v!==u&&!v.dead&&v.team===u.team&&v.d.truck&&v.ord&&v.ord.t==='harv')N[v.ord.pile]=(N[v.ord.pile]||0)+1;
 let b=null,bs=1e9;for(const p of ents){if(!p.pile||p.dead||p.id===not||!(p.amt>0))continue;let dh=1e9;for(const h of hubs)dh=Math.min(dh,hyp(h.x-p.x,h.y-p.y));if(dh>1e8)dh=0;
  const n=N[p.id]||0;let s=dh*1.5+hyp(p.x-u.x,p.y-u.y)*.6+n*60+Math.max(0,n-3)*330;if(p.id===cur)s-=120;if(s>=bs)continue;
  if(haulDanger(tm,p.x,p.y,380))s+=1600;if(s<bs&&ents.some(e=>e.b&&!e.dead&&!e.pile&&foe(e.team,u.team)&&hyp(e.x-p.x,e.y-p.y)<480))s+=2500;if(s<bs&&haulReach(u,p)){bs=s;b=p}}return b}
/* keep right on longer stretches, so loaded and empty ones pass each other instead of meeting head-on */
function haulLane(u){const P=u.path;if(!P)return;const o=[];let x=u.x,y=u.y;for(let i=u.pi;i<P.length;i++){const q=P[i],dx=q.x-x,dy=q.y-y,l=hyp(dx,dy);if(l>150){const c=dx/l,s=dy/l,X0=x+c*50-s*15,Y0=y+s*50+c*15,X1=q.x-c*60-s*15,Y1=q.y-s*60+c*15;if(los(x,y,X0,Y0,blk)&&los(X0,Y0,X1,Y1,blk)&&los(X1,Y1,q.x,q.y,blk))o.push({x:X0,y:Y0},{x:X1,y:Y1})}o.push(q);x=q.x;y=q.y}u.path=o;u.pi=0}
function haulGo(u,x,y,lane){setPath(u,x,y);if(lane)haulLane(u)}
/* slows down behind another hauler going the same way */
function haulGap(u){if(!u.path)return 1;const q=u.path[u.pi],dx=q.x-u.x,dy=q.y-u.y,l=hyp(dx,dy)||1,c=dx/l,s=dy/l;let k=1;for(const v of haulers()){if(v===u||!v.path)continue;const ex=v.x-u.x,ey=v.y-u.y,f=ex*c+ey*s;if(f<=0||f>86||Math.abs(ey*c-ex*s)>19)continue;const r=v.path[v.pi],rx=r.x-v.x,ry=r.y-v.y,rl=hyp(rx,ry)||1;if((rx*c+ry*s)/rl<.35)continue;if(f<44&&v.idg===u.id)continue;const z=clamp((f-46)/34,.2,1);if(z<k){k=z;u.idg=v.id}}if(k===1)u.idg=0;return k}
/* steering: turns like a truck (slower the more it has to turn), so it can never circle round a point; two haulers meeting both bear right.
   One that gets nowhere for a second may slip past the other haulers for a moment, so they can never lock each other in */
function haulDrive(u,dt){if(!u.path){u.jam=0;return}
 {const p=u.path[u.pi];if(blk[tile(p.y)*MW+tile(p.x)]){const f=u.path[u.path.length-1];setPath(u,f.x,f.y);if(!u.path)return}}
 let q=u.path[u.pi];while(u.pi<u.path.length-1){const n=u.path[u.pi+1],d=hyp(q.x-u.x,q.y-u.y);if(d<24||(d<70&&(u.x-q.x)*(n.x-q.x)+(u.y-q.y)*(n.y-q.y)>0&&los(u.x,u.y,n.x,n.y,blk))){u.pi++;q=n}else break}
 const last=u.pi===u.path.length-1,dx=q.x-u.x,dy=q.y-u.y,ds=hyp(dx,dy);if(ds<4){if(last)u.path=null;else u.pi++;return}
 const c=dx/ds,s=dy/ds;let w=0;if(!(last&&ds<46)&&!(u.slip>time))for(const v of haulers()){if(v===u)continue;const ex=v.x-u.x,ey=v.y-u.y,f=ex*c+ey*s,a=ey*c-ex*s;/* a: how far it is to my right */if(f<-10||f>120||a<-30||a>30)continue;
  if(v.path){const r=v.path[v.pi]||v.path[v.path.length-1];if((r.x-v.x)*c+(r.y-v.y)*s>-.2*hyp(r.x-v.x,r.y-v.y))continue;w=.75}else if(!w&&f>0&&f<ds)w=a>0?-.5:.5}
 const want=Math.atan2(s+c*w,c-s*w),er=Math.atan2(Math.sin(want-u.ang),Math.cos(want-u.ang)),tr=4.6*dt;u.ang+=clamp(er,-tr,tr);
 let sp=u.d.spd*(u.lk||1);{const t=terr[tile(u.y)*MW+tile(u.x)];if(t===7||t===5)sp*=1.3;else if(t===6)sp*=.75;else if(t===10)sp*=.5;if(RHM)sp*=hillF(u,dx,dy,ds)}
 sp*=clamp(Math.cos(er)*1.25,.15,1);if(last)sp=Math.min(sp,20+ds*4);const st=Math.min(sp*dt,ds);let x=u.x+Math.cos(u.ang)*st,y=u.y+Math.sin(u.ang)*st;
 if(blk[tile(y)*MW+tile(x)]||blk[tile(y+Math.sin(u.ang)*10)*MW+tile(x+Math.cos(u.ang)*10)]){/* too close to a wall for a wide turn: follow the plotted line */x=u.x+c*st*.8;y=u.y+s*st*.8}
 u.x=x;u.y=y;u.mv=true;u.gh=groundH(x,y);
 u.jam=(u.jam||0)+dt;if(u.jam>=1){if(hyp(x-(u.jx||0),y-(u.jy||0))<9&&!(u.slip>time))u.slip=time+1.8;u.jam=0;u.jx=x;u.jy=y}}
/* drives to its place at e; true once it stands there. The place is only taken when it gets near, so those on the way do not block it */
function haulTo(u,e,dt){if(u.hs&&u.hs.e!==e.id){u.hs=null;u.path=null}
 if(!u.hs&&hyp(e.x-u.x,e.y-u.y)>(e.pile?260:300)){if(!u.path&&u.rp<=0){let b=null,bd=1e9;for(const[x,y,w]of haulSpots(e)){if(w||x<20||y<20||x>WORLD-20||y>WORLD-20||blk[tile(y)*MW+tile(x)])continue;const d=hyp(x-u.x,y-u.y);if(d<bd){bd=d;b=[x,y]}}if(b)haulGo(u,b[0],b[1],1);else pathAdj(u,e);u.rp=1}return false}
 if(!u.hs||(u.hs.w&&(u.hsT||0)<=time)){if((u.hsT||0)>time)return false;const o=u.hs;u.hsT=time+.6;haulSpot(u,e);if(o&&(!u.hs||u.hs.w))u.hs=o;else{u.path=null;u.rp=0}
  /* no room even to wait: stand by, and after a while try another pile */if(!u.hs){u.nsT=(u.nsT||0)+1;if(e.pile&&u.nsT>5&&u.ord){u.nsT=0;const p=haulPile(u,e.id);if(p){u.ord.pile=p.id;u.ord.pin=0}}return false}u.nsT=0}
 const H=u.hs,near=rectDist(u,e),d=hyp(u.x-H.x,u.y-H.y);if(d<(H.w?H.at?48:26:10)){H.at=1;u.path=null;return!H.w}
 /* somebody is in the way: close enough will do */if(!H.w&&d<44){H.t+=dt;if(H.t>2&&near<TS*1.7){u.path=null;return true}}
 if(!u.path&&u.rp<=0){haulGo(u,H.x,H.y,1);u.rp=.5;if(!u.path){u.hs=null;pathAdj(u,e);u.rp=1.5}}return false}
function updHauler(u,dt){let o=u.ord;const cg=clamp(u.cargo/HAULC,0,1);
 if(u.rx&&u.rx.o!==o)u.rx=null;/* the player gave another order */
 if(u.rx&&haulReact(u,dt)){u.lk=u.rx&&u.rx.m==='ram'?1.5:1.4;if(u.rx&&u.rx.m==='ram')stepMove(u,dt);else haulDrive(u,dt);return}
 u.lk=u.rx?1.4:1+.3*(1-cg);/* empty: 30% faster */if(!u.rx)u.lk*=haulGap(u);o=u.ord;
 if(!o){u.hs=null;return}
 if(o.t==='move'||o.t==='amove'){u.hs=null;if(!u.path){if(u.wq&&u.wq.length){const p=u.wq.shift();setPath(u,p.x,p.y)}else u.ord=null}
  /* its spot is taken: stop beside it */if(u.path&&!(u.wq&&u.wq.length)&&u.pi===u.path.length-1){const f=u.path[u.pi];if(hyp(f.x-u.x,f.y-u.y)<46&&haulers().some(v=>v!==u&&!v.path&&hyp(v.x-f.x,v.y-f.y)<24)){u.path=null;u.ord=null;return}}
  haulDrive(u,dt);return}
 if(o.t!=='harv'){u.ord=null;return}
 if(u.st==='toPile'){let p=byId.get(o.pile);if(!p||p.dead){p=haulPile(u);if(!p){u.ord=null;return}o.pile=p.id;o.pin=0;u.path=null}
  if(haulTo(u,p,dt)){u.st='load';u.ltm=3}}
 else if(u.st==='load'){const p=byId.get(o.pile);if(!p||p.dead){u.st=u.cargo>1?'toBase':'toPile';u.hs=null;return}
  const take=Math.min(50*dt,p.amt,HAULC-u.cargo);u.cargo+=take;p.amt-=take;if(p.amt<=.01)kill(p);if(u.cargo>=HAULC-.01||p.dead){u.cargo=Math.min(HAULC,Math.round(u.cargo));u.st=u.cargo>1?'toBase':'toPile';u.hs=null;u.hbk=0}}
 else if(u.st==='unload'){const s=byId.get(u.hb);if(!s||!hubOK(u,s)||rectDist(u,s)>TS*2.2){u.st='toBase';return}
  const g=Math.min(u.cargo,100*dt),tm=teams[u.team];u.cargo-=g;u.dlv=(u.dlv||0)+g;tm.money+=g*tm.inc;if(u.team===0&&stats)stats.sup+=g*tm.inc;if(NETS&&NETS.st&&NETS.st[u.team])NETS.st[u.team].sup+=g*tm.inc;
  if(u.cargo<=.01){u.cargo=0;if(u.team===0)addFx({k:'txt',x:u.x,y:u.y-10,s:'+$'+Math.round(u.dlv*tm.inc),t:0,life:.9});u.dlv=0;u.st='toPile';u.hs=null;if(!o.pin){const p=haulPile(u);if(p)o.pile=p.id}}}
 else{let s=byId.get(u.hb);if(!s||!hubOK(u,s)||!u.hbk){if(u.noB&&u.rp>0)return;/* nearest hub, less so when others are already on their way there */let bs=1e9;s=null;const T=haulers();for(const e of ents){if(!hubOK(u,e))continue;let fx=e.x,fy=e.y;if(e.type==='sc'){const r=e.rot||0;fx+=Math.sin(r)*60;fy+=Math.cos(r)*60}/* the loading doors, not the middle */let d=hyp(fx-u.x,fy-u.y)-(e.type==='cc'?e.d.w*TS/2:0)+(los(u.x,u.y,fx,fy,blk)||e.type==='cc'?0:70);for(const v of T)if(v!==u&&v.hb===e.id&&(v.st==='toBase'||v.st==='unload'))d+=42;if(d<bs&&haulReach(u,e)){bs=d;s=e}}
   if(!s){if(!u.noB&&u.team===0)toast('Supply haulers have nowhere to unload · build a Logistics Hub',1);u.noB=1;u.path=null;u.mv=false;u.rp=2;return}u.hb=s.id;u.hbk=1}u.noB=0;
  if(haulTo(u,s,dt)){u.st='unload';u.dlv=0;u.hbk=0}}
 haulDrive(u,dt)}
/* ---------- under fire ---------- */
const ramOK=(u,f)=>f&&!f.dead&&!f.b&&!f.inside&&f.d.arm==='inf'&&!f.d.cyb&&foe(u.team,f.team)&&!hidden(f,u.team);
function haulHit(u,src){const tm=teams[u.team];if(!tm)return;u.hT=time;const Z=tm.hz||(tm.hz=[]),z=Z.length&&Z[Z.length-1];if(!z||time-z.t>4||hyp(z.x-src.x,z.y-src.y)>200){Z.push({x:src.x,y:src.y,t:time});if(Z.length>8)Z.shift()}else z.t=time;
 if(src.dead||u.hold||(u.ord&&u.ord.t!=='harv')||!foe(u.team,src.team))return;const R=u.rx;if(R&&R.nx>time)return;
 if(ramOK(u,src)&&u.hp>u.max*.25&&hyp(src.x-u.x,src.y-u.y)<400&&!(R&&R.no)){if(R&&R.m==='ram')return;u.rx={m:'ram',id:src.id,o:u.ord,t0:time,nx:0};u.path=null;u.hs=null;u.rp=0;if(u.team===0&&time-(tm.hzT||-99)>10){tm.hzT=time;toast('Hauler under attack · running the soldiers over',1)}return}
 haulFlee(u,src)}
/* away from the attacker: to another pile, to the base, or to armed friends nearby, whichever is close and not on his side */
function haulFlee(u,src){const tm=teams[u.team],ax=src.x-u.x,ay=src.y-u.y,al=hyp(ax,ay)||1;let b=null,bs=1e9;
 const add=(e,m,s)=>{const dx=e.x-u.x,dy=e.y-u.y,d=hyp(dx,dy)||1,c=(dx*ax+dy*ay)/(d*al);s+=d+(c>.2?c*700:0)+(hyp(e.x-src.x,e.y-src.y)<260?500:0);if(s<bs){bs=s;b={e,m}}};
 for(const e of ents){if(e.dead)continue;if(e.pile){if(u.ord&&e.amt>0&&u.cargo<HAULC*.6&&e.id!==u.ord.pile&&!haulDanger(tm,e.x,e.y,340))add(e,'pile',250)}
  else if(hubOK(u,e))add(e,'base',u.cargo>1?-250:0);
  else if(e!==u&&e.team>=0&&!foe(e.team,u.team)&&teams[e.team].al===tm.al&&e.d.range>0&&!e.d.air&&!e.d.nav&&(!e.b||e.done)&&canHit(e.d,src)&&hyp(e.x-u.x,e.y-u.y)<900)add(e,'friend',-60)}
 u.path=null;u.hs=null;u.rp=0;const R0=u.rx&&u.rx.m==='hide'?u.rx:null,o=u.ord,R=u.rx={m:'run',o,t0:time,nx:time+3,no:1};
 if(b&&b.m==='pile'){o.pile=b.e.id;o.pin=0;u.st='toPile'}else if(b&&b.m==='base'&&u.cargo>1&&o)u.st='toBase';
 else{/* stop behind them, seen from the attacker */R.m='hide';const e=b?b.e:{x:u.x-ax/al*300,y:u.y-ay/al*300},dx=e.x-src.x,dy=e.y-src.y,l=hyp(dx,dy)||1,k=Math.max(b?(e.b?Math.max(e.d.w,e.d.h)*TS/2+34:46):0,Math.min(300,(src.d.range||0)+55-l));/* and out of his reach */R.nx=time+1.5;const far=l+k,a0=Math.atan2(dy,dx);let bd=1e9;for(const t of[0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6])for(const g of[1,1.25]){const x=src.x+Math.cos(a0+t)*far*g,y=src.y+Math.sin(a0+t)*far*g;if(x<24||y<24||x>WORLD-24||y>WORLD-24||blk[tile(y)*MW+tile(x)])continue;const q=hyp(x-u.x,y-u.y)+Math.abs(t)*70+(los(u.x,u.y,x,y,blk)?0:160)+(hyp(R0?R0.x-x:999,R0?R0.y-y:0)<60?200:0);if(q<bd){bd=q;R.x=x;R.y=y}}if(bd>1e8){R.x=clamp(u.x-ax/al*200,24,WORLD-24);R.y=clamp(u.y-ay/al*200,24,WORLD-24)}}
 if(u.team===0&&time-(tm.hzT||-99)>10){tm.hzT=time;toast('Hauler under attack · '+(!b?'getting away':b.m==='pile'?'moving to another supply pile':b.m==='base'?'running back to base':'running to nearby friends'),1)}}
/* somebody it can see could still shoot at it */
function haulThreat(u){for(const f of ents)if(!f.dead&&!f.pile&&foe(f.team,u.team)&&f.d.range>0&&hyp(f.x-u.x,f.y-u.y)<Math.min(f.d.range+60,330)&&!ramOK(u,f)&&!hidden(f,u.team)&&canHit(f.d,u))return true;return false}
/* true while it is busy with that instead of its work */
function haulReact(u,dt){const R=u.rx,q=time-(u.hT||0);
 if(R.m==='ram'){let T=byId.get(R.id);if(!ramOK(u,T)||hyp(T.x-u.x,T.y-u.y)>440){T=null;let bd=150;for(const f of ents)if(ramOK(u,f)){const d=hyp(f.x-u.x,f.y-u.y);if(d<bd){bd=d;T=f}}if(T){R.id=T.id;R.t0=time;u.path=null;u.rp=0}}
  if(!T){haulBack(u);return false}
  if(time-R.t0>9||u.hp<u.max*.25){haulFlee(u,T);return u.rx.m==='hide'}
  if(u.rp<=0){const dx=T.x-u.x,dy=T.y-u.y,d=hyp(dx,dy)||1,X=T.x+dx/d*30,Y=T.y+dy/d*30,on=!blk[tile(clamp(Y,8,WORLD-8))*MW+tile(clamp(X,8,WORLD-8))];/* aim a little past him */if(d>26||!u.path)setPath(u,on?X:T.x,on?Y:T.y);u.rp=.25;if(!u.path){haulFlee(u,T);return u.rx.m==='hide'}}
  return true}
 if(R.m==='run'){if(q>6)u.rx=null;return false}
 /* hide: wait there until it has been quiet for a while */
 const d=hyp(R.x-u.x,R.y-u.y);if(q>5&&(d<60||time-R.t0>15)&&(time-R.t0>25||!haulThreat(u))){haulBack(u);return false}if(d<30)u.path=null;else if(!u.path&&u.rp<=0){setPath(u,R.x,R.y);u.rp=1}return true}
/* HARVEST: every selected hauler, also those that are working, queueing or hiding; only the ones loading or unloading right now just carry on */
function haulCmd(us){let n=0,no=0;for(const u of us){if(!u.d.truck||u.dead)continue;if(!u.rx&&u.ord&&u.ord.t==='harv'&&(u.st==='load'||u.st==='unload')){n++;continue}const p=haulPile(u);if(p){order(u,{t:'harv',pile:p.id});n++}else no++}
 if(n){toast(n>1?n+' haulers collecting supplies'+(no?' · '+no+' cannot reach any':''):'Hauler collecting supplies');sfx('ok')}else toast(no?'No supplies they can reach':'No supplies left to collect');uiDirty=true}
/* back to work */
function haulBack(u){u.hbk=0;u.rx=null;u.path=null;u.hs=null;u.rp=0;const o=u.ord;if(o&&o.t==='harv'){u.st=u.cargo>1?'toBase':'toPile';if(!o.pin){const p=haulPile(u);if(p)o.pile=p.id}}}
