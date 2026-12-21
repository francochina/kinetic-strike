/* ---------- base structures ----------
 One builder per building type, called from PARTS (16-models.js) after the concrete pad is laid. Each adds parts to the
 body list b (and the turret list u where the building has one) in the model's own frame: x across, z towards the front
 (the camera side), y up, ground at 0, pad top at 1.7. A builder may return the turret pivot [x,y,z].
 The game camera looks down steeply from the front, so most of what a player sees is the roof and the front wall:
 roofs carry the character (shape, plant, markings), walls stay neutral, and team colour goes on bands, roofs of
 one part and markings rather than the whole building. Doors, beacons, smoke, lights and flags that move live in
 LIFE (18c-base-life.js) and must stay in line with the positions used here. */
const BW={con:'#b3ad9c',con2:'#97927f',cnd:'#7c786b',mtl:'#9aa1a5',mtl2:'#747c81',dk:'#3a4045',rf:'#80868a',rf2:'#666d72',
 gls:'#2a4b5e',gls2:'#4a7f96',yel:'#e8b53a',wd:'#8b6a44',olv:'#5f6a4e',wh:'#e2e3dd',sl:'#4f565b'};
const BLD={};
// partial geometry cache for the shapes below
const bdGC={};
// solid of revolution around y (profile of [radius,y] going up the outside, optionally back down the inside)
function bdLathe(l,c,prof,x,y,z,seg,o){const k='L'+seg+JSON.stringify(prof),g=bdGC[k]||(bdGC[k]=new T3.LatheGeometry(prof.map(q=>new T3.Vector2(q[0],q[1])),seg).toNonIndexed());l.push(mkP(g,c,x,y,z,1,1,1,o))}
// arched roof shell along x: unit length, unit span across z, unit rise; circular segment of half-angle 62 degrees,
// with the two end gables filled in. Faces are turned to point away from the shape's centre.
function arcGeo(n){const k='A'+n;if(bdGC[k])return bdGC[k];const a0=1.08,P=[],sa=Math.sin(a0),ca=Math.cos(a0);
 const pt=i=>{const t=-a0+2*a0*i/n;return[.5*Math.sin(t)/sa,(Math.cos(t)-ca)/(1-ca)]};
 const tri=(A,Bv,C,out)=>{const u=[Bv[0]-A[0],Bv[1]-A[1],Bv[2]-A[2]],v=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];
  if(nx*out[0]+ny*out[1]+nz*out[2]<0)P.push(...A,...C,...Bv);else P.push(...A,...Bv,...C)};
 for(let i=0;i<n;i++){const[z0,y0]=pt(i),[z1,y1]=pt(i+1),o=[0,(y0+y1)/2+.6,(z0+z1)/2];
  tri([-.5,y0,z0],[.5,y0,z0],[.5,y1,z1],o);tri([-.5,y0,z0],[.5,y1,z1],[-.5,y1,z1],o);
  for(const s of[-1,1])tri([s*.5,0,0],[s*.5,y0,z0],[s*.5,y1,z1],[s,0,0])}
 tri([-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[0,-1,0]);tri([-.5,0,-.5],[.5,0,.5],[-.5,0,.5],[0,-1,0]);
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(P),3));g.computeVertexNormals();return bdGC[k]=g}
const ARC=(l,c,x,y,z,len,rise,span,o)=>l.push(mkP(arcGeo(12),c,x,y,z,len,rise,span,o));
// height of an ARC roof above its base at offset dz from the ridge line (for things standing on it)
const arcY=(rise,span,dz)=>{const a0=1.08,s=Math.min(1,Math.abs(dz)/(span/2))*Math.sin(a0),t=Math.asin(s);return rise*(Math.cos(t)-Math.cos(a0))/(1-Math.cos(a0))};
// octagon ring for LF lofts, ordered from +x towards +z
const oct=(cx,cz,hx,hz,c)=>[[cx+hx,cz-hz+c],[cx+hx,cz+hz-c],[cx+hx-c,cz+hz],[cx-hx+c,cz+hz],[cx-hx,cz+hz-c],[cx-hx,cz-hz+c],[cx-hx+c,cz-hz],[cx+hx-c,cz-hz]];
// thin bar between two points (square section t)
function bdRod(l,c,a,b2,t){const dx=b2[0]-a[0],dy=b2[1]-a[1],dz=b2[2]-a[2],L=Math.hypot(dx,dy,dz),ux=dx/L,uy=dy/L,uz=dz/L,cc=Math.sqrt(Math.max(1e-9,1-ux*ux));
 B(l,c,(a[0]+b2[0])/2,(a[1]+b2[1])/2,(a[2]+b2[2])/2,t,L,t,{rz:Math.asin(-ux),rx:Math.atan2(uz/cc,uy/cc)})}
// lattice mast: four leaning legs, rings and one diagonal per face per bay
function bdMast(l,c,x,z,y0,h,w0,w1,bay){const n=Math.max(1,Math.round(h/(bay||6))),lean=Math.atan2((w0-w1)/2,h);
 for(const[sx,sz]of[[1,1],[1,-1],[-1,1],[-1,-1]])B(l,c,x+sx*(w0+w1)/4,y0+h/2,z+sz*(w0+w1)/4,.45,h,.45,{rz:sx*lean,rx:-sz*lean});
 for(let i=1;i<=n;i++){const t=i/n,ww=w0+(w1-w0)*t,y=y0+h*t,wp=w0+(w1-w0)*(i-1)/n,dy=h/n,dg=Math.atan2(dy,(ww+wp)/2);
  for(const s of[-1,1]){B(l,c,x,y,z+s*ww/2,ww,.3,.3);B(l,c,x+s*ww/2,y,z,.3,.3,ww);
   B(l,c,x,y-dy/2,z+s*(ww+wp)/4,Math.hypot((ww+wp)/2,dy),.22,.22,{rz:s*dg});B(l,c,x+s*(ww+wp)/4,y-dy/2,z,.22,.22,Math.hypot((ww+wp)/2,dy),{rx:-s*dg})}}}
// small parabolic-looking dish: shallow cone, rim, feed arm; faces +x turned by yaw (only 0, PI/2, PI, -PI/2 used) and tilted up
function bdDish(l,x,y,z,r,yaw,tilt){const t=tilt===undefined?.5:tilt,cx=Math.cos(yaw),sz=-Math.sin(yaw);
 const o=yaw===0||yaw===PI?{rz:(yaw===0?-1:1)*(PI/2-t)}:{rx:(yaw>0?-1:1)*(PI/2-t)};
 CY(l,'#e9ecee',x,y,z,r,r*.32,Object.assign({seg:12,top:.36},o));CY(l,BW.mtl2,x-cx*r*.25,y-r*.2,z-sz*r*.25,r*.16,r*.6,{seg:6});
 B(l,BW.dk,x+cx*r*.75*Math.cos(t),y+r*.75*Math.sin(t),z+sz*r*.75*Math.cos(t),r*.18,r*.18,r*.18)}
// rooftop air-handling unit with two fans
function bdHvac(l,x,y,z,s,alongZ){const a=alongZ?[s,s*.7,s*1.7]:[s*1.7,s*.7,s];B(l,'#a7adb0',x,y+s*.35,z,...a);
 for(const k of[-1,1]){const fx=alongZ?x:x+k*s*.42,fz=alongZ?z+k*s*.42:z;CY(l,'#2b3034',fx,y+s*.71,fz,s*.34,.1,{seg:10});CY(l,'#7d8488',fx,y+s*.74,fz,s*.08,.1,{seg:6})}}
