/* ---------- construction sites (visual only) ----------
 A building going up runs through four looks, driven only by its progress p = e.build/e.d.bt (nothing here touches the
 simulation, so gameplay, replays and online play are unchanged):
   set-up   0-10%   concrete slab spreads out; fence, barriers, site cabin, portable toilet, pallets and floodlights pop in
   frame    6-62%   a light steel frame (columns, floor beams, a few braces) rises floor by floor to the building's height
   cladding 22-100% the real building fills in from the ground up inside the frame: a clipping plane cuts it at the build
                    line, so it is never squashed. Builder drones circle the build line and weld; big buildings get a crane
   finish   done    the site sinks away in dust, the drones fly off, the building's lights switch on
 Each site is its own group in the scene; the building's own model stays out of the batched mesh until it is finished. */
const SITES=new Map(),siteGeo={};
REN.localClippingEnabled=true;
const SITE_C={slab:'#a19d94',slab2:'#8f8b82',steel:'#cfd4d8',steel2:'#aeb4b9',post:'#8d949a',bar1:'#e8742a',bar2:'#f2efe6',cab:'#d8d2bf',cab2:'#5d6a72',
 toilet:'#2f7fd0',roof:'#e9e9e6',crate:'#9a7a4c',crate2:'#7d6340',pipe:'#6f7a82',lamp:'#3b4146',crane:'#e7b51e',crane2:'#c58f12',weight:'#8e8a83',cable:'#2b2f33'};
// chain-link panel: a diamond mesh drawn on a transparent canvas, cut out with alphaTest (no sorting needed)
const fenceTex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.strokeStyle='rgba(190,198,204,1)';x.lineWidth=2.2;
 x.beginPath();x.moveTo(0,0);x.lineTo(32,32);x.moveTo(32,0);x.lineTo(0,32);x.moveTo(-16,16);x.lineTo(16,48);x.moveTo(16,-16);x.lineTo(48,16);x.moveTo(48,16);x.lineTo(16,48);x.moveTo(16,-16);x.lineTo(-16,16);x.stroke();
 const t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=T3.RepeatWrapping;t.colorSpace=T3.SRGBColorSpace;t.anisotropy=2;return t})();
const fenceMat=new T3.MeshStandardMaterial({map:fenceTex,alphaTest:.45,side:T3.DoubleSide,roughness:.6,metalness:.4});

/* site layout for a building type: everything in the building's own frame (x across its width, z across its depth,
   +z is the front where units come out). Built once per type and shared. */
