/* ---- bridge layer: plan, drive to the bank, unfold, retract ---- */
const mbWet=i=>WET[terr[i]]&&terr[i]!==5&&!hgt[i]&&!MBT.has(i);
function planBridge(u,wx,wy){const tx=tile(wx),ty=tile(wy),i0=ty*MW+tx;if(wx<0||wy<0||wx>=WORLD||wy>=WORLD||!mbWet(i0))return{err:'Tap open water (a river or channel) to bridge'};let best=null,why='';
 const inb=p=>p[0]>=0&&p[1]>=0&&p[0]<MW&&p[1]<MH,ok=p=>{const j=p[1]*MW+p[0];return PASS_V[terr[j]]&&!blk[j]&&(!hgt[j]||MBT.has(j))},LIM=MB_MAX*2;
 for(const[dx,dy]of[[1,0],[0,1]]){const T_=[i0];let a=[tx-dx,ty-dy],b=[tx+dx,ty+dy];
  while(inb(a)&&mbWet(a[1]*MW+a[0])&&T_.length<=LIM){T_.unshift(a[1]*MW+a[0]);a=[a[0]-dx,a[1]-dy]}
  while(inb(b)&&mbWet(b[1]*MW+b[0])&&T_.length<=LIM){T_.push(b[1]*MW+b[0]);b=[b[0]+dx,b[1]+dy]}
  if(!inb(a)||!inb(b)||mbWet(a[1]*MW+a[0])||mbWet(b[1]*MW+b[0])){why='Too wide to reach the far bank, even with chained bridges';continue}
  const oa=ok(a),ob=ok(b),da=hyp((a[0]+.5)*TS-u.x,(a[1]+.5)*TS-u.y),db=hyp((b[0]+.5)*TS-u.x,(b[1]+.5)*TS-u.y);let c=null;
  if(T_.length<=MB_MAX){if(!oa||!ob){why='Both banks must be open, flat ground';continue}const f=da<=db;c={tiles:f?T_:T_.slice().reverse(),near:f?a:b,far:f?b:a,dir:f?[dx,dy]:[-dx,-dy],part:0}}
  else{if(!oa&&!ob){why='The bank must be open, flat ground';continue}const f=oa&&(!ob||da<=db);c={tiles:f?T_.slice(0,MB_MAX):T_.slice(-MB_MAX).reverse(),near:f?a:b,far:null,dir:f?[dx,dy]:[-dx,-dy],part:T_.length-MB_MAX}}
  if(!best||(best.part&&!c.part)||(!!best.part===!!c.part&&c.tiles.length+c.part<best.tiles.length+best.part))best=c}
 return best||{err:why||'No crossing here'}}
/* where the deck starts (edge of the near tile), the unit direction and the deck length; dir may be diagonal (8 directions) */
const MB_OV=8,MB_BK=22;
function mbSpot(P){if(P.S)return P.S;const L=hyp(P.dir[0],P.dir[1]),ux=P.dir[0]/L,uy=P.dir[1]/L,bx=(P.near[0]+.5+P.dir[0]*.5)*TS-ux*MB_OV,by=(P.near[1]+.5+P.dir[1]*.5)*TS-uy*MB_OV;return P.S={bx,by,ux,uy,x:bx-ux*MB_BK,y:by-uy*MB_BK}}
/* corner tiles beside a diagonal bridge: open to units so they can squeeze through between two bridge tiles, but only on the deck itself */
const MBE=new Map(),MBD=new Map(),mbDiag=P=>P.dir[0]&&P.dir[1],mbOff=(P,x,y)=>{const S=mbSpot(P);return(y-S.by)*S.ux-(x-S.bx)*S.uy},mbAll=P=>P.side&&P.side.length?P.tiles.concat(P.side):P.tiles;
function mbeAt(x,y){return MBE.size?MBE.get(tile(y)*MW+tile(x)):undefined}
/* deck height on a diagonal bridge: ramps at the banks, level where another bridge carries on */
function mbH(P,x,y){const S=mbSpot(P),L=P.tiles.length*TS*Math.SQRT2,s=(x-S.bx)*S.ux+(y-S.by)*S.uy-MB_OV,l=P.tiles[P.tiles.length-1],a=MBT.has(P.near[1]*MW+P.near[0])?99:s+2,b=MBT.has(l+P.dir[1]*MW+P.dir[0])?99:L-s+2;return 3.4*clamp(Math.min(a,b)/16,0,1)}
/* pushed units stay on the deck (separate, 08) */
function mbKeep(u,P){const o=mbOff(P,u.x,u.y),k=10;if(Math.abs(o)<=k)return;const S=mbSpot(P);if(!mbeAt(u.ox,u.oy)&&!MBT.has(tile(u.oy)*MW+tile(u.ox))){u.x=u.ox;u.y=u.oy;return}const d=clamp(o-Math.sign(o)*k,-2,2);u.x+=S.uy*d;u.y-=S.ux*d}
/* the laid bridge: up to four sections of two tiles each. They start exactly where they lie on the vehicle (top one first), swing over the nose
   and unfold one after the other, sliding out to full length. Only empty groups here; mbDraw (16e) draws all sections together */
const MB_PK=49.2,MB_T0=.8,MB_T1=1.7,MB_TN=1;
function mbBuild(P){const n=P.tiles.length,span=n*hyp(P.dir[0],P.dir[1])*TS+2*MB_OV,m=clamp(Math.ceil(span/TS/2.2),1,4),Ls=span/m,root=new T3.Group(),segs=[],mv=[];
 let par=root;for(let k=0;k<m;k++){const g=new T3.Group(),q=new T3.Group();par.add(g);g.add(q);segs.push(g);mv.push(q);par=g}
 root.rotation.y=-Math.atan2(P.dir[1],P.dir[0]);SC.add(root);const ow=byId.get(P.own);P.tm=ow&&teams[ow.team]?teams[ow.team].col:P.tm||0;P.lift=MBT.has(P.near[1]*MW+P.near[0])?.3:0;P.g=root;P.segs=segs;P.mv=mv;P.m=m;P.Ls=Ls;if(!P.ft)mbFt(P);P.dur=MB_T0+MB_T1+MB_TN*(m-1)}
function mbPose(P){let st=MB_T0,pl=0;const pk=Math.min(MB_PK,P.Ls);for(let k=0;k<P.m;k++){const fd=k?MB_TN:MB_T1,f=clamp((P.t-st)/fd,0,1),e=f*f*(3-2*f),th=PI*(1-e),L=pk+(P.Ls-pk)*e;P.segs[k].rotation.z=th;P.mv[k].scale.set(L/41,1.2+.5*e,1.2);
   if(k){P.segs[k].position.x=pl;P.segs[k].position.y=(k%2?1:-1)*1.44*(th/PI)}pl=L;st+=fd}
 const f0=clamp((P.t-MB_T0)/MB_T1,0,1),e0=f0*f0*(3-2*f0),S=mbSpot(P);P.g.position.set(S.bx-S.ux*(MB_BK-13.2)*(1-e0),15.2-12.7*e0+(P.lift||0)*e0,S.by-S.uy*(MB_BK-13.2)*(1-e0));P.g.visible=!!expl[P.near[1]*MW+P.near[0]]}
function mbTiles(P,on){const m_=miniT.getContext('2d');
 if(on){const sd=new Set(P.side||[]);P.old=mbAll(P).map(i=>[i,terr[i],hgt[i],hax[i]]);for(const i of mbAll(P)){terr[i]=5;hgt[i]=3.4;hax[i]=mbDiag(P)?3:P.dir[0]?1:2;MBT.add(i);if(sd.has(i))MBE.set(i,P);if(mbDiag(P))MBD.set(i,P);m_.fillStyle=TH.mc[5];m_.fillRect(i%MW,(i/MW)|0,1,1)}}
 else if(P.old){for(const[i,t,h,a]of P.old){terr[i]=t;hgt[i]=h;hax[i]=a;MBT.delete(i);MBE.delete(i);MBD.delete(i);m_.fillStyle=TH.mc[t];m_.fillRect(i%MW,(i/MW)|0,1,1)}P.old=null}
 blockDirty=true}
/* ---- a laid bridge can be shot to pieces ----
   P.ft stands for it as a target (team -3, like the bridges of the map); P.otm = team that laid it. When its strength is gone the whole bridge
   falls into the water with everything on it, and its bridge layer has to fetch a new one at a War Factory (order 'newb') */
