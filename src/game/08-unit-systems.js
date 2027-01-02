/* ---------- vehicles vs infantry: big vehicles crush enemy soldiers (not cyborgs), small ones knock them aside and hurt them ---------- */
const SMALLV={scout:1,rdog:1};
function onCrush(v,f){/* crush sound goes here */}
function onKnock(v,f){/* hit sound goes here */}
function runOver(v,f,d,rr){if(!v.path||v.d.arm==='inf'||!foe(v.team,f.team)||f.dead)return 0;
 const big=!SMALLV[v.type];
 if(big&&!f.d.cyb){if(d<rr*.7){f.crushed=1;hurt(f,f.hp+1,v);addFx({k:'sm',x:f.x,y:f.y,h:2});onCrush(v,f);return 1}return 2}
 if((f.knT||0)<=time){f.knT=time+.6;hurt(f,f.d.hp*(big?.1:.18),v);onKnock(v,f)}return 0}
/* pushes overlapping units apart. Pairs are visited in the same order as a full i<j scan, but only pairs that can
   touch: candidates come from a grid of start positions with a margin wider than any push in one call. */
const SEP={us:[],cells:null,nx:0,cand:[]};
/* how far a vehicle's outline (a rounded box) reaches in the direction nx,ny */
const half=(u,Z,nx,ny)=>{const c=Math.cos(u.ang),n=Math.sin(u.ang),l=Math.abs(nx*c+ny*n)*Z[0]/2,w=Math.abs(ny*c-nx*n)*Z[1]/2;return Math.max(Math.sqrt(l*l+w*w),(l+w)*.93)};
/* wide tanks (ri): soldiers may walk as close as the smaller figure, or they get shoved off their way */
function sepPair(a,b){let rr=((a.d.ri&&b.d.arm==='inf'?a.d.ri:a.r)+(b.d.ri&&a.d.arm==='inf'?b.d.ri:b.r))*.85;const dx=b.x-a.x,dy=b.y-a.y,A=VSZ[a.type],B=VSZ[b.type],ov=A&&B&&a.L===b.L,rm=ov?Math.max(rr,(A[0]+B[0])/2+2):rr;if(dx>rm||dx<-rm||dy>rm||dy<-rm)return;if(a.L!==b.L)return;
 if(ov&&a.type==='truck'&&b.type==='truck'&&(a.slip>time||b.slip>time))return;
 if(ov){/* two vehicles: longer than wide, so nose to tail they need more room than side by side */const h=hyp(dx,dy);if(h>=rm)return;if(h>.05)rr=Math.max(rr,half(a,A,dx/h,dy/h)+half(b,B,dx/h,dy/h)+2)}
 let d=hyp(dx,dy);if(d>=rr)return;let nx,ny;if(d<.05){const an=rnd()*TAU;nx=Math.cos(an);ny=Math.sin(an);d=0}else{nx=dx/d;ny=dy/d}
 const ia=a.d.arm==='inf',ib=b.d.arm==='inf';
 if(ia!==ib&&!a.d.air&&!b.d.air&&!a.d.nav&&!b.d.nav){const v=ia?b:a,f=ia?a:b,sg=ia?-1:1,ro=runOver(v,f,d,rr);if(ro)return;
  const p=(rr-d)*.45;f.x+=nx*p*sg;f.y+=ny*p*sg;return}
 const p=(rr-d)*.2,wk=u=>u.dep>0?.03:u.path?.35:u.type==='truck'&&(u.st==='load'||u.st==='unload')&&u.hs?.06:1/* a hauler at work stays put */,wa=wk(a),wb=wk(b);a.x-=nx*p*wa;a.y-=ny*p*wa;b.x+=nx*p*wb;b.y+=ny*p*wb}
function separate(){const us=SEP.us;us.length=0;let mr=0;for(const e of ents)if(!e.dead&&!e.b&&!e.pile){e.ox=e.x;e.oy=e.y;us.push(e);if(e.r>mr)mr=e.r}
 const n=us.length;
 if(n<48){for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)sepPair(us[i],us[j])}
 else{const cs=128,nx=Math.ceil(WORLD/cs),M=96;if(!SEP.cells||SEP.nx!==nx){SEP.nx=nx;SEP.cells=[];for(let i=0;i<nx*nx;i++)SEP.cells.push([])}else for(const c of SEP.cells)c.length=0;
  const C=SEP.cells,cand=SEP.cand;for(let i=0;i<n;i++){const e=us[i];C[Math.min(nx-1,Math.max(0,e.y/cs|0))*nx+Math.min(nx-1,Math.max(0,e.x/cs|0))].push(i)}
  for(let i=0;i<n;i++){const a=us[i],R=(a.r+mr)*.85+M,x0=Math.max(0,(a.x-R)/cs|0),x1=Math.min(nx-1,(a.x+R)/cs|0),y0=Math.max(0,(a.y-R)/cs|0),y1=Math.min(nx-1,(a.y+R)/cs|0);cand.length=0;
   for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){const L=C[cy*nx+cx];for(let k=0;k<L.length;k++)if(L[k]>i)cand.push(L[k])}
   if(cand.length>1)cand.sort((p,q)=>p-q);for(let k=0;k<cand.length;k++)sepPair(a,us[cand[k]])}}
 for(const u of us){u.x=clamp(u.x,6,WORLD-6);u.y=clamp(u.y,6,WORLD-6);const B=blkOf(u);if(B&&B[tile(u.y)*MW+tile(u.x)]){u.x=u.ox;u.y=u.oy}if(MBE.size&&B&&!u.d.nav){const P=mbeAt(u.x,u.y);if(P)mbKeep(u,P)}}}
const pH=p=>p.A!==undefined?mrkH(p):p.hz!==undefined?p.hz:projH(p);
function updProjs(dt){for(let i=projs.length-1;i>=0;i--){const p=projs[i];
  if(p.prof&&p.vt>0){p.vt-=dt;p.vz=Math.min(p.vz+dt*(p.prof==='cruise'?380:p.prof==='top'?260:620),p.prof==='top'?55:280);p.hz+=p.vz*dt;continue}
  const mrk=p.k==='mrk';if(mrk&&!mrkStep(p,dt))continue;
  if(!mrk&&p.k!=='rocket'&&p.k!=='brk'){const T=byId.get(p.id);if(T&&!T.dead){p.tx=T.x;p.ty=T.y}}
  if(p.prof)p.sf=Math.min(1,p.sf+dt*(p.prof==='cruise'?1.3:2.8));
  const dx=p.tx-p.x,dy=p.ty-p.y,ds=hyp(dx,dy),sp=p.spd*dt*(p.prof?(.25+.75*p.sf):1);
  if(mrk||ds<=sp){const T=byId.get(p.id),src=byId.get(p.src)||{team:p.team,x:p.x,y:p.y,dead:true};
   impSnd(p,T);if(p.spl){const bl=!!(T&&T.gt&&src.d&&src.d.asw);splash(p.tx,p.ty,p.spl,p.dmg,p.wt,p.team,src,p.air,bl);if(bl)subBlind(p.tx,p.ty,p.dmg*mult(p.wt,SUBARM),src);fxBoom(p.tx,p.ty,p.spl*.8)}
   else if(T&&!T.dead){if(T.d.aps&&T.aps<=0&&p.k==='missile'){T.aps=9;addFx({k:'aps',x:T.x,y:T.y,t:0,life:.3})}else if(T.gt&&src.d&&src.d.asw&&!entAt(T.x,T.y,src))subBlind(p.tx,p.ty,p.dmg*mult(p.wt,SUBARM),src);else hurt(T,p.dmg*mult(p.wt,T),src);fxBoom(p.tx,p.ty,p.k==='shell'?8:p.k==='aa'?7:10,false,p.h1);fxSpark(p.tx,p.ty,p.h1+3)}
   if(p.spl&&T&&!T.dead&&T.d.aps&&T.aps<=0&&p.k==='fpv'){T.aps=9}
   projs.splice(i,1);continue}
  p.x+=dx/ds*sp;p.y+=dy/ds*sp;p.a=Math.atan2(dy,dx);
  if(p.k==='fpv'){const w=Math.sin(time*7.5+p.src*1.7)*sp*.45;p.x+=-dy/ds*w;p.y+=dx/ds*w}
  if(p.k==='torp'){p.wk=(p.wk||0)-dt;if(p.wk<=0&&visAt(p.x,p.y)){p.wk=.06;psS.add(p.x,1.2,p.y,R1()*3,2,R1()*3,1.1,3,9,.9,.95,1,.5)}}
  if(p.prof){const k=1-clamp((ds-sp)/p.d0,0,1),tr=Math.max(.06,(ds-sp)/(p.spd*(.25+.75*p.sf)));let hd,rate;
   if(p.prof==='top'){hd=k<.55?p.ap:p.h1;rate=k<.55?120:Math.abs(p.hz-p.h1)/tr*1.15}
   else if(p.prof==='skim'){const cr=Math.max(p.h1,8)+7;hd=k<.8?cr:k<.9?cr+26:p.h1;rate=k<.9?110:Math.abs(p.hz-p.h1)/tr*1.15}
   else if(p.prof==='cruise'){hd=k<.78?p.ap:k<.88?p.ap+38:p.h1;rate=k<.88?(p.hz>p.ap+20?150:90):Math.abs(p.hz-p.h1)/tr*1.15}
   else{hd=p.h1;rate=Math.max(p.prof==='air'?70:240,Math.abs(p.hz-p.h1)/tr)}
   p.hz+=clamp(hd-p.hz,-rate*dt,rate*dt)}}}