function siteParts(t,top){const k=t+'|'+Math.round(top);if(siteGeo[k])return siteGeo[k];const d=D[t],W=d.w*TS,H=d.h*TS,C=SITE_C,m=5,X=W/2+m,Z=H/2+m;
 const slab=[];B(slab,C.slab,0,.5,0,W-2,1,H-2);B(slab,C.slab2,0,1.05,0,W-8,.1,H-8);
 // fence: posts, a top rail all round (a gap at the front for the gate) and chain-link panels (separate cut-out mesh)
 const fence=[],panels=[],gate=Math.min(26,W*.4);
 const run=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/12)),a=Math.atan2(z1-z0,x1-x0);
  for(let i=0;i<=n;i++){const f=i/n;CY(fence,C.post,x0+(x1-x0)*f,4.5,z0+(z1-z0)*f,.45,9,{seg:6})}
  B(fence,C.post,(x0+x1)/2,8.8,(z0+z1)/2,L,.5,.5,{ry:-a});B(fence,C.post,(x0+x1)/2,.6,(z0+z1)/2,L,.35,.35,{ry:-a});panels.push([x0,z0,x1,z1])};
 run(-X,-Z,X,-Z);run(-X,-Z,-X,Z);run(X,-Z,X,Z);run(-X,Z,-gate/2,Z);run(gate/2,Z,X,Z);
 // striped jersey barriers across the gate, a site cabin and a portable toilet outside the back corner, material pallets,
 // and two floodlight masts at the front corners
 const bar=[];for(let i=-1;i<=1;i++){const cx=i*gate*.36,cz=Z+5;for(let s=0;s<4;s++)B(bar,s%2?C.bar2:C.bar1,cx-3+s*2,1.7,cz,2,3.4,2.6);B(bar,C.bar2,cx,3.55,cz,8,.3,1.6)}
 const cab=[];B(cab,C.cab,-X+2,3.4,-Z-8,15,6.8,6.4);B(cab,C.cab2,-X+2,6.95,-Z-8,15.4,.3,6.8);B(cab,C.cab2,-X+6.5,2.6,-Z-4.75,2.4,5,.2);
 B(cab,'#9fc3d8',-X-1,4.2,-Z-4.75,4.2,2.2,.2,{glow:1});B(cab,C.toilet,-X+13.5,3.6,-Z-8.5,3.4,7.2,3.4);B(cab,C.roof,-X+13.5,7.35,-Z-8.5,3.7,.4,3.7);
 const pal=[];const px=X-8,pz=-Z-7;for(let i=0;i<2;i++)for(let j=0;j<2;j++)B(pal,(i+j)%2?C.crate:C.crate2,px-i*6,2.2+j*4.2,pz,5.4,4,5.4,{ry:j*.2});
 for(let i=0;i<3;i++)CY(pal,C.pipe,px-14,1.2+i*1.5,pz-1+i%2*1.4,1.1,11,{ax:'x',seg:8});B(pal,'#b48d58',px-14,.3,pz,12,.6,5);
 const lamp=[];for(const sx of[-1,1]){const lx=sx*(X+3),lz=Z+3;CY(lamp,C.lamp,lx,8,lz,.5,16,{seg:6});B(lamp,C.lamp,lx,16.4,lz,4.6,1.2,1.6);
  B(lamp,'#fff4cf',lx,16.4,lz-.9,4,.9,.3,{glow:1})}
 // steel frame: columns on a grid, beams at every floor, a few diagonal braces on the outside faces
 const fr=[],nx=Math.max(2,Math.round(W/16)),nz=Math.max(2,Math.round(H/16)),fh=9,nf=Math.max(1,Math.round(top/fh)),hh=top/nf,iw=W/2-3,ih=H/2-3;
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const edge=i===0||j===0||i===nx||j===nz;if(!edge&&(i%2||j%2))continue;B(fr,C.steel,-iw+2*iw*i/nx,top/2,-ih+2*ih*j/nz,1.3,top,1.3)}
 for(let f=1;f<=nf;f++){const y=f*hh;for(const s of[-1,1]){B(fr,C.steel2,0,y,s*ih,2*iw,.9,.9);B(fr,C.steel2,s*iw,y,0,.9,.9,2*ih)}
  for(let i=1;i<nx;i++)B(fr,C.steel2,-iw+2*iw*i/nx,y,0,.7,.7,2*ih)}
 for(let f=0;f<nf;f++){const y=(f+.5)*hh,bw=2*iw/nx,ln=Math.hypot(bw,hh),a=Math.atan2(hh,bw)*(f%2?1:-1);
  B(fr,C.steel2,-iw+bw*.5,y,ih,ln,.5,.5,{rz:a});B(fr,C.steel2,iw-bw*.5,y,-ih,ln,.5,.5,{rz:-a})}
 return siteGeo[k]={slab:build(slab),fence:build(fence),panels,bar:build(bar),cab:build(cab),pal:build(pal),lamp:build(lamp),frame:build(fr),X,Z,top}}
