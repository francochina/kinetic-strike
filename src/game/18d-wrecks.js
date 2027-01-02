/* ---------- wrecks and break-ups (visual only) ----------
 A destroyed vehicle leaves its own model, charred, dented and crushed, instead of a generic box; it may be rolled onto
 its side, flipped onto its roof, or left slumped at an angle. About a third of the time a tank's turret
 is blown off: it flies up trailing smoke, crashes down and bounces once. Wheeled vehicles throw two to four wheels
 and a few plates that bounce away trailing smoke and then fade. Ships burn and capsize onto their side as they sink;
 one killed by a torpedo breaks in two at the middle, bow and stern rising as the halves go down. Submarines sink nose
 first. Nothing here touches the simulation: kill() only notes the weapon that made the kill (e.kwt). */
const MATW=new T3.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95,metalness:.05,color:0x5e5750});
const MATWS=new T3.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.85,metalness:.15,color:0x9a948e});
const TOSS={mbt:1,ifv:1},WHEELS={truck:1,scout:1,shorad:1,mlrs:1,apc:1,aav:1};
const WK=[],FLY=[];let wheelGeo=null;
const unitK=e=>{const d=e.d;return e.type==='cdr'?.7:d.arm==='inf'?1.15:d.air?1.15:d.nav?(SHIPK[e.type]||1.9):1.2};
const colOf=e=>e.team>=0&&teams&&teams[e.team]?teams[e.team].col:0;
function wkMesh(geo,mat,par){const m=new T3.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;par.add(m);return m}
// one half of a hull: the triangles whose centre lies ahead of (s=1) or behind (s=-1) the middle
const halfC=new Map();
function halfGeo(g,s){const k=g.uuid+s;if(halfC.has(k))return halfC.get(k);const P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,keep=[];
 for(let i=0;i<P.count;i+=3){const cx=(P.getX(i)+P.getX(i+1)+P.getX(i+2))/3;if(cx*s>=0)keep.push(i)}
 const n=keep.length*3,pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let o=0;
 for(const i of keep)for(let j=0;j<3;j++,o+=3){pos[o]=P.getX(i+j);pos[o+1]=P.getY(i+j);pos[o+2]=P.getZ(i+j);nor[o]=N.getX(i+j);nor[o+1]=N.getY(i+j);nor[o+2]=N.getZ(i+j);col[o]=C.getX(i+j);col[o+1]=C.getY(i+j);col[o+2]=C.getZ(i+j)}
 const h=new T3.BufferGeometry();h.setAttribute('position',new T3.BufferAttribute(pos,3));h.setAttribute('normal',new T3.BufferAttribute(nor,3));h.setAttribute('color',new T3.BufferAttribute(col,3));halfC.set(k,h);return h}
// a free-flying piece: turret, wheel or plate, with gravity, spin, bounces and a smoke trail
function fling(o,x,h,y,vx,vh,vy,spin,o2){FLY.push(Object.assign({o,x,h,y,vx,vh,vy,sx:spin[0],sz:spin[1],t:0,b:0,smk:0,trail:1,life:3,rest:0},o2||{}));o.position.set(x,h,y);SC.add(o)}
/* a battered copy of a model: corners pushed about by a few percent of its size and the top crushed down a little.
   Points are moved by a hash of where they are, so faces that share a corner stay joined. Two variants per model. */
const crumC=new Map();
function crumple(g,v){const key=g.uuid+v;if(crumC.has(key))return crumC.get(key);const c=g.clone(),P=c.attributes.position;c.computeBoundingBox();const bb=c.boundingBox,sz=new T3.Vector3();bb.getSize(sz);
 const amp=Math.max(sz.x,sz.y,sz.z)*.045,ym=bb.min.y+sz.y*.45,hs=(x,y,z,q)=>{const s_=Math.sin(x*12.9898+y*78.233+z*37.719+q*19.19+v*7.3)*43758.5453;return s_-Math.floor(s_)};
 for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),rx=Math.round(x*8)/8,ry=Math.round(y*8)/8,rz=Math.round(z*8)/8;
  let nx=x+(hs(rx,ry,rz,1)-.5)*amp*2,ny=y+(hs(rx,ry,rz,2)-.5)*amp*1.4,nz=z+(hs(rx,ry,rz,3)-.5)*amp*2;
  if(y>ym){const k=(y-ym)/(sz.y*.55);ny-=k*sz.y*(.08+hs(Math.round(x/4),0,Math.round(z/4),4)*.18);nx+=k*(hs(rx,0,0,5)-.5)*amp*3}
  P.setXYZ(i,nx,ny,nz)}
 c.computeVertexNormals();crumC.set(key,c);return c}
