/* ---------- 3D renderer ---------- */
const REN=new T3.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
REN.outputColorSpace=T3.SRGBColorSpace;REN.toneMapping=T3.ACESFilmicToneMapping;REN.toneMappingExposure=1.07;REN.shadowMap.enabled=true;
// shader error checks force the GPU driver to finish compiling before the game can go on: keep them for debugging only
REN.debug.checkShaderErrors=/[?&]debug\b/.test(location.search);REN.shadowMap.type=T3.PCFShadowMap;
const SC=new T3.Scene();SC.background=new T3.Color(0x0b1114);SC.fog=new T3.Fog(0x0b1114,2400,5600);
const CAMR=new T3.PerspectiveCamera(34,1,10,7000),PITCH=52*PI/180,TANF=Math.tan(17*PI/180);
const hudC=$('hud'),hx=hudC.getContext('2d');
SC.add(new T3.HemisphereLight(0xc2dbff,0x9c7a50,.56*PI));
const sun=new T3.DirectionalLight(0xffe4b8,1.62*PI);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.9;SC.add(sun);SC.add(sun.target);
const SUN=new T3.Vector3(-.8,.72,.28).normalize();
const _v=new T3.Vector3(),_c=new T3.Color(),_m=new T3.Matrix4(),_q=new T3.Quaternion(),_e=new T3.Euler(),_s=new T3.Vector3(),_p=new T3.Vector3(),_n=new T3.Matrix3();
let gfx=1,pr=1,emaDt=.016,slowT=0,autoG=true,QPR=2;
/* the camera looks down at 52 degrees (a little steeper far out) and sinks to 34 when zoomed right in, so units show their sides */
const camLow=()=>{const k=clamp((500-cam.d)/270,0,1);return k*k*(3-2*k)};
function camUpdate(){const sh=cam.sh>0?cam.sh*9:0,ox=(Math.random()-.5)*sh,oz=(Math.random()-.5)*sh;const P=PITCH+.2*clamp((cam.d-520)/1000,0,1)-18*PI/180*camLow(),r=cam.d*Math.cos(P);CAMR.position.set(cam.x+ox+r*Math.sin(cam.a),cam.d*Math.sin(P),cam.y+r*Math.cos(cam.a)+oz);CAMR.lookAt(cam.x+ox,0,cam.y+oz);CAMR.updateMatrixWorld();CAMR.matrixWorldInverse.copy(CAMR.matrixWorld).invert()}
function s2w(sx,sy,h){_v.set(sx/W*2-1,1-sy/H*2,.5).unproject(CAMR);const cp=CAMR.position,dx=_v.x-cp.x,dy=_v.y-cp.y,dz=_v.z-cp.z;if(dy>=-1e-6)return null;const t=((h||0)-cp.y)/dy;return{x:cp.x+dx*t,y:cp.z+dz*t}}
const _cv=new T3.Vector3();
function camZ(x,y,h){_cv.set(x,h,y).applyMatrix4(CAMR.matrixWorldInverse);return _cv.z}
// screen points for a ground segment a->b (heights relative to terrain), clipped to what is in front of the camera
function segS(ax,ay,bx,by,h){const ha=(h||0)+GH(ax,ay),hb=(h||0)+GH(bx,by),za=camZ(ax,ay,ha),zb=camZ(bx,by,hb),zn=-(CAMR.near*4+1);
 if(za>zn&&zb>zn)return null;let t0=0,t1=1;if(za>zn)t0=(za-zn)/(za-zb);if(zb>zn)t1=(za-zn)/(za-zb);
 const P=t=>w2sA(ax+(bx-ax)*t,ay+(by-ay)*t,ha+(hb-ha)*t);return[P(t0),P(t1)]}
