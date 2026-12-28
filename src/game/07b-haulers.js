/* ---------- Supply Haulers (v10.6): each has its own place at a pile and at the hub, keeps its distance on the road, shares out the piles,
   drives faster when empty, runs over soldiers that shoot at it and gets away from everything else. Supply drones keep updTruck (07-bridges.js) ---------- */
const HAULC=150,isHauler=e=>!e.dead&&e.type==='truck',HLQ={t:-1,L:[]};
function haulers(){if(HLQ.t!==time){HLQ.t=time;HLQ.L=ents.filter(isHauler)}return HLQ.L}
const hubOK=(u,e)=>e.b&&e.team===u.team&&e.done&&!e.dead&&(e.type==='sc'||e.type==='cc');
/* places at a pile or building: [x, y, 1 = waiting place] */
function haulSpots(e){const S=[];
 if(e.pile){const a0=(e.id%12)*.26;for(let i=0;i<6;i++){const a=a0+i*TAU/6;S.push([e.x+Math.cos(a)*43,e.y+Math.sin(a)*43,0])}for(let i=0;i<9;i++){const a=a0+.3+i*TAU/9;S.push([e.x+Math.cos(a)*98,e.y+Math.sin(a)*98,1])}return S}
 if(e.type==='sc'){/* three bays side by side at the loading doors, waiting places in rows behind them */const r=e.rot||0,c=Math.cos(r),n=Math.sin(r),P=(x,z,w)=>S.push([e.x+x*c+z*n,e.y-x*n+z*c,w]);for(const x of[-12,22,-46])P(x,50,0);for(const z of[104,152])for(const x of[-12,34,-58,80,-104])P(x,z,1);return S}
 const hw=e.d.w*TS/2+20,hh=e.d.h*TS/2+20;for(let i=-1;i<=1;i++){S.push([e.x+i*(hw-18),e.y+hh,0],[e.x+i*(hw-18),e.y-hh,0])}for(let i=-.5;i<=.5;i++)S.push([e.x+hw,e.y+i*(hh-14)*1.4,0],[e.x-hw,e.y+i*(hh-14)*1.4,0]);
 for(let i=0;i<14;i++){const a=i*TAU/14,R=Math.max(hw,hh)+62;S.push([e.x+Math.cos(a)*R,e.y+Math.sin(a)*R,1])}return S}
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
  if(haulDanger(tm,p.x,p.y,380))s+=1600;if(s<bs&&ents.some(e=>e.b&&!e.dead&&!e.pile&&foe(e.team,u.team)&&hyp(e.x-p.x,e.y-p.y)<480))s+=2500;if(s<bs){bs=s;b=p}}return b}