const MB_HP=450,MB_NEW=600,MB_NT=8;let mbNo=0;
function mbFt(P){const ow=byId.get(P.own),S=mbSpot(P),L=P.Ls*P.m;P.otm=ow?ow.team:-1;P.max=P.hp=MB_HP*P.m;P.ft={id:910000+(++mbNo),x:S.bx+S.ux*L/2,y:S.by+S.uy*L/2,r:24,b:0,brg:P,team:-3,hp:P.hp,max:P.hp,d:{n:'Bridge',arm:'bldg',sight:0},gh:4,dead:false};byId.set(P.ft.id,P.ft)}
/* the laid bridge under a point (or within r of it) */
function mbAt(x,y,r){for(const P of MBS){if(!P.ft||P.ft.dead||P.st!=='up')continue;const S=mbSpot(P),s=(x-S.bx)*S.ux+(y-S.by)*S.uy;if(s>-6-(r||0)&&s<P.Ls*P.m+6+(r||0)&&Math.abs(mbOff(P,x,y))<17+(r||0))return P}return null}
/* aim at the part of the deck nearest to a point */
function mbAimAt(P,x,y){const S=mbSpot(P),L=P.Ls*P.m,s=clamp((x-S.bx)*S.ux+(y-S.by)*S.uy,24,L-24);P.ft.x=S.bx+S.ux*s;P.ft.y=S.by+S.uy*s}
function mbDmg(P,dmg,src){if(!P.ft||P.ft.dead||NETC||(DBG.god&&P.otm===0))return;P.hp-=dmg;P.ft.hp=Math.max(0,P.hp);P.ft.hit=.12;
 if(P.otm===0&&src&&foe(src.team,0)&&time-(P.alT||-99)>14){P.alT=time;toast('Your bridge is under attack',1);sfx('bad');alertAt(P.ft.x,P.ft.y)}if(P.hp<=0)mbFall(P)}
const mbGone=P=>{if(P.ft){P.ft.dead=true;byId.delete(P.ft.id);for(const e of ents){if(e.ord&&e.ord.t==='atk'&&e.ord.id===P.ft.id){e.ord=null;e.path=null}if(e.tgt===P.ft.id)e.tgt=0}}};
function mbFall(P){if(P.st==='fall')return;if(NETS)nsEv(['mbx',P.tiles.join()]);const up=P.st==='up',S=mbSpot(P),L=P.Ls*P.m,on=new Set(mbAll(P));mbGone(P);
 if(P.old){mbTiles(P,false);if(!NETC)for(const e of ents.slice())if(!e.dead&&!e.b&&!e.pile&&!e.d.air&&!e.d.nav&&on.has(tile(e.y)*MW+tile(e.x)))kill(e,null)}
 P.st='fall';P.t=0;P.spl=0;const ow=byId.get(P.own);if(ow&&!ow.dead){ow.brg=null;ow.bdep=null;ow.noB=1;if(ow.ord&&ow.ord.t==='brr')ow.ord=null}
 if(up)for(let q=0;q<P.m;q++){const x=S.bx+S.ux*L*(q+.5)/P.m,y=S.by+S.uy*L*(q+.5)/P.m;setTimeout(()=>{if(MBS.includes(P)){boom(x,y,20,false,6);addChunks(x,y,6,10,6)}},q*110)}
 if(visAt(P.ft.x,P.ft.y)||expl[tile(P.ft.y)*MW+tile(P.ft.x)]){toast(P.otm===0?'Your bridge has been destroyed':'A bridge has been destroyed',P.otm===0?1:0);sfx('COLLAPSE',P.ft.x,P.ft.y)}uiDirty=true}
/* sinking (looks only) */
function mbSink(P,dt){P.t+=dt;const k=Math.min(1,P.t/2),S=mbSpot(P),L=P.Ls*P.m;if(P.g){P.g.position.y-=dt*(3+16*k);for(let q=0;q<P.m;q++)P.segs[q].rotation.z+=dt*((q*37%5)-2)*.055*(q?1:.5)}
 if(!P.spl&&k>.15){P.spl=1;for(let q=0;q<nq(30);q++){const s=Math.random()*L;psS.add(S.bx+S.ux*s+R1()*14,2,S.by+S.uy*s+R1()*14,R1()*16,22+Math.random()*30,R1()*16,1.1+Math.random()*.6,5,18,.92,.96,1,.7,60)}sfx('SPLASH',P.ft.x,P.ft.y)}return k>=1}
/* smoke and small fires on a damaged bridge */
function mbBurn(P,dt){const f=P.ft.hp/P.max;if(f>=.7||!dt||!visAt(P.ft.x,P.ft.y))return;P.sm=(P.sm||0)-dt;if(P.sm>0)return;P.sm=f<.35?.07:.2;const S=mbSpot(P),s=(.15+.7*Math.random())*P.Ls*P.m,x=S.bx+S.ux*s+R1()*9,y=S.by+S.uy*s+R1()*9;
 psS.add(x,5,y,R1()*4,11+Math.random()*9,R1()*4,2+Math.random(),7,24,.22,.22,.22,.55);if(f<.35)psF.add(x,5,y,R1()*3,13+Math.random()*9,R1()*3,.5+Math.random()*.3,8,2,1,.55,.18,.95)}
/* strength bars: shown while a bridge is damaged */
function drawMbBars(){for(const P of MBS){if(P.st!=='up'||!P.ft||P.ft.hp>=P.max||!visAt(P.ft.x,P.ft.y))continue;const S=mbSpot(P),L=P.Ls*P.m/2,q=w2s(S.bx+S.ux*L,S.by+S.uy*L,16),f=P.ft.hp/P.max;hx.fillStyle='rgba(0,0,0,.65)';hx.fillRect(q.x-23,q.y-3,46,6);hx.fillStyle=f>.6?'#5fe78a':f>.3?'#ffc14d':'#ff5a4a';hx.fillRect(q.x-22,q.y-2,44*f,4)}}
/* a bridge layer whose bridge was destroyed drives to the nearest War Factory and buys a new one there */
function mbShop(u){return nearestOf(u,e=>e.b&&e.team===u.team&&e.done&&e.type==='wf')}
function updNewB(u,dt){const o=u.ord;if(!u.noB||u.brg){u.ord=null;return}const W=mbShop(u);if(!W){u.ord=null;if(u.team===0)toast('A War Factory is needed for a new bridge',1);return}
 if(rectDist(u,W)>TS*2.2){if(!u.path&&u.rp<=0){pathAdj(u,W);u.rp=1;if(!u.path&&(o.fail=(o.fail||0)+1)>4){u.ord=null;if(u.team===0)toast('Bridge layer cannot reach the War Factory',1);return}}if(u.path)stepMove(u,dt);return}
 u.path=null;if(!o.paid){const tm=teams[u.team];if(tm.money<MB_NEW){if(!o.wn&&u.team===0){o.wn=1;toast('Waiting for $'+MB_NEW+' for a new bridge',1)}return}tm.money-=MB_NEW;o.paid=1;o.w=MB_NT;if(u.team===0)toast('Fitting a new bridge')}
 o.w-=dt;if(o.w<=0){u.noB=0;u.ord=null;uiDirty=true;if(u.team===0){toast('New bridge on board');sfx('ok',u.x,u.y)}}}
function updMB(dt){for(let i=MBS.length-1;i>=0;i--){const P=MBS[i];
 if(P.st==='fall'){if(mbSink(P,dt)){SC.remove(P.g);MBS.splice(i,1)}continue}
 if((P.st==='dep'||P.st==='ret')&&!NETC&&!byId.get(P.own)){mbFall(P);continue}/* its vehicle was destroyed while laying it or taking it back */
 if(P.st==='up')mbBurn(P,dt);
 if(P.st==='dep'){P.t+=dt;if(P.t>=P.dur){P.t=P.dur;P.st='up';mbTiles(P,true);if(visAt(P.g.position.x,P.g.position.z)){sfx('ok',P.g.position.x,P.g.position.z)}const ow=byId.get(P.own);if(ow&&!ow.dead){if(ow.team===0)say(39);ow.brg=P;ow.bdep=null;ow.rev=1.1;if(ow.team===0)uiDirty=true}
   const S=mbSpot(P);for(let k=0;k<6;k++)psS.add(S.bx+S.ux*P.Ls*P.m*Math.random()+R1()*14,2,S.by+S.uy*P.Ls*P.m*Math.random()+R1()*14,R1()*8,6,R1()*8,1,5,16,.9,.94,.98,.4)}mbPose(P)}
 else if(P.st==='ret'){P.t-=dt;if(P.t<=0){mbGone(P);SC.remove(P.g);MBS.splice(i,1);const ow=byId.get(P.own);if(ow&&!ow.dead){ow.brg=null;ow.bdep=null;if(ow.team===0)uiDirty=true}continue}mbPose(P)}
 else if(P.st==='up')P.g.visible=!!expl[P.near[1]*MW+P.near[0]];
 if(P.st==='dep'&&P.segs){const t1=P.t-MB_T0-MB_T1,k=t1>0?Math.floor(t1/MB_TN)+1:0;if(k!==P.lk){P.lk=k;const S=mbSpot(P);if(k>0&&visAt(S.bx,S.by)){sfx('ui',S.bx,S.by);const L=Math.min(k,P.m)*P.Ls;for(let j=0;j<4;j++)psS.add(S.bx+S.ux*L+R1()*10,3,S.by+S.uy*L+R1()*10,R1()*10,8,R1()*10,.8,4,13,.9,.95,1,.45)}}}}}
