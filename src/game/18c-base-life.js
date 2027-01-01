/* ---------- base life (visual only) ----------
 Production doors and beacons, units leaving their building, and small signs of life on finished buildings: steam and
 smoke, blinking warning lights, runway lights, waving flags. All of it reads the simulation and draws; nothing here
 changes what units do. spawn() (07-bridges.js) only stamps a new unit with the building it came from (u.xb) and the
 time (u.xt), and the building with when it last let a unit out (b.xt).

 Per building type, in the model's own frame (x across, z towards the front, y up):
   door   {x,y,z,w,h,k}  the doorway: k='roll' rolls up, 'slide' parts sideways
   path   [[x,z],[x,z]]  a ground unit starts at the first point, inside, and drives through the door to the second
   hang   [[x,z],[x,z]]  aircraft roll from inside the hangar out onto the tarmac; rw [[x,z],[x,z]] take-off run
   bea    [x,y,z]        amber production beacon
   fans   [[x,y,z,r]]   roof fans that spin; chase [[x,y,z]] lights that blink in turn; bar [x,y,z,len] gate barrier that
          lifts while a unit leaves
   smoke  [[x,y,z,'steam'|'smoke']]  plumes; red [[x,y,z]] blinking warning lights; flag [[x,y,z,w,h]] waving flags.
 The positions follow the models in 15b-buildings.js. */
const LIFE={
 wf:{door:{x:0,y:10.5,z:24.7,w:42,h:19,k:'roll'},path:[[0,4],[0,34]],bea:[24,21.5,25.4],smoke:[[-25.5,52.4,-35.5,'smoke'],[38,11.4,-30,'steam']]},
 sc:{door:{x:-12,y:7.5,z:17.5,w:24,h:13,k:'roll'},path:[[-12,-6],[-12,26]],bea:[2,15.5,17.8]},
 bk:{door:{x:-2,y:5,z:12.5,w:8,h:8.5,k:'slide'},path:[[-2,-2],[-2,36]],bea:[4.5,10,12.8],flag:[[30.4,25.5,22.5,8,5.4]],bar:[-9.2,3.9,31.2,15]},
 af:{door:{x:-24,y:7,z:-16.45,w:20,h:11,k:'slide'},hang:[[-24,-40],[-24,-8]],rw:[[-36,10],[42,10]],bea:[-24,15.6,-16],red:[[34,40.8,-32]],runway:1},
 ny:{bea:[0,32.5,24],red:[[-36,38.4,-37]],dock:[[0,-12],[0,52]]},
 pp:{smoke:[[-12,26.4,-10,'steam']]},
 cc:{red:[[-24,47.4,-22]],fans:[[11.49,19.2,-20,1.22],[14.51,19.2,-20,1.22],[13,19.2,-9.51,1.22],[13,19.2,-6.49,1.22],[-21.09,34,-12,.88],[-18.91,34,-12,.88],[34.91,10.8,-1,.88],[37.09,10.8,-1,.88]],
  chase:[[44.6,9.6,16],[42.08,9.6,22.08],[36,9.6,24.6],[29.92,9.6,22.08],[27.4,9.6,16],[29.92,9.6,9.92],[36,9.6,7.4],[42.08,9.6,9.92]],flag:[[-35.3,22.4,40,4.6,3.2],[-28.3,22.4,40,4.6,3.2]]},tc:{red:[[18,46.2,-24]]},stc:{red:[[16,40.5,-7.6],[39,58.6,39]]},sfc:{flag:[[30.8,24.6,25.4,7.6,4.8]]},rdr:{},
};
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;return t})();
const glowMat=col=>new T3.SpriteMaterial({map:glowTex,color:col,transparent:true,depthWrite:false,blending:T3.AdditiveBlending,fog:false});
const GM={red:glowMat(0xff3b30),amber:glowMat(0xffa21f),teal:glowMat(0x5ff0d0)};
const LIVES=new Map();
// local point of a building -> world (x, height, y)
function bLoc(b,lx,ly,lz){const r=b.rot||0,c=Math.cos(r),s=Math.sin(r);return{x:b.x+lx*c+lz*s,y:(b.bh||0)+ly,z:b.y-lx*s+lz*c}}
function doorParts(L){const d=L.door,l=[],warm=[],lv=[];if(d.k==='roll'){B(l,KC.door,0,-d.h/2,0,d.w,d.h,.8);for(let i=1;i<d.h/2.2;i++)B(l,KC.mt,0,-i*2.2,.45,d.w,.35,.25)}
 else{B(lv,KC.door,-d.w/4,-d.h/2,0,d.w/2,d.h,.8);B(lv,KC.mt,-d.w/4,-d.h*.45,.45,d.w/2-1,.4,.2);B(lv,KC.mt,-.6,-d.h/2,.45,.4,d.h-1,.2)}
 // a lit interior behind the door: warm floor-to-ceiling glow with a darker band at the top
 B(warm,'#ffc66e',0,-d.h/2,-.45,d.w-1,d.h-1,.1,{glow:1});B(warm,'#5a4630',0,-1.6,-.4,d.w-1,2.4,.12,{glow:1});for(let i=-1;i<=1;i+=2)B(warm,'#fff1cc',i*d.w/4,-2.2,-.38,d.w/5,.5,.1,{glow:1});return{door:l.length?build(l):null,leaf:lv.length?build(lv):null,warm:build(warm)}}