/* ---------- v1.5 systems ---------- */
const RANKX=[1,2.5,5],vm=u=>1+.15*(u.rank||0);
function gainXP(u,v){if(u.xp===undefined||u.b||u.life!==undefined)return;u.xp+=v;let r=0;for(const k of RANKX)if(u.xp>=u.d.cost*k)r++;
 if(r>u.rank){const f=(1+.12*r)/(1+.12*u.rank);u.max*=f;u.hp=Math.min(u.max,u.hp*f+u.max*.2);u.rank=r;if(u.team===0){addFx({k:'txt',x:u.x,y:u.y-6,s:['','VETERAN','ELITE','HEROIC'][r],t:0,life:1.5});sfx('ok')}}}
/* APC: how many of each kind are inside; APN of one kind bring their weapon out (fewer just ride along) */
const APN=4,apcCount=A=>{const c={};for(const p of A.cargoU)c[p.type]=(c[p.type]||0)+1;return c};
const apcLoad=A=>{const c={};for(const p of A.cargoU)c[p.type]=(c[p.type]||0)+1;const e=c.eng||0,m=c.med||0;return Object.keys(c).filter(k=>k!=='eng'&&k!=='med').map(k=>c[k]+' '+short(D[k].n)+(A.type!=='apc'?'':c[k]>=APN?' (weapon up)':' ('+(APN-c[k])+' more for the weapon)')).concat(e===1?['1 engineer (self-repair)']:e>1?[e+' engineers (repair field)']:[]).concat(m===1?['1 medic (heals passengers)']:m>1?[m+' medics (healing field)']:[]).join(', ')};
const apcHealR=n=>n<2?0:60+n*40;
function medHeal(u,dt){u.mh=(u.mh||0)-dt;if(u.mh>0)return;u.mh=.5;for(const v of ents){if(v.dead||v.team!==u.team||v.b||v.pile||v.d.arm!=='inf'||v.hp>=v.max)continue;if(hyp(v.x-u.x,v.y-u.y)>90)continue;v.hp=Math.min(v.max,v.hp+v.max*.035);if(rnd()<.6)addFx({k:'heal',x:v.x,y:v.y,t:0,life:.6})}}

/* sniper: still for 2 s anywhere -> ghillie camouflage (hidden unless an enemy comes within 90); keeps firing; moving breaks it */
function snpCamo(u){if(u.path||u.mv){if(u.camo){u.camo=null;if(u.team===0)uiDirty=true}u.ci=time;return}if(!u.camo&&time-(u.ci===undefined?(u.ci=time):u.ci)>=2){u.camo='gh';u.det=[0,0,0,0];if(u.team===0)uiDirty=true}}
function camoUpd(u,dt){const moving=!!(u.path||u.mv),fired=time-(u.lfT||-99)<2.5;
 if(moving||fired){if(u.camo){u.camo=null;if(u.team===0)uiDirty=true}u.ci=0;return}
 u.ci=(u.ci||0)+dt;if(u.camo||u.ci<2)return;const x=tile(u.x),y=tile(u.y);let r=0,t=0;
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=MW||yy>=MH)continue;const k=terr[yy*MW+xx];if(k===3||k===9)r++;else if(k===6)t++}
 if(r||t){u.camo=t>r?'tree':'rock';u.det=[0,0,0,0];if(u.team===0){uiDirty=true;if(sel.includes(u))toast('UGV camouflaged as a '+u.camo+' · holds fire, sees further')}}
 else if(u.team===0&&!u.camNo&&sel.includes(u)){u.camNo=1;toast('Park the UGV next to rocks or trees to camouflage it')}}
function drawCamo(){const now=performance.now()/1000;for(const e of ents){if(e.dead||!e.camo)continue;
  if(ally0(e.team)){const p=w2s(e.x,e.y,e.camo==='tree'?30:20);if(p.x<-20||p.y<-20||p.x>W+20||p.y>H+20)continue;hx.fillStyle='rgba(109,255,216,.9)';hx.strokeStyle='rgba(0,30,24,.8)';hx.lineWidth=1.2;hx.beginPath();hx.moveTo(p.x,p.y-5);hx.lineTo(p.x+4,p.y);hx.lineTo(p.x,p.y+5);hx.lineTo(p.x-4,p.y);hx.closePath();hx.fill();hx.stroke()}
  else if(vis[tile(e.y)*MW+tile(e.x)]&&!seen(e)){const ph=(now+e.id*1.7)%10;if(ph<.4){const p=w2s(e.x,e.y,8),a=.22*(1-ph/.4),g=hx.createRadialGradient(p.x,p.y,0,p.x,p.y,14);g.addColorStop(0,'rgba(255,255,240,'+a+')');g.addColorStop(1,'rgba(255,255,240,0)');hx.fillStyle=g;hx.beginPath();hx.arc(p.x,p.y,14,0,TAU);hx.fill()}}}}
/* where the welding arm would touch v, and how far that is from A's middle: the near side of a vehicle, the nearest wall of a building */
function weldPt(A,v){let x,y;if(v.b){const w=v.d.w*TS/2-3,h=v.d.h*TS/2-3;x=clamp(A.x,v.x-w,v.x+w);y=clamp(A.y,v.y-h,v.y+h)}else{const dx=A.x-v.x,dy=A.y-v.y,d=hyp(dx,dy)||1;x=v.x+dx/d*v.r*.6;y=v.y+dy/d*v.r*.6}return{x,y,d:hyp(A.x-x,A.y-y)}}
const weldable=(A,v)=>v!==A&&!v.dead&&v.team===A.team&&!v.pile&&v.hp<v.max&&(v.b?v.done:!v.d.air&&!v.d.nav&&v.d.arm!=='inf');
/* the nearest damaged vehicle or building inside the repair circle: the one the arm welds */
function apcWeldT(A,n){const R_=apcHealR(n);let b=null,bd=R_;for(const v of ents){if(!weldable(A,v)||v.path)continue;const d=weldPt(A,v).d;if(d<bd){bd=d;b=v}}return b?b.id:0}
/* with nothing else to do, the repair APC drives up to it so the arm can reach, never more than 90 from where it was parked */
function apcWeldGo(A,n,dt){if(A.ord){if(!A.ord.wd)A.wh=null;return}if(A.path||A.tgt||A.hold||A.team<0||(A.wq2=(A.wq2||0)-dt)>0)return;A.wq2=.7;const v=byId.get(apcWeldT(A,n));if(!v)return;
 const P=weldPt(A,v),d=P.d||1,s=25;if(d<=s+3)return;if(!A.wh)A.wh={x:A.x,y:A.y};let x=P.x+(A.x-P.x)/d*s,y=P.y+(A.y-P.y)/d*s;const hx_=x-A.wh.x,hy_=y-A.wh.y,hd=hyp(hx_,hy_);if(hd>90){x=A.wh.x+hx_/hd*90;y=A.wh.y+hy_/hd*90}
 if(hyp(x-A.x,y-A.y)<4||blkOf(A)[tile(y)*MW+tile(x)])return;A.ord={t:'move',x,y,wd:1};setPath(A,x,y);A.rp=0}