/* the same bridge seen from its other bank (null when there is nothing to stand on there) */
function mbOther(P){const l=P.tiles[P.tiles.length-1],x=l%MW+P.dir[0],y=((l/MW)|0)+P.dir[1];if(x<0||y<0||x>=MW||y>=MH)return null;const j=y*MW+x;if(!MBT.has(j)&&(!PASS_V[terr[j]]||blk[j]))return null;return{near:[x,y],far:P.near,dir:[-P.dir[0],-P.dir[1]],tiles:P.tiles.slice().reverse()}}
function mbFlip(P,V){P.tiles=V.tiles;P.near=V.near;P.far=V.far;P.dir=V.dir;P.S=null;if(P.g)SC.remove(P.g);mbBuild(P);P.t=P.dur;mbPose(P)}
function mbClear(P){for(const e of ents){if(e.dead||e.b||e.pile||e.d.air||e.d.nav)continue;if(P.tiles.includes(tile(e.y)*MW+tile(e.x))||MBE.size&&mbeAt(e.x,e.y)===P)return false}return true}
function updBrl(u,dt){const o=u.ord;
 if(u.bdep){if(u.bdep.st==='dep'||u.bdep.st==='ret')return true;u.bdep=null}
 if(u.rev>0){const P=u.brg;if(!u.rvGo){u.rvGo=1;const p=P&&brAside(u,P);if(p){u.path=null;setPath(u,p.x,p.y)}else{u.rev=0;u.rvGo=0;return true}}if(u.path){stepMove(u,dt);return true}u.rev=0;u.rvGo=0;return true}
 if(o&&o.t==='newb'){updNewB(u,dt);return true}if(!o||(o.t!=='brg'&&o.t!=='brr'))return false;if(o.t==='brg'&&u.noB){u.ord=null;return true}
 let P=o.t==='brg'?o.plan:u.brg;if(!P||(o.t==='brr'&&P.st!=='up')){u.ord=null;return true}
 if(o.t==='brr'){/* from whichever bank is nearer */if(!o.V){const Q=mbOther(P),d=q=>{const s=mbSpot(q);return hyp(s.x-u.x,s.y-u.y)};o.V=Q&&d(Q)<d(P)?Q:P}P=o.V}
 const S=mbSpot(P),ds=hyp(S.x-u.x,S.y-u.y);
 if(ds>5){if(ds>TS*1.2){if(!u.path&&u.rp<=0){setPath(u,(P.near[0]+.5)*TS,(P.near[1]+.5)*TS);u.rp=.8;if(!u.path&&tile(u.x)!==P.near[0]&&tile(u.y)!==P.near[1]){o.fail=(o.fail||0)+1;if(o.fail>3&&o.t==='brr'&&!o.sw){o.sw=1;o.fail=0;o.V=o.V===u.brg?mbOther(u.brg)||u.brg:u.brg;return true}if(o.fail>3){u.ord=null;if(u.team===0)toast('Bridge layer cannot reach that bank',1)}}}if(u.path){stepMove(u,dt);return true}}
  u.path=null;const a=Math.atan2(S.y-u.y,S.x-u.x),k=Math.min(1,u.d.spd*.7*dt/ds);if(u.d.trn){if(ds>12){u.mv=true;if(turnTo(u,a,dt)>.3)return true}}else u.ang=lerpA(u.ang,a,dt*4);u.x+=(S.x-u.x)*k;u.y+=(S.y-u.y)*k;u.mv=true;return true}
 const a=Math.atan2(P.dir[1],P.dir[0]),df=((a-u.ang+PI)%TAU+TAU)%TAU-PI;u.path=null;if(Math.abs(df)>.04){if(u.d.trn)turnTo(u,a,dt);else u.ang=lerpA(u.ang,a,dt*3);u.mv=true;return true}u.ang=a;
 if(o.t==='brg'){if(!mbAll(P).every(mbWet)||MBS.some(Q=>Q.st!=='fall'&&mbAll(Q).some(i=>mbAll(P).includes(i)))){u.ord=null;if(u.team===0)toast('That crossing is no longer clear',1);return true}
  P.own=u.id;mbBuild(P);P.t=0;P.st='dep';MBS.push(P);u.bdep=P;mbPose(P);if(NETS)nsEv(['mbd',{tiles:P.tiles,side:P.side||[],near:P.near,far:P.far,dir:P.dir,part:P.part},u.id]);if(u.team===0&&visAt(u.x,u.y)){sfx('ui');toast('Deploying bridge')}}
 else{P=u.brg;if(!mbClear(P)){if(u.team===0)toast('Clear the bridge before retracting',1);u.ord=null;return true}if(o.V&&o.V!==P)mbFlip(P,o.V);if(NETS)nsEv(['mbr',P.tiles.join()]);mbTiles(P,false);P.st='ret';u.bdep=P;if(u.team===0)toast('Retracting bridge')}
 u.ord=null;uiDirty=true;return true}
/* ---- aimed bridge laying: drag to point it, DEPLOY, chain from the end of a bridge in a straight line ---- */
/* ends of laid bridges that stop in open water: a bridge layer can carry on from there, in any direction */
function mbEnds(){const E=[];for(const P of MBS){if(P.st!=='up')continue;const l=P.tiles[P.tiles.length-1],x=l%MW,y=(l/MW)|0,a=x+P.dir[0],b=y+P.dir[1];if(a>=0&&b>=0&&a<MW&&b<MH&&mbWet(b*MW+a)&&expl[l])E.push({x,y,P})}return E}
function brAnchor(u,wx,wy){let b=null,bd=1e9;const on=MBE.size||MBT.size?MBT.has(tile(u.y)*MW+tile(u.x)):false,own=hyp(wx-u.x,wy-u.y);for(const e of mbEnds()){const d=hyp((e.x+.5)*TS-wx,(e.y+.5)*TS-wy);if(d<bd){bd=d;b=e}}return b&&(on||bd<own&&bd<TS*7)?b:null}
function planDir(u,dir,start){let dx=dir[0],dy=dir[1],x,y,chain=false;
 if(start){x=start[0];y=start[1];chain=MBT.has(y*MW+x)}
 else{x=tile(u.x);y=tile(u.y);const onB=MBS.find(P=>P.st==='up'&&P.tiles.includes(y*MW+x));
  if(onB){dx=onB.dir[0];dy=onB.dir[1];const L=onB.tiles[onB.tiles.length-1];x=L%MW;y=(L/MW)|0;chain=true}
  else{let k=0;while(k<6||(k<60&&MBT.has(y*MW+x))){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)break;const j=ny*MW+nx;if(mbWet(j))break;if(!PASS_V[terr[j]]||(blk[j]&&!MBT.has(j)))return{err:'Something is in the way · aim at open water',near:[x,y],dir:[dx,dy],tiles:[]};x=nx;y=ny;k++}}}
 const tiles=[],side=[],dg=dx&&dy,mx=dg?MB_DG:MB_MAX;let xx=x+dx,yy=y+dy;while(tiles.length<mx&&xx>=0&&yy>=0&&xx<MW&&yy<MH&&mbWet(yy*MW+xx)){tiles.push(yy*MW+xx);xx+=dx;yy+=dy}
 if(!tiles.length)return{err:'No water ahead in that direction',near:[x,y],dir:[dx,dy],tiles};
 let part=0,far=null;if(xx>=0&&yy>=0&&xx<MW&&yy<MH){if(mbWet(yy*MW+xx)){let a=xx,b=yy;while(a>=0&&b>=0&&a<MW&&b<MH&&mbWet(b*MW+a)&&part<99){part++;a+=dx;b+=dy}}else far=[xx,yy]}
 if(dg){let px=x,py=y;const go=tiles.map(i=>[i%MW,(i/MW)|0]);if(far)go.push(far);for(const[a,b]of go){for(const j of[py*MW+a,b*MW+px]){if(mbWet(j)){if(!side.includes(j))side.push(j)}else if(!PASS_V[terr[j]]||(blk[j]&&!MBT.has(j)))return{err:'Something is in the way · aim at open water',near:[x,y],dir:[dx,dy],tiles}}px=a;py=b}}
 return{tiles,side,near:[x,y],far,dir:[dx,dy],part,chain}}
const snap8=a=>{const k=((Math.round(a/(PI/4))%8)+8)%8;return[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]][k]};
function brStart(u){let A=null,bd=TS*4;for(const e of mbEnds()){const P=e.P,q=[e.x,e.y],ds=P.tiles.concat(P.near[1]*MW+P.near[0]).reduce((m,i)=>Math.min(m,hyp((i%MW+.5)*TS-u.x,(((i/MW)|0)+.5)*TS-u.y)),1e9);if(ds<bd){bd=ds;A={x:q[0],y:q[1],P}}}
 brMode={u,A,dir:A?A.P.dir.slice():snap8(u.ang||0)};brMode.P=planDir(u,brMode.dir,A?[A.x,A.y]:undefined);uiDirty=true;sfx('ui');
 toast(A?'Carrying on from the end of this bridge · drag to point it, then tap DEPLOY':mbEnds().length?'Drag to point the bridge, or tap the end of a bridge to carry on from there, then DEPLOY':'Drag to point the bridge, then tap DEPLOY')}