function segLine(ax,ay,bx,by,h){const S=segS(ax,ay,bx,by,h);if(!S)return;hx.moveTo(S[0].x,S[0].y);hx.lineTo(S[1].x,S[1].y)}
function w2sA(x,y,h){_v.set(x,h||0,y).project(CAMR);return{x:(_v.x+1)/2*W,y:(1-_v.y)/2*H}}
function w2s(x,y,h){return w2sA(x,y,(h||0)+GH(x,y))}
function s2wT(sx,sy){let g=s2w(sx,sy,0);if(!g||!HMAX)return g;for(let k=0;k<5;k++){const g2=s2w(sx,sy,GH(clamp(g.x,0,WORLD),clamp(g.y,0,WORLD)));if(!g2)break;g=g2}return g}
const ppu=()=>H/(2*TANF*cam.d);
function altOf(e){if(e.xa!==undefined)return e.xa;if(e.cdA!==undefined)return e.cdA;return e.d.air?(e.d.sdr||e.d.lift)?(e.hov||Math.max(58,HMAX+38)):(e.type==='loiter'?Math.max(42,HMAX+26):Math.max(58,HMAX+38)):e.b?(e.d.ht||12)*.5+(e.bh||0):e.d.sub?2:e.d.nav?9:6+surfH(e)}

/* geometry kit */
const UB=new T3.BoxGeometry(1,1,1).toNonIndexed(),ICOG=new T3.IcosahedronGeometry(1,1),cyC={};
const cyG=(seg,top)=>cyC[seg+'|'+top]||(cyC[seg+'|'+top]=new T3.CylinderGeometry(top,1,1,seg).toNonIndexed());
const PRG=(()=>{const A0=[-.5,0,-.5],B0=[-.5,0,.5],C0=[-.5,1,0],A1=[.5,0,-.5],B1=[.5,0,.5],C1=[.5,1,0],f=[A0,B0,C0,A1,C1,B1,B0,B1,C1,B0,C1,C0,A0,C0,C1,A0,C1,A1];const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(f.flat()),3));g.computeVertexNormals();return g})();
const mkP=(geo,c,x,y,z,sx,sy,sz,o)=>{const q=Object.assign({geo,col:c,x,y,z,sx,sy,sz,rx:0,ry:0,rz:0},o);if(q.ax==='x')q.rz=PI/2;if(q.ax==='z')q.rx=PI/2;return q};
const B=(l,c,x,y,z,sx,sy,sz,o)=>l.push(mkP(UB,c,x,y,z,sx,sy,sz,o));
const CY=(l,c,x,y,z,r,h,o)=>{o=o||{};l.push(mkP(cyG(o.seg||8,o.top===undefined?1:o.top),c,x,y,z,r,h,r,o))};
const ICO=(l,c,x,y,z,sx,sy,sz,o)=>l.push(mkP(ICOG,c,x,y,z,sx,sy,sz,o));
const PR=(l,c,x,y,z,len,ht,wid,o)=>l.push(mkP(PRG,c,x,y,z,len,ht,wid,o));
function merge(ps){let n=0;for(const p of ps)n+=p.geo.attributes.position.count;const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let o=0;
 for(const p of ps){_e.set(p.rx,p.ry,p.rz);_q.setFromEuler(_e);_m.compose(_p.set(p.x,p.y,p.z),_q,_s.set(p.sx,p.sy,p.sz));_n.getNormalMatrix(_m);const gp=p.geo.attributes.position,gn=p.geo.attributes.normal;_c.set(p.col).convertSRGBToLinear();
  for(let i=0;i<gp.count;i++){_v.fromBufferAttribute(gp,i).applyMatrix4(_m);pos[o]=_v.x;pos[o+1]=_v.y;pos[o+2]=_v.z;_v.fromBufferAttribute(gn,i).applyMatrix3(_n).normalize();nor[o]=_v.x;nor[o+1]=_v.y;nor[o+2]=_v.z;col[o]=_c.r;col[o+1]=_c.g;col[o+2]=_c.b;o+=3}}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(pos,3));g.setAttribute('normal',new T3.BufferAttribute(nor,3));g.setAttribute('color',new T3.BufferAttribute(col,3));return g}