function updCargoW(A,dt){const ac=A.type==='apc'?apcCount(A):null;if(ac){if(ac.eng>=2)apcWeldGo(A,ac.eng,dt);/* a new weapon needs a moment to come out through the roof door */let k=null;for(const t in ac)if(ac[t]>=APN&&D[t].range>0)k=t;if(k!==A.wk){A.wk=k;A.wkT=time+(k==='rifle'?.6:1.8)}}let eng=0,med=0;for(const p of A.cargoU){if(ac&&!p.d.eng&&!p.d.med&&(ac[p.type]<APN||time<A.wkT))continue;if(p.d.med){med++;continue}if(p.d.eng){eng++;continue}if(!(p.d.range>0))continue;p.cd=(p.cd||0)-dt;if(p.cd>0)continue;
  const T=acquire(A,p.d.range*(A.d.gar?1.5:1),p.d);if(T){p.cd=p.d.rof*(.9+rnd()*.2);if(ac){A.mk=p.type;A.tang=Math.atan2(T.y-A.y,T.x-A.x)}launch(A,T,p.d);A.mk=null;if(A.team===0||seen(A))A.tang=Math.atan2(T.y-A.y,T.x-A.x)}else p.cd=.35}
 if(med){A.mh=(A.mh||0)-dt;if(A.mh<=0){A.mh=.5;for(const p of A.cargoU)if(p.hp<p.max)p.hp=Math.min(p.max,p.hp+p.max*.04*med);if(med>=2){const R_=apcHealR(med);for(const v of ents){if(v.dead||v.team!==A.team||v.b||v.pile||v.d.arm!=='inf'||v.hp>=v.max)continue;if(hyp(v.x-A.x,v.y-A.y)>R_)continue;v.hp=Math.min(v.max,v.hp+v.max*.02*med);if(rnd()<.5)addFx({k:'heal',x:v.x,y:v.y,t:0,life:.6})}}}}
 if(eng===1||(eng&&A.d.gar)){if(A.hp<A.max){A.hp=Math.min(A.max,A.hp+A.max*.02*Math.min(eng,3)*dt);A.hl=(A.hl||0)-dt;if(A.hl<=0){A.hl=.45;addFx({k:'heal',x:A.x+(rnd()-.5)*A.r,y:A.y+(rnd()-.5)*A.r,t:0,life:.6})}}}
 else if(eng>=2){const R_=apcHealR(eng);A.hl=(A.hl||0)-dt;if(A.hl<=0){A.hl=.5;for(const v of ents){if(v!==A&&!weldable(A,v)||v.hp>=v.max)continue;if(v!==A&&weldPt(A,v).d>R_)continue;/* buildings are repaired at half the pace */v.hp=Math.min(v.max,v.hp+v.max*(v.b?.003:.006)*eng);if(rnd()<.5)addFx({k:'heal',x:v.x,y:v.y,t:0,life:.6})}}}}
function loadStep(u,dt){const A=byId.get(u.ord.id);if(!A||A.dead||!A.cargoU||!roomFor(A,u)){u.ord=null;return}
 if(A.d.lhd){const P=A.beach;if(!P||A.ramp<.95){if(u.rp<=0||!u.path){setPath(u,A.x,A.y);u.rp=1.2}stepMove(u,dt);return}if(hyp(P.x-u.x,P.y-u.y)<34){board(u,A);return}if(u.rp<=0||!u.path){setPath(u,P.x,P.y);u.rp=.6}stepMove(u,dt);return}
 if(A.d.lift&&hyp(A.x-u.x,A.y-u.y)<150){A.ldT=time+1.5;if(u.d.arm==='inf')A.rmT=time+1.5;else A.lvT=time+1.5}
 if(hyp(A.x-u.x,A.y-u.y)<A.r+(A.d.gar?40:18)){board(u,A);return}
 if(u.rp<=0||!u.path){setPath(u,A.x,A.y);u.rp=.6}stepMove(u,dt)}
function board(u,A){A.cargoU.push(u);if(A.team===0&&A.d.gar&&A.cargoU.length===1)say(46);u.dead=true;byId.delete(u.id);u.ord=null;u.path=null;u.fg=null;u.tgt=0;const i=sel.indexOf(u);if(i>=0)sel.splice(i,1);if(A.team===0){uiDirty=true;sfx('ui')}}
function unload(A){if(A.d.lift&&A.cargoU.length&&onWater(A.x,A.y)){if(A.team===0)toast('Fly over land to unload');return}
 if(A.d.lift&&A.cargoU.length&&!A.ulGo&&!(NETC&&!NETAPPLY)){/* stop, come down low (ramp open for troops), then set down */A.ord=null;A.path=null;A.wq=null;A.ulq=time+1.4;if(A.cargoU.some(isVeh))A.lvT=time+1.8;else A.rmT=time+3.5;return}A.ulGo=0;
 if(A.d.lift&&A.cargoU.some(isVeh)&&!(NETC&&!NETAPPLY)){const v=A.cargoU[0],B=blkOf(v);let x=A.x,y=A.y;if(B[tile(y)*MW+tile(x)]){const f=nearFree(tile(x),tile(y),x,y,B);if(!f){if(A.team===0)toast('No room to set the vehicle down here');return}x=(f[0]+.5)*TS;y=(f[1]+.5)*TS}
  if(v.m&&v.m.parent)v.m.parent.remove(v.m);v.m=null;v.x=x;v.y=y;v.ang=v.tang=A.ang;v.dead=false;v.ord=null;v.path=null;v.wq=null;v.tgt=0;v.fg=null;v.gh=groundH(x,y);ents.push(v);byId.set(v.id,v);A.cargoU=[];if(A.team===0){uiDirty=true;sfx('ui')}return}
 if(A.d.lift&&A.cargoU.length)A.rmT=time+2.5;if(A.d.lhd&&!(A.ramp>=.95&&(A.beach||NETC))){if(A.team===0&&!NETS)toast('Land the ship first: select it and tap a smooth beach. The ramp opens when it arrives.');return}if(NETC&&!NETAPPLY){netCmd({c:'ul',id:A.id});return}const n=A.cargoU.length;if(!n)return;if(A.d.lhd){lhdUnload(A);return}A.cargoU.forEach((u,i)=>{const a=A.ang+PI+(i-(n-1)/2)*.55;let x=clamp(A.x+Math.cos(a)*(A.r+16),8,WORLD-8),y=clamp(A.y+Math.sin(a)*(A.r+16),8,WORLD-8);
  if(blkI[tile(y)*MW+tile(x)]){const f=nearFree(tile(A.x),tile(A.y),A.x,A.y,blkI);if(f){x=(f[0]+.5)*TS+(rnd()-.5)*12;y=(f[1]+.5)*TS+(rnd()-.5)*12}}
  if(u.m&&u.m.parent)u.m.parent.remove(u.m);u.m=null;u.x=x;u.y=y;u.dead=false;u.ord=null;u.path=null;u.wq=null;u.tgt=0;u.fg=null;u.gh=groundH(x,y);ents.push(u);byId.set(u.id,u)});
 A.cargoU=[];if(A.team===0){uiDirty=true;sfx('ui')}}