// tower crane, built once per height: a lattice mast, a jib with a trolley and hook, a counter-jib with a weight and a cab
const craneGeo={};
function craneParts(ht,L){const k=Math.round(ht)+'|'+Math.round(L);if(craneGeo[k])return craneGeo[k];const C=SITE_C,mast=[],jib=[],hook=[],s=3.2;
 for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])B(mast,C.crane,a*s/2,ht/2,b*s/2,.45,ht,.45);
 for(let y=0;y<ht-3;y+=4.5){const a=Math.atan2(4.5,s);for(const[px,pz,ry]of[[0,-s/2,0],[0,s/2,0],[-s/2,0,PI/2],[s/2,0,PI/2]])B(mast,C.crane2,px,y+2.25,pz,Math.hypot(s,4.5),.3,.3,{ry,rz:((y/4.5)%2?a:-a)})}
 B(mast,C.crane2,0,1,0,7,2,7);
 // jib along +x from the mast top, counter-jib along -x
 B(jib,C.crane,L/2,0,0,L,1.1,2.4);B(jib,C.crane2,L/2,1.6,0,L,.35,.35);for(let x=2;x<L;x+=4)B(jib,C.crane2,x,.8,0,.3,1.6,.3);
 B(jib,C.crane,-6,0,0,12,1.1,2.4);B(jib,C.weight,-10,-1.8,0,4,3.6,3);B(jib,'#cfd7dc',1.2,-2.3,1.6,2.6,3,2.4);B(jib,'#2c3e4c',1.2,-2,2.85,2.2,1.6,.1);
 CY(jib,C.crane2,0,3.2,0,.5,6.4,{seg:6});
 B(hook,C.cable,0,-.5,0,.18,1,.18);
 craneGeo[k]={mast:build(mast),jib:build(jib),hook:build(hook),load:(()=>{const l=[];for(let i=0;i<3;i++)B(l,SITE_C.steel2,0,-1-i*.9,0,9,.7,.7,{ry:i*.15});return build(l)})()};return craneGeo[k]}
// small builder drone: body, four arms, ducted rotors with a see-through blur, a welding torch underneath
let bdroneGeo=null;
function bdroneParts(){if(bdroneGeo)return bdroneGeo;const l=[];B(l,'#d9dde0',0,0,0,4.6,1.4,3.2);B(l,'#e8742a',0,.8,0,2.2,.3,1.6);B(l,'#3a4146',0,-1.2,1,.5,1.4,.5);
 for(const[x,z]of[[-1,-1],[1,-1],[1,1],[-1,1]]){B(l,'#5d666d',x*2.4,.2,z*1.8,3.4,.35,.5,{ry:Math.atan2(z*1.8,x*2.4)});TOR(l,'#111416',x*3.6,.5,z*2.7,1.6);CY(l,'#3c4246',x*3.6,.5,z*2.7,1.55,.05,{seg:14,blur:1})}
 B(l,'#ffb347',0,-2,1,.35,.35,.35,{glow:1});return bdroneGeo=build(l)}

function partMesh(par,g,cast){const o=new T3.Group();addMeshes(o,g,cast,true);par.add(o);return o}
// roof height: rays cast down onto the model inside the footprint; the median hit ignores chimneys and masts
const _rc=new T3.Raycaster(),_rv=new T3.Vector3(),_rd=new T3.Vector3(0,-1,0);
function roofOf(e,g,top){const hs=[],ca=Math.cos(e.rot||0),sa=Math.sin(e.rot||0),W=e.d.w*TS*.32,H=e.d.h*TS*.32,by=e.bh||0;
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const lx=i/2*W,lz=j/2*H;_rv.set(e.x+lx*ca+lz*sa,by+top+40,e.y-lx*sa+lz*ca);_rc.set(_rv,_rd);const h=_rc.intersectObject(g,true)[0];if(h)hs.push(h.point.y-by)}
 hs.sort((a,b)=>a-b);return hs.length?Math.max(8,hs[hs.length>>1]):top}
