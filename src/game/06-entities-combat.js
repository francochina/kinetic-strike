/* ---------- entities ---------- */
const ang0=t=>t>=0&&teams&&teams[t]?teams[t].ang:-PI*.25;
function mk(type,team,x,y,o){const d=D[type],e={id:++uid,type,d,team,x,y,hp:d.hp,max:d.hp,ang:ang0(team),tang:ang0(team),cd:rnd()*.5,scan:rnd()*.4,rp:0,tgt:0,ord:null,path:null,pi:0,hit:0,r:d.r||0};
 if(d.b){e.b=1;e.tx=x;e.ty=y;e.x=(x+d.w/2)*TS;e.y=(y+d.h/2)*TS;e.r=Math.max(d.w,d.h)*TS*.5;e.done=!o||o.done!==false;e.build=e.done?d.bt:0;if(!e.done)e.hp=d.hp*.1;e.queue=[];e.prog=0;e.rally=null;blockDirty=true;if(!d.gar)decoHit(x,y,d.w,d.h)}
 if(d.aps)e.aps=0;if(d.truck){e.cargo=0;e.st='toPile'}e.L=d.air?2:d.nav?1:0;e.gh=d.air||d.nav||d.b?0:groundH(e.x,e.y);e.bh=d.b?GH(e.x,e.y):0;e.cd2=0;if(!d.b){e.stance='alert';e.xp=0;e.rank=0}if(d.cap)e.cargoU=[];if(d.aim)e.rcd=0;if(d.sub)e.det=[0,0,0,0];if(d.carrier)e.bay=[{st:'rdy'},{st:'rdy'}];
 if(d.coastal){let sx=0,sy=0;for(let yy=y-1;yy<=y+d.h;yy++)for(let xx=x-1;xx<=x+d.w;xx++){if(xx<0||yy<0||xx>=MW||yy>=MH||(xx>=x&&xx<x+d.w&&yy>=y&&yy<y+d.h))continue;if(seaM[yy*MW+xx]){sx+=xx-(x+(d.w-1)/2);sy+=yy-(y+(d.h-1)/2)}}const a=Math.round(Math.atan2(sx,sy)/(PI/2))*(PI/2);e.rot=a;e.fx=Math.round(Math.sin(a));e.fy=Math.round(Math.cos(a))}
 ents.push(e);byId.set(e.id,e);return e}
function mkPile(tx,ty,amt){const e={id:++uid,type:'pile',pile:1,team:-1,d:{sight:0},x:(tx+.5)*TS,y:(ty+.5)*TS,bh:GH((tx+.5)*TS,(ty+.5)*TS),amt,max0:amt,r:14,hp:1,max:1};ents.push(e);byId.set(e.id,e);blockDirty=true;return e}
const edge=(a,b)=>hyp(b.x-a.x,b.y-a.y)-(b.b?b.r*.8:0);
function rectDist(u,e){const hw=e.b?e.d.w*TS/2:TS/2,hh=e.b?e.d.h*TS/2:TS/2;return hyp(Math.max(Math.abs(u.x-e.x)-hw,0),Math.max(Math.abs(u.y-e.y)-hh,0))}
const canHit=(d,t)=>(t.team>=0||!!t.brg||!!t.gt)&&!!(t.d.air?d.aa:d.ag)&&(!t.d.sub||!!d.asw)&&(!d.navOnly||!!t.d.nav);
const SG=[];
const hidden=(t,team)=>(t.d.sub||t.camo)&&!(t.det&&t.det[team]);
const conc=e=>!!(e.d.gar&&!(e.revT>time));
const mult=(wt,t)=>(MULT[wt]||MULT.bullet)[t.d.arm]||0;
const foe=(a,b)=>a>=0&&b>=0&&a!==b&&teams[a].al!==teams[b].al,ally0=t=>t>=0&&teams[t].al===teams[0].al;
const seen=e=>ally0(e.team)||(e.b||e.pile?expl[tile(e.y)*MW+tile(e.x)]:vis[tile(e.y)*MW+tile(e.x)]&&!hidden(e,0));
function boom(x,y,r,big,h){fxBoom(x,y,r,big,h);sfx(big||r>30?'EXP-L':r>13?'EXP-M':'EXP-S',x,y);if((h||3)<6&&onWater(x,y))sfx('SPLASH',x,y)}
const HINT_RE=/^(Tap |Pick |Hold |Select units, then|Park |Attack Move:|Attack waypoint|Follow waypoint|FOLLOW |Guarding|Patrolling|Nothing queued|Satellite sweep:)/;
function toast(msg,warn){if(SET.hint==='0'&&!warn&&HINT_RE.test(msg))return;voToast(msg);const t=$('toast');t.textContent=msg;try{const c=$('chips').getBoundingClientRect(),tr=$('tray'),tb=tr&&tr.classList.contains('open')?tr.getBoundingClientRect():null,ct=$('top').getBoundingClientRect();t.style.top=Math.round(Math.max(ct.bottom,c.height?c.bottom:0,tb&&tb.height?tb.bottom:0)+8)+'px'}catch(_){}t.className='show'+(warn?' warn':'');clearTimeout(toast.h);toast.h=setTimeout(()=>t.className='',2400)}
function hurt(T,dmg,src){if(dmg<=0||T.dead)return;if(DBG.god&&T.team===0)return;if(src&&src.team!==T.team&&(T.team===0||src.team===0))musHit();if(T.gt){const V=entAt(T.x,T.y,src);if(V)hurt(V,dmg,src);else if(src&&src.d)subBlind(T.x,T.y,dmg*mult(src.d.wt,SUBARM)/(mult(src.d.wt,T)||1),src);return}if(T.brg&&T.brg.ft===T){/* a bridge itself; a bridge layer also has .brg, the bridge it laid */brgDmg(T.brg,dmg,src);return}if(T.dn)dmg*=.75;/* kneeling or prone */T.hp-=dmg;T.hit=.12;
 if(T.team===0&&T.type==='cc'&&T.hp<T.max*.3)say(28);if(T.team===0&&!T.b&&!T.d.truck&&src&&src.team>=0&&hyp(T.x-cam.x,T.y-cam.y)>cam.d*1.4)say(23);
 if(T.team===0&&(T.b||T.d.truck)&&time-lastAlert>14){lastAlert=time;say(T.d.truck?24:22);if(!T.d.truck||T.d.sdr)toast(T.b?'Base under attack':'Supply drone under attack',1);sfx('bad');alertAt(T.x,T.y)}
 if((T.b||T.d.truck)&&src&&T.team>=0){const A_=teams[T.team].ai;if(A_)A_.alert={x:src.x,y:src.y,t:time};if(T.team===0)for(const t of teams)if(t.ai&&t.al===teams[0].al&&!(t.ai.alert&&time-t.ai.alert.t<8))t.ai.alert={x:src.x,y:src.y,t:time}}
 if(T.d.eng&&!T.b&&!T.inside&&src&&!src.dead&&(T.fleeT||0)<time&&!(T.ord&&(T.ord.t==='sab'||T.ord.t==='load'||(T.ord.t==='move'&&!T.ord.flee)))){T.fleeT=time+2.5;let dx=T.x-src.x,dy=T.y-src.y,dl=hyp(dx,dy)||1;dx/=dl;dy/=dl;const H_=nearestOf(T,e=>e.b&&e.team===T.team&&!e.dead);if(H_){const hx_=H_.x-T.x,hy_=H_.y-T.y,hl=hyp(hx_,hy_)||1;dx+=hx_/hl*.7;dy+=hy_/hl*.7;dl=hyp(dx,dy)||1;dx/=dl;dy/=dl}
  order(T,{t:'move',x:clamp(T.x+dx*TS*7,8,WORLD-8),y:clamp(T.y+dy*TS*7,8,WORLD-8),flee:1});if(T.team===0&&time-(T.fleeTo||-99)>8){T.fleeTo=time;toast('Engineer under fire · running',1)}}
 if(!T.b&&!T.ord&&!T.tgt&&!T.hold&&src&&!src.dead&&!T.d.truck&&!(T.d.sub&&T.stance==='focus')&&canHit(T.d,src))T.ord={t:'atk',id:src.id};
 if(T.hp<=0)kill(T,src);else if(src&&src.d&&T.type==='truck')haulHit(T,src)}