/* ---------- amphibious assault ship: beaches stern-first on any smooth shore, rear ramp, 8 troops + 2 vehicles ---------- */
const isVeh=u=>!u.b&&!u.d.air&&!u.d.nav&&u.d.arm!=='inf';
const NOLIFT={d9:1,mbr:1,truck:1},liftOK=u=>u.d.arm==='inf'||(isVeh(u)&&!NOLIFT[u.type]&&!u.d.truck);
const rideOK=(u,A)=>A.d.lift?liftOK(u):A.d.lhd?(u.d.arm==='inf'||isVeh(u))&&!u.d.lhd:u.d.arm==='inf';
function roomFor(A,u,withPend){if(A.d.lift){/* heavy lifter: one vehicle on the cables, or up to 6 infantry through the ramp, not both */
  const L=A.cargoU.concat(withPend?ents.filter(x=>x!==u&&!x.dead&&x.ord&&x.ord.t==='load'&&x.ord.id===A.id):[]);if(!liftOK(u))return false;return isVeh(u)?!L.length:!L.some(isVeh)&&L.length<A.d.cap}
 if(!A.d.lhd)return A.cargoU.length+(withPend?ents.filter(x=>x!==u&&!x.dead&&x.ord&&x.ord.t==='load'&&x.ord.id===A.id).length:0)<A.d.cap;
 const v=isVeh(u),cnt=a=>a.filter(x=>isVeh(x)===v).length;let n=cnt(A.cargoU);if(withPend)n+=cnt(ents.filter(x=>x!==u&&!x.dead&&x.ord&&x.ord.t==='load'&&x.ord.id===A.id));return n<(v?A.d.vcap:A.d.icap)}
const lhdTxt=A=>{const v=A.cargoU.filter(isVeh).length;return(A.cargoU.length-v)+'/'+A.d.icap+' troops · '+v+'/'+A.d.vcap+' vehicles'};
function lhdBeach(A){const tx=tile(A.x),ty=tile(A.y);let best=null,bd=1e9;
 for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const x=tx+dx,y=ty+dy;if(x<1||y<1||x>=MW-1||y>=MH-1)continue;const i=y*MW+x;
  if(blk[i]||!blkN[i])continue;if(HMAX&&LV[i]>.25)continue;
  if(blkN[i-1]&&blkN[i+1]&&blkN[i-MW]&&blkN[i+MW])continue;
  const cx=(x+.5)*TS,cy=(y+.5)*TS,d=hyp(cx-A.x,cy-A.y);if(d<bd&&d<A.r+TS*1.7){bd=d;best={x:cx,y:cy}}}
 return best}
function updLHD(u,dt){const moving=!!u.path;u.ramp=u.ramp||0;u.bchk=(u.bchk||0)-dt;
 if(moving)u.beach=null;else if(!u.beach&&u.bchk<=0){u.bchk=.6;u.beach=lhdBeach(u);if(u.beach&&u.team===0&&u.cargoU.length)toast('Assault ship landed · UNLOAD to send the troops ashore')}
 let want=0;if(u.beach&&!moving){const ta=Math.atan2(u.y-u.beach.y,u.x-u.beach.x),da=Math.abs(Math.atan2(Math.sin(u.ang-ta),Math.cos(u.ang-ta)));u.ang=lerpA(u.ang,ta,dt*1.4);if(da<.2)want=1}
 u.ramp=want?Math.min(1,u.ramp+dt*.7):Math.max(0,u.ramp-dt*1);
 if(moving&&u.ramp>.05){u.mv=false;return true}return false}
function lhdUnload(A){const P=A.beach,n=A.cargoU.length,dir=Math.atan2(P.y-A.y,P.x-A.x);
 A.cargoU.forEach((u,i)=>{const row=Math.floor(i/3),col=i%3-1,dist=14+row*16,x0=clamp(P.x+Math.cos(dir)*dist-Math.sin(dir)*col*15,8,WORLD-8),y0=clamp(P.y+Math.sin(dir)*dist+Math.cos(dir)*col*15,8,WORLD-8);
  let x=x0,y=y0;const Bk=blkOf(u)||blk;if(Bk[tile(y)*MW+tile(x)]){const f=nearFree(tile(x),tile(y),x,y,Bk);if(f){x=(f[0]+.5)*TS+(rnd()-.5)*10;y=(f[1]+.5)*TS+(rnd()-.5)*10}}
  if(u.m&&u.m.parent)u.m.parent.remove(u.m);u.m=null;u.x=P.x;u.y=P.y;u.ang=dir;u.dead=false;u.ord=null;u.path=null;u.wq=null;u.tgt=0;u.fg=null;u.gh=groundH(P.x,P.y);ents.push(u);byId.set(u.id,u);order(u,{t:'move',x,y})});
 A.cargoU=[];if(A.team===0){uiDirty=true;sfx('ui');toast(n+' unit'+(n>1?'s':'')+' going ashore')}}
const SAB_T=3,SAB_CD=20,sabDur=b=>b.type==='pp'?45:30;
function sabotage(S,u){S.sabT=time+sabDur(S);calcTeams();if(u.team===0){toast(short(S.d.n)+' sabotaged · offline '+sabDur(S)+'s');sfx('ok');buzz(20)}else if(S.team===0){toast('Your '+short(S.d.n)+' was sabotaged!',1);sfx('bad')}}
function updEng(u,dt){const o=u.ord;let T=null;
 if(o&&o.t==='fixb'){const B=bridges[o.b];if(!B||!(B.broken||B.hp<B.ft.max)){u.ord=null;u.fw=0}else{const e0=B.ends.slice().sort((a,b)=>hyp(a[0]-u.x,a[1]-u.y)-hyp(b[0]-u.x,b[1]-u.y))[0],ds=hyp(e0[0]-u.x,e0[1]-u.y);
   if(ds<44){u.path=null;u.ang=lerpA(u.ang,Math.atan2(B.ft.y-u.y,B.ft.x-u.x),dt*6);B.fix=(B.fix||0)+dt;if(rnd()<dt*8)addFx({k:'fl',x:u.x+Math.cos(u.ang)*7,y:u.y+Math.sin(u.ang)*7,h:4});if(B.fix>=BRG_FIX){B.fix=0;brgRepair(B);for(const e of ents)if(e.ord&&e.ord.t==='fixb'&&e.ord.b===o.b)e.ord=null}}
   else if(u.rp<=0||!u.path){setPath(u,e0[0],e0[1]);u.rp=.8}}stepMove(u,dt);return}
 if(o&&o.t==='sab'){const S=byId.get(o.id);if(!S||S.dead||!foe(u.team,S.team)){u.ord=null;u.sw=0}else{const ds=rectDist(u,S);
   if(ds<34){u.path=null;u.ang=lerpA(u.ang,Math.atan2(S.y-u.y,S.x-u.x),dt*8);u.sw=(u.sw||0)+dt;if(rnd()<dt*8)addFx({k:'fl',x:u.x+Math.cos(u.ang)*6,y:u.y+Math.sin(u.ang)*6,h:4});if(u.sw>=SAB_T){sabotage(S,u);u.sw=0;u.sabCD=time+SAB_CD;u.ord=null}}
   else{u.sw=0;if(u.rp<=0||!u.path){pathAdj(u,S);u.rp=.8}}stepMove(u,dt);return}}const inForm=!!(u.fg&&!u.fg.lead&&u.fg.g.active&&o&&(o.t==='move'||o.t==='amove'));
 if(o&&o.t==='rep'){T=byId.get(o.id);if(!T||T.dead||T.hp>=T.max){T=null;u.ord=null;// a repair stop on a patrol or escort: pick up where it left off
   const R_=o.res;if(R_&&!(R_.t==='fol'&&(()=>{const F=byId.get(R_.id);return!F||F.dead})())){u.ord=R_;u.path=null;u.rp=0;if(R_.t==='move')setPath(u,R_.x,R_.y)}}}
 const fixable=e=>e!==u&&e.team===u.team&&!e.pile&&!e.d.air&&!e.d.nav&&e.d.arm!=='inf'&&e.hp<e.max&&(!e.b||e.done);
 if(!T&&!u.ord&&u.scan<=0){u.scan=.6;const f=nearestOf(u,e=>fixable(e)&&hyp(e.x-u.x,e.y-u.y)<190);if(f){u.ord={t:'rep',id:f.id};T=f}}
 // on patrol or escorting: stop for anything damaged close by, fix it, then carry on
 else if(!T&&o&&(o.t==='fol'||(o.t==='move'&&u.rte))&&u.scan<=0){u.scan=.6;const F=o.t==='fol'?byId.get(o.id):null,f=F&&fixable(F)?F:nearestOf(u,e=>fixable(e)&&hyp(e.x-u.x,e.y-u.y)<150);if(f){u.ord={t:'rep',id:f.id,res:o,rte:o.rte};T=f}}
 if(T){const dist=T.b?rectDist(u,T):hyp(T.x-u.x,T.y-u.y)-T.r;
  if(dist<24){u.path=null;T.hp=Math.min(T.max,T.hp+T.max*(T.b?.03:.05)*dt);u.ang=lerpA(u.ang,Math.atan2(T.y-u.y,T.x-u.x),dt*8);u.rpT=(u.rpT||0)-dt;if(u.rpT<=0){u.rpT=.35;addFx({k:'heal',x:T.x+(rnd()-.5)*T.r,y:T.y+(rnd()-.5)*T.r,t:0,life:.6})}}
  else if(u.rp<=0||!u.path){if(T.b)pathAdj(u,T);else setPath(u,T.x,T.y);u.rp=.8}}
 else if(inForm){}
 else if(o&&(o.t==='move'||o.t==='amove')){if(!u.path){if(u.wq&&u.wq.length){const p=u.wq.shift();setPath(u,p.x,p.y)}else u.ord=null}}
 else if(o&&o.t==='fol')folStep(u,o);
 if(inForm&&!T)formStep(u,dt);else stepMove(u,dt)}