const bdVent=(l,x,y,z,r,h)=>{CY(l,BW.mtl,x,y+h/2,z,r,h,{seg:8});CY(l,BW.dk,x,y+h+.25,z,r*1.35,.5,{seg:8,top:.6})};
// solar panels in rows facing the camera
function bdSolar(l,x,y,z,nx,nz,pw,pd){for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const px=x+(i-(nx-1)/2)*(pw+.8),pz=z+(j-(nz-1)/2)*(pd+1.6);
 B(l,'#1f2f4a',px,y+1.2,pz,pw,.25,pd,{rx:.42});B(l,'#5f6a74',px,y+.5,pz-pd*.3,.4,1.2,.4)}}
// skylight strip: frame and glass
const bdSky=(l,x,y,z,sx,sz)=>{B(l,'#c6cacb',x,y+.25,z,sx+.8,.5,sz+.8);B(l,BW.gls2,x,y+.55,z,sx,.2,sz)};
// row of concrete barriers along x (ax 'x') or z
function bdJersey(l,x,z,n,ax){for(let i=0;i<n;i++){const px=ax==='x'?x+i*4.4:x,pz=ax==='x'?z:z+i*4.4,a=ax==='x'?[4,1.1,1.9]:[1.9,1.1,4],t=ax==='x'?[4,1.4,.9]:[.9,1.4,4];
 B(l,'#c9c5b8',px,.55,pz,...a);B(l,'#bdb8aa',px,1.8,pz,...t)}}
// sandbag wall: two staggered courses along x or z
function bdBags(l,x,z,len,ax,h){const n=Math.max(1,Math.round(len/2.6));for(let c=0;c<(h||2);c++)for(let i=0;i<n-(c%2);i++){const o=(i-(n-1)/2+(c%2)*.5)*2.6;
 B(l,(i+c)%3?KC.sb:'#9a8a5e',ax==='x'?x+o:x,.6+c*1.05,ax==='x'?z:z+o,ax==='x'?2.5:1.6,1.05,ax==='x'?1.6:2.5)}}
const bdDrums=(l,x,z,n,c)=>{for(let i=0;i<n;i++)CY(l,c||(i%2?'#3d6f8a':'#8a3d2f'),x+(i%3)*2.3,1.6+3.1*((i/3)|0)+1.4,z+((i/3)|0)*.4,1,2.8,{seg:8})};
const bdLamp=(l,x,z,h)=>{CY(l,BW.mtl2,x,h/2,z,.3,h,{seg:5});B(l,BW.dk,x,h,z+1,.9,.5,2.4);B(l,'#fff2c8',x,h-.3,z+1.4,.7,.1,1.4,{glow:1})};
// shipping container (ribbed), along x unless alongZ
function bdBox(l,c,x,y,z,alongZ){const L=14,W=5.6,H=5.8;B(l,c,x,y+H/2,z,alongZ?W:L,H,alongZ?L:W);
 const dc=mixC(c,'#000000',.28);for(let i=-2;i<=2;i++)B(l,dc,alongZ?x:x+i*2.6,y+H/2,alongZ?z+i*2.6:z,alongZ?W+.15:.35,H-.6,alongZ?.35:W+.15);B(l,mixC(c,'#ffffff',.12),x,y+H+.05,z,alongZ?W-.8:L-.8,.1,alongZ?L-.8:W-.8)}
// light utility vehicle facing +x (alongZ: facing +z)
function bdJeep(l,c,x,z,alongZ){const P=(a,b2)=>alongZ?[x-b2,z+a]:[x+a,z+b2],S=(sx,sz)=>alongZ?[sz,sx]:[sx,sz];
 let q=P(0,0);B(l,c,q[0],3.2,q[1],...(a=>[a[0],2.2,a[1]])(S(10,5.2)));q=P(-1.2,0);B(l,mixC(c,'#000000',.15),q[0],5.2,q[1],...(a=>[a[0],1.9,a[1]])(S(5.2,4.8)));
 q=P(1.6,0);B(l,KC.gl,q[0],5.1,q[1],...(a=>[a[0],1.5,a[1]])(S(.3,4.4)));
 for(const a of[-3.2,3.2])for(const s of[-1,1]){q=P(a,s*2.5);CY(l,'#1b1d1f',q[0],1.6,q[1],1.6,1.1,{seg:8,ax:alongZ?'x':'z'})}}
// yellow-and-black hazard band along x on a front face
function bdHaz(l,x,y,z,len,h){B(l,BW.yel,x,y,z,len,h,.3);const n=Math.floor(len/2.2);for(let i=0;i<n;i++)B(l,'#1e2124',x-len/2+1.1+i*2.2,y,z+.12,.7,h*1.25,.12,{rz:.7})}
// windows: a dark glass band with mullions on a face looking towards +z
function bdWin(l,x,y,z,len,h,glow){B(l,'#d5d7d2',x,y,z-.05,len+1,h+1,.35);B(l,BW.gls,x,y,z+.1,len,h,.3);if(glow)B(l,KC.win,x,y-h*.3,z+.2,len-.6,.35,.1,{glow:1});
 for(let k=1,n=Math.max(2,Math.round(len/4));k<n;k++)B(l,'#d5d7d2',x-len/2+k*len/n,y,z+.25,.35,h,.12)}

/* Operations HQ: an armoured octagonal command block with sloped walls, a team-coloured upper tier and glass ops
   room, a lattice comms mast with dishes, a helipad wing and a guarded entrance */