function kill(e,src){if(e.dead)return;uvKill(e,src);e.dead=true;byId.delete(e.id);if(!e.pile){if(e.team===0&&!e.sold){if(e.b&&!e.d.gar)say(27);else if(e.d.truck)say(25);else if(!e.b)say(26)}else if(e.b&&e.type==='cc'&&e.team>0&&foe(0,e.team))say(48)}if(e.d.gar){const H_=HOUSES[e.house];if(H_)H_.ent=0;setTimeout(()=>houseDestroy(e),0)}if(e.b||e.pile)blockDirty=true;if(src&&!src.dead&&foe(src.team,e.team)&&!e.pile){if(e.b&&DEFS.includes(e.type)&&src.xp!==undefined&&!src.b&&(src.rank||0)<RANKX.length){src.xp=Math.max(src.xp,src.d.cost*RANKX[src.rank||0]);gainXP(src,0)}else gainXP(src,e.b?e.d.cost*.5:e.d.cost)}if(e.d.lhd&&!(e.ramp>=.95&&e.beach))e.cargoU=[];if(e.cargoU&&e.cargoU.length){const c=e.cargoU.slice();unload(e);for(const u of c)u.hp*=.5}
 if(!e.pile){e.kwt=src&&src.d?src.d.wt:null;fxDeath(e);if(NETS&&NETS.st&&src&&foe(src.team,e.team))nsKill(src,e);if(src&&stats&&foe(src.team,e.team)){if(src.team===0)stats.k++;if(e.team===0)stats.l++;if(e.b){if(src.team===0)stats.bk++;if(e.team===0)stats.bl++}
  if(src.team===0&&!src.b){src.kc=(src.kc||0)+1;if(!stats.mvp||src.kc>stats.mvp.kc)stats.mvp={kc:src.kc,type:src.type,rank:src.rank||0,id:src.id};(stats.top||(stats.top={}))[src.id]={kc:src.kc,type:src.type,rank:src.rank||0,id:src.id}}}}
 const i=sel.indexOf(e);if(i>=0){sel.splice(i,1);uiDirty=true}}
/* ---------- ATTACK HERE: fire on a map spot whatever is there, friends included (bridges too) ---------- */
let gtN=0;
function entAt(x,y,src){let best=null,bd=1e9;for(const e of ents){if(e.dead||e.pile||e===src||e.d.air||e.d.sub)continue;const d=hyp(e.x-x,e.y-y)-(e.b?e.r*.7:e.r*.5);if(d<14&&d<bd){bd=d;best=e}}return best}
/* Blind fire at a submarine (Isaac: a hidden one can still be hit by guessing where it lies). Only sub hunters reach it: frigate, destroyer,
   attack helo, submarine. On the hull (within 12) = full damage, a near miss (within SUBNEAR) = half; a hit gives the submarine away for 3 s. */
const SUBNEAR=45,SUBARM={d:{arm:'ship'}};
function subDist(e,x,y){const c=Math.cos(e.ang),s=Math.sin(e.ang),L=e.r*1.3,t=clamp((x-e.x)*c+(y-e.y)*s,-L,L);return Math.max(0,hyp(x-e.x-c*t,y-e.y-s*t)-6)}
function subBlind(x,y,dmg,src){if(!src||!src.d||!src.d.asw)return null;let b=null,bd=SUBNEAR;for(const e of ents){if(e.dead||!e.d.sub||e===src)continue;const d=subDist(e,x,y);if(d<bd&&(d<12||foe(e.team,src.team))){bd=d;b=e}}
 if(!b)return null;b.revealT=Math.max(b.revealT||0,time+3);if(src.team===0&&foe(0,b.team))addFx({k:'txt',x:b.x,y:b.y-6,s:bd<12?'DIRECT HIT':'NEAR HIT',t:0,life:1.3});hurt(b,bd<12?dmg:dmg*.5,src);return b}
function forceFire(us,x,y){if(NETC&&!NETAPPLY){netCmd({c:'gf',ids:us.filter(u=>u.team===0).map(u=>u.id),x:Math.round(x),y:Math.round(y)});return 0}
 x=clamp(x,4,WORLD-4);y=clamp(y,4,WORLD-4);const M=mbAt(x,y);if(M){mbAimAt(M,x,y);M.ff=time+120}const B=M||brgAt(x,y),tg=B&&!B.dead&&B.ft?B.ft:{id:-(++gtN),gt:1,x,y,r:6,b:false,team:-1,dead:false,hp:1e9,max:1e9,d:{arm:'light',hp:1e9,nav:onWater(x,y)?1:0/* torpedoes can be fired at a spot in the sea */},gh:groundH(x,y)};
 if(tg.gt)byId.set(tg.id,tg);let n=0;for(const u of us){if(u.d.range>0&&canHit(u.d,tg)&&!u.d.truck){order(u,{t:'atk',id:tg.id});n++}}
 if(tg.gt&&!n)byId.delete(tg.id);return n}