/* keep right on longer stretches, so loaded and empty ones pass each other instead of meeting head-on */
function haulLane(u){const P=u.path;if(!P)return;const o=[];let x=u.x,y=u.y;for(let i=u.pi;i<P.length;i++){const q=P[i],dx=q.x-x,dy=q.y-y,l=hyp(dx,dy);if(l>150){const c=dx/l,s=dy/l,X0=x+c*50-s*15,Y0=y+s*50+c*15,X1=q.x-c*60-s*15,Y1=q.y-s*60+c*15;if(los(x,y,X0,Y0,blk)&&los(X0,Y0,X1,Y1,blk)&&los(X1,Y1,q.x,q.y,blk))o.push({x:X0,y:Y0},{x:X1,y:Y1})}o.push(q);x=q.x;y=q.y}u.path=o;u.pi=0}
function haulGo(u,x,y,lane){setPath(u,x,y);if(lane)haulLane(u)}
/* slows down behind another hauler going the same way */
function haulGap(u){if(!u.path)return 1;const q=u.path[u.pi],dx=q.x-u.x,dy=q.y-u.y,l=hyp(dx,dy)||1,c=dx/l,s=dy/l;let k=1;for(const v of haulers()){if(v===u||!v.path)continue;const ex=v.x-u.x,ey=v.y-u.y,f=ex*c+ey*s;if(f<=0||f>86||Math.abs(ey*c-ex*s)>19)continue;const r=v.path[v.pi],rx=r.x-v.x,ry=r.y-v.y,rl=hyp(rx,ry)||1;if((rx*c+ry*s)/rl<.35)continue;if(f<44&&v.idg===u.id)continue;const z=clamp((f-46)/34,.2,1);if(z<k){k=z;u.idg=v.id}}if(k===1)u.idg=0;return k}
/* two haulers meeting: both ease over to their right until they are clear of each other */
function haulPass(u,dt){if(!u.path)return;const q=u.path[u.pi],dx=q.x-u.x,dy=q.y-u.y,l=hyp(dx,dy)||1,c=dx/l,s=dy/l;let m=0;for(const v of haulers()){if(v===u)continue;const ex=v.x-u.x,ey=v.y-u.y,f=ex*c+ey*s,a=ey*c-ex*s;/* a: how far it is to my right */if(f<-14||f>130||a<-28||a>28)continue;
  if(v.path){const r=v.path[v.pi],rx=r.x-v.x,ry=r.y-v.y,rl=hyp(rx,ry)||1;if((rx*c+ry*s)/rl>-.2)continue;m=2}else if(!u.hs||hyp(v.x-u.hs.x,v.y-u.hs.y)>40)m=m||(a>0?-1:1)}/* one standing in the way: round it on the free side */
 if(!m)return;const k=(m===2?46:m*34)*dt,x=u.x-s*k,y=u.y+c*k;if(!blk[tile(clamp(y,8,WORLD-8))*MW+tile(clamp(x,8,WORLD-8))]&&!blk[tile(clamp(y+c*Math.sign(m)*9,8,WORLD-8))*MW+tile(clamp(x-s*Math.sign(m)*9,8,WORLD-8))]){u.x=x;u.y=y}}
/* drives to its place at e; true once it stands there */
function haulTo(u,e,dt){if(u.hs&&u.hs.e!==e.id){u.hs=null;u.path=null}
 if(!u.hs||(u.hs.w&&(u.hsT||0)<=time)){const o=u.hs;u.hsT=time+.6;haulSpot(u,e);if(o&&u.hs&&(u.hs.w||!u.hs)&&o.w)u.hs=o;else u.path=null}
 const H=u.hs,near=rectDist(u,e);if(!H){if(near<TS*.95){u.path=null;return true}if(!u.path&&u.rp<=0){pathAdj(u,e);u.rp=1}return false}
 const d=hyp(u.x-H.x,u.y-H.y);if(d<(H.w?26:10)){u.path=null;return!H.w}
 /* somebody is in the way: close enough will do */if(!H.w&&d<44){H.t+=dt;if(H.t>2&&near<TS*1.7){u.path=null;return true}}
 if(!u.path&&u.rp<=0){haulGo(u,H.x,H.y,1);u.rp=.6;if(!u.path){u.hs=null;pathAdj(u,e);u.rp=1.5}}return false}