BLD.cc=(b,u,p)=>{
 const C0=[-8,-4];LF(b,BW.con,oct(C0[0],C0[1],32,30,10),1.7,oct(C0[0],C0[1],29.5,27.5,9),16);
 LF(b,p.d,oct(C0[0],C0[1],29.95,27.95,9.15),13.6,oct(C0[0],C0[1],29.75,27.75,9.05),16.05);
 LF(b,BW.rf2,oct(C0[0],C0[1],29,27,8.7),16,oct(C0[0],C0[1],29,27,8.7),16.5);
 const a=Math.atan2(2.5,14.3);B(b,BW.gls,-8,9,25.45,40,2.8,.4,{rx:-a});B(b,KC.win,-8,7.9,25.7,38,.4,.2,{rx:-a,glow:1});
 for(const s of[-1,1])B(b,BW.gls,-8+s*30.4,9,-4,.4,2.8,34,{rz:s*a});
 for(const s of[-1,1])for(let i=0;i<5;i++)B(b,BW.cnd,-8+s*31.1,4.2,-20+i*8,1.6,5,1.2,{rz:s*a});
 // upper tier and ops room
 LF(b,p.m,oct(-12,-8,18,15,6),16.4,oct(-12,-8,16.5,13.5,5.4),26);LF(b,BW.wh,oct(-12,-8,16.6,13.6,5.45),25.6,oct(-12,-8,16.6,13.6,5.45),26.3);
 LF(b,BW.gls,oct(-12,-8,13.6,10.6,4.4),26.3,oct(-12,-8,15.2,12.2,5),30.6);for(let i=0;i<8;i++){const q=oct(-12,-8,15.25,12.25,5)[i];B(b,'#d5d7d2',q[0],28.45,q[1],.5,4.3,.5)}
 LF(b,'#d9dbd6',oct(-12,-8,15.8,12.8,5.2),30.6,oct(-12,-8,14.4,11.4,4.6),32);bdHvac(b,-20,32,-12,2.6);bdVent(b,-19,32,-3,.8,2);
 B(b,KC.win,-12,27.2,3.35,22,.35,.2,{glow:1,rx:.35});
 // comms mast and dishes
 bdMast(b,'#59626a',-24,-22,16.5,30,5,1.4,6);bdDish(b,-21.2,31,-22,4,0,.2);bdDish(b,-24,25,-19.2,3.4,-PI/2,.15);CY(b,KC.mt,-24,46.6,-22,.25,2.2,{seg:4});
 for(const dx of[-1.6,1.6])CY(b,'#cfd4d6',-24+dx,42,-22,.12,10,{seg:4});
 // roof plant on the lower tier
 bdHvac(b,13,16.5,-20,3.6);bdHvac(b,13,16.5,-8,3.6,1);bdVent(b,-32,16.5,12,.9,2.4);bdVent(b,-27,16.5,15,.7,1.8);bdDish(b,13,17.8,10,2.6,-PI/2,.55);bdSky(b,-26,16.5,-22,6,4);
 B(b,BW.mtl2,-36,17.4,-12,4,1.8,5);
 // entrance: vestibule, canopy, sign band, T-walls
 B(b,BW.con,-8,5.4,28.4,17,7.4,6);B(b,KC.door,-8,4.9,31.45,8,6,.3);B(b,p.m,-8,8.5,31.5,12,1.3,.3);B(b,'#d9dbd6',-8,9.7,31.4,22,.8,9.5);
 for(const s of[-1,1])CY(b,BW.mtl2,-8+s*10,5.3,35.2,.35,8,{seg:6});
 for(const x of[-25,9]){B(b,BW.con,x,4.6,38,5,5.8,5);B(b,BW.gls,x,5.6,40.55,4,1.6,.2);B(b,p.d,x,7.8,38,6,.6,6)}bdBags(b,-25,33,6,'x',1);bdBags(b,9,33,6,'x',1);
 // helipad wing
 B(b,BW.con2,36,5,14,20,6.6,40);B(b,BW.rf2,36,8.55,14,20.4,.5,40.4);B(b,p.d,36,7.6,34.25,20,.8,.3);bdWin(b,36,5,34.25,16,2,1);
 CY(b,p.m,36,8.9,16,9.2,.2,{seg:20});CY(b,'#3d4347',36,9.05,16,8,.2,{seg:20});for(const dx of[-2.6,2.6])B(b,BW.wh,36+dx,9.2,16,1.3,.06,7.2);B(b,BW.wh,36,9.2,16,5.2,.06,1.3);
 for(let i=0;i<8;i++){const t=i*PI/4;B(b,KC.teal,36+Math.cos(t)*8.6,9.15,16+Math.sin(t)*8.6,.8,.5,.8,{glow:1})}
 bdHvac(b,36,8.8,-1,2.6);
 // ground: barriers, parked vehicles, flagpoles
 bdJersey(b,-44,44,4,'x');bdJersey(b,10,44,4,'x');bdJeep(b,'#5e6a55',24,40);bdJeep(b,'#5e6a55',-42,22,1);
 for(const x of[-38,-31])CY(b,KC.wh,x,12.5,40,.3,24,{seg:5});
 B(b,KC.red,-24,47.4,-22,1.4,1.4,1.4,{glow:1});
 CY(u,BW.mtl2,0,1,0,1.3,2,{seg:8});B(u,'#dfe3e5',0,4.4,0,12,4.6,.8,{rx:-.3});B(u,BW.dk,0,4.4,.45,11,3.8,.25,{rx:-.3});return[-6,32,-5]};

/* Microreactor: one hyperbolic cooling tower, a white containment dome, a turbine hall with a team roof,
   a pipe rack and a transformer yard */
BLD.pp=(b,u,p)=>{
 bdLathe(b,'#cfccc2',[[12.2,1.7],[10.8,7],[8.6,15],[7.9,21],[8.5,26.6],[7.7,26.6],[7.1,21],[7.8,15],[10,7],[11.4,1.7]],-12,0,-10,18);
 bdLathe(b,p.m,[[8.12,22.6],[8.32,24.8]],-12,0,-10,18);bdLathe(b,'#2f3336',[[12.25,1.7],[11.95,3.6]],-12,0,-10,18);CY(b,'#303437',-12,19,-10,7.4,.3,{seg:16});
 for(let i=0;i<9;i++){const t=i*TAU/9;B(b,BW.cnd,-12+Math.cos(t)*12,2.6,-10+Math.sin(t)*12,1,1.9,1)}
 // containment
 CY(b,'#d9d9d3',13,6.2,-10,10,9,{seg:20});bdLathe(b,'#e9e9e3',[[10,0],[9.66,2.2],[8.66,4.25],[7.07,6],[5,7.36],[2.6,8.2],[0,8.5]],13,10.7,-10,20);
 CY(b,p.m,13,9.9,-10,10.15,1.4,{seg:20});CY(b,KC.teal,13,4.6,-10,10.2,.5,{seg:20,glow:1});CY(b,BW.mtl,13,19.6,-10,2.2,.8,{seg:10});
 B(b,BW.dk,13,5,0.05,4,6,.6);bdHaz(b,13,8.6,.2,6,.8);
 // pipe rack between the plant and the hall
 for(const y of[4.6,6.8])CY(b,'#a9aeb1',-2,y,3.4,.9,46,{ax:'x',seg:8});for(let x=-22;x<=18;x+=10)B(b,BW.mtl2,x,3.9,3.4,.6,4.4,3),B(b,BW.mtl2,x,6,3.4,.6,.5,3.4);
 CY(b,'#a9aeb1',6,6,-1,1.2,6,{ax:'z',seg:8});CY(b,'#a9aeb1',-12,4.4,1.2,1,4,{ax:'z',seg:8});
 // turbine hall
 B(b,BW.con,-4,7.6,15,44,11.8,14);PR(b,p.m,-4,13.5,15,45,3.6,15.2);B(b,BW.dk,-4,17.1,15,32,.9,1.8);for(const x of[-18,-6,6])bdVent(b,x,15.2,10.6,.7,1.6);
 for(let x=-24;x<=16;x+=8)B(b,BW.con2,x,7.6,22.2,1,11.8,.6);bdWin(b,-1,9.6,22.2,26,2.4,1);B(b,KC.door,-19,5,22.2,5.6,6.6,.5);bdHaz(b,-19,8.8,22.4,6.6,.7);
 // transformers and pylon
 for(const z of[10,21]){B(b,'#6c757a',27,4.2,z,6,5,6);for(let k=-2;k<=2;k++)B(b,'#596166',30.3,4.2,z+k*1.2,.6,4.4,.35);for(const dz of[-1.8,0,1.8])CY(b,'#cbb79a',26,8,z+dz,.45,2.6,{seg:6})}
 bdMast(b,'#646c71',25,-24,1.7,19,4,1.2,5);for(const s of[-1,1])B(b,'#646c71',25,20.6,-24,9,.4,.4),CY(b,'#cbb79a',25+s*4.2,19.6,-24,.35,1.6,{seg:5})};

/* Vehicle Plant: a long north-light assembly hall (saw-tooth roof with glazing), a tall paint-and-press tower with
   a chimney, roof fans, a side gantry yard with a cooling unit, and a striped vehicle apron */