function siteInit(e,g){g.updateMatrixWorld(true);const top=(()=>{const bb=new T3.Box3().setFromObject(g);return Math.max(10,bb.max.y-(e.bh||0))})(),roof=Math.min(top,roofOf(e,g,top)+1.5);
 const P=siteParts(e.type,roof),S={grp:new T3.Group(),plane:new T3.Plane(new T3.Vector3(0,-1,0),0),fplane:new T3.Plane(new T3.Vector3(0,-1,0),0),top,P,mats:new Map(),fin:0,seed:e.id*1.7};
 SC.add(S.grp);S.slab=partMesh(S.grp,P.slab,false);S.props=[];
 for(const k of['fence','bar','cab','pal','lamp']){const o=partMesh(S.grp,P[k],true);o.userData.at=k==='fence'?.015:k==='bar'?.03:k==='lamp'?.045:k==='cab'?.055:.07;S.props.push(o)}
 // chain-link panels, UVs stretched so the mesh stays square however long the panel is
 const pg=new T3.Group();for(const[x0,z0,x1,z1]of P.panels){const L=Math.hypot(x1-x0,z1-z0),q=new T3.PlaneGeometry(L,8);const uv=q.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*L/5,uv.getY(i)*8/5);
  const m=new T3.Mesh(q,fenceMat);m.position.set((x0+x1)/2,4.6,(z0+z1)/2);m.rotation.y=-Math.atan2(z1-z0,x1-x0);pg.add(m)}
 pg.userData.at=.02;S.grp.add(pg);S.props.push(pg);
 // the frame is clipped at its own rising line
 S.frame=partMesh(S.grp,P.frame,true);S.frame.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.clippingPlanes=[S.fplane];m.material.clipShadows=true}});
 // a crane for the big buildings, on the back-right corner outside the fence
 const d=e.d;if(d.w*d.h>=6||d.bt>=16){const L=Math.hypot(d.w*TS,d.h*TS)*.62,ht=top+22,C=craneParts(ht,L),cr=new T3.Group();cr.position.set(P.X+6,0,-P.Z-6);partMesh(cr,C.mast,true);
  const jb=new T3.Group();jb.position.y=ht;partMesh(jb,C.jib,true);const tr=new T3.Group();jb.add(tr);const hk=partMesh(tr,C.hook,false),ld=partMesh(tr,C.load,true);cr.add(jb);
  cr.userData.at=.06;S.grp.add(cr);S.props.push(cr);S.crane={jb,tr,hk,ld,L,ht,a0:Math.atan2(P.Z+6,-(P.X+6))}}
 // builder drones
 S.drones=[];const nd=d.w*d.h>=4?2:1;for(let i=0;i<nd;i++){const o=new T3.Group();addMeshes(o,bdroneParts(),true,false);o.scale.setScalar(1.25);S.grp.add(o);S.drones.push(o)}
 // the building itself: its materials get the build-line clip; its lights stay off until it is finished
 g.traverse(m=>{if(!m.isMesh)return;if(m.material===MATG){m.visible=false;m.userData.lightOff=1;return}const om=m.material;let c=S.mats.get(om);
  if(!c){c=om.clone();c.clippingPlanes=[S.plane];c.clipShadows=true;S.mats.set(om,c)}m.userData.om=om;m.material=c});
 SITES.set(e.id,S);return S}