function build(list){const lit=[],glow=[],blur=[];for(const p of list)(p.blur?blur:p.glow?glow:lit).push(p);return{lit:lit.length?merge(lit):null,glow:glow.length?merge(glow):null,blur:blur.length?merge(blur):null}}
const MAT=new T3.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.72,metalness:.2}),MATG=new T3.MeshBasicMaterial({vertexColors:true}),MATB=new T3.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.34,depthWrite:false,side:T3.DoubleSide,forceSinglePass:true});
// one material per shader variant: three.js rebuilds shader settings whenever a shared material switches between plain,
// shadow-receiving and batched objects, so each kind gets its own copy
const MAT_RS=MAT.clone(),MAT_BAT=MAT.clone(),MATG_BAT=MATG.clone();
let torG=null;const TOR=(l,c,x,y,z,r,o)=>{if(!torG){torG=new T3.TorusGeometry(1,.16,6,28).toNonIndexed();torG.rotateX(PI/2)}l.push(mkP(torG,c,x,y,z,r,r,r,o))};
const PAL=[{m:'#4f80ba',d:'#2a4567',l:'#b9daff',h:'#647f9c',v:'#5c6a72',w:'#454f56'},{m:'#b84b3d',d:'#682520',l:'#ffc0b2',h:'#9b6052',v:'#6f625a',w:'#524842'},{m:'#4f9a52',d:'#24502a',l:'#c4f0bf',h:'#5f8a5f',v:'#5d6851',w:'#454e3d'},{m:'#8a5bb8',d:'#43285e',l:'#e3c8ff',h:'#7d6a96',v:'#665f70',w:'#4c4654'},{m:'#c77a2e',d:'#6a3a12',l:'#ffd9a8',h:'#9c7a52',v:'#71654f',w:'#544b3b'},{m:'#b9a23a',d:'#5e5016',l:'#fff2a8',h:'#968c5a',v:'#6c684f',w:'#504d3b'}];
const PAL0=PAL.map(o=>({...o})),PALCB=[PAL0[0],{m:'#e69f00',d:'#7a5200',l:'#ffe2a6',h:'#a8864a',v:'#6f6650',w:'#524a3a'},{m:'#e3e5e6',d:'#8a8f93',l:'#ffffff',h:'#b5b9bc',v:'#6c7074',w:'#4c5054'},PAL0[3],{m:'#cc79a7',d:'#6a3456',l:'#f6cfe4',h:'#9c7488',v:'#6c5d66',w:'#4f444b'},PAL0[5]];
const KC={tr:'#1a1c1e',mt:'#3c4349',gun:'#15171a',gl:'#22394a',wh:'#e9edef',cr:'#d9a23a',cr2:'#9a6c1b',cn:'#8f928d',cn2:'#565a5d',sb:'#a9996b',skin:'#d8ae8a',wall:'#bdb6a3',win:'#9be8ff',teal:'#6dffd8',red:'#ff4a3a',door:'#1b2023'};
for(const k in D){const d=D[k];const r=Math.max(d.range||0,d.w2&&d.w2.range||0);if(r>0&&!d.gar)d.sight=Math.max(d.sight||0,Math.min(14,Math.ceil(2*r/TS)))}
const HT={gh11:30,gh21:30,gh12:30,gh22:30,sfc:30,rdr:34,stc:50,cc:46,pp:28,sc:30,bk:24,wf:44,af:36,tc:46,gt:15,sam:17,ny:34,cb:16,rd:22,rl:30};for(const k in HT)D[k].ht=HT[k];


// warships are drawn about twice the length of a battle tank
const DCS_SLOT=[-17,-3];
const SHIPK={pb:2.1,ss:1.9,ffg:1.95,ddg:1.95,cg:1.95,dcs:1.95,lhd:2.1};