function splash(x,y,r,dmg,wt,team,src,air,noSub){if(!air&&bridges)for(const B of bridges)if(B.ft&&!B.dead&&x>=B.X0-r&&x<=B.X1+r&&y>=B.Y0-r&&y<=B.Y1+r)brgDmg(B,dmg*mult(wt,B.ft),src,x,y);if(!air&&MBS.length)for(const P of MBS)if(P.st==='up'&&(foe(P.otm,team)||P.ff>time)&&mbAt(x,y,r*.6)===P)mbDmg(P,dmg*mult(wt,P.ft),src);for(let i=0,n=ents.length;i<n;i++){const e=ents[i];if(e.dead||!foe(e.team,team)||!!e.d.air!==!!air||noSub&&e.d.sub)continue;const d=hyp(e.x-x,e.y-y)-(e.b?e.r*.7:0);if(d<r)hurt(e,dmg*(1-.5*Math.max(d,0)/r)*mult(wt,e),src)}}
/* target search: a coarse grid of entity indices, rebuilt once per tick (grdBuild at the top of update).
   Searches only visit nearby cells; ties still go to the earlier entity, so results match a full scan exactly.
   Entities added or moved far mid-tick are checked directly (indices past GRD.n0, and GRD.ex). */
const GRD={cs:256,nx:0,cells:null,arr:null,n0:0,ex:[],br:0,lvA:null,hg:1};
function grdBuild(){const cs=GRD.cs,nx=Math.ceil(WORLD/cs);if(!GRD.cells||GRD.nx!==nx){GRD.nx=nx;GRD.cells=[];for(let i=0;i<nx*nx;i++)GRD.cells.push([])}else for(const c of GRD.cells)c.length=0;
 let br=0;for(let i=0,n=ents.length;i<n;i++){const e=ents[i];if(e.dead)continue;const cx=Math.min(nx-1,Math.max(0,e.x/cs|0)),cy=Math.min(nx-1,Math.max(0,e.y/cs|0));GRD.cells[cy*nx+cx].push(i);if(e.b&&e.r>br)br=e.r}
 GRD.arr=ents;GRD.n0=ents.length;GRD.ex.length=0;GRD.br=br;
 if(GRD.lvA!==LV){GRD.lvA=LV;let m=0;for(let i=0;i<LV.length;i++)if(LV[i]>m)m=LV[i];GRD.hg=1+.2*(Math.ceil(m)+Math.ceil(RHM*2/LH))}}
const grdMoved=e=>{if(GRD.arr)GRD.ex.push(e)};
const AQ={u:null,range:0,d:null,bd:1e9,best:null,bi:-1};
function acqTest(e,i){const u=AQ.u,d=AQ.d;if(e.dead||!foe(e.team,u.team)||!canHit(d,e)||hidden(e,u.team)||(u.team!==0&&conc(e)))return;
 let ds=edge(u,e);if(ds>AQ.range*hgB(u,e)||(d.minR&&ds<d.minR))return;if(!upOK(u,e))return;if(u.team===0&&!vis[tile(e.y)*MW+tile(e.x)])return;if(e.b&&!e.d.range)ds=ds*1.6+60;if(AIF[u.team]){ds*=.5+.5*e.hp/(e.max||1);if(e.d.range>0&&!e.b)ds-=25;if(e.d.truck)ds-=20}
 if(ds<AQ.bd||(ds===AQ.bd&&i<AQ.bi)){AQ.bd=ds;AQ.best=e;AQ.bi=i}}
function acquire(u,range,w){if(u.camo&&!u.d.snp&&!(u.ord&&u.ord.t==='atk'))return null;AQ.u=u;AQ.range=range;AQ.d=w||u.d;AQ.bd=1e9;AQ.best=null;AQ.bi=-1;
 if(GRD.arr!==ents){for(let i=0,n=ents.length;i<n;i++)acqTest(ents[i],i)}
 else{const cs=GRD.cs,nx=GRD.nx,R=range*GRD.hg+GRD.br*.8+48,x0=Math.max(0,(u.x-R)/cs|0),x1=Math.min(nx-1,(u.x+R)/cs|0),y0=Math.max(0,(u.y-R)/cs|0),y1=Math.min(nx-1,(u.y+R)/cs|0);
  for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){const C=GRD.cells[cy*nx+cx];for(let k=0;k<C.length;k++)acqTest(ents[C[k]],C[k])}
  for(let i=GRD.n0,n=ents.length;i<n;i++)acqTest(ents[i],i);
  for(const e of GRD.ex)acqTest(e,ents.indexOf(e))}
 const b=AQ.best;AQ.u=AQ.best=null;return b}