const doorGeo={};let fanGeo=null,barGeo=null;
function lifeInit(e){const L=LIFE[e.type],V={grp:new T3.Group(),L,open:0,t:0,red:[],run:[]};SC.add(V.grp);
 if(L.door){const G=doorGeo[e.type]||(doorGeo[e.type]=doorParts(L)),d=L.door,dg=new T3.Group();if(d.ax==='x'){dg.position.set(d.x+.6,d.y+d.h/2,d.z);dg.rotation.y=PI/2}else dg.position.set(d.x,d.y+d.h/2,d.z+.6);
  const w=new T3.Group();addMeshes(w,G.warm,false,false);dg.add(w);if(d.k==='roll'){const p=new T3.Group();addMeshes(p,G.door,true,true);dg.add(p);V.panel=p}
  else{// two leaves that part sideways: the right one is the left one turned round
   const lg=new T3.Group(),rg=new T3.Group();addMeshes(lg,G.leaf,true,true);addMeshes(rg,G.leaf,true,true);rg.rotation.y=PI;rg.children.forEach(m=>{m.position.z=0});
   lg.userData.s=-1;rg.userData.s=1;dg.add(lg,rg);V.leaves=[lg,rg]}
  V.grp.add(dg);V.dg=dg}
 V.fans=[];if(L.fans){if(!fanGeo){const l=[];for(let k=0;k<3;k++)B(l,'#1c1f22',0,0,0,1.8,.08,.34,{ry:k*PI/3});fanGeo=build(l)}
  for(const[x,y,z,r]of L.fans){const g=new T3.Group();addMeshes(g,fanGeo,false,false);g.position.set(x,y,z);g.scale.set(r,r,r);V.grp.add(g);V.fans.push(g)}}
 V.chase=(L.chase||[]).map(p=>{const s=new T3.Sprite(GM.teal.clone());s.scale.set(4,4,1);s.position.set(...p);V.grp.add(s);return s});
 if(L.bar){const[x,y,z,len]=L.bar;if(!barGeo){const l=[];for(let k=0;k<6;k++)B(l,k%2?'#d8312b':'#f2f2ee',(k+.5)/6,0,0,1/6,.6,.5);B(l,BW.yel,-.02,0,0,.06,1.6,1.4);barGeo=build(l)}
  const g=new T3.Group();addMeshes(g,barGeo,true,false);g.position.set(x,y,z);g.scale.set(len,1,1);V.grp.add(g);V.bar=g}
 if(L.bea){const s=new T3.Sprite(GM.amber.clone());s.scale.set(9,9,1);s.position.set(...L.bea);V.grp.add(s);V.bea=s}
 for(const p of L.red||[]){const s=new T3.Sprite(GM.red.clone());s.scale.set(7,7,1);s.position.set(...p);V.grp.add(s);V.red.push(s)}
 if(L.runway)for(const sd of[-1,1])for(let i=0;i<5;i++){if(sd<0&&i===1)continue;const s=new T3.Sprite(GM.teal.clone());s.scale.set(5,5,1);s.position.set(-38+i*19,3,10+sd*27);V.grp.add(s);V.run.push([s,i])}
 V.flags=[];for(const[fx,fy,fz,fw,fh]of L.flag||[]){const q=new T3.PlaneGeometry(fw,fh,8,3);q.translate(fw/2,0,0);const col=teams&&teams[e.team]?PAL[teams[e.team].col].m:'#3d6fa8';
  const m=new T3.Mesh(q,new T3.MeshStandardMaterial({color:col,side:T3.DoubleSide,roughness:.8}));m.position.set(fx-fw/2,fy,fz);m.castShadow=true;V.grp.add(m);V.flags.push({m,o:q.attributes.position.array.slice(),fw})}
 LIVES.set(e.id,V);return V}