BLD.wf=(b,u,p)=>{
 // hall walls and roof
 B(b,BW.con,-4,12.6,-8,80,22,64);B(b,BW.con2,-4,1.9+.6,-8,80.6,1.2,64.6);
 for(let i=0;i<5;i++){const z0=-27.4+i*12.8,a=Math.atan2(5,12.8);B(b,i%2?BW.rf2:'#71787d',-4,26.1,z0-6.4,80,.6,Math.hypot(12.8,5),{rx:-a});
  B(b,BW.gls2,-4,26.1,z0,79,5,.4);B(b,'#bfe6f2',-4,27.4,z0+.25,78,.5,.1,{glow:1});for(let x=-40;x<=32;x+=9)B(b,'#596166',x,26.1,z0+.3,.5,5,.3)}
 B(b,BW.rf2,-4,23.9,-8,80.8,.8,64.8);for(let i=0;i<5;i++)for(const x of i%2?[-22,14]:[-34,2,30]){const z0=-27.4+i*12.8,a=Math.atan2(5,12.8),f=.45;CY(b,'#a7adb0',x,23.6+5*f+.5,z0-12.8*(1-f),2.2,1.2,{seg:10,rx:-a});CY(b,'#2b3034',x,23.6+5*f+1.15,z0-12.8*(1-f)+.25,1.7,.2,{seg:10,rx:-a})}
 // team band and front portal
 B(b,p.m,-4,21.4,24.3,80.4,3,.5);B(b,p.d,-4,23.4,24.4,80.4,1,.5);for(let x=-40;x<=32;x+=12)if(Math.abs(x)>24)B(b,BW.con2,x,12,24.4,1.4,19,1);
 for(const s of[-1,1]){B(b,BW.yel,s*23,10.5,24.6,2.4,19,1);B(b,KC.gun,s*23,14,24.9,2.6,3,.8);B(b,KC.gun,s*23,6,24.9,2.6,3,.8)}
 B(b,BW.mtl2,0,20.6,25.2,48,1.4,2);B(b,KC.door,0,10.5,24.3,42,19,.8);for(let i=0;i<5;i++)B(b,KC.mt,0,3+i*4,24.9,42,.5,.4);
 for(const x of[-34,30])bdWin(b,x,15,24.5,10,3,1);
 // paint and press tower with chimney
 B(b,BW.con2,-32,22,-30,20,40,20);B(b,p.m,-32,38,-19.8,20.2,3,.5);B(b,BW.rf2,-32,42.3,-30,20.6,.8,20.6);bdHvac(b,-36,42.7,-34,3);bdWin(b,-32,30,-19.8,14,2.4,1);
 CY(b,'#7a7f82',-25.5,42,-35.5,2.6,22,{seg:10,top:.85});CY(b,'#b54636',-25.5,50.6,-35.5,2.35,1.4,{seg:10});CY(b,KC.gun,-25.5,51.6,-35.5,2,.6,{seg:10});
 // side yard: gantry, parts racks, cooling unit (steam)
 B(b,BW.cnd,41,1.9,-6,12,.6,60);for(const z of[-30,-4,20]){B(b,BW.yel,45.5,9.5,z,1.6,15.4,1.6);B(b,BW.yel,37,9.5,z,1.6,15.4,1.6)}B(b,BW.yel,45.5,17.6,-5,1.6,1.4,54);B(b,BW.yel,37,17.6,-5,1.6,1.4,54);
 B(b,'#d49a20',41.2,17.4,6,10,1.6,2.4);B(b,BW.dk,41.2,13,6,.4,8,.4);B(b,BW.mtl2,41.2,8.4,6,3.6,1.2,3.6);
 for(const z of[-16,-10])B(b,BW.mtl2,41,3.6,z,6,3,4),B(b,'#5c6a55',41,6.4,z,5,2.4,3.4);
 B(b,'#8a9095',38,6,-30,8,8.6,8);CY(b,'#2b3034',38,10.4,-30,3,.2,{seg:12});CY(b,BW.mtl,38,10.6,-30,3.4,.6,{seg:12,top:.9});
 // apron: hazard edge and lane arrows
 B(b,'#6a6f72',0,1.75,36,48,.1,20);for(const s of[-1,1])bdHaz(b,s*25,1.9,36,20,.25);for(let i=0;i<3;i++)for(const s of[-1,1])B(b,BW.yel,s*1.6,1.85,31+i*5.6,4.4,.08,.9,{ry:s*.75});
 bdLamp(b,-28,44,11);bdLamp(b,28,44,11)};

/* Logistics Hub: barrel-roofed warehouse with three loading docks, a container yard under a straddle crane,
   a fuel tank and a forklift */
BLD.sc=(b,u,p)=>{
 const X=-14,Z=-2,L=64,S=38;B(b,BW.con,X,8.2,Z,L,13,S);ARC(b,BW.rf,X,14.7,Z,L+1,7,S+1.2);
 for(let i=0;i<9;i++)ARC(b,BW.rf2,X-L/2+4+i*7.5,14.75,Z,.6,7.15,S+1.4);ARC(b,p.m,X,14.8,Z,L*.92,7.2,10);
 for(const x of[-38,-20,-2])bdSky(b,x,14.7+arcY(7,S+1.2,9),Z+9,5,3);
 B(b,p.d,X,14,Z+S/2+.3,L,1.4,.4);B(b,'#7b776a',X,2.4,Z+S/2+3.6,L,1.4,7);
 // docks
 B(b,KC.door,-12,7.5,17.2,24,13,.6);B(b,p.m,-12,15.5,17.3,27,2,.6);for(const x of[-38,10]){B(b,KC.door,x,5.6,17.25,9,8,.5);B(b,'#1b1d1f',x,5.6,17.5,10.6,9.4,.3);B(b,'#d9dbd6',x,11,19.5,12,.6,5)}
 for(const x of[-26,2])for(const s of[-1,1])CY(b,BW.yel,x+s*1.4,2.6,22.5,.5,2,{seg:6});
 // container yard and straddle crane
 const CC=['#b5532f','#3f6d8c','#5d7a3e','#a88a2e',p.m,'#8a3d3d'];let k=0;for(const[x,z,lv]of[[30,-22,0],[30,-15.6,0],[30,-22,1],[30,-9.2,0],[30,-2.8,0],[30,-9.2,1],[30,3.6,0],[30,3.6,1]]){bdBox(b,CC[k%6],x,1.7+lv*5.9,z);k++}
 for(const x of[22,38])for(const z of[-27,8]){B(b,BW.yel,x,9,z,1.4,15,1.4)}for(const z of[-27,8])B(b,BW.yel,30,16.8,z,18,1.6,1.6);B(b,BW.yel,22,16.8,-9.5,1.4,1.2,36);B(b,BW.yel,38,16.8,-9.5,1.4,1.2,36);
 B(b,'#cf9820',30,17.6,-3,5,2,4);B(b,BW.dk,30,15.2,-3,.4,3.4,.4);
 // fuel tank, forklift, pallets
 CY(b,'#dfe1dc',38,6.2,22,5,9,{seg:14});CY(b,p.m,38,9.4,22,5.1,1,{seg:14});B(b,BW.mtl2,38,1.9,22,12,.4,12);bdLadder(b,43.2,1.7,22,9);
 B(b,BW.yel,-30,3,27,5,2.6,3.2);B(b,'#2a2e31',-28,6,27,.4,6,3);B(b,BW.dk,-31.2,5.2,27,2.4,.3,3);
 for(const x of[-44,-40])B(b,KC.cr2,x,2.6,26,3.4,1.6,3.4),B(b,KC.cr,x,4.4,26,3,2,3)};