function fireRL(b,x,y){if(NETC&&!NETAPPLY){netCmd({c:'rl',id:b.id,x:Math.round(x),y:Math.round(y)});return true}const d=b.d,tm=teams[b.team],me=b.team===0;
 if(!b.done){if(me)toast(d.n+' is still being built');return false}
 if(tm.low){if(me){toast(d.n+' needs power');sfx('bad')}return false}
 if(b.rcd>0||b.salvoQ){if(me){toast('Reloading — '+Math.ceil(b.rcd)+'s');sfx('bad')}return false}
 if(hyp(x-b.x,y-b.y)>d.arange){if(me){toast('Target out of range');sfx('bad')}return false}
 b.salvoQ={n:d.salvo,t:.35,x,y};b.rcd=d.reload;b.tang=Math.atan2(y-b.y,x-b.x);
 if(me){addFx({k:'ring',x,y,t:0,life:.6,c:'#ff5a4a'});sfx('ui');buzz(25);uiDirty=true}else{toast('Enemy rocket salvo incoming',1);alertAt(x,y)}return true}
const RQMAX=6,RQT=3;
const rqOK=u=>!u.dead&&u.team===0&&!u.b&&!u.pile&&!u.d.air&&!u.d.nav&&u.d.arm!=='inf'&&u.life===undefined;
function callDamaged(b){if(NETC&&!NETAPPLY){netCmd({c:'cd',id:b.id});return}if(b.dead||!b.done)return;b.rq=(b.rq||[]).filter(id=>{const u=byId.get(id);return u&&!u.dead&&u.rqB===b.id});
 if(b.rq.length>=RQMAX){toast('Repair queue full ('+RQMAX+'/'+RQMAX+')');sfx('bad');return}
 let best=null,bv=1;for(const u of ents){if(!rqOK(u)||u.rqB||u.hp>=u.max)continue;const v=u.hp/u.max;if(v<bv){bv=v;best=u}}
 if(!best){toast('No damaged vehicles');sfx('bad');return}
 const n=b.rq.push(best.id);best.rqFrom={x:best.x,y:best.y};const w=rqSpot(b,n-1);
 order(best,{t:'move',x:w.x,y:w.y,rq:1});best.rqB=b.id;
 addFx({k:'ring',x:best.x,y:best.y,t:0,life:.6,c:'#5fd38a'});toast(short(best.d.n)+' called for repair · '+n+'/'+RQMAX);sfx('ok');buzz(15);uiDirty=true}
function rqSpot(b,k){const cx=clamp(b.x,260,WORLD-260),cy=clamp(b.y,260,WORLD-260),a=Math.atan2(WORLD/2-cy,WORLD/2-cx)+(k-2.5)*.55,r=k===0?b.r+40:120+(k%2)*40;
 let tx=tile(clamp(b.x+Math.cos(a)*r,16,WORLD-16)),ty=tile(clamp(b.y+Math.sin(a)*r,16,WORLD-16));if(blk[ty*MW+tx]){const f=nearFree(tx,ty,(tx+.5)*TS,(ty+.5)*TS,blk);if(f){tx=f[0];ty=f[1]}}return{x:(tx+.5)*TS,y:(ty+.5)*TS}}
function sparkAt(b){if(typeof psS==='undefined')return;for(let i=0;i<3;i++)psS.add(b.x+R1()*b.r,(b.d.ht||20)*.6+Math.random()*8,b.y+R1()*b.r,R1()*40,18+Math.random()*30,R1()*40,.35+Math.random()*.3,3,1,1,.86,.4,.95)}
function updRepairQ(b,dt){b.rq=b.rq.filter(id=>{const u=byId.get(id);return u&&!u.dead&&u.rqB===b.id});const h=b.rq.length?byId.get(b.rq[0]):null;if(!h)return;
 const pd=rqSpot(b,0),px=pd.x,py=pd.y,dd=hyp(h.x-px,h.y-py);
 for(let k=1;k<b.rq.length;k++){const u=byId.get(b.rq[k]);if(!u.path&&(u.rqP=(u.rqP||0)-dt)<=0){u.rqP=2;const w=rqSpot(b,k);if(hyp(u.x-w.x,u.y-w.y)>90)order(u,{t:'move',x:w.x,y:w.y,rq:1})}}
 if(h.rqT===undefined){if(dd<80||(hyp(h.x-b.x,h.y-b.y)<b.r+70&&!h.path)){h.rqT=0;h.rqH0=h.hp;h.path=null;h.wq=null;h.ord={t:'hold',rq:1};h.hold=true;if(b.team===0&&sel.includes(b))uiDirty=true}
  else if(!h.path&&(h.rqP=(h.rqP||0)-dt)<=0){h.rqP=1;order(h,{t:'move',x:px,y:py,rq:1})}}
 else{h.rqT+=dt;h.hp=Math.min(h.max,h.rqH0+(h.max-h.rqH0)*Math.min(1,h.rqT/RQT));h.rpT=(h.rpT||0)-dt;if(h.rpT<=0){h.rpT=.25;addFx({k:'heal',x:h.x+(rnd()-.5)*h.r,y:h.y+(rnd()-.5)*h.r,t:0,life:.6})}
  if(h.rqT>=RQT){h.hp=h.max;b.rq.shift();h.rqB=0;h.rqT=undefined;h.hold=false;const f=h.rqFrom;h.rqFrom=null;order(h,f?{t:'move',x:f.x,y:f.y}:{t:'move',x:px,y:py});sfx('ok');if(sel.includes(b))uiDirty=true}}}
function sendRepair(us){if(NETC&&!NETAPPLY){netCmd({c:'srep',ids:us.map(u=>u.id)});return}let n=0;for(const u of us){if(u.hp>=u.max||u.d.arm==='inf')continue;const ft=u.d.nav?'ny':u.d.air?'af':'rd',f=nearestOf(u,e=>e.b&&e.done&&e.team===u.team&&e.type===ft);if(!f)continue;
  const a=rnd()*TAU,r=ft==='rd'?24:ft==='ny'?110:70;order(u,{t:'move',x:f.x+Math.cos(a)*r,y:f.y+Math.sin(a)*r});n++}
 if(n){toast(n+(n>1?' units':' unit')+' heading for repairs');sfx('ui')}else toast('Needs a Repair Depot (ships: Shipyard, aircraft: Drone Airfield)')}