// called from sync for every finished, visible building
function lifeUpd(e,tt,dt,fn){const L=LIFE[e.type];if(!L)return;let V=LIVES.get(e.id);if(V&&V.L!==L){V.grp.parent&&V.grp.parent.remove(V.grp);LIVES.delete(e.id);V=null}/* ids restart each match: never reuse another building's door */V=V||lifeInit(e);V.sf=fn;V.grp.visible=true;V.grp.position.set(e.x,e.bh||0,e.y);V.grp.rotation.y=e.rot||0;
 const q=e.queue&&e.queue.length?D[e.queue[0]]:null,soon=q&&e.prog>=q.bt-.9&&!teams[e.team].low,out=e.xt!==undefined&&time-e.xt<1.7;
 V.open=clamp(V.open+(soon||out?1:-1)*dt*2.6,0,1);const k=V.open*V.open*(3-2*V.open);
 if(V.panel)V.panel.scale.y=Math.max(.04,1-k*.94);
 if(V.leaves){const d=L.door;for(const g of V.leaves)g.position.x=g.userData.s*k*d.w*.48}
 for(const g of V.fans)g.rotation.y=tt*(7+(g.position.x%3));
 for(let i=0;i<V.chase.length;i++)V.chase[i].material.opacity=((tt*6|0)%V.chase.length)===i?1:.15;
 if(V.bar)V.bar.rotation.z=k*1.35;
 if(V.bea){const on=!!q;V.bea.visible=on;if(on)V.bea.material.opacity=.5+.5*Math.max(0,Math.sin(tt*9))}
 for(const s of V.red)s.material.opacity=((tt*.6+e.id*.13)%1)<.18?1:.12;
 for(const[s,i]of V.run)s.material.opacity=((tt*1.6-i*.2)%1+1)%1<.22?1:.08;
 for(const F of V.flags){flCloth(F.m,e.team);const a=F.m.geometry.attributes.position,o=F.o;for(let i=0;i<a.count;i++){const x=o[i*3],w=x/F.fw;a.array[i*3+2]=o[i*3+2]+Math.sin(tt*5-x*.55+e.id)*1.1*w}a.needsUpdate=true}
 if(dt>0&&L.smoke&&visAt(e.x,e.y)){V.t-=dt;if(V.t<=0){V.t=.14+Math.random()*.08;const busy=!!q;
  for(const[x,y,z,kd]of L.smoke){if(kd==='smoke'&&!busy&&Math.random()<.6)continue;const p=bLoc(e,x,y,z);
   if(kd==='steam')psS.add(p.x+R1()*2,p.y,p.z+R1()*2,R1()*3+5,11+Math.random()*5,R1()*3,3+Math.random()*.8,7,34,.95,.96,.97,.5);
   else psS.add(p.x,p.y,p.z,R1()*2+6,13+Math.random()*5,R1()*2,2.6+Math.random()*.6,5,24,.3,.3,.32,.62)}}}}