function wkVehicle(e){const G=modelGeo(e.type,colOf(e)),k=unitK(e),g=new T3.Group(),h=surfH(e),a=-e.ang,cv=Math.random()<.5?0:1;const B_=TXU[e.type]?TXU[e.type].wk:null;wkMesh(B_?B_.body[cv]:crumple(G.body.lit,cv),B_?B_.mat:MATW,g);
 let tur=null;if(G.tur&&G.tur.lit){tur=new T3.Group();tur.position.set(G.tp[0],G.tp[1],G.tp[2]);wkMesh(B_?B_.tur[cv]:crumple(G.tur.lit,cv),B_?B_.mat:MATW,tur);tur.rotation.y=e.d.dozer?0:-((e.tang===undefined?e.ang:e.tang)-e.ang);g.add(tur)}
 /* how it ends up: rolled onto its side, upside down, or upright but slumped and askew (light vehicles roll over more) */
 const light=e.d.arm!=='heavy',r=Math.random(),pose=r<(light?.34:.18)?'side':r<(light?.5:.26)?'roof':'up';
 g.rotation.order='YXZ';g.scale.set(k,k*(pose==='up'?.86:1),k);g.position.set(e.x,h,e.y);g.rotation.set(0,a+R1()*.35,0);SC.add(g);
 const W={g,x:e.x,y:e.y,h,r:e.r,t:0,l:28,smk:0,pose,rx:0,rz:0,lift:0};
 if(pose==='side'){W.rx=(Math.random()<.5?1:-1)*(PI/2-.12);W.lift=e.r*({truck:.75,d9:.62}[e.type]||.32)}else if(pose==='roof'){W.rx=PI*(Math.random()<.5?1:-1);W.lift=e.r*({truck:1.15,d9:1.3}[e.type]||.42);W.rz=R1()*.12}else{W.rx=R1()*.22;W.rz=R1()*.2;if(tur&&!e.d.dozer&&Math.random()<.35){tur.rotation.y+=R1()*1.2;tur.rotation.z=R1()*.35;tur.position.y-=1.2}}
 if(onWater(e.x,e.y)){/* its bridge fell: it goes down */W.wet=1;W.pose='up';W.lift=0;W.l=4;W.rx=R1()*.5;W.rz=(Math.random()<.5?1:-1)*(.25+Math.random()*.3)}
 WK.push(W);
 // turret blown off
 if(tur&&TOSS[e.type]&&Math.random()<1/3){g.updateMatrixWorld(true);const p=new T3.Vector3();tur.getWorldPosition(p);g.remove(tur);const T=new T3.Group();T.add(tur);tur.position.set(0,0,0);T.scale.set(k,k,k);T.rotation.y=a+tur.rotation.y;tur.rotation.y=0;
  const side=Math.random()*TAU,sp=26+Math.random()*20;fling(T,p.x,p.y,p.z,Math.cos(side)*sp,105+Math.random()*30,Math.sin(side)*sp,[R1()*7,R1()*7],{life:26,rest:1,big:1});
  if(visAt(e.x,e.y))for(let i=0;i<nq(10);i++)psF.add(p.x,p.y,p.z,R1()*25,30+Math.random()*50,R1()*25,.35+Math.random()*.3,e.r*.5,e.r*1.4,1,.6+Math.random()*.3,.15,.9)}
 // wheels and plates thrown off
 if(WHEELS[e.type]&&visAt(e.x,e.y)){if(!wheelGeo){const l=[];CY(l,'#1b1d1f',0,0,0,1,.8,{ax:'z',seg:10});CY(l,'#55595d',0,0,.42,.55,.1,{ax:'z',seg:8});wheelGeo=build(l)}
  const n=2+(Math.random()*3|0),wr=e.r*.28,ca=Math.cos(e.ang),sa=Math.sin(e.ang);
  for(let i=0;i<n;i++){const fx=(i%2?1:-1)*e.r*.4,sd=(i<2?1:-1)*(Math.random()<.5?1:-1),wx=e.x+ca*fx-sa*sd*e.r*.45,wy=e.y+sa*fx+ca*sd*e.r*.45,o=new T3.Group();addMeshes(o,wheelGeo,true,false);o.scale.set(wr,wr,wr);o.rotation.y=a;
   const out=45+Math.random()*35;fling(o,wx,h+wr,wy,-sa*sd*out+R1()*15,55+Math.random()*45,ca*sd*out+R1()*15,[R1()*9,R1()*4],{life:2.8,roll:1})}
  for(let i=0;i<2;i++){const o=new T3.Mesh(UB,MATW);o.castShadow=true;o.scale.set(e.r*.35,e.r*.06,e.r*.25);const q=Math.random()*TAU,s2=35+Math.random()*30;fling(o,e.x,h+e.r*.5,e.y,Math.cos(q)*s2,60+Math.random()*40,Math.sin(q)*s2,[R1()*10,R1()*10],{life:2.6})}}}