// chain-link fence between two points: kerb, posts, rails, wire on top
function bdFence(l,x0,z0,x1,z1){const ax=Math.abs(x1-x0)>Math.abs(z1-z0),L=ax?Math.abs(x1-x0):Math.abs(z1-z0),cx=(x0+x1)/2,cz=(z0+z1)/2,n=Math.max(1,Math.round(L/5.5));
 B(l,'#bdb8aa',cx,2.1,cz,ax?L:.8,.8,ax?.8:L);for(const y of[4.2,6.4])B(l,'#7d858a',cx,y,cz,ax?L:.22,.22,ax?.22:L);B(l,'#5d6468',cx,5.3,cz,ax?L:.06,2.2,ax?.06:L);B(l,'#30363a',cx,7.1,cz,ax?L:.14,.14,ax?.14:L);
 for(let i=0;i<=n;i++){const t=i/n;B(l,'#6b7378',x0+(x1-x0)*t,4.5,z0+(z1-z0)*t,.45,5.6,.45)}}
// lying tyre (cheaper than a torus)
const bdTyre=(l,x,y,z,r)=>{CY(l,'#1d1f21',x,y,z,r*1.15,r*.38,{seg:10});CY(l,'#3a3e42',x,y+.02,z,r*.55,r*.4,{seg:8})};
const bdLadder=(l,x,y,z,h)=>{for(const dz of[-.7,.7])B(l,BW.mtl2,x,y+h/2,z+dz,.2,h,.2);for(let i=1;i<h/1.2;i++)B(l,BW.mtl2,x,y+i*1.2,z,.15,.15,1.4)};

/* Training Center: a two-storey barracks with a pitched team roof and dormers, a mess wing, an obstacle course,
   a watchtower and a sandbagged range */
BLD.bk=(b,u,p)=>{
 B(b,BW.con,-4,6.6,-5,44,9.8,34);PR(b,p.m,-4,11.5,-5,45.6,6.4,35.6);B(b,p.d,-4,17.95,-5,45.8,.5,1.2);
 for(const x of[-18,-4,10])B(b,BW.wh,x,13.4,10.9,3.4,2.2,2.6),PR(b,p.d,x,14.5,10.9,3.4,1.4,4,{ry:PI/2});
 for(const x of[-21,-12,6,15])B(b,BW.gls,x,8,12.15,4,2.4,.3),B(b,BW.gls,x,4.4,12.15,4,2,.3);
 B(b,BW.con2,-2,9.6,13.6,12,.6,3.6);for(const s of[-1,1])CY(b,BW.mtl2,-2+s*5.4,5.6,15,.3,7.6,{seg:5});B(b,KC.door,-2,5,12.2,8,8.5,.6);
 // mess wing at the back right
 B(b,BW.con2,23,5.2,-14,14,7,22);PR(b,BW.sl,23,8.7,-14,22.8,4,14.6,{ry:PI/2});bdVent(b,24,10,-20,.6,2.4);
 // watchtower
 for(const[dx,dz]of[[-2.4,-2.4],[2.4,-2.4],[-2.4,2.4],[2.4,2.4]])B(b,BW.wd,-25+dx,9,-24+dz,.8,16,.8);B(b,BW.wd,-25,16.8,-24,7.6,.6,7.6);
 for(const s of[-1,1])B(b,BW.wd,-25,18.4,-24+s*3.6,7.4,2.6,.4),B(b,BW.wd,-25+s*3.6,18.4,-24,.4,2.6,7.4);PR(b,BW.olv,-25,21.2,-24,9,2.6,9);
 // obstacle course on the front yard
 B(b,'#7d7556',4,1.75,22,44,.1,12);for(const x of[-18,-6])B(b,BW.wd,x,3.6,22,.8,3.6,6);
 for(const s of[-1,1])B(b,BW.wd,7+s*3,5,23,.5,7.6,.5,{rz:s*.35});B(b,BW.wd,7,8.4,23,1,.5,.5);for(let i=0;i<4;i++)B(b,'#c7b98f',7,4+i*1.1,23.2,4.8-i*1.1,.18,.1);
 for(let i=0;i<4;i++)for(const s of[-1,1])bdTyre(b,13+i*3.2,2.3,22+s*2.4,1.2);
 // range: sandbags and targets
 bdBags(b,-24,21,8,'z',2);
 // perimeter fence with a gate, guard post and lifting barrier (the arm is in LIFE)
 bdFence(b,-30.5,-30.5,30.5,-30.5);bdFence(b,-30.5,-30.5,-30.5,30.5);bdFence(b,30.5,-30.5,30.5,30.5);bdFence(b,-30.5,30.5,-10,30.5);bdFence(b,6,30.5,30.5,30.5);
 B(b,BW.con,-14.5,4.6,26.6,5,5.8,5);B(b,BW.gls,-14.5,5.6,29.15,4,2,.2);B(b,BW.gls,-11.95,5.6,26.6,.2,2,3.6);B(b,p.m,-14.5,7.8,26.6,6.4,.7,6.4);B(b,BW.wh,-14.5,8.3,26.6,6,.3,6);
 CY(b,BW.yel,-9.2,2.6,31.2,.8,2.2,{seg:8});B(b,BW.dk,6.6,2.6,31.2,.8,2,.8); CY(b,KC.wh,26,15,22,.5,28,{seg:5});bdLamp(b,30,-30,10)};

/* Drone Airfield: arched hangar facing the runway (new aircraft roll straight out onto the tarmac), a control tower
   with a slanted glass cab, the runway with threshold stripes, a painted pad in front of the hangar, windsock,
   fuel bowser and radome */