const FLS=[];
function launch(u,T,w){const d=w||u.d;if(u.d.gar)u.revT=time+12;if(HMAX&&!u.d.air&&T.team>=0&&!T.d.air&&LV[tile(u.y)*MW+tile(u.x)]>capOf(T)){const f=FLS.find(q=>q.id===u.id&&q.tm===T.team);if(f){f.t=2.2;f.x=u.x;f.y=u.y}else FLS.push({id:u.id,x:u.x,y:u.y,t:2.2,tm:T.team})}if(u.d.sub)u.revealT=time+5;const a=Math.atan2(T.y-u.y,T.x-u.x);let mx=u.x+Math.cos(a)*(u.b?10:u.r),my=u.y+Math.sin(a)*(u.b?10:u.r),mh=altOf(u)+2;
 const prof=pjProf(u,d),M=d.dep?mlMuzzle(u):muzzleW(u,prof==='skim'&&u.d.nav||prof==='cruise'||prof==='vlsaa');if(M&&hyp(M.x-u.x,M.y-u.y)<u.r*2.6+24){mx=M.x;my=M.y;mh=M.h}
 if(d.laser){hurt(T,d.dmg*mult(d.wt,T)*vm(u)*upP(u,T),u);addFx({k:'lz',x:mx,y:my,x2:T.x,y2:T.y,t:0,life:.32,h:mh,h2:altOf(T)+3});fxLight(mx,my,mh+4,60,1.6,.12,0x7fe8ff);fxSpark(T.x,T.y,altOf(T));sfx(wsnd(u,d),u.x,u.y);return}
 if(!d.pj){hurt(T,d.dmg*mult(d.wt,T)*vm(u)*upP(u,T),u);addFx({k:'tr',x:mx,y:my,x2:T.x+(rnd()-.5)*6,y2:T.y+(rnd()-.5)*6,t:0,life:d.wt==='cannon'?.12:.09,h:mh,h2:altOf(T)+2,wt:d.wt});sfx(wsnd(u,d),u.x,u.y);if(T.b||T.d.arm!=='inf')sfx(d.wt==='cannon'?'HIT-AC':'HIT-BUL',T.x,T.y)}
 else{let tx=T.x,ty=T.y;if(d.pj==='rocket'||d.pj==='mrk'){tx+=(rnd()-.5)*36;ty+=(rnd()-.5)*36}
  const P={k:d.pj,x:mx,y:my,id:T.id,tx,ty,spd:d.lob?240:PJS[d.pj],lob:d.lob?1:0,dmg:d.dmg*vm(u)*upP(u,T),wt:d.wt,spl:d.splash||0,team:u.team,src:u.id,air:!!T.d.air,a,sm:0,d0:hyp(tx-mx,ty-my)||1,h0:mh,h1:altOf(T)+(T.b?(T.d.ht||20)*.45:T.d.air?0:4),tr:trkOf(u,d,prof)};
  if(prof){P.prof=prof;P.hz=mh;P.vz=0;P.sf=0;P.vt=prof==='cruise'?.85:prof==='skim'?(u.d.nav?.55:.2):prof==='vlsaa'?.32:prof==='top'?.16:prof==='aa'?.1:0;P.ap=prof==='top'?mh+Math.min(58,P.d0*.3):prof==='cruise'?Math.max(70,HMAX+34):Math.max(14,P.h1+10)}
  if(d.pj==='mrk')mrkLaunch(P,u,T);projs.push(P);sfx(wsnd(u,d),u.x,u.y);
  if(d.pj==='shell'&&u.m){u.m.userData.rec=1;if(!u.d.nav&&visAt(u.x,u.y)&&nearCam(u.x,u.y))for(let i=0;i<nq(10);i++){const q=i/10*TAU;psS.add(u.x+Math.cos(q)*u.r*.8,(u.gh||0)+2,u.y+Math.sin(q)*u.r*.8,Math.cos(q)*30,4+Math.random()*4,Math.sin(q)*30,.9+Math.random()*.5,6,18,.72,.66,.55,.45)}}
  if(P.vt>.3&&visAt(mx,my))for(let i=0;i<nq(9);i++)psS.add(mx+R1()*4,mh+2,my+R1()*4,R1()*22,8+Math.random()*30,R1()*22,1.4+Math.random()*.8,7,26,.88,.88,.86,.55)}
 addFx({k:'fl',x:mx,y:my,h:mh,a:prof&&P_UP[prof]?undefined:a,wt:d.wt,s:d.wt==='shell'||d.wt==='cannon'?16:d.wt==='missile'||d.wt==='rocket'?12:d.wt==='aa'?10:d.arm==='inf'||u.d.arm==='inf'?5:8})}
const P_UP={cruise:1,vlsaa:1};
function pjProf(u,d){if(!d.pj)return null;if(d.pj==='aa')return u.d.nav?'vlsaa':'aa';if(d.pj==='missile')return u.d.air?'air':u.d.arm==='inf'?'top':(u.d.nav||u.type==='cb')?'skim':'air';if(d.pj==='rocket'&&u.d.nav)return'cruise';if(d.pj==='rocket'&&u.d.air)return'air';return null}
const _mv=new T3.Vector3();
function muzzleW(u,deck){const g=u.m;if(!g||!g.parent)return null;const ud=g.userData,M=ud.muz;if(!M)return null;
 if(u.mk&&ud.tx&&APM.parts[u.mk]&&APM.mz[u.mk]){/* soldiers inside the APC fire from their own add-on */const Z=APM.mz[u.mk],n=u.mi=(u.mi||0)+1,r=u.mk==='fpv'?0:u.ang-u.tang,c=Math.cos(r),sn=Math.sin(r),q=Z[n%Z.length];let ox,oy,oz;
  if(u.mk==='rifle'){/* the guns on the side facing the target, front and back in turn */const G=APM.guns[(Math.sin(r)<0?0:2)+(n&1)];ox=G[0];oy=G[1];oz=G[2]}else{ox=APM.door[0];oy=APM.door[1];oz=0}
  try{g.updateWorldMatrix(true,false)}catch(e){return null}_mv.set(q[0]*c+q[2]*sn+ox,q[1]+oy,-q[0]*sn+q[2]*c+oz).applyMatrix4(g.matrixWorld);return{x:_mv.x,y:_mv.z,h:_mv.y}}const P=deck&&M.dk?M.dk:M.p;if(!P)return null;
 const o=!deck&&M.t&&ud.tur?ud.tur:g;try{o.updateWorldMatrix(true,false)}catch(e){return null}_mv.set(P[0],P[1],P[2]).applyMatrix4(o.matrixWorld);return{x:_mv.x,y:_mv.z,h:_mv.y}}