// ---- formations: rows of three, single file through bottlenecks ----
let FG=[],gid=0;
/* drawn length and width of the ground vehicles: a column keeps about a third of a vehicle's length free between them
   (Isaac, 27 Dec), front to back and side to side. Add new vehicles here, or they get the old round spacing. */
const VSZ={d9:[61,30],truck:[38,18],scout:[26,18],ifv:[38,20],mbt:[50,26],shorad:[39,20],mlrs:[47,16],rdog:[21,9],mbr:[62,30],apc:[44,18],aav:[50,17]};
const vLen=u=>(VSZ[u.type]||[u.r*2])[0],vWid=u=>(VSZ[u.type]||[0,u.r*1.7])[1];
function cmdMove(us,wx,wy,am){cmdRoute(us,[{x:wx,y:wy}],am)}
function cmdRoute(us,pts,am){uvOrder(us,'move');if(NETC&&!NETAPPLY){netCmd({c:'rt',ids:us.filter(u=>u.team===0).map(u=>u.id),pts:pts.map(p=>({x:Math.round(p.x),y:Math.round(p.y)})),am:!!am});return}pts=pts.map(p=>({x:clamp(p.x,8,WORLD-8),y:clamp(p.y,8,WORLD-8)}));
 const tOf=u=>am&&!u.d.truck&&!u.d.eng&&!u.d.dozer?'amove':'move',groups={};
 for(const u of us){u.fg=null;const k=u.d.air?'air':u.d.nav?'nav':u.d.truck?'truck':u.d.amph?'amph':u.d.arm==='inf'?'inf':'veh';(groups[k]=groups[k]||[]).push(u)}
 for(const k in groups){const g=groups[k],n=g.length,last=pts[pts.length-1];let cx=0,cy=0;for(const u of g){cx+=u.x;cy+=u.y}cx/=n;cy/=n;
  const prev=pts.length>1?pts[pts.length-2]:{x:cx,y:cy},dir=Math.atan2(last.y-prev.y,last.x-prev.x),d0=Math.atan2(pts[0].y-cy,pts[0].x-cx),fx=Math.cos(d0),fy=Math.sin(d0);
  const line=k!=='air'&&k!=='nav'&&g.filter(u=>u.fline).length*2>=n,sp0=Math.max(k==='inf'?26:34,...g.map(u=>u.r*2.3))*(line?.9:1),cols=line?1:(k==='air'||k==='nav'||k==='truck')?Math.ceil(Math.sqrt(n)):3,rows=Math.ceil(n/cols);
  const srt=g.slice().sort((a,b)=>((b.x-cx)*fx+(b.y-cy)*fy)-((a.x-cx)*fx+(a.y-cy)*fy)),slots=[];
  const vg=k==='veh'||k==='amph'||k==='truck',gap=vg?Math.max(...g.map(vLen))*.44:0,sl=vg?Math.max(...g.map(vWid))+gap:sp0,rb=[0];
  for(let i=0;i<n;i+=cols){const row=srt.slice(i,i+cols).sort((a,b)=>((a.x-cx)*-fy+(a.y-cy)*fx)-((b.x-cx)*-fy+(b.y-cy)*fx)),m=row.length;row.forEach((u,j)=>slots.push({u,row:i/cols,lat:j-(m-1)/2}))}
  if(k==='air'&&n>1){slots.length=0;srt.forEach((u,j)=>{const v=Math.floor(j/5),jj=j%5,r=Math.ceil(jj/2),sd=jj%2?1:-1;slots.push({u,row:v*2.4+r*.85,lat:jj?sd*r*.8:0,v:1})})}
  /* how far each row sits behind the first: half of both vehicles plus the gap */
  for(let i=1;i<rows;i++)rb.push(rb[i-1]+(vg?(Math.max(...slots.filter(s=>s.row===i-1).map(s=>vLen(s.u)))+Math.max(...slots.filter(s=>s.row===i).map(s=>vLen(s.u))))/2+gap:sp0));
  const sp=vg&&rows>1?rb[rows-1]/(rows-1):sp0;
  const at=(s,P,a)=>{const rc=s.v?s.row*sp:rb[s.row]-rb[rows-1]/2;return{x:clamp(P.x-Math.cos(a)*rc-Math.sin(a)*s.lat*sl,8,WORLD-8),y:clamp(P.y-Math.sin(a)*rc+Math.cos(a)*s.lat*sl,8,WORLD-8)}};
  if(n<2||k==='air'||k==='nav'||k==='truck'){for(const s of slots){const u=s.u,q=pts.map((P,i)=>at(s,P,i?Math.atan2(P.y-pts[i-1].y,P.x-pts[i-1].x):d0));const od={t:tOf(u),x:q[q.length-1].x,y:q[q.length-1].y};if(k==='nav'&&n>5){/* a fleet: routes are plotted a few ships per step, not all in one go */if(FR&&u.team===0)frOrd(u,od);order(u,{t:'hold0'});u.ord=od;u.wq=q;continue}order(u,od);if(q.length>1){setPath(u,q[0].x,q[0].y);u.wq=q.slice(1)}}continue}
  let ls=slots[0];for(const s of slots)if(s.row===0&&Math.abs(s.lat)<Math.abs(ls.lat))ls=s;
  if(vg){/* parking places: each vehicle gets its own, clear of obstacles and of the others */const T=[],ok=(x,y,u)=>!blkOf(u)[tile(y)*MW+tile(x)]&&T.every(t=>{const dx=x-t.x,dy=y-t.y,f=Math.abs(dx*Math.cos(dir)+dy*Math.sin(dir)),l=Math.abs(dy*Math.cos(dir)-dx*Math.sin(dir));return f>(vLen(u)+vLen(t.u))/2+4||l>(vWid(u)+vWid(t.u))/2+4});
   const wide=line&&n>6;/* a long file gathers in rows of three on arrival, or its tail would stop far short */for(const s of slots){let p=at(s,last,dir);if(wide){const c=[0,-1,1][s.row%3]*sl,b=(Math.floor(s.row/3)-(Math.ceil(n/3)-1)/2)*sp;p={x:clamp(last.x-Math.cos(dir)*b-Math.sin(dir)*c,20,WORLD-20),y:clamp(last.y-Math.sin(dir)*b+Math.cos(dir)*c,20,WORLD-20)}}let x=p.x,y=p.y;if(!ok(x,y,s.u)){let hit=false;for(let q=1;q<=10&&!hit;q++)for(let i=0;i<q*6&&!hit;i++){const a=dir+PI+i/(q*6)*TAU,X=clamp(p.x+Math.cos(a)*q*22,20,WORLD-20),Y=clamp(p.y+Math.sin(a)*q*22,20,WORLD-20);if(ok(X,Y,s.u)){x=X;y=Y;hit=true}}}s.p={x,y};T.push({x,y,u:s.u})}}
  const G_={id:++gid,lead:ls.u,mem:[],sp,sl,line,uline:line,auto:0,hd:d0,a0:d0,trail:[{x:ls.u.x,y:ls.u.y}],active:true,wait:1,spd:Math.min(...g.map(u=>u.d.spd)),fin:ls.p||at(ls,last,dir)};let idx=1,pu=ls.u,fb=0;
  for(const s of slots){const u=s.u,f=s.p||at(s,last,dir);u.ord={t:tOf(u),x:f.x,y:f.y};u.tgt=0;u.hold=false;u.rp=0;u.wq=null;u.path=null;
   if(s===ls){u.fg={g:G_,lead:true};const route=pts.slice(0,-1).concat([f]);setPath(u,route[0].x,route[0].y);u.wq=route.slice(1);G_.fin=f}
   else{fb+=vg?(vLen(pu)+vLen(u))/2+gap:sp*.95;pu=u;u.fg={g:G_,row:s.row,bk:rb[s.row],fb,lat:s.lat-ls.lat,idx:idx++};G_.mem.push(u)}}
  FG.push(G_)}}