BLD.af=(b,u,p)=>{
 B(b,'#474b4e',0,1.5,10,90,1.2,56);/* v9.4: two marked fighter stands, one per fighter */for(const x of[-21.5,21.5]){for(const z of[.4,27.6])B(b,BW.yel,x,2.2,z,38,.2,.8);for(const dx of[-18.6,18.6])B(b,BW.yel,x+dx,2.2,14,.8,.2,27.2);B(b,KC.wh,x+15,2.22,14,1.2,.2,8);CY(b,'#3b3f42',x-4,2.18,14,6,.08,{seg:16})}
 for(const s of[-1,1]){B(b,BW.yel,0,2.2,10+s*25,86,.2,1.2);for(let i=0;i<5;i++)if(!(s<0&&i===1))B(b,KC.teal,-38+i*19,2.6,10+s*27,1.4,1,1.4,{glow:1})}
 for(let i=0;i<6;i++)B(b,KC.wh,40,2.2,-2+i*4.8,5,.2,2.2);for(let i=0;i<6;i++)B(b,KC.wh,-40.5,2.2,-2+i*4.8,5,.2,2.2);
 CY(b,KC.wh,-24,2.15,-6,6.2,.08,{seg:20});CY(b,'#474b4e',-24,2.18,-6,5.4,.08,{seg:20});for(const dx of[-1.8,1.8])B(b,KC.wh,-24+dx,2.24,-6,.9,.06,5);B(b,KC.wh,-24,2.24,-6,3.6,.06,.9);
 // hangar: door on the runway side
 B(b,BW.cnd,-24,2.3,-32,34,1.2,31);ARC(b,BW.rf,-24,2.6,-32,30,16,32,{ry:PI/2});for(let i=0;i<6;i++)ARC(b,BW.rf2,-24,2.62,-45+i*5.2,.7,16.25,32.6,{ry:PI/2});
 ARC(b,p.m,-24,2.7,-32,30.4,16.3,9,{ry:PI/2});B(b,KC.door,-24,7,-16.75,20,11,.6);B(b,p.d,-24,13.3,-16.6,22,1.4,.6);for(const s of[-1,1])B(b,BW.yel,-24+s*10.6,7,-16.5,1,11,.8);
 // control tower
 CY(b,BW.con,34,14,-32,4.6,26,{seg:8,top:.82});CY(b,p.m,34,27.2,-32,4.4,.8,{seg:8});CY(b,BW.gls,34,30,-32,5.6,4.8,{seg:8,top:1.28});
 CY(b,'#d9dbd6',34,33.1,-32,7.6,1.4,{seg:8,top:.8});bdDish(b,32,35,-30,1.8,0,.6);CY(b,KC.mt,34,37,-32,.5,7,{seg:5});B(b,KC.red,34,40.8,-32,1.4,1.4,1.4,{glow:1});
 B(b,BW.con2,34,4.6,-24,10,5.8,6);B(b,KC.door,34,3.8,-20.9,3,4,.3);
 // windsock, fuel bowser, radome
 CY(b,KC.wh,44,7,-44,.25,12,{seg:4});CY(b,'#ff8a2a',41.6,12.4,-44,1,4.6,{ax:'x',seg:8,top:.55});
 B(b,BW.mtl2,12,3.6,-28,10,2.6,4.4);CY(b,'#dfe1dc',11,5.6,-28,2.2,7,{ax:'x',seg:10});B(b,'#5e6a55',17.6,5.4,-28,3,3.6,4.2);for(const x of[8,15])for(const s of[-1,1])CY(b,'#1b1d1f',x,1.9+.6,-28+s*2.3,1.3,.9,{ax:'z',seg:8});
 CY(b,BW.cnd,-1,3,-40,3.6,2.4,{seg:10});ICO(b,BW.wh,-1,7,-40,3.8,3.8,3.8);bdLamp(b,4,-46,10)};

/* Research Lab: a white podium with a louvred glass front and a planted roof terrace, a skewed upper laboratory
   with solar panels, a tall glass atrium carrying the scanning dish (the turret), cryo tanks and a lattice mast */
BLD.tc=(b,u,p)=>{
 B(b,BW.wh,-6,7.6,-2,42,11.8,40);B(b,BW.gls,-6,7.6,18.2,40,9,.4);for(let i=0;i<12;i++)B(b,'#d4d8d9',-25+i*3.5,7.6,19,.6,11.4,1.4);
 B(b,p.m,-6,13.9,18.4,42.4,1,.8);B(b,'#d9dbd6',-6,13.7,-2,42.4,.4,40.4);for(const[x,z,w]of[[-19,13,12],[-3,13,10]]){B(b,'#d0d2cc',x,14.1,z,w+1,.5,7);B(b,'#6e8f55',x,14.4,z,w,.3,6)}
 for(const x of[-22,-14,-6,1])ICO(b,'#5d7f45',x,15.6,13,1.6,1.4,1.6);
 // skewed upper laboratory
 const r=-.22,cs=Math.cos(r),sn=Math.sin(r),at=(lx,lz)=>[-10+lx*cs+lz*sn,-8-lx*sn+lz*cs];
 B(b,'#eceeeb',-10,19,-8,32,10,24,{ry:r});let q=at(0,12.2);B(b,BW.gls,q[0],19.4,q[1],30,5.4,.4,{ry:r});q=at(0,12.45);B(b,KC.win,q[0],17.2,q[1],29,.35,.1,{ry:r,glow:1});
 B(b,p.m,-10,24.4,-8,32.4,.8,24.4,{ry:r});bdSolar(b,-12,24.8,-9,3,2,5.6,4);
 // glass atrium with the scanning dish
 bdLathe(b,BW.gls2,[[8,1.7],[8,22]],12,0,12,12);for(let i=0;i<12;i++){const t=i*TAU/12;B(b,'#d4d8d9',12+Math.cos(t)*8.1,11.8,12+Math.sin(t)*8.1,.5,20.4,.5)}
 CY(b,'#d9dbd6',12,22.4,12,8.6,.8,{seg:12});CY(b,p.m,12,23,12,7.6,.4,{seg:12});CY(b,BW.mtl2,12,23.6,12,2.2,1,{seg:8});
 // cryo tanks
 for(const[x,z]of[[22,-12],[26.6,-4],[22,4]]){CY(b,BW.wh,x,9.5,z,3.1,15.6,{seg:12});CY(b,p.m,x,13.2,z,3.2,1,{seg:12});ICO(b,BW.wh,x,17.3,z,3.1,1.6,3.1)}
 B(b,BW.mtl2,23.5,3.2,-4,8,1.4,22);CY(b,'#a9aeb1',17.4,6,-4,.7,20,{ax:'z',seg:6});
 // mast
 bdMast(b,'#59626a',18,-24,1.7,40,4,1.1,6.5);CY(b,KC.mt,18,43.6,-24,.25,4,{seg:4});B(b,KC.red,18,46.2,-24,1.6,1.6,1.6,{glow:1});
 B(b,KC.door,-20,4.6,18.5,6,6,.4);
 CY(u,'#e9ecee',0,4,0,5.5,1.2,{seg:12,rx:1.1,top:.4});CY(u,KC.mt,0,1.5,0,.7,3,{seg:5});B(u,BW.dk,-3.6,5.6,0,1,1,1);return[12,24,12]};

/* SOF Compound: a walled yard with a gate, a dark ops building under camouflage, an open-roofed kill house, a
   rappel tower, a firing range and a vehicle under netting */