function fire(u,T){u.lfT=time;if(u.d.carrier){launchDrones(u,T);u.cd=1;return}u.cd=u.d.rof*(.92+rnd()*.16)/(1+.1*(u.rank||0));u.lt=T.id;if(u.d.sal)salvoCd(u);if(u.d.burst){u.bl=u.d.burst-1;u.btm=u.d.bi||.22}launch(u,T);if(u.d.cdr&&--u.ammo<=0)u.ret=true}
function despawn(u){u.dead=true;byId.delete(u.id);const i=sel.indexOf(u);if(i>=0){sel.splice(i,1);uiDirty=true}}
function deckSpot(m,i){const k=SHIPK.dcs,x=DCS_SLOT[i]*k,c=Math.cos(m.ang),sn=Math.sin(m.ang);return{x:m.x+c*x,y:m.y+sn*x,h:(8.8+.5+1.3)*k}}
function launchDrones(u,T){let n=0;u.bay.forEach((b,i)=>{if(b.st!=='rdy'||n)return;const P=deckSpot(u,i),dr=mk('cdr',u.team,P.x,P.y);dr.mom=u.id;dr.slot=i;dr.ammo=2;dr.ang=u.ang;dr.cdA=P.h;dr.toff=0;dr.hd=u.ang;dr.atkT=T.id;b.st='out';b.id=dr.id;b.land=undefined;n++});if(n)sfx('ui',u.x,u.y)}
function updBay(u,dt){for(const b of u.bay){if(b.st==='out'){const dr=byId.get(b.id);if(!dr||dr.dead){b.st='rel';b.t=14}}else if(b.st==='rel'){b.t-=dt;if(b.t<=0)b.st='rdy'}}}
// carrier drone flight: short take-off run, normal attack, then a banked U-turn back, an approach over the bow and a landing on its deck spot
const CDR_TURN=1.9,CDR_CRUISE=()=>Math.max(58,HMAX+38),cdrFloor=(u,h)=>onWater(u.x,u.y)?h:Math.max(h,Math.min(CDR_CRUISE(),GH(u.x,u.y)+40));
function cdrFly(u,tx,ty,dt,spd,rate){const want=Math.atan2(ty-u.y,tx-u.x);let da=Math.atan2(Math.sin(want-u.hd),Math.cos(want-u.hd));const st=clamp(da,-rate*dt,rate*dt);u.hd+=st;u.ang=u.hd;u.bank=(u.bank||0)+((dt>0?-st/dt*.42:0)-(u.bank||0))*Math.min(1,dt*6);u.x+=Math.cos(u.hd)*spd*dt;u.y+=Math.sin(u.hd)*spd*dt;u.mv=true;return Math.abs(da)}
function updCDr(u,dt){const m=byId.get(u.mom);if(!m||m.dead){u.cdA=undefined;if(u.life===undefined)u.life=4;return false}
 if(u.hd===undefined)u.hd=u.ang;
 if(u.toff!==undefined){u.toff+=dt;const k=clamp(u.toff/1.6,0,1),H0=deckSpot(m,u.slot||0).h;u.cdA=Math.max(cdrFloor(u,H0),H0+(CDR_CRUISE()-H0)*k*k);cdrFly(u,u.x+Math.cos(u.hd)*50,u.y+Math.sin(u.hd)*50,dt,60+115*k,.6);if(k>=1){u.toff=undefined;u.cdA=undefined;const T=byId.get(u.atkT);if(T&&!T.dead)order(u,{t:'atk',id:T.id})}return true}
 if(!u.ret){if(u.tgt||(u.ord&&u.ord.t==='atk'))u.idl=0;else if((u.idl=(u.idl||0)+dt)>1.2)u.ret=true;if(hyp(u.x-m.x,u.y-m.y)>m.d.range+320)u.ret=true;if(!u.ret){u.hd=u.ang;u.bank=(u.bank||0)*Math.max(0,1-dt*4);return false}}
 u.ord=null;u.tgt=0;u.path=null;const c=Math.cos(m.ang),sn=Math.sin(m.ang),i=u.slot||0,S=deckSpot(m,i);
 if(!u.ph){u.ph='app'}
 if(u.ph==='app'){const ax=m.x+c*m.r*2.6,ay=m.y+sn*m.r*2.6;cdrFly(u,ax,ay,dt,175,CDR_TURN);if(hyp(ax-u.x,ay-u.y)<46)u.ph='fin';return true}
 const d=hyp(S.x-u.x,S.y-u.y),sp=Math.max(55,Math.min(175,d*1.6));cdrFly(u,S.x,S.y,dt,sp,2.6);u.cdA=Math.max(cdrFloor(u,S.h),S.h+(CDR_CRUISE()-S.h)*clamp((d-6)/110,0,1));
 if(d<7){const sl=m.bay.find(b=>b.id===u.id);if(sl){sl.st='rel';sl.t=5;sl.land=time}despawn(u)}
 return true}
const lerpA=(a,b,t)=>{let d=((b-a+PI)%TAU+TAU)%TAU-PI;return a+d*Math.min(1,t)};
/* heavy vehicles with d.trn (radians a second) swing round slowly: returns how far they still have to turn */
function turnTo(u,a,dt){const e=Math.atan2(Math.sin(a-u.ang),Math.cos(a-u.ang)),m=u.d.trn*dt;u.ang+=clamp(e,-m,m);return Math.max(0,Math.abs(e)-m)}
function stepMove(u,dt){if(!u.path)return;const p=u.path[u.pi];
 const B=blkOf(u);if(B&&B[tile(p.y)*MW+tile(p.x)]){const f=u.path[u.path.length-1];setPath(u,f.x,f.y);if(!u.path)return}
 const q=u.path[u.pi],dx=q.x-u.x,dy=q.y-u.y,ds=hyp(dx,dy);let sp=u.d.spd*dt*(u.run?1.35:1)*(u.lk||1);/* infantry run into a fight */
 if(B&&!u.d.nav){const t=terr[tile(u.y)*MW+tile(u.x)];if(t===7||t===5)sp*=u.d.arm==='inf'?1.1:1.3;else if(t===6)sp*=.75;else if(t===10)sp*=.5;else if(u.d.amph&&WET[t])sp*=.8;if(RHM)sp*=hillF(u,dx,dy,ds)}
 if(u.fg&&u.fg.lead&&u.fg.g.active){const g=u.fg.g;sp*=Math.min(1,g.spd/u.d.spd)*g.wait}
 if(u.d.trn&&ds>2){const e=turnTo(u,Math.atan2(dy,dx),dt);u.mv=true;if(e>.45)return;/* pivots on the spot first */sp*=1-e*1.6}
 if(ds<=sp){u.x=q.x;u.y=q.y;if(++u.pi>=u.path.length)u.path=null}else{u.x+=dx/ds*sp;u.y+=dy/ds*sp;if(!u.d.trn)u.ang=lerpA(u.ang,Math.atan2(dy,dx),dt*(u.d.nav?3.5:9))}u.mv=true;
 if(B&&!u.d.nav){const t=terr[tile(u.y)*MW+tile(u.x)];u.gh=u.d.amph&&WET[t]&&(t!==5||u.gh<8)?-2.5:groundH(u.x,u.y)}}