/* v10.1 formation following. A member's place is measured back along the leader's own track (not a rigid grid behind him, which
   swung the whole column round whenever he turned): row spacing back, column offset sideways from the track's direction there.
   A member that is ahead of its place waits for the column to come up instead of running back to it. */
const FP_={x:0,y:0,a:0,ahead:false,ex:0,ma:0},TP_={x:0,y:0,a:0};
/* the point `arc` back along the leader's track (straight on behind its start if the track is shorter) */
function trackAt(g,L,arc){const T=g.trail;let px=L.x,py=L.y,acc=0;for(let i=T.length-1;i>=0;i--){const q=T[i],sg=hyp(q.x-px,q.y-py);if(acc+sg>=arc&&sg>0){const k=(arc-acc)/sg,n=T[Math.min(T.length-1,i+3)],m=T[Math.max(0,i-3)];TP_.x=px+(q.x-px)*k;TP_.y=py+(q.y-py)*k;TP_.a=n!==m?Math.atan2(n.y-m.y,n.x-m.x):g.hd;return}acc+=sg;px=q.x;py=q.y}
 TP_.a=g.a0;TP_.x=px-Math.cos(g.a0)*(arc-acc);TP_.y=py-Math.sin(g.a0)*(arc-acc)}
function formPlace(u,g,L,back,lat){const T=g.trail;let acc=0,px=L.x,py=L.y,md=1e9,ma=0,i=T.length-1,hit=false;
 {const d=hyp(u.x-px,u.y-py);if(d<md){md=d;ma=0}}
 for(;i>=0&&back>0;i--){const q=T[i],sg=hyp(q.x-px,q.y-py);if(acc+sg>=back){const k=sg>0?(back-acc)/sg:0;px+=(q.x-px)*k;py+=(q.y-py)*k;hit=true;break}acc+=sg;px=q.x;py=q.y;const d=hyp(u.x-px,u.y-py);if(d<md){md=d;ma=acc}}
 let a=g.hd;if(back>0){if(hit){const w=VSZ[u.type]?7:3,n=T[Math.min(T.length-1,i+w)],m=T[Math.max(0,i-w)];if(n!==m)a=Math.atan2(n.y-m.y,n.x-m.x)}else{/* the track is still shorter than the column: queue up behind its start */a=g.a0;const r=back-acc;px-=Math.cos(a)*r;py-=Math.sin(a)*r;
   if(T.length){const al=(u.x-T[0].x)*Math.cos(a)+(u.y-T[0].y)*Math.sin(a);if(al<=0&&al>-r&&hyp(u.x-T[0].x,u.y-T[0].y)<r+g.sp*6){md=0;ma=acc-al}}}}
 /* nearest to the place itself (or beyond it) = behind; nearest to a stretch of track nearer the leader = ahead */if(hyp(u.x-px,u.y-py)<=md+4&&!(md===0))ma=back;
 FP_.ahead=back>0&&ma<back-3&&md<g.sp*5;FP_.ma=ma;FP_.ex=back-ma;FP_.a=a;FP_.x=px-Math.sin(a)*lat;FP_.y=py+Math.cos(a)*lat}
function formStep(u,dt){const g=u.fg.g,L=g.lead,B=blkOf(u),F=u.fg,bad=(x,y)=>x<4||y<4||x>WORLD-4||y>WORLD-4||B[tile(y)*MW+tile(x)];
 const back=g.uline?F.fb:g.line?F.fb*.58:F.bk,lat=g.uline?0:g.line?(F.idx&1?1:-1)*(VSZ[u.type]?.48:.42)*g.sl:F.lat*g.sl;/* gaps: staggered pairs; true single file only when the player chose it */formPlace(u,g,L,back,F.nl>time?0:lat);
 if(FP_.ahead&&FP_.ex>g.sp*.5){/* ahead of its place: don't stand and wait, set off with the others at about half pace in its own lane, and slide into the column as it stretches */
  F.lag=0;if(!L.mv||FP_.ma<g.sp*.7){u.path=null;return}if(u.path&&u.rp>0){stepMove(u,dt);u.mv=true;return}u.path=null;
  const ma=FP_.ma,ex=FP_.ex;trackAt(g,L,ma);const c=clamp(-(u.x-TP_.x)*Math.sin(TP_.a)+(u.y-TP_.y)*Math.cos(TP_.a),-g.sp*5,g.sp*5)*clamp(ex/(g.sp*(VSZ[u.type]?1:4)),0,1);
  trackAt(g,L,Math.max(0,ma-45));let ax=TP_.x-Math.sin(TP_.a)*c,ay=TP_.y+Math.cos(TP_.a)*c;
  if(bad(ax,ay)||!los(u.x,u.y,ax,ay,B)){ax=TP_.x;ay=TP_.y;if(bad(ax,ay)||!los(u.x,u.y,ax,ay,B)){if(u.rp<=0){setPath(u,ax,ay);u.rp=1;if(u.path)stepMove(u,dt)}return}}
  formGo(u,g,ax,ay,Math.min(u.d.spd,g.spd*g.wait*.55)*dt,TP_.a,dt,bad);return}
 if(FP_.ahead){F.lag=0;u.path=null;return}
 let tx=FP_.x,ty=FP_.y;const a=FP_.a;
 if(!(F.nl>time)&&lat&&(bad(tx,ty)||!los(u.x,u.y,tx,ty,B))){F.nl=time+1.5;/* no room beside the track: walk on it for a while */formPlace(u,g,L,back,0);tx=FP_.x;ty=FP_.y}
 const dx=tx-u.x,dy=ty-u.y,ds=hyp(dx,dy);F.lag=ds;
 if(!L.mv&&ds<g.sp*1.3){u.path=null;return}/* column halted: close enough, stand still rather than shove for the exact spot */
 if(u.path&&u.rp>0){stepMove(u,dt);u.mv=true;return}
 if(bad(tx,ty)||!los(u.x,u.y,tx,ty,B)){setPath(u,tx,ty);u.rp=1;if(u.path){stepMove(u,dt);u.mv=true}return}
 u.path=null;if(ds<3)return;
 if(!formGo(u,g,tx,ty,Math.min(u.d.spd*1.25,(L.mv?g.spd*g.wait:0)+ds*2.2)*dt,a,dt,bad)){setPath(u,tx,ty);u.rp=1}}
/* keep off the tail of the vehicle in front: slow down as the free space ahead shrinks below a third of a length. Only for
   vehicles placed further forward in the column, so two can never wait for each other. */
function headway(u,g,nx,ny){const Z=VSZ[u.type],F=u.fg,w=Z[0]*.4;let k=1;const see=v=>{const V=VSZ[v.type];if(!V)return;const dx=v.x-u.x,dy=v.y-u.y,f=dx*nx+dy*ny;if(f<=0||f>90)return;if(Math.abs(dy*nx-dx*ny)>(Z[1]+V[1])/2)return;
  const fr=f-half(u,Z,nx,ny)-half(v,V,nx,ny);k=Math.min(k,clamp(fr/w,.12,1))};
 if(!g.lead.dead)see(g.lead);for(const m of g.mem)if(m!==u&&m.fg.idx<F.idx)see(m);return k}
function formGo(u,g,tx,ty,sp,a,dt,bad){const dx=tx-u.x,dy=ty-u.y,ds=hyp(dx,dy);if(ds<.01)return true;const t=terr[tile(u.y)*MW+tile(u.x)];if(t===7||t===5)sp*=u.d.arm==='inf'?1.1:1.3;else if(t===6)sp*=.75;else if(u.d.amph&&WET[t])sp*=.8;if(RHM)sp*=hillF(u,dx,dy,ds);
 if(u.d.trn){const e=turnTo(u,ds>8?Math.atan2(dy,dx):a,dt);if(e>.45){u.mv=true;return true}sp*=1-e*1.6}
 sp=Math.min(sp,ds);if(VSZ[u.type])sp*=headway(u,g,dx/ds,dy/ds);const nx=u.x+dx/ds*sp,ny=u.y+dy/ds*sp;if(bad(nx,ny))return false;
 u.x=nx;u.y=ny;u.mv=true;if(!u.d.trn)u.ang=lerpA(u.ang,ds>8?Math.atan2(dy,dx):a,dt*8);const tt=terr[tile(u.y)*MW+tile(u.x)];u.gh=u.d.amph&&WET[tt]&&(tt!==5||u.gh<8)?-2.5:groundH(u.x,u.y);return true}