function wkShip(e){const G=modelGeo(e.type,colOf(e)),k=unitK(e),a=-e.ang,y0=e.d.sub?-9.5:0,mode=e.d.sub?'dive':e.kwt==='torp'?'split':'capsize',parts=[];
 const mk=(geo,withTur)=>{const g=new T3.Group(),m=new T3.Group();g.add(m);wkMesh(geo,MATWS,m);if(withTur&&G.tur&&G.tur.lit){const t=new T3.Group();t.position.set(G.tp[0],G.tp[1],G.tp[2]);wkMesh(G.tur.lit,MATWS,t);t.rotation.y=e.d.dozer?0:-((e.tang===undefined?e.ang:e.tang)-e.ang);m.add(t)}
  g.scale.set(k,k,k);g.position.set(e.x,y0,e.y);g.rotation.y=a;SC.add(g);return{g,m}};
 if(mode==='split'){for(const s of[1,-1]){const P=mk(halfGeo(G.body.lit,s),G.tp&&G.tp[0]*s>=0);P.s=s;parts.push(P)}}else parts.push(mk(G.body.lit,true));
 WK.push({ship:1,mode,parts,x:e.x,y:e.y,h:y0,r:e.r,t:0,l:mode==='split'?9:8,smk:0,roll:Math.random()<.5?1:-1,a:e.ang})}