const easeB=x=>{x=clamp(x,0,1);const c=1.70158;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};// a little overshoot for pop-ins
function siteUpd(e,g,p,dt,tt,fn){let S=SITES.get(e.id);if(!S)S=siteInit(e,g);S.sf=fn;S.grp.visible=true;const by=e.bh||0,P=S.P,top=S.top;
 S.grp.position.set(e.x,by,e.y);S.grp.rotation.y=e.rot||0;
 // set-up: slab spreads out, props pop in one after another
 const sl=easeB(p/.06);S.slab.scale.set(Math.max(.01,sl),1,Math.max(.01,sl));
 for(const o of S.props){const k=easeB((p-o.userData.at)/.03);o.scale.set(1,Math.max(.001,k),1);o.visible=k>0}
 // frame rises ahead of the cladding; the cladding line follows
 const fy=top*clamp((p-.06)/.56,0,1),cy=top*clamp((p-.22)/.78,0,1);S.fplane.constant=by+fy+.01;S.plane.constant=by+cy+.01;S.frame.visible=fy>.5;
 // crane: the jib swings between the stock pile and the building, the hook rises with the load and lowers empty
 const C=S.crane;if(C){const ph=(tt*.12+S.seed)%1,swing=Math.sin(ph*TAU),carry=ph<.5;C.jb.rotation.y=C.a0+swing*.65;const tx=C.L*(.45+.3*Math.sin(ph*TAU+1));C.tr.position.x=tx;
  const hy=carry?Math.max(cy+6,4)+(C.ht-cy-14)*(.5+.5*Math.sin(ph*TAU*2)):C.ht-12;const len=Math.max(1,C.ht-hy);C.hk.scale.y=len;C.tr.position.y=0;C.ld.position.y=-len;C.ld.visible=carry}
 // builder drones circle just above the build line and weld; sparks fall from the torch
 const R=Math.max(P.X,P.Z)*.72,vis=dt>0&&visAt(e.x,e.y);
 S.drones.forEach((o,i)=>{const a=tt*.55+i*PI+S.seed,lx=Math.cos(a)*R*.85,lz=Math.sin(a)*R*.7,h=Math.max(cy,8)+7+Math.sin(tt*2.3+i)*1.2;o.position.set(lx,h,lz);o.rotation.y=-a-PI/2;
  o.visible=p>.04;if(vis&&o.visible&&Math.random()<dt*9){const ca=Math.cos(e.rot||0),sa=Math.sin(e.rot||0),wx=e.x+lx*ca+lz*sa,wz=e.y-lx*sa+lz*ca,wy=by+Math.max(cy,1);
   psF.add(wx,wy,wz,0,0,0,.16,5,1,1,.85,.5,1);for(let k=0;k<4;k++)psF.add(wx,wy,wz,R1()*30,8+Math.random()*18,R1()*30,.4+Math.random()*.3,1.5,.6,1,.72+Math.random()*.2,.32,1,90)}});
 if(vis){e.bds=(e.bds||0)-dt;if(e.bds<=0){e.bds=.4+Math.random()*.3;psS.add(e.x+R1()*P.X*.7,by+3,e.y+R1()*P.Z*.7,R1()*8,5+Math.random()*5,R1()*8,1.4+Math.random()*.6,8,22,.74,.7,.62,.28)}}}
// finished: the building's own materials and lights come back and it joins the batched mesh; the site sinks away
function siteDone(e,g,tt){const S=SITES.get(e.id);g.traverse(m=>{if(!m.isMesh)return;if(m.userData.lightOff){m.visible=true;m.userData.lightOff=0}if(m.userData.om){m.material=m.userData.om;m.userData.om=null}});
 if(!S)return;for(const c of S.mats.values())c.dispose();S.mats.clear();S.fin=tt;S.plane.constant=1e6}
function siteFinish(S,tt,dt){const k=clamp((tt-S.fin)/.9,0,1);S.grp.position.y-=0;const sink=k*k;
 for(const o of S.props)o.scale.y=Math.max(.001,1-sink);S.slab.scale.set(1,1,1);S.slab.position.y=-sink*1.2;
 S.fplane.constant=S.grp.position.y+S.top*(1-Math.min(1,k*1.6));S.drones.forEach((o,i)=>{o.position.y+=dt*(30+i*8);o.position.x+=dt*(i?14:-14)});return k>=1}
function siteDrop(id){const S=SITES.get(id);if(!S)return;SC.remove(S.grp);S.frame.traverse(m=>{if(m.isMesh)m.material.dispose()});for(const c of S.mats.values())c.dispose();SITES.delete(id)}
// once a frame: finish or hide sites that weren't drawn this frame
function sitesTick(tt,dt,fn){for(const[id,S]of SITES){const e=byId.get(id);if(!e||e.dead){siteDrop(id);continue}
 if(S.fin){if(siteFinish(S,tt,dt))siteDrop(id);continue}if(S.sf!==fn)S.grp.visible=false}}
// hidden stand-ins with a clipping plane so warmShaders() compiles the build-line reveal up front
{const g=new T3.BoxGeometry(1,1,1),pl=new T3.Plane(new T3.Vector3(0,-1,0),1e6);for(const base of[MAT,MATG]){const m=base.clone();m.clippingPlanes=[pl];m.clipShadows=true;const q=new T3.Mesh(g,m);q.castShadow=base===MAT;q.visible=false;q.position.y=-999;SC.add(q)}}