function updGroups(){for(let i=FG.length-1;i>=0;i--){const g=FG[i],L=g.lead;g.mem=g.mem.filter(m=>!m.dead&&m.fg&&m.fg.g===g);
  const lok=L&&!L.dead&&L.fg&&L.fg.g===g&&L.ord&&(L.ord.t==='move'||L.ord.t==='amove'),arrived=lok&&!L.path&&!(L.wq&&L.wq.length)&&hyp(L.x-g.fin.x,L.y-g.fin.y)<34;
  if(!lok||arrived||!g.mem.length){for(const m of g.mem){m.fg=null;if(m.ord&&(m.ord.t==='move'||m.ord.t==='amove')){m.path=null;const dx=m.ord.x-m.x,dy=m.ord.y-m.y,al=dx*Math.cos(m.ang)+dy*Math.sin(m.ang);/* a vehicle already about there rolls straight on to a stop instead of twisting to the exact spot */if(arrived&&VSZ[m.type]&&hyp(dx,dy)<48){const go=clamp(al,0,40),X=clamp(m.x+Math.cos(m.ang)*go,8,WORLD-8),Y=clamp(m.y+Math.sin(m.ang)*go,8,WORLD-8);if(go<6||blkOf(m)[tile(Y)*MW+tile(X)])m.ord=null;else{m.ord.x=X;m.ord.y=Y;setPath(m,X,Y)}}else setPath(m,m.ord.x,m.ord.y)}}if(L&&L.fg&&L.fg.g===g)L.fg=null;g.active=false;FG.splice(i,1);continue}
  /* contact: while the leader is shooting, armed members leave the column and fight on their own; it forms up again 1.5 s after */
  if(L.ord.t==='amove'&&L.tgt&&!L.path&&!L.mv){g.eng=time+1.5;g.eT=byId.get(L.tgt)||g.eT}const en=g.eng>time;if(g.en&&!en)for(const m of g.mem)m.path=null;g.en=en;
  const lt=g.trail[g.trail.length-1];if(hyp(L.x-lt.x,L.y-lt.y)>=8){g.hd=lerpA(g.hd,Math.atan2(L.y-lt.y,L.x-lt.x),.35);g.trail.push({x:L.x,y:L.y});if(g.trail.length>400)g.trail.shift()}
  // bridges and narrow passes: the group files through one behind another, then spreads back into columns
  g.ck=(g.ck||0)-1;if(g.ck<=0){g.ck=4;const B=blkOf(L);let nar=B&&narrowAt(L.x,L.y,g.hd,B);if(B&&!nar&&L.path){for(let k=L.pi,n=0;k<L.path.length&&n<4&&!nar;k++,n++){const q=L.path[k],a=Math.atan2(q.y-L.y,q.x-L.x);if(hyp(q.x-L.x,q.y-L.y)<TS*5)nar=narrowAt(q.x,q.y,a,B)}}
   if(B&&!nar)for(const m of g.mem){if(narrowAt(m.x,m.y,g.hd,B)){nar=true;break}}if(nar)g.auto=time+1.6}
  g.line=g.uline||g.auto>time;
  let lag=0;for(const m of g.mem)lag=Math.max(lag,m.fg.lag||0);g.wait=lag>g.sp*6?.5:lag>g.sp*3?.85:1}}
// free width across the direction of travel, in tiles: 3 or less counts as a choke point (bridges, gaps, ramps)
function narrowAt(x,y,a,B){const tx=tile(x),ty=tile(y);if(MBD.size&&B!==blkN&&MBD.has(ty*MW+tx))return true;if(tx<1||ty<1||tx>=MW-1||ty>=MH-1)return false;const px=-Math.sin(a),py=Math.cos(a);let w=1;
 for(const sd of[-1,1])for(let k=1;k<=3;k++){const xx=tile(x+px*sd*k*TS),yy=tile(y+py*sd*k*TS);if(xx<0||yy<0||xx>=MW||yy>=MH||B[yy*MW+xx])break;w++}return w<=3}


/* ---------- v10.0 Heavy Lifter shuttle runs: Pickup Zone (PZ) -> Landing Zone (LZ) ----------
   Units of the lifter's side standing in the PZ circle are queued in the order they arrived. The lifter flies to the PZ,
   takes the next load (the first vehicle alone, or up to 6 soldiers in a row), flies it to the LZ, sets it down, and goes
   back, until no one is left in the PZ; it then waits there for more. A new order for the lifter ends the runs. */
const SHR=110;
function setShuttle(u,k,x,y){if(NETC&&!NETAPPLY){netCmd({c:'shut',id:u.id,k,x:Math.round(x),y:Math.round(y)});if(k==='x')u.sh=null;else{const S=u.sh||(u.sh={});if(k==='a'){S.ax=x;S.ay=y}else{S.bx=x;S.by=y}}return}/* client keeps a copy to draw */
 if(k==='x'){u.sh=null;return}const S=u.sh||(u.sh={st:'go',t:0});if(k==='a'){S.ax=x;S.ay=y}else{S.bx=x;S.by=y}S.st='go';S.t=0;u.ord=null;u.path=null}
function pzQueue(u){const S=u.sh,q=[];for(const e of ents){if(e.dead||e.team!==u.team||e.b||e.pile||e.d.air||e.d.nav||!liftOK(e)){continue}
  if(hyp(e.x-S.ax,e.y-S.ay)<=SHR){if(e.pzT===undefined)e.pzT=time;q.push(e)}else e.pzT=undefined}
 return q.sort((a,b)=>a.pzT-b.pzT||a.id-b.id)}
function shuttleStep(u,dt){const S=u.sh;if(S.ax===undefined||S.bx===undefined)return;S.t+=dt;const fly=(x,y)=>{if(!u.path||hyp((u.path[u.path.length-1]||{}).x-x,(u.path[u.path.length-1]||{}).y-y)>30){order(u,{t:'move',x,y,sh:1})}};
 if(S.st==='go'){if(u.cargoU.length){S.st='lz';return}if(hyp(u.x-S.ax,u.y-S.ay)>40){fly(S.ax,S.ay);return}u.path=null;u.ord=null;S.st='ld';S.t=0;S.pick=null}
 if(S.st==='ld'){S.sc=(S.sc||0)-dt;if(S.sc>0)return;S.sc=.5;
  const pend=ents.filter(e=>!e.dead&&e.ord&&e.ord.t==='load'&&e.ord.id===u.id);
  if(!pend.length){const q=pzQueue(u);if(!u.cargoU.length&&q.length){const L=[];if(isVeh(q[0]))L.push(q[0]);else for(const e of q){if(isVeh(e)||L.length>=u.d.cap)break;L.push(e)}for(const e of L)order(e,{t:'load',id:u.id});S.t=0;return}
   if(u.cargoU.length){S.st='lz';return}return}/* nobody waiting: hover at the PZ */
  if(S.t>25&&u.cargoU.length){for(const e of pend)e.ord=null;S.st='lz'}return}
 if(S.st==='lz'){if(!u.cargoU.length){S.st='go';return}if(hyp(u.x-S.bx,u.y-S.by)>40){fly(S.bx,S.by);return}u.path=null;u.ord=null;unload(u);S.st='dr';S.t=0;return}
 if(S.st==='dr'){if(!u.cargoU.length||S.t>6){for(const e of ents)if(!e.dead&&e.team===u.team&&!e.b&&hyp(e.x-S.bx,e.y-S.by)<SHR*1.6)e.pzT=undefined;S.st='go'}}}