function order(u,o){if(u&&u.sh&&o&&!o.sh&&!(NETC&&!NETAPPLY))u.sh=null;/* a new order ends a lifter's shuttle runs */if(NETC&&!NETAPPLY){if(u&&u.team===0&&o){netCmd({c:'o',id:u.id,o:netSer(o)});if(o.t==='atk')uvOrder([u],'atk')}return}if(FR&&u.team===0&&o&&(o.t==='move'||o.t==='amove'||o.t==='atk'))frOrd(u,o);if(o&&o.t==='atk'&&u.team===0)uvOrder([u],'atk');u.orb=null;u.ga=null;if(!o.rte)u.rte=null;if(!o.rq&&u.rqB){u.rqB=0;u.rqT=undefined}u.fg=null;u.rx=u.hs=null;u.ord=o;u.tgt=0;u.path=null;u.rp=0;u.wq=null;u.hold=false;if(o.t==='move'||o.t==='amove'){setPath(u,o.x,o.y);if(u.path){const f=u.path[u.path.length-1];o.x=f.x;o.y=f.y}}if(o.t==='harv')u.st=u.cargo?'toBase':'toPile'}
// escorting a unit: keep a little way off it, each escort on its own side
function folStep(u,o){const F=byId.get(o.id);if(!F||F.dead||F.team!==u.team){u.ord=null;u.path=null;return}const ds=hyp(F.x-u.x,F.y-u.y),keep=F.r+u.r+28+(u.rte?Math.hypot(u.rte.off.x,u.rte.off.y)*.6:0);if(ds>keep+26&&u.rp<=0){const a=Math.atan2(u.y-F.y,u.x-F.x);setPath(u,F.x+Math.cos(a)*keep,F.y+Math.sin(a)*keep);u.rp=.5}else if(ds<keep)u.path=null}
const acqR=u=>Math.max(u.d.range,u.d.kami?240:150)+(u.ord&&u.ord.t==='amove'?70:35);