BLD.sfc=(b,u,p)=>{const WL='#a39d8e';
 for(const[x,z,sx,sz]of[[0,-30.5,62,1.2],[-30.5,0,1.2,62],[30.5,0,1.2,62],[-18,30.5,25,1.2],[20,30.5,21,1.2]]){B(b,WL,x,3.7,z,sx,4,sz);B(b,'#4a4f52',x,6.1,z,sx,.6,sz)}
 for(const x of[-5,9])B(b,WL,x,4.6,30.5,2.4,5.8,2.4),B(b,p.m,x,7.7,30.5,2.6,.6,2.6);B(b,'#55595c',2,2.6,32,14,.4,.4);
 // ops building
 B(b,'#5c6458',-13,6.4,-15,30,9.4,22);B(b,'#454b4f',-13,11.3,-15,30.6,.6,22.6);for(const s of[-1,1])B(b,'#5c6458',-13,11.9,-15+s*11,30.6,1,.6),B(b,'#5c6458',-13+s*15,11.9,-15,.6,1,22.6);
 B(b,p.m,-13,10.1,-3.8,30.4,1,.3);B(b,KC.door,-6,4.8,-3.85,5,6,.3);for(const x of[-23,-16])B(b,BW.gls,x,7,-3.85,4,1.8,.3);
 PR(b,'#5d6345',-20,11.6,-17,14,2.4,14,{ry:.1});for(const[x,z]of[[-24,-20],[-17,-13],[-21,-12]])B(b,'#3f4632',x,12.6,z,3.4,.4,2.6,{ry:x*.3});
 bdHvac(b,-4,11.6,-21,2.4);CY(b,KC.mt,-1,17,-24,.2,11,{seg:4});CY(b,KC.mt,-3,15,-24,.2,7,{seg:4});bdBags(b,-8,-11,6,'x',1);
 // kill house: rooms without a roof
 const KH=(x,z,sx,sz)=>B(b,'#c4bda9',x,4.3,z,sx,5.2,sz);KH(-14,9,24,.8);KH(-14,23,10,.8);KH(-5,23,6,.8);KH(-26,16,.8,14);KH(-2,13,.8,8);KH(-2,21,.8,4);KH(-14,16,.8,8);KH(-20,16,6,.8);
 B(b,'#8f8a7b',-14,1.8,16,24,.1,14);
 // rappel tower
 for(const[x,z]of[[16,-26],[27,-26],[16,-15],[27,-15]])B(b,BW.wd,x,15,z,1.4,30,1.4);B(b,'#7a5a3a',21.5,30.5,-20.5,13.6,1.2,13.6);PR(b,'#5d6345',21.5,33,-20.5,15,3,15);
 for(let k=0;k<4;k++)for(const s of[-1,1])bdRod(b,BW.wd,[16,2+k*7,-15.5+s*0],[27,9+k*7,-15.5],.5);B(b,'#cdbb8c',24,16,-13.4,.5,29,.5);for(let k=0;k<4;k++)B(b,'#7a5a3a',16,6+k*6.5,-13.8,1.6,.5,.5);
 // firing range
 B(b,'#8f8a7b',21,1.8,6,16,.1,22);bdBags(b,14,6,18,'z',1);for(const z of[0,6,12])B(b,'#e9e1c9',27,4.6,z,.6,5,4),CY(b,KC.red,26.6,5.4,z,1.2,.3,{ax:'x',seg:10});B(b,'#7a6a4a',28.6,3.4,6,1.4,3.4,22);
 // vehicle under netting
 bdJeep(b,'#4f5a48',8,-19,1);PR(b,'#5d6345',8,1.7,-19,16,7.4,12,{ry:PI/2});for(const z of[-24,-17,-13])B(b,'#3f4632',8+(z%3),6.6,z,3,.3,2.4,{ry:z*.4});
 CY(b,KC.wh,27,14,25,.45,26,{seg:5})};

/* Space Command: operations block with a leaning glass front, a deep parabolic dish on a yoke, a radome on a hex
   base, a lattice antenna mast and a row of uplink dishes */
BLD.stc=(b,u,p)=>{
 B(b,BW.con,-22,7.4,18,40,11.4,30);B(b,BW.gls,-22,7.8,33.4,38,9,.5,{rx:-.22});B(b,p.m,-22,13.5,33.3,40.4,1.2,1.2);B(b,BW.rf2,-22,13.3,18,40.4,.5,30.4);
 B(b,BW.wh,-26,17.4,12,26,7.6,16);B(b,BW.gls,-26,17.6,20.15,24,3.6,.3);B(b,p.m,-26,21.4,12,26.4,.6,16.4);bdHvac(b,-32,21.7,9,2.6);bdHvac(b,-20,21.7,9,2.6);
 bdSolar(b,-8,13.6,22,2,2,5,3.6);B(b,KC.door,-12,4,33.9,7,6,.4);
 // dish
 const DX=16,DZ=-14,VY=30,a=.62,f=11,R=17,pr=[];for(let k=0;k<=7;k++){const r=R*k/7;pr.push([r,r*r/(4*f)])}const h=R*R/(4*f);
 CY(b,BW.cnd,DX,3.7,DZ,16,4,{seg:16});CY(b,p.m,DX,5.9,DZ,16.1,.6,{seg:16});CY(b,BW.mtl2,DX,15,DZ,3.4,20,{seg:10});B(b,BW.mtl2,DX,25.5,DZ,10,2,6);
 for(const s of[-1,1])B(b,BW.mtl2,DX+s*4.4,28,DZ-2,1.6,7,3.4);
 bdLathe(b,'#aab1b5',pr,DX,VY,DZ,20,{rx:a});bdLathe(b,'#eef1f2',pr.slice().reverse(),DX,VY,DZ,20,{rx:a});
 const W=(x,y,z)=>[DX+x,VY+y*Math.cos(a)-z*Math.sin(a),DZ+y*Math.sin(a)+z*Math.cos(a)],F=W(0,f,0);
 for(const[x,z]of[[R,0],[-R,0],[0,R],[0,-R]])bdRod(b,BW.mtl2,W(x*.97,h,z*.97),F,.5);CY(b,BW.dk,F[0],F[1],F[2],1.1,2.6,{seg:8,rx:a});B(b,KC.red,F[0],F[1]+1.5,F[2],1.4,1.4,1.4,{glow:1});
 // radome
 CY(b,BW.cnd,-26,3.7,-22,10,4,{seg:6});CY(b,p.m,-26,5.4,-22,10.1,.8,{seg:6});const rd=[];for(let k=-3;k<=6;k++){const t=k*PI/12;rd.push([11*Math.cos(t),11*Math.sin(t)])}rd.push([0,11]);
 bdLathe(b,'#eef1f2',rd,-26,13.2,-22,16);B(b,KC.teal,-26,6,-12.6,4,1,.4,{glow:1});
 // mast, uplink dishes, cable trays
 bdMast(b,'#59626a',39,39,1.7,52,6.4,1.5,6.5);for(const s_ of[-1,1])B(b,BW.mtl2,39+s_*2.6,1.9,39,1.4,.6,1.4),B(b,BW.mtl2,39,1.9,39+s_*2.6,1.4,.6,1.4);CY(b,KC.mt,39,56,39,.3,4.6,{seg:4});B(b,KC.red,39,58.6,39,1.6,1.6,1.6,{glow:1});for(const y of[22,36])bdDish(b,40.6,y,39,2.4,-PI/2,.3);
 CY(b,'#eef1f2',28,18,40,2.4,30,{seg:10});ICO(b,'#eef1f2',28,33.6,40,2.4,3.2,2.4);
 for(const z of[-40,-30])B(b,BW.cnd,42,2.4,z,7,1.4,7),bdDish(b,42,7,z,4.4,PI,.75),CY(b,BW.mtl2,42,4,z,.6,4,{seg:6});
 B(b,BW.mtl2,0,2.4,4,4,1,40);B(b,BW.mtl2,-12,2.4,-16,24,1,3)};

/* Repair Depot: a service pad under a bridge crane, a workshop with an arched roof, tool chests, tyre stacks,
   oil drums and a compressor */
BLD.rd=(b,u,p)=>{
 B(b,'#4a4f53',4,1.8,6,40,.4,40);B(b,'#5fd38a',4,2.1,6,14,.2,3,{glow:1});B(b,'#5fd38a',4,2.1,6,3,.2,14,{glow:1});for(const s of[-1,1])bdHaz(b,4,2.05,6+s*19.6,38,.15);
 for(const x of[-15,23])for(const z of[-13,25])B(b,BW.yel,x,10,z,2.2,17,2.2);for(const x of[-15,23])B(b,BW.yel,x,18.4,6,2.4,1.8,40);
 B(b,p.m,4,19.6,8,42,2.4,3);B(b,'#d49a20',6,18,8,5,1.6,4);CY(b,KC.mt,6,13,8,.3,8,{seg:4});B(b,BW.dk,6,8.6,8,1.6,1,1.6);for(const z of[-13,25])B(b,BW.dk,4,18.9,z,38,.6,.8);
 for(const[x,z]of[[-15,-2],[-15,14],[23,-2],[23,14]])B(b,'#fff2c8',x+(x<0?1.3:-1.3),16,z,.2,.6,3,{glow:1});
 // workshop
 B(b,BW.con,-20,5.4,-23,22,7.4,14);ARC(b,BW.rf,-20,9.1,-23,22.8,4,14.8);ARC(b,p.m,-20,9.15,-23,23,4.1,4);B(b,KC.door,-20,4.6,-15.8,10,5.6,.4);B(b,'#ffc66e',-20,4.3,-15.95,9,4.6,.1,{glow:1});
 // tools, tyres, drums, compressor
 for(const z of[-6,-1])B(b,'#b8332b',-26,3.2,z,3,3,4),B(b,BW.dk,-26,4.8,z,3.1,.2,4.1);
 for(const[x,z,n]of[[-27,8,4],[-23,10,3],[-27,13,2]])for(let k=0;k<n;k++)bdTyre(b,x,2.3+k*1.05,z,1.6);
 bdDrums(b,-29,20,5);B(b,'#3f6d8c',27,3.6,-23,6,3.8,4);CY(b,BW.wh,27,4.4,-18,1.6,7,{ax:'x',seg:10});bdLamp(b,-29,28,10)};