function brAim(wx,wy){const B=brMode;if(!B||!B.u||B.u.dead){brMode=null;uiDirty=true;return}const u=B.u,A0=B.A,A=brAnchor(u,wx,wy),ch=(A&&A.x+A.y*MW)!==(A0&&A0.x+A0.y*MW),ox=A?(A.x+.5)*TS:u.x,oy=A?(A.y+.5)*TS:u.y;B.A=A;
 let d=B.dir;const c0=Math.atan2(d[1],d[0]),an=Math.atan2(wy-oy,wx-ox);if(ch&&A&&hyp(wx-ox,wy-oy)<TS*1.3)d=A.P.dir.slice();else if(hyp(wx-ox,wy-oy)>TS*.7&&(ch||Math.abs(Math.atan2(Math.sin(an-c0),Math.cos(an-c0)))>=.47))d=snap8(an);
 if(ch||d[0]!==B.dir[0]||d[1]!==B.dir[1]){B.dir=d;B.P=planDir(u,d,A?[A.x,A.y]:undefined);uiDirty=true;buzz(6)}}
function brTap(wx,wy){brAim(wx,wy)}
function brDeploy(){const B=brMode;if(!B||!B.u||B.u.dead){brMode=null;uiDirty=true;return}const P=B.P=planDir(B.u,B.dir,B.A?[B.A.x,B.A.y]:undefined);if(P.err){toast(P.err,1);buzz(30);return}
 order(B.u,{t:'brg',plan:P});brMode=null;uiDirty=true;sfx('ok');buzz(15);const S=mbSpot(P);addFx({k:'ring',x:S.bx,y:S.by,t:0,life:.5,c:'#5fd38a'});
 toast('Bridge '+P.tiles.length+' tile'+(P.tiles.length>1?'s':'')+(P.part?' · '+P.part+' more tile'+(P.part>1?'s':'')+' of water: send a second bridge layer onto its end to carry on':P.far?' · reaches the far bank':''))}
function brAside(u,P){for(let g=0;g<30&&MBT.has(P.near[1]*MW+P.near[0]);g++){/* on an extension: leave by the first bridge */const Q=MBS.find(q=>q!==P&&q.tiles.includes(P.near[1]*MW+P.near[0]));if(!Q)break;P=Q;}const dx=P.dir[0],dy=P.dir[1];let x=P.near[0],y=P.near[1],k=0;while(k<40&&MBT.has(y*MW+x)){x-=dx;y-=dy;k++}
 const ok=(a,b)=>{if(a<0||b<0||a>=MW||b>=MH)return false;const j=b*MW+a;return PASS_V[terr[j]]&&!blk[j]&&!MBT.has(j)&&!mbWet(j)&&!ents.some(e=>!e.dead&&e!==u&&!e.b&&!e.pile&&!e.d.air&&hyp(e.x/TS-a-.5,e.y/TS-b-.5)<(e.d.arm==='inf'?.5:1.1))};
 const px=-dy,py=dx;for(const[a,b]of[...[2,3,4].flatMap(k=>[0,1,2].flatMap(b=>[1,-1].map(q=>[x+q*k*px-b*dx,y+q*k*py-b*dy]))).sort((A,B)=>hyp(A[0]-u.x/TS,A[1]-u.y/TS)-hyp(B[0]-u.x/TS,B[1]-u.y/TS)),/* at least two tiles off the approach, so the long vehicle is out of the way */[x+px,y+py],[x-px,y-py],[x+px-dx,y+py-dy],[x-px-dx,y-py-dy],[x-dx,y-dy],[x-2*dx,y-2*dy]])if(ok(a,b))return{x:(a+.5)*TS,y:(b+.5)*TS};return null}

let brMode=null,padMode=null,lzMode=null;const ZONE_ICO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8" stroke-dasharray="3 3"/><path d="M12 8v8M8 12h8"/></svg>';
function lzTap(x,y){const m=lzMode;if(!m)return;lzMode=null;const u=m.u;if(u.dead)return;setShuttle(u,m.k,x,y);addFx({k:'ring',x,y,t:0,life:.6,c:m.k==='a'?'#7dffa8':'#ffb35a'});const S=u.sh||{};toast(S.ax!==undefined&&S.bx!==undefined?'Shuttle runs: Pickup Zone to Landing Zone until the PZ is empty':m.k==='a'?'Pickup Zone set - now place the Landing Zone':'Landing Zone set - now place the Pickup Zone');sfx('ok');uiDirty=true}const pads=[],PAD_T=1.1;
const padTex=(()=>{const c=document.createElement('canvas');c.width=c.height=192;const x=c.getContext('2d');x.fillStyle='#8f8676';x.fillRect(0,0,192,192);
 for(let i=0;i<2600;i++){const v=110+Math.random()*60|0;x.fillStyle=`rgba(${v},${v-6},${v-16},.55)`;x.fillRect(Math.random()*192,Math.random()*192,1+Math.random()*2.4,1+Math.random()*2.4)}
 x.strokeStyle='rgba(60,56,48,.45)';x.lineWidth=1;for(let k=1;k<3;k++){x.beginPath();x.moveTo(k*64,6);x.lineTo(k*64,186);x.moveTo(6,k*64);x.lineTo(186,k*64);x.stroke()}
 x.strokeStyle='#e8c24a';x.lineWidth=6;x.strokeRect(5,5,182,182);x.strokeStyle='#2a2a2a';x.lineWidth=6;x.setLineDash([14,14]);x.strokeRect(5,5,182,182);
 x.fillStyle='rgba(255,255,255,.75)';x.font='700 30px system-ui';x.textAlign='center';x.fillText('FOB',96,108);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;return t})();