/* route plotting shared out: at most 5 per simulation step */
const chaseN={t:-1,n:0};function plotOK(){if(chaseN.t!==time){chaseN.t=time;chaseN.n=0}return chaseN.n++<5}
function updUnit(u,dt){const d=u.d;u.cd-=dt;u.scan-=dt;u.rp-=dt;u.mv=false;if(u.hit>0)u.hit-=dt;
 if(u.life!==undefined&&(u.life-=dt)<=0){kill(u);return}
 if(u.xw>time)return;// still driving out of the building it was built in
 if(d.aps&&u.aps>0)u.aps-=dt;
 if(u.rank>1&&u.hp<u.max)u.hp=Math.min(u.max,u.hp+u.max*(u.rank-1)*.01*dt);
 {const B=blkOf(u);if(B&&B[tile(u.y)*MW+tile(u.x)]){const f=nearFree(tile(u.x),tile(u.y),u.x,u.y,B);if(f){u.x=(f[0]+.5)*TS;u.y=(f[1]+.5)*TS;grdMoved(u);u.path=null;const o_=u.ord;if(o_&&(o_.t==='move'||o_.t==='amove')&&!u.fg)setPath(u,o_.x,o_.y)}}}
 if(u.rte)rteStep(u);
 if(u.cargoU&&u.cargoU.length&&!d.lhd)updCargoW(u,dt);
 if(d.lift){/* heavy lifter: slower with a vehicle on the cables; drops low to pick up or set down, ramp open for troops */const v=u.cargoU.find(isVeh);u.lk=v?(v.d.arm==='heavy'?.55:.78):1;u.ramp=u.rmT>time?1:0;
  const cr=Math.max(58,HMAX+38),g=GH(u.x,u.y),want=u.ramp?g+15:u.lvT>time?g+34:cr;u.hov=u.hov===undefined?cr:u.hov+(want-u.hov)*Math.min(1,dt*1.6);if(u.ulq&&time>=u.ulq){u.ulq=0;u.ulGo=1;unload(u)}if(u.ulq){u.path=null;u.ord=null}else if(u.sh)shuttleStep(u,dt)}
 if(u.type==='scout')camoUpd(u,dt);else if(d.snp)snpCamo(u);
 if(d.med)medHeal(u,dt);
 if(d.truck){if(d.sdr)updTruck(u,dt);else updHauler(u,dt);return}
 if(d.brl&&updBrl(u,dt))return;
 if(d.dozer){updDozer(u,dt);return}
 if(d.carrier)updBay(u,dt);
 if(d.lhd&&updLHD(u,dt))return;
 if(d.cdr&&updCDr(u,dt))return;
 if(d.jet){updJet(u,dt);return}
 let o=u.ord,T=null;
 if(o&&o.t==='load'&&d.dep&&u.dep>0){depStep(u,false,dt);return}
 if(o&&o.t==='load'){loadStep(u,dt);return}
 if(d.eng){updEng(u,dt);return}
 const inForm=!!(u.fg&&!u.fg.lead&&u.fg.g.active&&!(u.fg.g.en&&d.range>0&&o&&o.t==='amove'&&u.fg.g.eT&&canHit(d,u.fg.g.eT))&&o&&(o.t==='move'||o.t==='amove'));
 if(o&&o.t==='atk'){T=byId.get(o.id);if(!T||T.dead||!canHit(d,T)||hidden(T,u.team)){u.ord=o=null;u.path=null;T=null}}
 if(!T){if(u.scan<=0){u.scan=.3+rnd()*.2;const a=u.ga?gaPick(u):u.stance==='focus'&&(u.d.sub/* FOCUSED submarine = holds fire, stays silent */||o&&o.t==='move')?null:acquire(u,o&&o.t==='move'?Math.max(d.range,1):acqR(u));u.tgt=a?a.id:0}
  T=u.tgt?byId.get(u.tgt):null;if(!T||T.dead){T=null;u.tgt=0}}
 if(d.dep&&o&&o.t==='move')T=null;/* cannot fire on the move: drive first, then look for targets */
 let inR=false;
 if(T){const ds=edge(u,T);inR=ds<=d.range*hgB(u,T)*(d.dep&&u.path&&!(u.dep>0)?.93:1)/* drives a little further in, so it need not pack up again at once */&&(!d.minR||ds>=d.minR)&&upOK(u,T);
  if(d.kami){if(!(o&&o.t==='move')){if(u.rp<=0){u.path=[{x:T.x,y:T.y}];u.pi=0;u.rp=.15}
    if(hyp(T.x-u.x,T.y-u.y)<12+(T.b?T.r*.5:0)){splash(u.x,u.y,d.splash,d.dmg,d.wt,u.team,u,false);boom(u.x,u.y,26);u.dead=true;byId.delete(u.id);const i=sel.indexOf(u);if(i>=0){sel.splice(i,1);uiDirty=true}return}}}
  else if(o&&o.t==='move'){}
  else if(inR)u.path=null;
  else if(!inForm&&u.rp<=0&&!(d.minR&&ds<d.minR)&&d.range>0&&!(u.hold&&!o)){/* ships keep a route that still leads to the target and re-plot only when it has moved; at most a few units plot per step */
   if(d.nav&&u.path&&u.path===u.cp&&u.cT===T.id&&hyp(T.x-u.cX,T.y-u.cY)<40)u.rp=.6;else if(plotOK()){setPath(u,T.x,T.y);u.cp=u.path;u.cT=T.id;u.cX=T.x;u.cY=T.y;u.rp=u.path||!d.nav?.6:1.6}}
 }else if(inForm){}
 else if(o&&o.t==='amove'){if(!u.path&&u.wq&&u.wq.length&&d.nav&&!plotOK()){}else if(!u.path&&u.wq&&u.wq.length){const p=u.wq.shift();setPath(u,p.x,p.y);if(d.nav&&!u.wq.length&&u.path){const f=u.path[u.path.length-1];o.x=f.x;o.y=f.y}/* goal = the nearest water it can reach */}else if(!u.path){const ds=hyp(o.x-u.x,o.y-u.y);if(ds<=22)u.ord=null;else if(u.rp<=0){setPath(u,o.x,o.y);u.rp=.5;if(!u.path)u.ord=null}}}
 else if(o&&o.t==='fol')folStep(u,o);
 else if(o&&o.t==='move'){if(!u.path){if(u.wq&&u.wq.length&&d.nav&&!plotOK()){}else if(u.wq&&u.wq.length){const p=u.wq.shift();setPath(u,p.x,p.y);if(d.nav&&!u.wq.length&&u.path){const f=u.path[u.path.length-1];o.x=f.x;o.y=f.y}/* goal = the nearest water it can reach */}else if(hyp(o.x-u.x,o.y-u.y)>48&&(o.rt||0)<4&&u.rp<=0){o.rt=(o.rt||0)+1;u.rp=.5;setPath(u,o.x,o.y);if(!u.path)u.ord=null}else if(u.rp<=0||hyp(o.x-u.x,o.y-u.y)<=48)u.ord=null}}
 if(d.arm==='inf'&&d.range>0){u.dn=!!(T&&inR&&!u.path);u.run=!!(T&&!inR&&!(o&&o.t==='move'))||!!(o&&o.t==='atk')}
 if(d.pass&&T&&!(o&&o.t==='move')){jetPass(u,T,dt);jetBurst(u,dt);return}
 if(d.dep){if(u.sn&&u.bl<1&&time-u.lfT>d.rel){u.sn=0;u.mi=0}/* quiet for long enough: boxes topped up */depStep(u,depWant(u,T,inR),dt);const go=T&&inR,k=u.dep>DEP_BOX&&depAim(u,go?Math.atan2(T.y-u.y,T.x-u.x):u.ga?Math.atan2(u.ga.y-u.y,u.ga.x-u.x):u.tang,dt);if(!(u.dep>DEP_BOX))u.tang=u.ang;if(go&&k&&u.dep>=1&&u.cd<=0)fire(u,T)}
 else if(T&&inR&&!d.kami){const a=Math.atan2(T.y-u.y,T.x-u.x);u.tang=lerpA(u.tang,a,dt*10);if(!d.tur&&!u.path)u.ang=lerpA(u.ang,a,dt*10);if(u.cd<=0)fire(u,T)}
 else if(d.tur)u.tang=lerpA(u.tang,u.ang,dt*4);
 if(u.bl>0){u.btm-=dt;if(u.btm<=0){const L=byId.get(u.lt);if(L&&!L.dead){launch(u,L);u.bl--;u.btm=u.d.bi||.22}else u.bl=0}}
 if(d.w2){u.cd2-=dt;if(u.cd2<=0){const T2=acquire(u,d.w2.range,d.w2);if(T2){launch(u,T2,d.w2);u.cd2=d.w2.rof*(.9+rnd()*.2)}else u.cd2=.35}}
 if(u.dep>0){/* legs are down */}else if(inForm&&!(T&&inR&&o&&o.t==='amove'))formStep(u,dt);else if(d.air&&u.type==='loiter'&&!T&&!o&&!u.path)orbit(u,dt);else{u.orb=null;stepMove(u,dt)}}
   function orbit(u,dt){const Rr=46,w=.27;if(!u.orb){let a=u.ang+PI/2,cx=u.x+Math.cos(a)*Rr,cy=u.y+Math.sin(a)*Rr;if(cx<Rr+40||cy<Rr+40||cx>WORLD-Rr-40||cy>WORLD-Rr-40){a=u.ang-PI/2;cx=u.x+Math.cos(a)*Rr;cy=u.y+Math.sin(a)*Rr;u.orb={x:cx,y:cy,a:a+PI,s:-1}}else u.orb={x:cx,y:cy,a:a+PI,s:1}}
    const O=u.orb;O.a+=O.s*w*dt;u.x=clamp(O.x+Math.cos(O.a)*Rr,4,WORLD-4);u.y=clamp(O.y+Math.sin(O.a)*Rr,4,WORLD-4);u.ang=O.a+O.s*PI/2;u.mv=true}

/* ---------- v9.4 winged aircraft: attack passes, never hovering over a target ----------
   jetPass: dive at the target, fire while in range and pointing at it, overfly, keep going a moment, turn back for another pass */
function jetPass(u,T,dt){const d=u.d;if(u.hd===undefined)u.hd=u.ang;u.path=null;const dx=T.x-u.x,dy=T.y-u.y,ds=hyp(dx,dy);
 /* v9.9: fire from range, then break away at once (never overfly); come back round for the next shot */
 if(u.brk>0){u.brk-=dt;const aw=Math.atan2(-dy,-dx)+(u.bsd||1)*.6;cdrFly(u,u.x+Math.cos(aw)*80,u.y+Math.sin(aw)*80,dt,d.spd,2.6)}
 else{cdrFly(u,T.x,T.y,dt,d.spd,1.9);if(ds<d.range*.45){u.brk=1.1;u.bsd=Math.sin(u.hd-Math.atan2(dy,dx))>0?1:-1}}
 u.tang=u.ang;const want=Math.atan2(dy,dx),da=Math.abs(Math.atan2(Math.sin(want-u.hd),Math.cos(want-u.hd)));
 if(!(u.brk>0)&&u.cd<=0&&da<.4&&edge(u,T)<=d.range&&(!d.jet||u.am>0)){fire(u,T);if(d.jet)u.am--;u.brk=1.6;u.bsd=Math.sin(u.hd-want)>0?1:-1}}