function wrecksAdd(e){if(!gfx&&!nearCam(e.x,e.y,1.6))return;if(e.d.nav)wkShip(e);else wkVehicle(e)}
function wrecksClear(){for(const W of WK){if(W.g)SC.remove(W.g);if(W.parts)for(const P of W.parts)SC.remove(P.g)}WK.length=0;for(const f of FLY)SC.remove(f.o);FLY.length=0}
function wrecksUpd(dt){if(!dt)return;
 for(let i=FLY.length-1;i>=0;i--){const f=FLY[i];f.t+=dt;
  if(!f.done){f.vh-=210*dt;f.x+=f.vx*dt;f.h+=f.vh*dt;f.y+=f.vy*dt;f.o.rotation.x+=f.sx*dt;f.o.rotation.z+=f.sz*dt;
   const g0=GH(clamp(f.x,0,WORLD),clamp(f.y,0,WORLD)),wet=onWater(f.x,f.y),floor=(wet?0:g0)+(f.big?1.5:.6);
   if(f.trail&&visAt(f.x,f.y)){f.smk-=dt;if(f.smk<=0){f.smk=.03/FXQ();psS.add(f.x,f.h,f.y,R1()*2,3,R1()*2,.8+Math.random()*.5,f.big?3:1.4,f.big?9:5,.24,.23,.22,.5)}}
   if(f.h<=floor&&f.vh<0){if(wet){f.done=1;f.life=f.t+.01;psS.add(f.x,1,f.y,0,8,0,.6,4,12,.9,.95,1,.6);if(f.big)sfx('SPLASH',f.x,f.y)}
    else{f.h=floor;f.b++;if(f.big&&f.b===1){fxBoom(f.x,f.y,6,false,2);addChunks(f.x,f.y,3,6,4,60,1.4,1)}
     if(f.b>=(f.big?2:3)){f.done=1;f.vx=f.vy=f.vh=0;f.trail=0;if(f.big){f.o.rotation.set(Math.random()<.4?PI:R1()*.3,f.o.rotation.y,R1()*.3)}}
     else{f.vh=-f.vh*(f.big?.3:.42);f.vx*=.6;f.vy*=.6;f.sx*=.5;f.sz*=.5}}}}
  f.o.position.set(f.x,f.h,f.y);
  if(f.t>f.life-.5){const k=Math.max(0,(f.life-f.t)/.5);if(f.rest)f.o.position.y=f.h-(1-k)*4;else{const s0=f.s0||(f.s0=f.o.scale.clone());f.o.scale.copy(s0).multiplyScalar(Math.max(.001,k))}}
  if(f.t>=f.life){SC.remove(f.o);FLY.splice(i,1)}}
 for(let i=WK.length-1;i>=0;i--){const W=WK[i];W.t+=dt;const t=W.t,vis=visAt(W.x,W.y)&&nearCam(W.x,W.y);
  if(W.ship){const sink=Math.min(1,t/W.l),dn=sink*sink*(W.mode==='split'?34:26);
   for(const P of W.parts){if(W.mode==='capsize'){const r=sm(Math.min(1,t/3.6))*1.45;P.m.rotation.x=W.roll*r;P.g.position.y=W.h-dn}
    else if(W.mode==='split'){const r=sm(Math.min(1,t/2.6))*.7;P.m.rotation.z=P.s*r;P.g.position.y=W.h-dn*1.1-sm(Math.min(1,t/1.2))*3;const d=sm(Math.min(1,t/3))*W.r*.7;P.g.position.x=W.x+Math.cos(W.a)*d*P.s;P.g.position.z=W.y+Math.sin(W.a)*d*P.s}
    else{P.m.rotation.z=-sm(Math.min(1,t/2.4))*.5;P.g.position.y=W.h-dn*.8}}
   if(vis){W.smk-=dt;if(W.smk<=0){W.smk=.07/FXQ();const q=R1()*W.r*.8,c=Math.cos(W.a),s=Math.sin(W.a),px=W.x+c*q,py=W.y+s*q,hh=Math.max(1,8-dn);
     psS.add(px,hh,py,R1()*5,12+Math.random()*8,R1()*5,2.2+Math.random(),W.r*.35,W.r*1.4,.12,.11,.1,.55);if(t<W.l*.7)psF.add(px,hh,py,R1()*4,10,R1()*4,.35,W.r*.4,W.r*.15,1,.5+Math.random()*.3,.12,.9);
     if(dn>4&&Math.random()<.5)psS.add(px,1,py,R1()*10,4,R1()*10,.9,4,10,.9,.95,1,.45)}}
   if(t>=W.l){for(const P of W.parts)SC.remove(P.g);WK.splice(i,1)}continue}
  if(W.pose&&t<.7){const q=sm(t/.55),hop=W.pose==='up'?0:Math.sin(Math.min(1,t/.55)*PI)*W.r*.7;W.g.rotation.x=W.rx*q;W.g.rotation.z=W.rz*q;W.g.position.y=W.h+W.lift*q+hop}
  if(W.wet){W.g.position.y=W.h-t*2.5-t*t*2.4;if(vis&&Math.random()<dt*14)psS.add(W.x+R1()*W.r,1,W.y+R1()*W.r,R1()*9,5+Math.random()*8,R1()*9,.9,4,12,.9,.95,1,.5);if(t>=W.l){SC.remove(W.g);WK.splice(i,1)}continue}
  if(t>W.l-3)W.g.position.y=W.h+(W.lift||0)-(t-(W.l-3))*W.r*.25;
  if(t<12&&vis){W.smk-=dt;if(W.smk<=0){W.smk=(.18+t*.04)/FXQ();psS.add(W.x+R1()*W.r,W.h+W.r*.6,W.y+R1()*W.r,R1()*4,10+Math.random()*8,R1()*4,2+Math.random(),W.r*.5,W.r*2.2,.13,.12,.11,.5);
   if(t<4)psF.add(W.x+R1()*W.r*.8,W.h+W.r*.5,W.y+R1()*W.r*.8,R1()*4,12,R1()*4,.35,W.r*.6,W.r*.2,1,.5+Math.random()*.3,.12,.85)}}
  if(t>=W.l){SC.remove(W.g);WK.splice(i,1)}}
 // keep the number of wrecks bounded on long games
 while(WK.length>40){const W=WK.shift();if(W.g)SC.remove(W.g);if(W.parts)for(const P of W.parts)SC.remove(P.g)}}