/* Rocket Battery: launcher turret on a hardstand inside an earth berm with sandbags, ammunition and a generator */
BLD.rl=(b,u,p)=>{
 LF(b,'#8b7d5a',oct(0,0,30,30,11),1.7,oct(0,0,25,25,9),5.4);LF(b,'#9a8c66',oct(0,0,25,25,9),5.4,oct(0,0,24,24,8.6),5.8);
 CY(b,BW.cnd,0,6,0,15,.6,{seg:14});CY(b,p.m,0,6.35,0,15.1,.15,{seg:14});
 for(const[x,z]of[[-19,-19],[19,-19],[-19,19]]){B(b,KC.cr2,x,7,z,5,2.4,3.6);B(b,KC.cr,x,9,z+.3,4.4,1.8,3.2)}
 B(b,BW.olv,19,7.8,19,6,3.6,4);CY(b,BW.dk,21,11,18,.5,3,{seg:6});
 B(b,'#8d8058',0,5.95,0,6,.2,6);
 CY(u,KC.mt,0,1.6,0,11,3.2,{seg:12});B(u,KC.mt,0,7,0,6,9,12);B(u,p.m,-2,13,0,26,11,18,{rz:.55});B(u,p.d,-2,13,0,8,11.4,18.4,{rz:.55});
 // eight launch tubes on the front face (rim, dark bore); RL_TUBE gives the same points to the firing code
 for(const[x,y,z]of RL_TUBE){B(u,'#b9bfc2',x-.1*Math.cos(.55),y-.1*Math.sin(.55),z,.5,3.8,3.8,{rz:.55});B(u,'#0b0c0d',x+.12*Math.cos(.55),y+.12*Math.sin(.55),z,.4,2.7,2.7,{rz:.55})}
 for(const z of[-8.4,8.4])B(u,p.d,-2+13*Math.cos(.55)-0*Math.sin(.55),13+13*Math.sin(.55),z,.6,11,.8,{rz:.55});B(u,KC.teal,-12,12,0,.3,2,3,{glow:1});return[0,6,0]};
// Rocket Battery tube mouths in the turret's frame, in firing order: top row left to right, then the bottom row
const RL_TUBE=(()=>{const c=Math.cos(.55),s=Math.sin(.55),o=[];for(const yl of[2.6,-2.6])for(const z of[-6.3,-2.1,2.1,6.3])o.push([-2+13*c-yl*s,13+13*s+yl*c,z]);return o})();

/* Shipyard: a flooded building dock under a Goliath gantry crane, quays with bollards and fenders, a pier, an
   office with a signal mast, a fabrication hall with an arched roof, a container stack and a harbour crane */
BLD.ny=(b,u,p)=>{
 B(b,'#2a4a56',0,1.9,6,32,.4,80);for(const s of[-1,1]){B(b,KC.cn2,s*18,2.6,6,4,3,82);for(let z=-30;z<=42;z+=9){CY(b,'#25292c',s*18.6,4.6,z,.7,1.2,{seg:6});B(b,'#1d1f21',s*15.85,2.4,z+4.5,.5,1.6,3)}}
 B(b,'#8a8478',0,1.4,66,22,2.6,38);for(let i=0;i<4;i++)for(const s of[-1,1])CY(b,KC.mt,s*9.5,-3,52+i*9,1.3,9,{seg:6});for(let i=0;i<3;i++)for(const s of[-1,1])CY(b,KC.gun,s*10,3.4,54+i*11,.9,1.8,{seg:6});
 // Goliath crane over the dock
 for(const s of[-1,1]){for(const z of[-6,24]){B(b,BW.yel,s*21,16,z,2.4,28,2.4);bdRod(b,BW.yel,[s*21,3,z-5],[s*21,24,z],1.2)}B(b,BW.yel,s*21,29,9,2.4,2.4,36);B(b,'#3a3f43',s*21,2.4,9,3.4,1.2,42)}
 for(const z of[-6,24]){B(b,BW.yel,0,30.4,z,46,3,3);B(b,p.m,0,30.4,z+1.6,44,2.4,.3)}B(b,'#cf9820',4,32.6,9,7,3,7);B(b,BW.gls,4,32.8,12.6,5,1.4,.2);
 for(const dx of[-1,1])CY(b,'#22262a',4+dx,25,9,.15,12,{seg:4});B(b,BW.dk,4,18.6,9,3,1.6,2);
 // office and signal mast
 B(b,BW.con,-30,9.6,-30,26,15.8,26);B(b,p.m,-30,16.4,-16.8,26.4,1.4,.4);B(b,BW.rf2,-30,17.8,-30,26.6,.6,26.6);B(b,p.m,-30,18.15,-30,18,.1,18);B(b,BW.wh,-30,18.22,-30,10,.06,1.4);bdWin(b,-30,11,-16.85,20,2.6,1);bdWin(b,-30,5.4,-16.85,20,2.2,0);
 bdHvac(b,-24,18.1,-34,2.6);bdMast(b,'#59626a',-36,-37,18.1,19,3,1,5);B(b,KC.red,-36,38.4,-37,1.4,1.4,1.4,{glow:1});
 // fabrication hall
 B(b,BW.con2,30,7.4,-30,26,11.4,26);ARC(b,BW.rf,30,13.1,-30,26.8,6,27,{ry:PI/2});for(let i=0;i<4;i++)ARC(b,BW.rf2,30,13.15,-40+i*6.6,.6,6.15,27.6,{ry:PI/2});
 ARC(b,p.m,30,13.2,-30,6,6.2,27.8,{ry:PI/2});B(b,KC.door,16.9,6.4,-30,.5,9,14);
 // container stack, harbour crane, lamps
 const CC=['#b5532f','#3f6d8c','#5d7a3e',p.m];let k=0;for(const[z,lv]of[[0,0],[0,1],[15,0],[15,1],[30,0]]){bdBox(b,CC[k%4],34,1.7+lv*5.9,z,1);k++}
 CY(b,BW.yel,42,4,-8,3,4.6,{seg:8});B(b,BW.yel,42,8,-8,4,4,5);bdRod(b,BW.yel,[42,9,-8],[22,34,-2],1.1);bdRod(b,BW.yel,[42,11,-8],[42,20,-8],.6);bdRod(b,'#22262a',[22,34,-2],[22,18,-2],.15);
 for(const z of[-44,40])bdLamp(b,-44,z,10)};