const padMat=new T3.MeshLambertMaterial({map:padTex,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),tileMat=new T3.MeshLambertMaterial({color:0x7d6e58,transparent:true,opacity:.85,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
const padPlane=new T3.PlaneGeometry(1,1).rotateX(-PI/2);
function padCheck(cx,cy){let lv=-1;for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++){if(x<1||y<1||x>=MW-1||y>=MH-1)return'Too close to the map edge';const i=y*MW+x,t=terr[i];
  if(!expl[i])return'Scout the area first';if(WET[t]||t===5||hgt[i])return'Needs dry, level ground (no water, bridges or cliffs)';if(blk[i]&&!clearable(t))return'Something is in the way';if(t===9||t===10)return'Needs level ground (no cliffs or trenches)';
  const l=LV[i];if(l%1)return'Needs level ground (no ramps)';if(lv<0)lv=l;else if(l!==lv)return'Needs level ground';if(PADT.has(i))return'There is already a pad here'}return''}
const PADT=new Map();
function padTile(i,team){if(PADT.has(i))return;const m=new T3.Mesh(padPlane,tileMat),x=(i%MW+.5)*TS,y=(((i/MW)|0)+.5)*TS;m.scale.set(TS-1,1,TS-1);m.position.set(x,GH(x,y)+.35,y);m.renderOrder=1;world.add(m);PADT.set(i,{m,team})}
function padDone(team,tx,ty){const x=(tx+1.5)*TS,y=(ty+1.5)*TS,m=new T3.Mesh(padPlane,padMat);m.scale.set(TS*3,1,TS*3);m.position.set(x,GH(x,y)+.45,y);m.receiveShadow=true;m.renderOrder=1;world.add(m);
 for(let yy=ty;yy<ty+3;yy++)for(let xx=tx;xx<tx+3;xx++){const i=yy*MW+xx,q=PADT.get(i);if(q&&q.m){world.remove(q.m);q.m=null}PADT.set(i,{m:null,team})}
 pads.push({team,tx,ty,m});const m_=miniT.getContext('2d');m_.fillStyle='#a39a86';m_.fillRect(tx,ty,3,3)}
function padStart(){const ds=selU().filter(u=>u.d.dozer);if(!ds.length)return;padMode={u:ds[0]};exMode=null;wpMode=false;wps=[];trayOpen=null;uiDirty=true;sfx('ui');toast('Tap level ground: the dozer grades a 3×3 forward pad you can build on')}
function padTap(wx,wy){const u=padMode.u;if(!u||u.dead){padMode=null;uiDirty=true;return}const cx=tile(wx),cy=tile(wy),err=padCheck(cx,cy);if(err){toast(err,1);buzz(30);return}
 const T=[];for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++)T.push(y*MW+x);order(u,{t:'clear',q:orderClear(u,T),pad:{tx:cx-1,ty:cy-1},pd:new Set()});padMode=null;uiDirty=true;sfx('ok');buzz(15);
 addFx({k:'ring',x:(cx+.5)*TS,y:(cy+.5)*TS,t:0,life:.5,c:'#ffb347'});toast('Dozer heading out to grade a forward pad')}
const lastPtr={x:-999,y:-999};
function drawPadMode(){if(!drawPadMode.l){drawPadMode.l=1;cv.addEventListener('pointermove',e=>{lastPtr.x=e.clientX;lastPtr.y=e.clientY},{passive:true})}if(!padMode||lastPtr.x<0)return;const g=s2w(lastPtr.x,lastPtr.y);if(!g)return;const cx=tile(g.x),cy=tile(g.y),ok=!padCheck(cx,cy),x0=(cx-1)*TS,y0=(cy-1)*TS,P=[[x0,y0],[x0+3*TS,y0],[x0+3*TS,y0+3*TS],[x0,y0+3*TS]].map(p=>w2s(p[0],p[1],0));
 hx.fillStyle=ok?'rgba(125,255,168,.18)':'rgba(255,90,74,.18)';hx.strokeStyle=ok?'#7dffa8':'#ff5a4a';hx.lineWidth=2;hx.setLineDash([6,4]);hx.beginPath();P.forEach((p,i)=>i?hx.lineTo(p.x,p.y):hx.moveTo(p.x,p.y));hx.closePath();hx.fill();hx.stroke();hx.setLineDash([])}
function mbQuad(d,x,y,g){const L=hyp(d[0],d[1]),a=(TS*L/2-g)/L,w=(TS/2-g)/L;return[[1,1],[1,-1],[-1,-1],[-1,1]].map(([p,q])=>w2s(x+d[0]*a*p-d[1]*w*q,y+d[1]*a*p+d[0]*w*q,0))}
function drawBridgePlans(){drawMbBars();const L=[];if(brMode&&brMode.u)L.push(brMode.u);if(brMode&&brMode.P&&!brMode.u.dead){const P=brMode.P,ok=!P.err,t=performance.now()/1000;hx.lineWidth=2;hx.setLineDash([]);
  const sq=(i,f,st)=>{const x=(i%MW+.5)*TS,y=(((i/MW)|0)+.5)*TS,Q=mbQuad(P.dir,x,y,3);hx.fillStyle=f;hx.strokeStyle=st;hx.beginPath();Q.forEach((p,j)=>j?hx.lineTo(p.x,p.y):hx.moveTo(p.x,p.y));hx.closePath();hx.fill();hx.stroke()};
  P.tiles.forEach((i,k)=>{const a=.18+.14*Math.max(0,Math.sin(t*5-k*.6));sq(i,ok?`rgba(95,231,138,${a})`:'rgba(255,90,74,.2)',ok?'#5fe78a':'#ff5a4a')});
  if(P.part){let a=P.tiles[P.tiles.length-1]%MW+P.dir[0],b=((P.tiles[P.tiles.length-1]/MW)|0)+P.dir[1];hx.setLineDash([4,4]);for(let k=0;k<Math.min(P.part,4);k++){sq(b*MW+a,'rgba(255,190,80,.08)','rgba(255,190,80,.7)');a+=P.dir[0];b+=P.dir[1]}hx.setLineDash([])}
  if(P.far)sq(P.far[1]*MW+P.far[0],'rgba(95,231,138,.06)','rgba(95,231,138,.5)');
  for(const e of mbEnds()){const q=w2s((e.x+.5)*TS,(e.y+.5)*TS,4);hx.strokeStyle='#ffd27a';hx.lineWidth=2.5;hx.beginPath();hx.arc(q.x,q.y,9+2*Math.sin(t*5),0,TAU);hx.stroke()}
  const A=brMode.A,u=A?{x:(A.x+.5)*TS,y:(A.y+.5)*TS}:brMode.u,p0=w2s(u.x,u.y,0),aL=TS*1.6/hyp(P.dir[0],P.dir[1]),p1=w2s(u.x+P.dir[0]*aL,u.y+P.dir[1]*aL,0);hx.strokeStyle='#fff';hx.lineWidth=3;hx.beginPath();hx.moveTo(p0.x,p0.y);hx.lineTo(p1.x,p1.y);hx.stroke();const an=Math.atan2(p1.y-p0.y,p1.x-p0.x);hx.beginPath();hx.moveTo(p1.x,p1.y);hx.lineTo(p1.x-Math.cos(an-.5)*10,p1.y-Math.sin(an-.5)*10);hx.moveTo(p1.x,p1.y);hx.lineTo(p1.x-Math.cos(an+.5)*10,p1.y-Math.sin(an+.5)*10);hx.stroke()}for(const u of sel)if(!u.dead&&u.d&&u.d.brl&&u.ord&&u.ord.t==='brg')L.push(u);
 for(const u of sel){if(u.dead||!u.d||!u.d.brl||!u.ord||u.ord.t!=='brg')continue;const P=u.ord.plan;hx.strokeStyle='rgba(95,211,138,.9)';hx.fillStyle='rgba(95,211,138,.16)';hx.lineWidth=1.6;hx.setLineDash([5,4]);
  for(const i of P.tiles){const Q=mbQuad(P.dir,(i%MW+.5)*TS,(((i/MW)|0)+.5)*TS,2);hx.beginPath();Q.forEach((p,j)=>j?hx.lineTo(p.x,p.y):hx.moveTo(p.x,p.y));hx.closePath();hx.fill();hx.stroke()}hx.setLineDash([])}}
function nearestOf(u,f){let b=null,bd=1e9;for(const e of ents){if(e.dead||!f(e))continue;const d=hyp(e.x-u.x,e.y-u.y);if(d<bd){bd=d;b=e}}return b}
function pathAdj(u,e){const hw=e.b?e.d.w:1,hh=e.b?e.d.h:1,tx=e.b?e.tx:tile(e.x),ty=e.b?e.ty:tile(e.y);let b=null,bd=1e9;
 for(let y=ty-1;y<=ty+hh;y++)for(let x=tx-1;x<=tx+hw;x++){if(x>=tx&&x<tx+hw&&y>=ty&&y<ty+hh)continue;if(x<0||y<0||x>=MW||y>=MH||blkOf(u)[y*MW+x])continue;
  const d=hyp((x+.5)*TS-u.x,(y+.5)*TS-u.y)+((u.id*7+x*13+y*29)%5)*9;if(d<bd){bd=d;b=[x,y]}}
 if(b)setPath(u,(b[0]+.5)*TS,(b[1]+.5)*TS);else setPath(u,e.x,e.y)}
const CLR_T=4,CLR_MAX=10,clearable=t=>t===3||t===6||t===9||t===10;
let trG=null;
function paintTrench(){const c=terrC.getContext('2d'),k=terrC.width/MW;c.save();c.setTransform(1,0,0,1,0,0);
 /* spoil: loose dug earth spread on both banks, ragged, under the ridge in the ground (trenchVH) */
 for(const i of TRN){const x=i%MW,y=(i/MW)|0;for(let n=0;n<26;n++){const a=Math.random()*TAU,r=k*(.5+Math.random()*.75),px=(x+.5)*k+Math.cos(a)*r,py=(y+.5)*k+Math.sin(a)*r,z=k*(.08+Math.random()*.16);
  c.fillStyle=Math.random()<.6?'rgba(122,94,60,.38)':'rgba(92,70,44,.32)';c.beginPath();c.ellipse(px,py,z,z*.7,Math.random()*PI,0,TAU);c.fill()}}
 for(const i of TRN){const x=i%MW,y=(i/MW)|0,X=x*k,Y=y*k,nb=(dx,dy)=>TRN.has((y+dy)*MW+x+dx);
  c.fillStyle='#7a5e3c';c.fillRect(X,Y,k,k);const L=[nb(-1,0),nb(1,0),nb(0,-1),nb(0,1)];
  for(const[ins,col]of[[.18,'#5a4329'],[.3,'#3d2d1b'],[.4,'#271c11']]){const a=L[0]?0:k*ins,b=L[1]?0:k*ins,t=L[2]?0:k*ins,d=L[3]?0:k*ins;c.fillStyle=col;c.fillRect(X+a,Y+t,k-a-b,k-t-d)}}c.restore();groundTex.needsUpdate=true}
function rebuildTrench(){if(!world)return;if(trG){world.remove(trG);trG.traverse(o=>{if(o.isMesh)o.geometry.dispose()})}trG=new T3.Group();const L=[];
 /* a few small clods and stones on top of the spoil ridge; the ridge itself is ground (trenchVH) */
 for(const i of TRN){const x=i%MW,y=(i/MW)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=MW||yy>=MH)continue;const j=yy*MW+xx;if(TRN.has(j)||WET[terr[j]]||terr[j]===8)continue;
  const hs=n=>{const v=Math.sin(i*12.9898+j*78.233+n*37.719)*43758.5453;return v-Math.floor(v)};
  for(let q=0;q<3;q++){const al=(hs(q)-.5)*28,ac=(.62+hs(q+5)*.62)*TS,px=(x+.5)*TS+(dx?dx*ac:al),pz=(y+.5)*TS+(dy?dy*ac:al),s=.7+hs(q+9)*1.1,r3=hs(q+13)*7|0;
   ICO(L,['#6a5134','#5e472d','#735839','#7d7466','#584330','#665036','#8a8274'][r3],px,GH(px,pz)+s*.15,pz,s*1.5,s*.55,s*1.2,{ry:hs(q+17)*6})}}}
 if(L.length)addMeshes(trG,build(L),true,true);world.add(trG)}