// hidden stand-ins so warmShaders() (17-scenery.js) compiles the wreck materials up front and the first kill doesn't stutter
{const g=new T3.BoxGeometry(1,1,1);for(const m of[MATW,MATWS]){const q=new T3.Mesh(g,m);q.castShadow=true;q.visible=false;q.position.y=-999;SC.add(q)}}

/* a submerged submarine: the hull itself sits under opaque water, so a dark-blue silhouette of it is laid just under the
   surface, as if seen through the water, with a paler ridge along the spine; only the sail breaks the surface */
const SUBSH=new Map(),SUBG=(()=>{const P=[[0,-21.5],[.9,-21],[2.2,-18.5],[3.6,-14],[4.2,-9],[4.2,10],[3.9,15],[2.9,18.6],[1.4,20.4],[0,20.9]],k=1.06,
 mk=(w)=>{const S=new T3.Shape();S.moveTo(P[0][1]*k,0);for(const[r,x]of P)S.lineTo(x*k,r*k*w);for(let i=P.length-1;i>=0;i--)S.lineTo(P[i][1]*k,-P[i][0]*k*w);const g=new T3.ShapeGeometry(S);g.rotateX(-PI/2);return g},
 fin=new T3.ShapeGeometry(new T3.Shape([new T3.Vector2(-17,0),new T3.Vector2(-21.6,7.4),new T3.Vector2(-22.4,7.4),new T3.Vector2(-21.2,0),new T3.Vector2(-22.4,-7.4),new T3.Vector2(-21.6,-7.4)]));fin.rotateX(-PI/2);
 const M=(c,o)=>new T3.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,fog:false});
 return{hull:mk(1),spine:mk(.4),fin,mH:M(0x072536,.55),mS:M(0x2f6a84,.2)}})();
/* A submarine fades in when it is heard and sinks back out of sight when it goes quiet (e.vf 0..1, drawing only). Your own and your allies'
   never vanish: clear while moving or firing, faint while silent, so you can see which state they are in. e.vg = enemy no longer found, fading. */
const subLoud=e=>e.loudT>time||e.revealT>time;
function subFade(e,dt){const own=ally0(e.team)&&!XR,v=seen(e),want=own?(subLoud(e)?1:.35):v?1:0;if(e.vf===undefined)e.vf=own?want:0;e.vf=e.vf<want?Math.min(want,e.vf+dt/.6):Math.max(want,e.vf-dt/2.5);
 e.vg=!v;if(v){e.lx=e.x;e.ly=e.y;e.la=e.ang}return v||(e.vf>.02&&e.lx!==undefined&&(updFog.off||!!vis[tile(e.ly)*MW+tile(e.lx)]))}
function subShade(e,g,fn){let V=SUBSH.get(e.id);if(!V){const G=new T3.Group(),mH=SUBG.mH.clone(),mS=SUBG.mS.clone(),h=new T3.Mesh(SUBG.hull,mH),f=new T3.Mesh(SUBG.fin,mH),s=new T3.Mesh(SUBG.spine,mS);s.position.y=.05;G.add(h,f,s);
  for(const m of G.children)m.renderOrder=1;const k=SHIPK.ss||1.9;G.scale.set(k,1,k);SC.add(G);V={G,mH,mS};SUBSH.set(e.id,V)}
 V.f=fn;V.G.visible=g.visible;V.mH.opacity=.55*(e.vg?e.vf:.3+.7*e.vf);V.mS.opacity=.2*e.vf;V.G.position.set(g.position.x,.85,g.position.z);V.G.rotation.y=g.rotation.y}
function subShadeTick(fn){for(const[id,V]of SUBSH){if(V.f===fn)continue;const e=byId.get(id);if(!e||e.dead){SC.remove(V.G);V.mH.dispose();V.mS.dispose();SUBSH.delete(id)}else V.G.visible=false}}