function lifeTick(fn){for(const[id,V]of LIVES){const e=byId.get(id);if(!e||e.dead){SC.remove(V.grp);V.grp.traverse(o=>{if(o.isSprite)o.material.dispose()});for(const F of V.flags){F.m.geometry.dispose();F.m.material.dispose()}LIVES.delete(id);continue}if(V.sf!==fn)V.grp.visible=false}}

/* a unit leaving its building: for the first moments its drawn position follows an exit path, then eases onto where the
   simulation actually has it (which has been moving towards the rally point all along) */
const sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},EXIT_T={gnd:1.5,air:2.8,heli:2.6,nav:2.6};
function exitPose(e,y,tt){const b=byId.get(e.xb);if(!b||b.dead)return null;const el=time-e.xt,d=e.d,L=LIFE[b.type]||{};
 const kind=d.air?(e.type==='heli'||e.type==='sdr'?'heli':'air'):(d.nav||L.dock)?'nav':'gnd',T=kind==='gnd'&&e.xw!==undefined?e.xw-e.xt:EXIT_T[kind];if(el<0||el>T)return null;
 let x,z,h,a;const sim={x:e.x,z:e.y};
 if(kind==='gnd'&&L.path){const s=L.path[0],p0=bLoc(b,s[0],0,s[1]);
  // drives from inside the door to where the simulation holds it, at its own speed (a short pull-away at the start)
  if(e.xw!==undefined){const dur=e.xw-e.xt;if(el>=dur)return null;const u_=el/dur,a0=.12,k=u_<a0?u_*u_/(2*a0*(1-a0/2)):(u_-a0/2)/(1-a0/2);
   return{x:p0.x+(sim.x-p0.x)*k,y:p0.y+(y-p0.y)*k,z:p0.z+(sim.z-p0.z)*k,a:Math.atan2(sim.z-p0.z,sim.x-p0.x)}}
  const t=L.path[1],t1=.65,p1=bLoc(b,t[0],0,t[1]),ax=Math.atan2(p1.z-p0.z,p1.x-p0.x);
  if(el<t1){const k=sm(el/t1);x=p0.x+(p1.x-p0.x)*k;z=p0.z+(p1.z-p0.z)*k;h=p0.y;a=ax}
  else{const k=sm((el-t1)/(T-t1));x=p1.x+(sim.x-p1.x)*k;z=p1.z+(sim.z-p1.z)*k;h=p0.y+(y-p0.y)*k;a=ax+((((e.ang-ax)%TAU)+3*PI)%TAU-PI)*k}
  return{x,y:h,z,a}}
 if(kind==='nav'&&L.dock){const[s,t]=L.dock,t1=1.6,p0=bLoc(b,s[0],0,s[1]),p1=bLoc(b,t[0],0,t[1]),ax=Math.atan2(p1.z-p0.z,p1.x-p0.x);
  if(el<t1){const k=sm(el/t1);x=p0.x+(p1.x-p0.x)*k;z=p0.z+(p1.z-p0.z)*k;a=ax;if(Math.random()<.5)psS.add(x+Math.cos(ax)*e.r,1,z+Math.sin(ax)*e.r,R1()*6,2,R1()*6,1.2,4,10,.95,.97,1,.5)}
  else{const k=sm((el-t1)/(T-t1));x=p1.x+(sim.x-p1.x)*k;z=p1.z+(sim.z-p1.z)*k;a=ax+((((e.ang-ax)%TAU)+3*PI)%TAU-PI)*k}return{x,y,z,a}}
 if(kind==='heli'){// rolls out of the hangar (or the door) onto the tarmac, spins up with a dust ring, lifts, then joins the flight
  const H=L.hang||(L.path?[L.path[0],[L.path[1][0],L.path[1][1]-4]]:null),pad=H?bLoc(b,H[1][0],0,H[1][1]):bLoc(b,0,0,0),t0=H?.6:0,t1=t0+.5,t2=t1+.8;
  if(el<t0){const p0=bLoc(b,H[0][0],0,H[0][1]),k=sm(el/t0);return{x:p0.x+(pad.x-p0.x)*k,y:pad.y+2,z:p0.z+(pad.z-p0.z)*k,a:Math.atan2(pad.z-p0.z,pad.x-p0.x)}}
  const a0=H?(()=>{const p0=bLoc(b,H[0][0],0,H[0][1]);return Math.atan2(pad.z-p0.z,pad.x-p0.x)})():e.ang;
  if(el<t1){if(Math.random()<.4)psS.add(pad.x+R1()*12,pad.y+1,pad.z+R1()*12,R1()*20,2,R1()*20,1.2,6,16,.8,.76,.68,.35);return{x:pad.x,y:pad.y+2,z:pad.z,a:a0}}
  if(el<t2){const k=sm((el-t1)/(t2-t1));return{x:pad.x,y:pad.y+2+(y-pad.y-2)*k*.8,z:pad.z,a:a0}}
  const k=sm((el-t2)/(T-t2));return{x:pad.x+(sim.x-pad.x)*k,y:pad.y+2+(y-pad.y-2)*(.8+.2*k),z:pad.z+(sim.z-pad.z)*k,a:a0+((((e.ang-a0)%TAU)+3*PI)%TAU-PI)*k}}
 if(kind==='air'&&L.hang&&L.rw){// roll out of the hangar onto the tarmac, taxi to the runway end, take-off run, climb, then join the flight
  const p0=bLoc(b,L.hang[0][0],2,L.hang[0][1]),p1=bLoc(b,L.hang[1][0],2,L.hang[1][1]),r0=bLoc(b,L.rw[0][0],2.4,L.rw[0][1]),r1=bLoc(b,L.rw[1][0],2.4,L.rw[1][1]),t1=.7,t2=1.1,t3=2.1,rw=Math.atan2(r1.z-r0.z,r1.x-r0.x);
  if(el<t1){const k=sm(el/t1);return{x:p0.x+(p1.x-p0.x)*k,y:p0.y,z:p0.z+(p1.z-p0.z)*k,a:Math.atan2(p1.z-p0.z,p1.x-p0.x)}}
  if(el<t2){const k=sm((el-t1)/(t2-t1)),a1=Math.atan2(r0.z-p1.z,r0.x-p1.x);return{x:p1.x+(r0.x-p1.x)*k,y:p0.y,z:p1.z+(r0.z-p1.z)*k,a:k<.7?a1:a1+((((rw-a1)%TAU)+3*PI)%TAU-PI)*(k-.7)/.3}}
  if(el<t3){const k=(el-t2)/(t3-t2),run=k*k;const px=r0.x+(r1.x-r0.x)*run,pz=r0.z+(r1.z-r0.z)*run,ph=r0.y+Math.max(0,run-.45)*40;
   if(Math.random()<.6)psS.add(px-Math.cos(rw)*8,ph,pz-Math.sin(rw)*8,0,1,0,.7,3,7,.85,.85,.85,.25);return{x:px,y:ph,z:pz,a:rw}}
  const k=sm((el-t3)/(T-t3)),c={x:r1.x,y:r1.y+22,z:r1.z};return{x:c.x+(sim.x-c.x)*k,y:c.y+(y-c.y)*k,z:c.z+(sim.z-c.z)*k,a:rw+((((e.ang-rw)%TAU)+3*PI)%TAU-PI)*k}}
 return null}