function digTrench(i){if(!digOK(i))return false;const x=i%MW,y=(i/MW)|0;terr[i]=10;TRN.add(i);blockDirty=true;computeVH();updGround();
 paintTrench();rebuildTrench();const c=terrC.getContext('2d'),k=terrC.width/MW;c.save();c.setTransform(1,0,0,1,0,0);const X=x*k,Y=y*k;
 c.fillStyle='rgba(20,14,8,.35)';for(let n=0;n<10;n++)c.fillRect(X+Math.random()*k,Y+Math.random()*k,2,2);c.restore();groundTex.needsUpdate=true;
 const m=miniT.getContext('2d');m.fillStyle=TH.mc[10]||'#3a2c1c';m.fillRect(x,y,1,1);
 for(let n=0;n<12;n++)psS.add((x+.5)*TS+R1()*20,3,(y+.5)*TS+R1()*20,R1()*14,8+Math.random()*12,R1()*14,1.1+Math.random()*.6,6,22,.55,.45,.32,.45);return true}
function clearTile(i){const t=terr[i];if(!clearable(t))return;if(FR&&!XR)frEv(['tc',i]);if(NETS)nsEv(['tc',i]);terr[i]=t===6?1:0;blockDirty=true;if(t===10){TRN.delete(i);rebuildTrench()}if(t===9||t===10){computeVH();updGround();const m_=miniT.getContext('2d');m_.fillStyle=TH.mc[0];m_.fillRect(i%MW,(i/MW)|0,1,1)}const x=i%MW,y=(i/MW)|0;
 if(wInst){const Z=new T3.Matrix4().makeScale(0,0,0);for(const j of wInst.rt[i]||[])wInst.rm.setMatrixAt(j,Z);wInst.rm.instanceMatrix.needsUpdate=true;
  for(const[m_,j]of wInst.tt[i]||[]){m_.setMatrixAt(j,Z);m_.instanceMatrix.needsUpdate=true}if(wInst.ct&&wInst.ct.at[i]){for(const j of wInst.ct.at[i])wInst.ct.m.setMatrixAt(j,Z);wInst.ct.m.instanceMatrix.needsUpdate=true}}decoHit(x,y,1,1,0);
 const c=terrC.getContext('2d'),k=terrC.width/MW,b=TH.g[0];c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=.9;c.fillStyle=`rgb(${b[0]*.84|0},${b[1]*.8|0},${b[2]*.74|0})`;c.beginPath();c.ellipse((x+.5)*k,(y+.5)*k,k*.66,k*.62,0,0,TAU);c.fill();
 c.globalAlpha=.4;c.fillStyle='#4a3a24';for(let n=0;n<6;n++)c.fillRect((x+.1+Math.random()*.8)*k-2,(y+.1+Math.random()*.8)*k-1,4,2);c.restore();groundTex.needsUpdate=true;
 const m=miniT.getContext('2d');m.fillStyle=TH.mc[terr[i]];m.fillRect(x,y,1,1);
 for(let n=0;n<10;n++)psS.add((x+.5)*TS+R1()*14,3,(y+.5)*TS+R1()*14,R1()*12,8+Math.random()*10,R1()*12,1+Math.random()*.6,6,22,.62,.55,.42,.42)}
function clearRoute(u,tx,ty){const sx=tile(u.x),sy=tile(u.y),s0=sy*MW+sx;let t0=ty*MW+tx;
 const ok=j=>!blk[j]||clearable(terr[j]);
 if(!ok(t0)){let best=-1,bd=1e9;for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const x=tx+dx,y=ty+dy;if(x<0||y<0||x>=MW||y>=MH)continue;const j=y*MW+x;if(ok(j)&&dx*dx+dy*dy<bd){bd=dx*dx+dy*dy;best=j}}if(best<0)return null;t0=best}
 const dist=new Float32Array(NT).fill(1e9),from=new Int32Array(NT).fill(-1),H_=[];const push=(d,i)=>{H_.push([d,i]);let k=H_.length-1;while(k>0){const p=(k-1)>>1;if(H_[p][0]<=H_[k][0])break;[H_[p],H_[k]]=[H_[k],H_[p]];k=p}};
 const pop=()=>{const top=H_[0],l=H_.pop();if(H_.length){H_[0]=l;let k=0;for(;;){const a=2*k+1,b=a+1;let m=k;if(a<H_.length&&H_[a][0]<H_[m][0])m=a;if(b<H_.length&&H_[b][0]<H_[m][0])m=b;if(m===k)break;[H_[m],H_[k]]=[H_[k],H_[m]];k=m}}return top};
 dist[s0]=0;push(0,s0);while(H_.length){const[d,v]=pop();if(v===t0)break;if(d>dist[v])continue;const x=v%MW,y=(v/MW)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const j=ny*MW+nx;let w;if(!blk[j])w=1;else if(clearable(terr[j]))w=5;else continue;const nd=d+w;if(nd<dist[j]){dist[j]=nd;from[j]=v;push(nd,j)}}}
 if(dist[t0]>=1e9)return null;const P=[];let v=t0;while(v>=0&&v!==s0){P.push(v);v=from[v]}P.reverse();return P}
let exMode=null;const EXR=6;
const DOZ_ICO=()=>SV('<path d="M3 16.5h10.5V12H7.5L6 14.5H3z"/><path d="M13.5 12l2.5-4.5h2.5L21 13"/><path d="M18.5 7.5 21 13h-4.5"/><path d="M2.5 19h12"/><circle cx="5" cy="19" r="1.2"/><circle cx="12" cy="19" r="1.2"/>');
function exStart(dig){dig=dig===true;const ds=selU().filter(u=>u.d.dozer);if(!ds.length)return;const u=ds[0];exMode={us:ds,cx:tile(u.x),cy:tile(u.y),tiles:[],dig};if(dig){wpMode=false;wps=[];trayOpen=null;uiDirty=true;sfx('ui');toast('Tap where the trench starts, then where it ends (up to '+TR_MAX+' tiles), then DIG');return}wpMode=false;wps=[];trayOpen=null;uiDirty=true;sfx('ui');toast('Tap trees or rocks in the grid (up to '+CLR_MAX+'), then EXCAVATE')}
const exIn=(x,y)=>exMode&&Math.abs(x-exMode.cx)<=EXR&&Math.abs(y-exMode.cy)<=EXR;
function exTap(wx,wy){const x=tile(wx),y=tile(wy),i=y*MW+x;if(exMode.dig){trTap(x,y);return}if(!exIn(x,y)){toast('Pick tiles inside the grid around the dozer');return}if(!clearable(terr[i])){toast('Only trees, rocks and cliffs can be excavated');return}
 const k=exMode.tiles.indexOf(i);if(k>=0)exMode.tiles.splice(k,1);else{if(exMode.tiles.length>=CLR_MAX){toast('Up to '+CLR_MAX+' tiles at a time');return}exMode.tiles.push(i)}sfx('ui');buzz(8);uiDirty=true}
function orderClear(u,T){const rest=T.slice(),out=[],plan=new Set();let px=tile(u.x),py=tile(u.y);const open=j=>!blk[j]||plan.has(j);
 const reach=j=>{const x=j%MW,y=(j/MW)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=MW||yy>=MH)continue;if(open(yy*MW+xx))return true}return false};
 while(rest.length){let bi=0,bd=1e9;for(let k=0;k<rest.length;k++){const j=rest[k],d=hyp(j%MW-px,((j/MW)|0)-py)+(reach(j)?0:1000);if(d<bd){bd=d;bi=k}}const j=rest.splice(bi,1)[0];out.push(j);plan.add(j);px=j%MW;py=(j/MW)|0}return out}
function trTap(x,y){const T=exMode.tiles,L=T[T.length-1];let pts=[];if(L===undefined)pts=[[x,y]];else{let x0=L%MW,y0=(L/MW)|0;const dx=Math.abs(x-x0),dy=-Math.abs(y-y0),sx=x0<x?1:-1,sy=y0<y?1:-1;let er=dx+dy;while(!(x0===x&&y0===y)){const e2=2*er;if(e2>=dy){er+=dy;x0+=sx}if(e2<=dx){er+=dx;y0+=sy}pts.push([x0,y0])}}
 let bad=0;for(const[a,b]of pts){const j=b*MW+a;if(T.includes(j))continue;if(T.length>=TR_MAX){toast('Up to '+TR_MAX+' tiles per trench');break}if(!digOK(j)){bad++;break}T.push(j)}if(bad)toast('Can\'t dig there: open ground only (no water, buildings, ramps or bridges)');sfx('ui');buzz(8);uiDirty=true}