function updHauler(u,dt){let o=u.ord;const cg=clamp(u.cargo/HAULC,0,1);
 if(u.rx&&u.rx.o!==o)u.rx=null;/* the player gave another order */
 if(u.rx&&haulReact(u,dt)){u.lk=u.rx&&u.rx.m==='ram'?1.5:1.4;stepMove(u,dt);return}
 u.lk=u.rx?1.4:1+.3*(1-cg);/* empty: 30% faster */if(!u.rx)u.lk*=haulGap(u);o=u.ord;
 if(!o){u.hs=null;return}
 if(o.t==='move'||o.t==='amove'){u.hs=null;if(!u.path){if(u.wq&&u.wq.length){const p=u.wq.shift();setPath(u,p.x,p.y)}else u.ord=null}stepMove(u,dt);return}
 if(o.t!=='harv'){u.ord=null;return}
 if(u.st==='toPile'){let p=byId.get(o.pile);if(!p||p.dead){p=haulPile(u);if(!p){u.ord=null;return}o.pile=p.id;o.pin=0;u.path=null}
  if(haulTo(u,p,dt)){u.st='load';u.ltm=3}}
 else if(u.st==='load'){const p=byId.get(o.pile);if(!p||p.dead){u.st=u.cargo>1?'toBase':'toPile';u.hs=null;return}
  const take=Math.min(50*dt,p.amt,HAULC-u.cargo);u.cargo+=take;p.amt-=take;if(p.amt<=.01)kill(p);if(u.cargo>=HAULC-.01||p.dead){u.cargo=Math.min(HAULC,Math.round(u.cargo));u.st=u.cargo>1?'toBase':'toPile';u.hs=null}}
 else if(u.st==='unload'){const s=byId.get(u.hb);if(!s||!hubOK(u,s)||rectDist(u,s)>TS*2.2){u.st='toBase';return}
  const g=Math.min(u.cargo,100*dt),tm=teams[u.team];u.cargo-=g;u.dlv=(u.dlv||0)+g;tm.money+=g*tm.inc;if(u.team===0&&stats)stats.sup+=g*tm.inc;if(NETS&&NETS.st&&NETS.st[u.team])NETS.st[u.team].sup+=g*tm.inc;
  if(u.cargo<=.01){u.cargo=0;if(u.team===0)addFx({k:'txt',x:u.x,y:u.y-10,s:'+$'+Math.round(u.dlv*tm.inc),t:0,life:.9});u.dlv=0;u.st='toPile';u.hs=null;if(!o.pin){const p=haulPile(u);if(p)o.pile=p.id}}}
 else{let s=byId.get(u.hb);if(!s||!hubOK(u,s)||!u.hs||u.hs.e!==s.id){if(u.noB&&u.rp>0)return;/* nearest hub, less so when others are already on their way there */let bs=1e9;s=null;const T=haulers();for(const e of ents){if(!hubOK(u,e))continue;let fx=e.x,fy=e.y;if(e.type==='sc'){const r=e.rot||0;fx+=Math.sin(r)*60;fy+=Math.cos(r)*60}/* the loading doors, not the middle */let d=hyp(fx-u.x,fy-u.y)-(e.type==='cc'?e.d.w*TS/2:0)+(los(u.x,u.y,fx,fy,blk)||e.type==='cc'?0:70);for(const v of T)if(v!==u&&v.hs&&v.hs.e===e.id)d+=50;if(d<bs){bs=d;s=e}}
   if(!s){if(!u.noB&&u.team===0)toast('Supply haulers have nowhere to unload · build a Logistics Hub',1);u.noB=1;u.path=null;u.mv=false;u.rp=2;return}u.hb=s.id}u.noB=0;
  if(haulTo(u,s,dt)){u.st='unload';u.dlv=0}}
 haulPass(u,dt);stepMove(u,dt)}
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
 u.path=null;u.hs=null;u.rp=0;const o=u.ord,R=u.rx={m:'run',o,t0:time,nx:time+3,no:1};
 if(b&&b.m==='pile'){o.pile=b.e.id;o.pin=0;u.st='toPile'}else if(b&&b.m==='base'&&u.cargo>1&&o)u.st='toBase';
 else{/* stop behind them, seen from the attacker */R.m='hide';const e=b?b.e:{x:u.x-ax/al*300,y:u.y-ay/al*300},dx=e.x-src.x,dy=e.y-src.y,l=hyp(dx,dy)||1,k=Math.max(b?(e.b?Math.max(e.d.w,e.d.h)*TS/2+34:46):0,Math.min(300,(src.d.range||0)+55-l));/* and out of his reach */R.nx=time+1.5;R.x=clamp(e.x+dx/l*k,20,WORLD-20);R.y=clamp(e.y+dy/l*k,20,WORLD-20)}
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
/* back to work */
function haulBack(u){u.rx=null;u.path=null;u.hs=null;u.rp=0;const o=u.ord;if(o&&o.t==='harv'){u.st=u.cargo>1?'toBase':'toPile';if(!o.pin){const p=haulPile(u);if(p)o.pile=p.id}}}