function jetBurst(u,dt){if(u.bl>0){u.btm-=dt;if(u.btm<=0){const L=byId.get(u.lt);if(L&&!L.dead){launch(u,L);u.bl--;u.btm=u.d.bi||.22}else u.bl=0}}}
/* ---------- F-47 stealth fighter: 2 per airfield, parked on the airfield's stands. Takes off for an order, makes attack passes,
   then flies home, lands and rearms (8 s). Loadout: air-to-air missiles (4) or air-to-ground rocket salvos (2 x 4 rockets) ---------- */
const F47N=2,F47AM={aa:4,ag:1},F47RE=8;
function padSpot(b,i){const r=b.rot||0,c=Math.cos(r),sn=Math.sin(r),lx=i?21.5:-21.5,lz=14;return{x:b.x+lx*c+lz*sn,y:b.y-lx*sn+lz*c,h:(b.bh||0)+6.1,a:-r}}
function setLoad(u,v){if(u.js==='park'){if(u.lo!==v){f47Lo(u,v);u.am=0;u.rt=0}}else u.loN=v===u.lo?null:v}
function f47Lo(u,lo){u.lo=lo;u.d=lo==='ag'?Object.assign({},D.f47,D.f47.agw):D.f47}
const f47Of=(b,i)=>ents.find(e=>!e.dead&&e.d.jet&&e.home===b.id&&e.slot===i);
function freeAF(team,u){for(const b of ents){if(b.dead||b.team!==team||b.type!=='af'||!b.done)continue;for(let i=0;i<F47N;i++){const e=f47Of(b,i);if(!e||e===u)return{b,i}}}return null}
function f47Count(team){let n=0;for(const e of ents)if(!e.dead&&e.team===team&&(e.type==='f47'||(e.b&&e.queue)))n+=e.type==='f47'?1:e.queue.filter(k=>k==='f47').length;return n}
function f47Room(team){return f47Count(team)<F47N*ents.filter(b=>!b.dead&&b.team===team&&b.type==='af'&&b.done).length}
function updJet(u,dt){const d=u.d;if(u.hd===undefined)u.hd=u.ang;if(u.am===undefined)u.am=F47AM[u.lo||'aa'];if(!u.lo)f47Lo(u,'aa');
 let H=u.home?byId.get(u.home):null;if(!H||H.dead||H.team!==u.team){H=null;u.home=0;const f=freeAF(u.team,u);if(f){u.home=f.b.id;u.slot=f.i;H=f.b}}
 const S=H?padSpot(H,u.slot):null;let o=u.ord;
 if(u.js==='park'){if(!S){u.js='fly';u.cdA=undefined;return}
  u.x=S.x;u.y=S.y;u.hd=u.ang=u.tang=S.a;u.cdA=S.h;u.bank=0;u.path=null;
  if(u.am<F47AM[u.lo]){u.rt=(u.rt||0)+dt;if(u.rt>=F47RE){u.am=F47AM[u.lo];u.rt=0}}
  if(!o&&u.lo==='aa'&&u.am>0&&u.scan<=0){u.scan=.5;const a=acquire(u,420);if(a)u.ord=o={t:'atk',id:a.id}}
  if(o&&(o.t==='atk'||o.t==='move'||o.t==='amove')){if(u.am>0){u.js='toff';u.toff=0;u.idl=0}}else if(o)u.ord=null;
  return}
 if(u.js==='toff'){u.toff+=dt;const k=clamp(u.toff/2.4,0,1),H0=S?S.h:CDR_CRUISE();u.cdA=H0+(CDR_CRUISE()-H0)*k*k;cdrFly(u,u.x+Math.cos(u.hd)*60,u.y+Math.sin(u.hd)*60,dt,30+(d.spd-30)*k,.5*k);u.tang=u.ang;if(k>=1){u.js='fly';u.cdA=undefined}return}
 if(u.js==='rtb'){jetBurst(u,dt);/* rockets still leaving the pods while it turns for home */if(!S){u.js='fly';u.cdA=undefined;return}const c=Math.cos(S.a),sn=Math.sin(S.a);u.ord=null;u.tgt=0;
  if(u.ph!=='fin'){const ax=clamp(S.x-c*260,40,WORLD-40),ay=clamp(S.y-sn*260,40,WORLD-40);cdrFly(u,ax,ay,dt,d.spd,1.5);u.tang=u.ang;if(hyp(ax-u.x,ay-u.y)<60)u.ph='fin';return}
  const ds=hyp(S.x-u.x,S.y-u.y),sp=Math.max(26,Math.min(d.spd,ds*1.1));cdrFly(u,S.x,S.y,dt,sp,ds<30?4:1.8);u.tang=u.ang;u.cdA=S.h+(CDR_CRUISE()-S.h)*clamp((ds-6)/230,0,1);
  if(ds<4){u.js='park';u.ph=null;u.rt=0;u.mv=false;if(u.loN){f47Lo(u,u.loN);u.loN=null;u.am=0}}
  return}
 /* in the air on a mission */
 let T=null;if(o&&o.t==='atk'){T=byId.get(o.id);if(!T||T.dead||!canHit(d,T)||hidden(T,u.team)){u.ord=o=null;T=null}}
 if(!T&&u.am>0&&!(o&&o.t==='move')){if(u.scan<=0){u.scan=.3+rnd()*.2;const a=acquire(u,d.range+160);u.tgt=a?a.id:0}T=u.tgt?byId.get(u.tgt):null;if(T&&T.dead){T=null;u.tgt=0}}
 if(T){u.idl=0;jetPass(u,T,dt);jetBurst(u,dt);if(u.am<=0&&S){u.js='rtb';u.ph=null}return}
 if(o&&(o.t==='move'||o.t==='amove')){cdrFly(u,o.x,o.y,dt,d.spd,1.6);u.tang=u.ang;if(hyp(o.x-u.x,o.y-u.y)<70)u.ord=null;return}
 if(S&&((u.idl=(u.idl||0)+dt)>1.5||u.am<=0)){u.js='rtb';u.ph=null;return}
 orbit(u,dt)}