function exGo(){if(!exMode||!exMode.tiles.length)return;const us=exMode.us.filter(u=>!u.dead);if(!us.length){exMode=null;uiDirty=true;return}
 if(exMode.dig){let q=exMode.tiles.slice();const f=q[0],l=q[q.length-1],u0=us[0];if(hyp((l%MW+.5)*TS-u0.x,(((l/MW)|0)+.5)*TS-u0.y)<hyp((f%MW+.5)*TS-u0.x,(((f/MW)|0)+.5)*TS-u0.y))q.reverse();order(u0,{t:'clear',q,dig:true});toast('Digging a '+q.length+'-tile trench · about '+q.length*TR_T+'s of work');sfx('ok');buzz(15);exMode=null;uiDirty=true;return}
 const q=orderClear(us[0],exMode.tiles);
 for(const u of us)order(u,{t:'clear',q:q.slice()});toast('Excavating '+q.length+' tile'+(q.length>1?'s':'')+' · about '+q.length*CLR_T+'s of work');sfx('ok');buzz(15);exMode=null;uiDirty=true}
function planClear(us,wx,wy){if(!us.length)return;const tx=clamp(tile(wx),0,MW-1),ty=clamp(tile(wy),0,MH-1);let n=0;
 for(const u of us){const P=clearRoute(u,tx,ty);if(!P){if(u.team===0)toast("The dozer can't reach that spot");continue}
  const q=P.filter(j=>clearable(terr[j])).slice(0,CLR_MAX);if(!q.length){order(u,{t:'move',x:wx,y:wy});continue}order(u,{t:'clear',q});n=Math.max(n,q.length)}
 if(n){toast('Clearing '+n+' tile'+(n>1?'s':'')+' · about '+Math.round(n*CLR_T)+'s of work');sfx('ok')}else if(us.length)toast('Nothing to clear on that route · moving');uiDirty=true}
function updDozer(u,dt){const o=u.ord;
 if(!o){u.dz=0;return}
 if(o.t==='move'||o.t==='amove'){u.dz=0;if(u.fg&&!u.fg.lead&&u.fg.g.active){formStep(u,dt);return}if(!u.path){if(u.wq&&u.wq.length){const p=u.wq.shift();setPath(u,p.x,p.y)}else u.ord=null}stepMove(u,dt);return}
 if(o.t!=='clear'){u.ord=null;return}
 while(o.q.length&&!(o.pad?!o.pd.has(o.q[0]):o.dig?digOK(o.q[0]):clearable(terr[o.q[0]])))o.q.shift();
 if(!o.q.length){u.ord=null;u.dz=0;u.path=null;if(o.pad)padDone(u.team,o.pad.tx,o.pad.ty);if(u.team===0){toast(o.pad?'Forward pad ready · you can build on and around it':o.dig?'Trench dug':'Path cleared');sfx('ok')}return}
 const i=o.q[0],tx=i%MW,ty=(i/MW)|0,cx=(tx+.5)*TS,cy=(ty+.5)*TS;
 if(Math.max(Math.abs(tile(u.x)-tx),Math.abs(tile(u.y)-ty))<=1&&!u.path){u.mv=true;if(hyp(cx-u.x,cy-u.y)>6&&turnTo(u,Math.atan2(cy-u.y,cx-u.x),dt)>.12)return;/* faces the work first */u.dz=(u.dz||0)+dt;if(u.dz>=(o.pad?(clearable(terr[i])?CLR_T:PAD_T):o.dig?TR_T:CLR_T)){if(o.pad){if(clearable(terr[i]))clearTile(i);o.pd.add(i);padTile(i,u.team)}else if(o.dig)digTrench(i);else clearTile(i);u.dz=0;o.q.shift();o.fail=0}return}
 u.dz=0;if(!u.path&&u.rp<=0){u.rp=1;let best=null,bd=1e9;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=tx+dx,y=ty+dy;if((!dx&&!dy)||x<0||y<0||x>=MW||y>=MH||blk[y*MW+x]||(o.dig&&o.q.includes(y*MW+x)))continue;const d=hyp((x+.5)*TS-u.x,(y+.5)*TS-u.y)+(dx&&dy?12:0);if(d<bd){bd=d;best=[x,y]}}
  if(best){if(best[0]===tile(u.x)&&best[1]===tile(u.y)){u.path=null}else setPath(u,(best[0]+.5)*TS,(best[1]+.5)*TS)}
  if(!best||(!u.path&&!(best[0]===tile(u.x)&&best[1]===tile(u.y)))){o.fail=(o.fail||0)+1;if(o.fail>4){const j=o.q.shift();o.rot=(o.rot||0)+1;if(o.rot<=CLR_MAX*2)o.q.push(j);o.fail=0}}}
 stepMove(u,dt)}
// highest thing a low flyer must clear here and up to two tiles ahead: the ground, plus ~24 for the boulders on rock and cliff tiles
function flyFloor(u){const c=Math.cos(u.ang),s=Math.sin(u.ang);let h=0;for(let k=0;k<3;k++){const x=clamp(u.x+c*k*TS,0,WORLD-1),y=clamp(u.y+s*k*TS,0,WORLD-1),t=terr[tile(y)*MW+tile(x)];h=Math.max(h,GH(x,y)+(t===3||t===9?24:0))}return h}
// where a hauler unloads at a Logistics Hub: trucks at the main loading door, supply drones over the container yard
// (local points of the model in 15b-buildings.js). HQ and blocked docks fall back to the nearest side of the building.
function dockOf(u,s){if(s.type!=='sc'||u.dkF===s.id)return null;const[lx,lz]=u.d.sdr?[30,-9]:[-12,48],r=s.rot||0,c=Math.cos(r),sn=Math.sin(r);return{x:s.x+lx*c+lz*sn,y:s.y-lx*sn+lz*c}}
function updTruck(u,dt){if(u.d.sdr){const lo=u.st==='load'||u.st==='unload',f=flyFloor(u),hi=Math.max(58,HMAX+38,f+40),tg=lo?Math.max(26,f+20):hi;u.hov=(u.hov||hi)+(tg-(u.hov||hi))*Math.min(1,dt*3)}const o=u.ord;
 if(!o){if(u.idleT===undefined)u.idleT=0;return}
 if(o.t==='move'||o.t==='amove'){if(!u.path){if(u.wq&&u.wq.length){const p=u.wq.shift();setPath(u,p.x,p.y)}else u.ord=null}stepMove(u,dt);return}
 if(o.t!=='harv'){u.ord=null;return}
 if(u.st==='toPile'){let p=byId.get(o.pile);if(!p||p.dead){p=nearestOf(u,e=>e.pile);if(!p){u.ord=null;return}o.pile=p.id;u.path=null}
  if(u.d.sdr?hyp(u.x-p.x,u.y-p.y)<TS*.5:rectDist(u,p)<TS*.95){u.path=null;u.st='load';u.ltm=3}else if(!u.path&&u.rp<=0){(u.d.air?setPath(u,p.x,p.y):pathAdj(u,p));u.rp=1}}
 else if(u.st==='load'){const p=byId.get(o.pile);if(!p||p.dead){u.st=u.cargo>1?'toBase':'toPile';return}
  // a supply drone settles right over the stack and lowers its hook; it only takes the load once it is down
  if(u.d.sdr){const k=Math.min(1,dt*4);u.x+=(p.x-u.x)*k;u.y+=(p.y-u.y)*k;grdMoved(u);if(u.hov>Math.max(26,flyFloor(u)+20)+3)return}
  const CAP_=u.d.carry||150,take=Math.min(50*dt,p.amt,CAP_-u.cargo);u.cargo+=take;p.amt-=take;if(p.amt<=.01)kill(p);if(u.cargo>=CAP_-.01||p.dead){u.cargo=Math.min(CAP_,Math.round(u.cargo));u.st=u.cargo>1?'toBase':'toPile'}}
 else if(u.st==='unload'){const s=nearestOf(u,e=>e.b&&e.team===u.team&&e.done&&(e.type==='sc'||(e.type==='cc'&&!u.d.sdr))),dk=s&&dockOf(u,s);if(!s||(dk?hyp(u.x-dk.x,u.y-dk.y)>TS*1.8:rectDist(u,s)>TS*1.6)){u.st='toBase';return}
  const g=Math.min(u.cargo,100*dt),tm=teams[u.team];u.cargo-=g;u.dlv=(u.dlv||0)+g;tm.money+=g*tm.inc;if(u.team===0&&stats)stats.sup+=g*tm.inc;if(NETS&&NETS.st&&NETS.st[u.team])NETS.st[u.team].sup+=g*tm.inc;if(u.cargo<=.01){u.cargo=0;if(u.team===0)addFx({k:'txt',x:u.x,y:u.y-10,s:'+$'+Math.round(u.dlv*tm.inc),t:0,life:.9});u.dlv=0;u.st='toPile'}}
 else{if(u.noB&&u.rp>0)return;const s=nearestOf(u,e=>e.b&&e.team===u.team&&e.done&&(e.type==='sc'||(e.type==='cc'&&!u.d.sdr)));if(!s){if(!u.noB&&u.team===0)toast('Supply haulers have nowhere to unload · build a Logistics Hub',1);u.noB=1;u.path=null;u.mv=false;u.rp=2;return}u.noB=0;
  const dk=dockOf(u,s);
  if(dk?hyp(u.x-dk.x,u.y-dk.y)<TS*(u.d.air?.6:.8):rectDist(u,s)<TS*.95){u.path=null;u.st='unload';u.dlv=0}
  else if(!u.path&&u.rp<=0){if(dk){setPath(u,dk.x,dk.y);if(!u.path&&!u.d.air)u.dkF=s.id}else(u.d.air?setPath(u,s.x,s.y):pathAdj(u,s));u.rp=1}}
 stepMove(u,dt)}
function spawn(b,k){const d=D[k];let x=b.x,y=b.y;
 if(!d.air){const B=blkOf({d});let tx,ty;if(b.d.coastal){tx=b.tx+1+(b.fx||0)*3;ty=b.ty+1+(b.fy||0)*3}else{tx=b.tx+(b.d.w>>1);ty=b.ty+b.d.h}tx=clamp(tx,0,MW-1);ty=clamp(ty,0,MH-1);
  if(B[ty*MW+tx]){const f=nearFree(tx,ty,(tx+.5)*TS,(ty+.5)*TS,B);if(f){tx=f[0];ty=f[1]}}x=(tx+.5)*TS;y=(ty+.5)*TS}
 const u=mk(k,b.team,x,y);u.xb=b.id;u.xt=time;b.xt=time;// for the exit animation only (18c-base-life.js)
 if(d.jet){const lo=teams[b.team]&&teams[b.team].ai&&rnd()<.5?'ag':'aa';f47Lo(u,lo);u.am=F47AM[lo];const f=b.type==='af'&&!f47Of(b,0)?{b,i:0}:b.type==='af'&&!f47Of(b,1)?{b,i:1}:freeAF(b.team,u);if(f){u.home=f.b.id;u.slot=f.i;u.js='park'}else u.js='fly'}
 else if(d.truck){const p=haulPile(u);if(p)order(u,{t:'harv',pile:p.id})}
 else{const r=b.rally||(b.d.coastal?{x:x+(b.fx||0)*(70+rnd()*60)+(rnd()-.5)*60,y:y+(b.fy||0)*(70+rnd()*60)+(rnd()-.5)*60}:{x:x+(teams[b.team].dx<0?-50-rnd()*70:40+rnd()*70),y:y+(teams[b.team].dy>0?50+rnd()*60:20+rnd()*50)});order(u,{t:'move',x:r.x+(rnd()-.5)*30,y:r.y+(rnd()-.5)*30})}
 // a ground unit is built inside: it waits at the door's threshold for as long as it takes to drive out at its own speed
 // (the renderer moves it from the door to here meanwhile, 18c-base-life.js), so it never has to rush to catch up
 if(!d.air&&!b.d.coastal){const L=LIFE[b.type];if(L&&L.path){const r=b.rot||0,c=Math.cos(r),sn=Math.sin(r),lx=L.path[0][0],lz=L.path[0][1],dx=b.x+lx*c+lz*sn,dy=b.y-lx*sn+lz*c;u.xw=time+Math.min(2.8,hyp(x-dx,y-dy)/d.spd);u.ang=u.tang=Math.atan2(y-dy,x-dx)}}
 // drive straight out of the door to a point clear of the building, then on to the rally point (or the supplies)
 if(!d.air&&!b.d.coastal){const ex=x,ey=Math.min(WORLD-8,y+TS*1.6),o=u.ord;if(o&&o.t==='harv'){setPath(u,ex,ey)}
  else if(o&&o.t==='move'&&hyp(o.x-ex,o.y-ey)>TS*1.5){const rx=o.x,ry=o.y;u.path=null;setPath(u,ex,ey);if(u.path)u.wq=[{x:rx,y:ry}];else setPath(u,rx,ry)}}
 if(b.team===0){sfx('ok');if(stats)stats.bu++}if(NETS&&NETS.st&&NETS.st[b.team])NETS.st[b.team].bu++;return u}
function updBldg(b,dt){const d=b.d,tm=teams[b.team];if(b.hit>0)b.hit-=dt;if(d.gar){garUpd(b,dt);return}
 if(!b.done){b.build+=dt*(DBG.fast&&b.team===0?30:1);b.hp=Math.min(b.max,b.hp+b.max*.9/d.bt*dt);if(b.build>=d.bt){b.done=true;if(d.free)spawn(b,d.free);if(b.team===0){toast(d.n+' online');sfx('ok');uiDirty=true}calcTeams()}return}
 if(b.repairing){if(b.hp>=b.max){b.repairing=false;if(b.team===0){uiDirty=true;say(18)}}else{const add=Math.min(b.max*.035*dt,b.max-b.hp),cost=d.cost*.35*add/b.max;if(tm.money>=cost){tm.money-=cost;b.hp+=add;b.rpT=(b.rpT||0)-dt;if(b.rpT<=0){b.rpT=.3;addFx({k:'heal',x:b.x+(rnd()-.5)*b.r,y:b.y+(rnd()-.5)*b.r,t:0,life:.7})}}else{b.repairing=false;if(b.team===0){toast('Repair stopped — out of funds');uiDirty=true}}}}
 if(b.sabT>time){b.sbF=(b.sbF||0)-dt;if(b.sbF<=0){b.sbF=.22;sparkAt(b)}return}
 if(d.heal&&b.done&&b.rq)updRepairQ(b,dt);
 {const hk=d.heal?1:b.type==='ny'?2:b.type==='af'?3:0;if(hk){b.ht=(b.ht||0)-dt;if(b.ht<=0){b.ht=.5;const R=hk===1?84:hk===2?170:140;for(const u of ents){if(u.dead||u.team!==b.team||u.b||u.pile||u.hp>=u.max)continue;if(!(hk===1?(!u.d.air&&!u.d.nav&&u.d.arm!=='inf'):hk===2?u.d.nav:u.d.air)||hyp(u.x-b.x,u.y-b.y)>R)continue;u.hp=Math.min(u.max,u.hp+u.max*(hk===1?.03:.022));if(rnd()<.6)addFx({k:'heal',x:u.x,y:u.y,t:0,life:.6})}}}}
 if(d.aim){if(b.rcd>0)b.rcd-=dt;if(b.salvoQ){const q=b.salvoQ;q.t-=dt;if(q.t<=0){q.t=.16;q.n--;// rockets leave the tubes in order, 1 to 8, then round again
  const ti=(d.salvo-1-q.n)%RL_TUBE.length,T_=RL_TUBE[ti],ca=Math.cos(b.tang),sa=Math.sin(b.tang);rnd();rnd();const sx=b.x+T_[0]*ca-T_[2]*sa,sy=b.y+T_[0]*sa+T_[2]*ca,th=6+T_[1],tx=clamp(q.x+(rnd()-.5)*110,0,WORLD),ty=clamp(q.y+(rnd()-.5)*110,0,WORLD);
   projs.push({k:'brk',x:sx,y:sy,id:0,tx,ty,spd:PJS.brk,dmg:d.dmg,wt:'rocket',spl:d.splash,team:b.team,src:b.id,air:false,a:Math.atan2(ty-sy,tx-sx),sm:0,d0:hyp(tx-sx,ty-sy)||1,h0:th,h1:2});addFx({k:'fl',x:sx,y:sy,h:th});sfx('MLRS',b.x,b.y);if(q.n<=0)b.salvoQ=null}}}
 if(d.range){b.cd-=dt;b.scan-=dt;if(tm.low)return;if(b.scan<=0){b.scan=.3;const a=acquire(b,d.range);b.tgt=a?a.id:0}
  const T=b.tgt?byId.get(b.tgt):null;if(T&&!T.dead){b.tang=lerpA(b.tang,Math.atan2(T.y-b.y,T.x-b.x),dt*10);if(b.cd<=0&&edge(b,T)<=d.range*hgB(b,T)){b.cd=d.rof;launch(b,T)}}}
 if(b.queue.length){const ud=D[b.queue[0]];b.prog+=dt*(tm.low?.5:1)*(DBG.fast&&b.team===0?30:1);if(b.prog>=ud.bt){if(tm.units<CAP){b.prog=0;const k_=b.queue.shift();spawn(b,k_);tm.units++;if(b.team===0)say(D[k_].air?9:D[k_].nav?10:8)}else b.prog=ud.bt}}}
