/* particles */
const sprite=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T3.CanvasTexture(c)})();
const WIND={x:0,y:0},WA0=Math.random()*TAU;
function PS(max,add){const g=new T3.BufferGeometry(),pos=new Float32Array(max*3),col=new Float32Array(max*4),siz=new Float32Array(max);
 g.setAttribute('position',new T3.BufferAttribute(pos,3));g.setAttribute('aCol',new T3.BufferAttribute(col,4));g.setAttribute('aSize',new T3.BufferAttribute(siz,1));
 const mat=new T3.ShaderMaterial({uniforms:{map:{value:sprite},sc:{value:500}},transparent:true,depthWrite:false,blending:add?T3.AdditiveBlending:T3.NormalBlending,
  vertexShader:'attribute vec4 aCol;attribute float aSize;uniform float sc;varying vec4 vC;void main(){vC=aCol;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=aSize*sc/-mv.z;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform sampler2D map;varying vec4 vC;void main(){vec4 t=texture2D(map,gl_PointCoord);gl_FragColor=vec4(vC.rgb,vC.a*t.a);}'});
 const pts=new T3.Points(g,mat);pts.frustumCulled=false;pts.renderOrder=add?5:4;SC.add(pts);
 return{max,n:0,p:[],g,pos,col,siz,mat,
  add(x,y,z,vx,vy,vz,life,s0,s1,r,gg,b,a,grav){let q;if(this.n<max){q=this.p[this.n]||(this.p[this.n]={});this.n++}else q=this.p[(Math.random()*max)|0];q.x=x;q.y=y;q.z=z;q.vx=vx;q.vy=vy;q.vz=vz;q.l=life;q.t=0;q.s0=s0;q.s1=s1;q.r=r;q.g=gg;q.b=b;q.a=a;q.gr=grav||0},
  upd(dt){let i=0;while(i<this.n){const q=this.p[i];q.t+=dt;if(q.t>=q.l){this.n--;this.p[i]=this.p[this.n];this.p[this.n]=q;continue}q.vy-=q.gr*dt;if(!add&&!q.gr){const f=Math.min(1,q.t*1.2);q.x+=WIND.x*f*dt;q.z+=WIND.y*f*dt}q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.y<.5){q.y=.5;q.vy*=-.3}const k=q.t/q.l;
    pos[i*3]=q.x;pos[i*3+1]=q.y;pos[i*3+2]=q.z;col[i*4]=q.r;col[i*4+1]=q.g;col[i*4+2]=q.b;col[i*4+3]=q.a*(1-k)*(k<.1?k*10:1);siz[i]=q.s0+(q.s1-q.s0)*k;i++}
   g.setDrawRange(0,this.n);g.attributes.position.needsUpdate=g.attributes.aCol.needsUpdate=g.attributes.aSize.needsUpdate=true}}}
const psF=PS(1600,true),psS=PS(1800,false);
/* wakes: about 6 ships' worth of foam is shared by everything afloat on screen (n = how many made foam last frame), so a fleet
   doesn't use up the smoke budget or fill the screen with see-through sprites */
const FOAM={c:0,n:0};
const decals=[];let decI=0;{const m0=new T3.MeshBasicMaterial({map:sprite,color:0x0c0906,transparent:true,opacity:.62,depthWrite:false});for(let i=0;i<44;i++){const d=new T3.Mesh(quad(-.5,-.5,.5,.5,0),m0.clone());d.userData.t=0;d.visible=false;d.renderOrder=1;SC.add(d);decals.push(d)}}
const visAt=(x,y)=>x>=0&&y>=0&&x<WORLD&&y<WORLD&&vis[tile(y)*MW+tile(x)];
const R1=()=>Math.random()-.5;
const FXQ=()=>gfx?1:.55,nq=n=>Math.max(1,Math.round(n*FXQ()));
const nearCam=(x,y,k)=>hyp(x-cam.x,y-cam.y)<cam.d*(k||2.4);
const onWater=(x,y)=>x>=0&&y>=0&&x<WORLD&&y<WORLD&&WET[terr[tile(y)*MW+tile(x)]]&&terr[tile(y)*MW+tile(x)]!==5;
/* pooled flash lights: explosions and big guns light up ground and units */
const XL=[];for(let i=0;i<3;i++){const l=new T3.PointLight(0xffa050,0,1,2);SC.add(l);XL.push({l,t:1,lf:1,pk:0})}
const xlNow=s=>s.t>=s.lf?0:s.pk*(1-s.t/s.lf);
function fxLight(x,y,h,dist,pk,lf,col){if(!gfx||!nearCam(x,y,1.8))return;pk*=PI*dist*dist*.09;let b=XL[0];for(const q of XL)if(xlNow(q)<xlNow(b))b=q;if(xlNow(b)>pk*.6)return;b.l.position.set(x,h,y);b.l.distance=dist;b.l.color.setHex(col||0xff9a48);b.t=0;b.lf=lf;b.pk=pk;b.l.intensity=pk}
/* scorch marks fade out slowly */
const DEC_L=110;
/* pooled ground shockwave rings */
const shocks=[];{const gR=new T3.RingGeometry(.88,1,48);gR.rotateX(-PI/2);for(let i=0;i<18;i++){const m=new T3.Mesh(gR,new T3.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0,depthWrite:false,blending:T3.AdditiveBlending}));m.visible=false;m.renderOrder=3;SC.add(m);shocks.push({m,t:1,l:1,r:1})}}
let shockI=0;
function fxShock(x,y,h,r,col,life){const s=shocks[shockI++%shocks.length];s.m.position.set(x,(h||0)+.8,y);s.t=0;s.l=life||.42;s.r=r;s.m.material.color.setHex(col||0xffd9a0);s.m.visible=true}
/* rubble (buildings); vehicle and ship wrecks are in 18d-wrecks.js */
const RUB=[];let rubI=0;
{const box=new T3.BoxGeometry(1,1,1);
 const rG=[0x6e6c68,0x5e5c58,0x7a7873,0x4e4c48,0x3a3836].map(c=>new T3.MeshStandardMaterial({color:c,roughness:1}));
 for(let i=0;i<14;i++){const g=new T3.Group();const P=[];for(let k=0;k<18;k++){const m=new T3.Mesh(box,rG[k%rG.length]);m.castShadow=true;m.receiveShadow=true;g.add(m);P.push(m)}g.visible=false;SC.add(g);RUB.push({g,P,t:99,l:1})}}
function addRubble(b){const R=RUB[rubI++%RUB.length],w=b.d.w*TS,h=b.d.h*TS;R.t=0;R.l=45;R.x=b.x;R.y=b.y;R.fw=w;R.fh=h;R.smk=0;R.by=b.bh||0;R.g.position.set(b.x,R.by,b.y);R.g.rotation.set(0,0,0);
 R.P.forEach((m,k)=>{const big=k<2,sx=w*(big?.16+Math.random()*.1:.05+Math.random()*.09),sz=h*(big?.14+Math.random()*.1:.05+Math.random()*.09),sy=big?3+Math.random()*5:1.2+Math.random()*3.2;m.scale.set(sx,sy,sz);m.position.set(R1()*w*.85,sy*.35,R1()*h*.85);m.rotation.set(R1()*.5,Math.random()*3,R1()*.5)});R.g.visible=true}
/* flying debris chunks */
const CHK=[];let chkI=0,chkM=null;
{const N=170,mat=new T3.MeshStandardMaterial({roughness:.95,metalness:.05});chkM=new T3.InstancedMesh(new T3.BoxGeometry(1,1,1),mat,N);chkM.castShadow=true;chkM.frustumCulled=false;chkM.instanceMatrix.setUsage(T3.DynamicDrawUsage);
 const Z=new T3.Matrix4().makeScale(0,0,0),cc=new T3.Color();for(let i=0;i<N;i++){chkM.setMatrixAt(i,Z);chkM.setColorAt(i,cc.setHex(0x888888));CHK.push({on:false,q:new T3.Quaternion(),p:new T3.Vector3(),sc:new T3.Vector3(),ax:new T3.Vector3(),tq:new T3.Quaternion()})}SC.add(chkM)}
const CHKC=[0x4a4845,0x3e3c39,0x55524e,0x34322f,0x5e5b56,0x5a4636];
function addChunks(x,y,h0,spread,n,spd,sz,dark){if(!visAt(x,y)||!nearCam(x,y,2))return;const cc=new T3.Color();n=nq(n);
 for(let k=0;k<n;k++){const j=chkI++%CHK.length,c=CHK[j],a=Math.random()*TAU,v=spd*(.45+Math.random()*.75);c.on=true;c.x=x+Math.cos(a)*spread*Math.random();c.z=y+Math.sin(a)*spread*Math.random();c.y=GH(x,y)+h0*(.3+Math.random()*.7);
  c.vx=Math.cos(a)*v;c.vz=Math.sin(a)*v;c.vy=spd*(.8+Math.random()*1.1);c.s=sz*(.55+Math.random()*.9);c.sx=c.s*(.8+Math.random()*.6);c.sy=c.s*(.5+Math.random()*.5);c.sz=c.s*(.8+Math.random()*.6);c.t=0;c.l=4.5+Math.random()*2.5;c.gnd=false;
  c.q.setFromEuler(new T3.Euler(Math.random()*6,Math.random()*6,Math.random()*6));c.ax.set(R1(),R1(),R1()).normalize();c.w=4+Math.random()*8;
  chkM.setColorAt(j,cc.setHex(dark?(Math.random()<.5?0x2a2826:0x403c38):CHKC[(Math.random()*CHKC.length)|0]))}
 if(chkM.instanceColor)chkM.instanceColor.needsUpdate=true}
function updChunks(dt){if(!dt)return;const M=new T3.Matrix4(),Z=new T3.Matrix4().makeScale(0,0,0);let any=false;
 for(let i=0;i<CHK.length;i++){const c=CHK[i];if(!c.on)continue;any=true;c.t+=dt;if(c.t>=c.l){c.on=false;chkM.setMatrixAt(i,Z);continue}
  const half=c.sy*.5+GH(c.x,c.z);c.vy-=330*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;
  if(c.y<=half){if(onWater(c.x,c.z)){c.on=false;chkM.setMatrixAt(i,Z);if(visAt(c.x,c.z))psS.add(c.x,1,c.z,R1()*6,22,R1()*6,.5,2,6,.92,.96,1,.7,200);continue}
   c.y=half;if(c.vy<-38){c.vy*=-.32;c.vx*=.62;c.vz*=.62;c.w*=.6;if(Math.random()<.5)psS.add(c.x,1.5,c.z,R1()*6,5,R1()*6,.6,3,8,.62,.58,.5,.3)}else{c.vy=0;c.gnd=true;const f=Math.exp(-2.2*dt);c.vx*=f;c.vz*=f}}
  if(c.gnd){const sp=Math.hypot(c.vx,c.vz);if(sp>1.5){c.ax.set(c.vz,0,-c.vx).normalize();c.tq.setFromAxisAngle(c.ax,sp/Math.max(1,c.s*.5)*dt);c.q.premultiply(c.tq)}}
  else{c.tq.setFromAxisAngle(c.ax,c.w*dt);c.q.premultiply(c.tq)}
  const k=c.t>c.l-1.2?Math.max(0,(c.l-c.t)/1.2):1;c.p.set(c.x,c.gnd?c.y-(1-k)*c.sy:c.y,c.z);c.sc.set(c.sx*k,c.sy*k,c.sz*k);M.compose(c.p,c.q,c.sc);chkM.setMatrixAt(i,M)}
 if(any)chkM.instanceMatrix.needsUpdate=true}
/* falling aircraft */
const crashes=[],delayed=[];
/* v9.4: a dying unit's own model is kept for its death: aircraft spin down to the ground, soldiers fall */
const falls=[];
function keepModel(e){const g=e.m;if(!g||g.parent!==entRoot||!g.visible)return null;live.delete(e.id);e.m=null;g.userData.fall=1;return g}/* stays in entRoot (drawn by the batch) until its fall ends */
function fallsClear(){for(const f of falls)entRoot.remove(f.g);falls.length=0;for(const c of crashes)if(c.g)entRoot.remove(c.g)}
function addCrash(e){const g=keepModel(e);crashes.push({x:e.x,y:e.y,h:altOf(e),vx:Math.cos(e.ang)*(e.d.spd||80)*.55,vy:Math.sin(e.ang)*(e.d.spd||80)*.55,vh:0,r:e.r,t:0,sp:0,g,a:e.ang,sd:Math.random()<.5?-1:1})}
function later(t,fn){delayed.push({t,fn})}
const DUSTY=[1,1,0,1,0,0,0,0,0,0];
function fxUpd(dt){if(!dt)return;
 for(const q of XL){if(q.t>=q.lf){if(q.l.intensity)q.l.intensity=0;continue}q.t+=dt;const k=Math.min(1,q.t/q.lf);q.l.intensity=q.pk*(1-k)*(1-k)*(.8+Math.random()*.4)}
 for(const d of decals){if(!d.visible)continue;const t=d.userData.t+=dt;if(t>DEC_L){d.visible=false;continue}if(t>DEC_L-30)d.material.opacity=.66*(DEC_L-t)/30}
 if(TH)for(let i=0,n=ents.length;i<n;i++){const e=ents[i];if(e.dead||!e.mv||e.b||e.pile||!e.d||e.d.air||e.d.nav||e.d.arm==='inf'||e.d.nosel||TRKV[e.type])continue;e.dsT=(e.dsT||0)-dt;if(e.dsT>0)continue;e.dsT=(.075+Math.random()*.05)/FXQ();
  if(!visAt(e.x,e.y)||!nearCam(e.x,e.y,1.5)||!DUSTY[terr[tile(e.y)*MW+tile(e.x)]])continue;const c=Math.cos(e.ang||0),sn=Math.sin(e.ang||0),bx=e.x-c*e.r*.9,by=e.y-sn*e.r*.9,g0=TH.g[0];
  psS.add(bx+R1()*e.r*.6,(e.gh||0)+2,by+R1()*e.r*.6,-c*6+R1()*6+WIND.x*.3,4+Math.random()*5,-sn*6+R1()*6+WIND.y*.3,1+Math.random()*.6,e.r*.45,e.r*(1.6+Math.random()*.6),g0[0]/255*.9+.08,g0[1]/255*.9+.07,g0[2]/255*.9+.05,.32)}{const t=performance.now()/1000,a=WA0+Math.sin(t*.031)*.5+Math.sin(t*.0137)*.3,m=9+Math.sin(t*.05)*3;WIND.x=Math.cos(a)*m;WIND.y=Math.sin(a)*m}updChunks(dt);
 for(const s of shocks){if(!s.m.visible)continue;s.t+=dt;const k=s.t/s.l;if(k>=1){s.m.visible=false;continue}const sc=s.r*(.25+.95*Math.sqrt(k));s.m.scale.set(sc,1,sc);s.m.material.opacity=.42*(1-k)*(1-k)}
 for(let i=delayed.length-1;i>=0;i--){const d=delayed[i];d.t-=dt;if(d.t<=0){delayed.splice(i,1);d.fn()}}
 for(let i=crashes.length-1;i>=0;i--){const c=crashes[i];c.t+=dt;c.vh-=260*dt;c.h+=c.vh*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.sp-=dt;
  if(c.sp<=0&&visAt(c.x,c.y)){c.sp=.035;psF.add(c.x,c.h,c.y,R1()*8,4,R1()*8,.25,c.r*.8,c.r*1.4,1,.55+Math.random()*.3,.15,.9);psS.add(c.x,c.h,c.y,R1()*6,6,R1()*6,1.4+Math.random()*.6,c.r*.6,c.r*2.2,.12,.11,.1,.55)}
  if(c.g){c.g.position.set(c.x,c.h,c.y);c.g.rotation.order='YXZ';c.g.rotation.y=-(c.a+c.sd*c.t*2.6);c.g.rotation.x=c.sd*c.t*4.2;c.g.rotation.z=-Math.min(.9,c.t*.7)}
  if(c.h<=2){crashes.splice(i,1);if(c.g)entRoot.remove(c.g);fxBoom(c.x,c.y,c.r*1.5,false,2);sfx(onWater(c.x,c.y)?'SPLASH':'EXP-M',c.x,c.y)}}
 for(let i=falls.length-1;i>=0;i--){const f=falls[i];f.t+=dt;const g=f.g;{const k=Math.min(1,f.t/(f.down?.45:.55));if(f.down){/* prone: a jolt, then the fallen pose (arms out, rifle dropped) */const K=g.userData.kit;if(K&&K.dd&&!K.dd.visible&&f.t>.08){for(const q in K)K[q].visible=false;K.dd.visible=true}g.position.y=f.y0+1.2*Math.sin(k*PI)}else{g.rotation.order='YZX';g.rotation.z=k*k*1.45;g.position.y=f.y0+.6*Math.sin(k*PI)}}
  if(f.t>7)g.position.y=f.y0-(f.t-7)*2.2;if(f.t>9){entRoot.remove(g);falls.splice(i,1)}}
 wrecksUpd(dt);
 for(const R of RUB){if(R.t>R.l)continue;R.t+=dt;if(R.t>R.l){R.g.visible=false;continue}if(R.t>R.l-4)R.g.position.y=(R.by||0)-(R.t-(R.l-4))*5;
  if(R.t<16&&visAt(R.x,R.y)&&nearCam(R.x,R.y)){R.smk-=dt;if(R.smk<=0){R.smk=(.1+R.t*.025)/FXQ();const x=R.x+R1()*R.fw*.7,y=R.y+R1()*R.fh*.7;psS.add(x,4+R.by,y,R1()*5,12+Math.random()*10,R1()*5,2.6+Math.random()*1.4,8,30,.14,.13,.12,.55);if(R.t<7)psF.add(x,5+R.by,y,R1()*6,16,R1()*6,.4,10,3,1,.48+Math.random()*.3,.1,.9)}}}}
/* explosions */
function fxBoom(x,y,r,big,h){recEv(['b',x,y,r,big,h]);if(!visAt(x,y))return;h=h||3;const wet=h<6&&onWater(x,y),air=h>14,med=r>14;
 // flash + glow
 if(r>5)fxLight(x,y,h+r*1.3,r*(big?12:med?9:7),big?5:med?3.6:2.2,big?.6:med?.42:.3);
 if(med||big)for(let i=0;i<nq(big?8:4);i++)psS.add(x+R1()*r*.5,h+r*(.4+Math.random()*.6),y+R1()*r*.5,R1()*r*.6,r*(.6+Math.random()*.6),R1()*r*.6,.9+Math.random()*.5,r*.9,r*2.4,.42,.24,.11,.55);
 psF.add(x,h+r*.3,y,0,0,0,.11,r*(big?4.6:3.6),r*(big?5.6:4.4),1,.95,.8,1);
 psF.add(x,h+r*.3,y,0,0,0,.38,r*3,r*5.5,1,.55,.2,.45);
 // fireball: hot core rising and cooling
 const nF=nq(big?24:med?13:5);for(let i=0;i<nF;i++){const hot=Math.random()<.4;psF.add(x+R1()*r*.6,h+Math.random()*r*.4,y+R1()*r*.6,R1()*r*1.8,r*(.7+Math.random()*1.2),R1()*r*1.8,.35+Math.random()*.45,r*(hot?.8:1.1),r*(hot?1.6:2.3),1,hot?.8:.4+Math.random()*.3,hot?.35:.08,.9)}
 // smoke column: dark, slow, long
 const nS=nq(big?18:med?9:2);for(let i=0;i<nS;i++)psS.add(x+R1()*r*.7,h+r*(.3+Math.random()*.5),y+R1()*r*.7,R1()*r*.5,r*(.35+Math.random()*.6),R1()*r*.5,1.8+Math.random()*2.2,r*.9,r*(3+Math.random()*1.5),.11,.1,.095,.6);
 if(r>9){// embers + debris
  for(let i=0;i<nq(big?16:8);i++)psF.add(x,h+2,y,R1()*r*5,r*(1.5+Math.random()*2.5),R1()*r*5,.6+Math.random()*.6,2.4,1,1,.75,.35,1,260);
  if(!wet&&!air)for(let i=0;i<nq(big?16:7);i++){const s=1.6+Math.random()*2.4;psS.add(x,h+2,y,R1()*r*4,r*(1.8+Math.random()*2.5),R1()*r*4,1+Math.random()*.7,s,s,.16,.14,.12,1,330)}}
 if(wet){// water column + spray ring
  for(let i=0;i<nq(big?22:12);i++)psS.add(x+R1()*r*.4,1,y+R1()*r*.4,R1()*r*1.2,r*(2.5+Math.random()*3),R1()*r*1.2,.9+Math.random()*.6,r*.5,r*1.6,.92,.96,1,.75,300);
  fxShock(x,y,0,r*3,0xdff6ff,.6)}
 else if(!air&&r>9){// dust skirt + shockwave + scorch
  for(let i=0;i<nq(12);i++){const a=i/12*TAU;psS.add(x+Math.cos(a)*r*.4,2,y+Math.sin(a)*r*.4,Math.cos(a)*r*2.4,3+Math.random()*4,Math.sin(a)*r*2.4,.9+Math.random()*.5,r*.6,r*2,TH?TH.g[0][0]/300+.12:.6,TH?TH.g[0][1]/300+.1:.55,TH?TH.g[0][2]/300+.08:.45,.5)}
  fxShock(x,y,h,r*(big?3.6:3),0xffd9a0,big?.55:.42);
  {const g0=GH(x,y);if(h-g0<12){const d=decals[decI++%decals.length];d.visible=true;d.userData.t=0;d.material.opacity=.66;d.position.set(x,g0+.3+(decI%7)*.01,y);const s=r*(big?2.6:2.2);d.scale.set(s,1,s)}}}
 else if(air&&r>9)fxShock(x,y,h,r*2.4,0xffe2b0,.32);
 if(med||big)cam.sh=Math.max(cam.sh,Math.min(big?.9:.3,90*r/(hyp(x-cam.x,y-cam.y)+60)/cam.d*8))}
function fxSmoke(x,y,h){if(visAt(x,y)&&nearCam(x,y)){psS.add(x,h,y,R1()*4,3,R1()*4,1.1+Math.random()*.6,2.2,9+Math.random()*3,.78,.78,.76,.34);psF.add(x,h,y,0,0,0,.07,4.5,2,1,.7,.3,.9)}}
function fxFlash(x,y,h,s,a,wt){recEv(['f',x,y,h,s,a,wt]);if(!visAt(x,y))return;s=s||8;if(wt==='shell'||wt==='cannon'||wt==='rocket'||wt==='missile')fxLight(x,y,h+6,s*9,1.2,.13,0xffc078);psF.add(x,h,y,0,0,0,.06,s*1.25,s*.6,1,.92,.65,1);psF.add(x,h,y,0,0,0,.14,s*2.2,s*2.8,1,.6,.25,.35);
 if(a!==undefined&&nearCam(x,y)){const c=Math.cos(a),sn=Math.sin(a);
  if(wt==='shell'||wt==='cannon')for(let i=0;i<nq(4);i++)psS.add(x+c*6,h,y+sn*6,c*(20+Math.random()*25)+R1()*8,3+Math.random()*4,sn*(20+Math.random()*25)+R1()*8,.8+Math.random()*.6,4,13,.74,.73,.7,.4);
  else if(wt==='missile'||wt==='rocket'||wt==='aa')for(let i=0;i<nq(4);i++)psS.add(x-c*4,h,y-sn*4,-c*(18+Math.random()*20)+R1()*10,2+Math.random()*4,-sn*(18+Math.random()*20)+R1()*10,1+Math.random()*.6,4,15,.8,.8,.78,.42)}}
function fxSpark(x,y,h){if(!visAt(x,y))return;for(let i=0;i<nq(3);i++)psF.add(x,h,y,R1()*40,15+Math.random()*35,R1()*40,.16+Math.random()*.12,2.6,1,1,.85,.5,1,260);
 if(nearCam(x,y,1.4))psS.add(x,h,y,R1()*6,5,R1()*6,.45,2,6,.6,.57,.5,.35)}
function addFx(o){if(o.k!=='txt'&&o.k!=='heal'&&o.k!=='boom'&&o.k!=='sm'&&o.k!=='fl')recEv(['x',Object.assign({},o)]);if(o.k==='boom'){fxBoom(o.x,o.y,o.r,false,o.h);return}if(o.k==='sm'){fxSmoke(o.x,o.y,o.h||6);return}if(o.k==='fl'){fxFlash(o.x,o.y,o.h||8,o.s,o.a,o.wt);return}if(o.k==='tr')fxSpark(o.x2,o.y2,o.h2||6);if(fx.length<300)fx.push(o)}
/* damaged units and buildings smoke and burn */
function fxDamage(e,dt){const f=e.hp/e.max;if(f>.5||!dt)return;if(!nearCam(e.x,e.y))return;e.dmT=(e.dmT||0)-dt;if(e.dmT>0)return;const crit=f<.28,Q=FXQ();
 if(e.b){const w=e.d.w*TS*.38,hh=(e.d.ht||24)*.75+(e.bh||0),n=crit?2:1;e.dmT=(crit?.16:.32)/Q;for(let k=0;k<n;k++){const px=e.x+R1()*w*2,py=e.y+R1()*w*2;psS.add(px,hh,py,R1()*5,14+Math.random()*10,R1()*5,2.4+Math.random()*1.4,7,24+Math.random()*10,crit?.1:.3,crit?.09:.29,crit?.085:.28,.5);if(crit)psF.add(px,hh-2,py,R1()*5,14,R1()*5,.38,9,3,1,.45+Math.random()*.35,.1,.9)}}
 else{const y=(e.d.air?altOf(e):e.d.nav?2:surfH(e))+e.r*.6;e.dmT=(crit?.12:.28)/Q;psS.add(e.x+R1()*e.r*.5,y,e.y+R1()*e.r*.5,5+R1()*4,10+Math.random()*6,R1()*4,1.3+Math.random()*.8,e.r*.35,e.r*1.5,crit?.11:.3,crit?.1:.29,crit?.1:.28,.5);if(crit)psF.add(e.x+R1()*e.r*.4,y,e.y+R1()*e.r*.4,R1()*3,10,R1()*3,.3,e.r*.5,e.r*.15,1,.5+Math.random()*.3,.12,.9)}}
/* death sequences */
function fxDeath(e){if(e.pile)return;recEv(['d',Object.assign({},e)]);
 if(e.b){const w=e.d.w*TS*.4,big=e.d.w*e.d.h>=6,ht=e.d.ht||22,bh=e.bh||0;boom(e.x,e.y,e.r*.75,false,6+bh);addChunks(e.x,e.y,ht,w,big?30:20,big?135:110,big?4:3.2);later(.45,()=>addChunks(e.x,e.y,ht*.6,w*1.3,big?22:14,80,2.6));for(let k=1;k<=(big?3:2);k++)later(.18*k+Math.random()*.1,()=>fxBoom(e.x+R1()*w*2,e.y+R1()*w*2,e.r*(.6+.2*k),k===(big?3:2),4+bh));later(.5,()=>{addRubble(e);sfx('COLLAPSE',e.x,e.y)});return}
 if(e.d.air&&!e.d.kami&&!(e.life!==undefined&&e.type!=='cdr')){fxBoom(e.x,e.y,e.r*.8,false,altOf(e));sfx('EXP-AIR',e.x,e.y);addCrash(e);return}
 if(e.d.arm==='inf'){if(onWater(e.x,e.y)){if(visAt(e.x,e.y))for(let i=0;i<nq(8);i++)psS.add(e.x+R1()*6,1,e.y+R1()*6,R1()*10,10+Math.random()*14,R1()*10,.8,3,9,.92,.96,1,.6);return}const g=visAt(e.x,e.y)?keepModel(e):null;if(g){const K=g.userData.kit,down=!!K&&(e.type==='snp'&&!(K.wk.visible||K.rn.visible)||e.type==='rifle'&&K.dn&&K.dn.visible);falls.push({g,t:0,y0:g.position.y,down,sd:Math.random()<.5?-1:1})}if(visAt(e.x,e.y))for(let i=0;i<nq(5);i++)psS.add(e.x+R1()*6,3,e.y+R1()*6,R1()*14,6+Math.random()*6,R1()*14,.7,3,9,.55,.5,.42,.4);return}
 boom(e.x,e.y,e.r*1.6,e.d.nav&&e.r>18,e.d.nav?altOf(e):3+surfH(e));if(visAt(e.x,e.y)){wrecksAdd(e);if(!e.d.nav)addChunks(e.x,e.y,8+surfH(e),e.r*.6,e.d.arm==='heavy'?9:6,95,1.8,1)}}

/* projectiles, ghost, strikes */
const pjG={shell:build((l=>{B(l,'#fff0b0',0,0,0,7,1.1,1.1,{glow:1});return l})([])),missile:build((l=>{CY(l,KC.wh,0,0,0,.75,7,{ax:'x',seg:6,glow:1});B(l,'#ff9a3a',-5,0,0,3.4,1.3,1.3,{glow:1});B(l,'#c9ced1',-2.6,0,0,1.6,.3,3.4,{glow:1});B(l,'#c9ced1',-2.6,0,0,1.6,3.4,.3,{glow:1});return l})([])),torp:build((l=>{CY(l,'#2a2e33',0,0,0,.9,9,{ax:'x',seg:6,glow:1});B(l,'#c9a24a',-4.6,0,0,.6,2.4,.3,{glow:1});return l})([])),fpv:build((l=>{B(l,'#20242a',0,0,0,3.6,.9,3.6,{glow:1});for(const[x,z]of[[-2.4,-2.4],[2.4,-2.4],[-2.4,2.4],[2.4,2.4]])CY(l,'#aeb6bc',x,.7,z,2,.2,{seg:8,glow:1});B(l,KC.red,2,0,0,.7,.7,.7,{glow:1});return l})([]))};
const pjPool={shell:[],missile:[],fpv:[],torp:[]},pjN={shell:0,missile:0,fpv:0,torp:0};
function pjGet(k){const pool=pjPool[k];let m=pool[pjN[k]];if(!m){m=new T3.Mesh(pjG[k].glow,MATG);SC.add(m);pool.push(m)}pjN[k]++;m.visible=true;return m}
function projH(p){if(p.k==='torp')return -1.6;const ds=hyp(p.tx-p.x,p.ty-p.y),k=1-clamp(ds/p.d0,0,1),arc=p.lob?Math.min(320,p.d0*.6):p.k==='brk'?Math.min(p.d0*.36,820):p.k==='rocket'?Math.min(240,60+p.d0*.3):p.k==='missile'?16:p.k==='fpv'?24:0;return p.h0+(p.h1-p.h0)*k+arc*Math.sin(k*PI)}
const ghost=new T3.Mesh(new T3.BoxGeometry(1,1,1),new T3.MeshBasicMaterial({color:0x5fd38a,transparent:true,opacity:.6,depthWrite:false}));ghost.renderOrder=3;ghost.visible=false;SC.add(ghost);


function sync(tt,dt){const fn=sync.n=(sync.n||0)+1;if(dt>0){FOAM.n=FOAM.c;FOAM.c=0}
 for(let i=0,n=ents.length;i<n;i++){const e=ents[i];if(e.dead)continue;let g=e.m;if(!g){g=e.m=e.pile?makePile():TXU[e.type]?txModel(e):makeModel(e);entRoot.add(g);live.set(e.id,g)}else if(g.parent!==entRoot){entRoot.add(g);live.set(e.id,g)}g.userData.sf=fn;
  const v=e.d.sub?subFade(e,dt):!!(seen(e)||(e.camo&&vis[tile(e.y)*MW+tile(e.x)]));g.visible=v;if(!v)continue;const gho=e.d.sub&&e.vg;/* fading out: drawn where it was last seen */
  if(e.pile){const f=.45+.55*e.amt/e.max0;g.scale.set(f,f,f);g.position.set(e.x,e.bh||0,e.y);continue}
  const ud=g.userData;
  if(dt>0&&!gho)fxDamage(e,dt);
  if(e.b){g.position.set(e.x,e.bh||0,e.y);if(e.rot)g.rotation.y=e.rot;
   if(!e.done){ud.bld=1;g.scale.set(1,1,1);siteUpd(e,g,clamp(e.build/e.d.bt,0,1),dt,tt,fn)}
   else if(ud.bld){ud.bld=0;ud.pop=tt;siteDone(e,g,tt);if(dt>0&&visAt(e.x,e.y)){const w=e.d.w*TS,h=e.d.h*TS;for(let k=0;k<18;k++){const a=k/18*TAU,c=Math.cos(a),sn=Math.sin(a);psS.add(e.x+c*w*.55,3+(e.bh||0),e.y+sn*h*.55,c*26,6+Math.random()*6,sn*26,1.1+Math.random()*.5,8,26,.78,.74,.66,.4)}}}
   if(e.done){const k_=ud.pop?(tt-ud.pop)/.45:1;if(k_<1){const f=1+Math.sin(k_*PI)*.06*(1-k_);g.scale.set(1/Math.sqrt(f),f,1/Math.sqrt(f))}else{if(ud.pop)ud.pop=0;g.scale.set(1,1,1)}}if(e.done)lifeUpd(e,tt,dt,fn);if(ud.tur){if(e.d.aim){// the launcher swings round to its target instead of snapping
    const want=-(e.tang||0);if(ud.va===undefined)ud.va=want;const df=(((want-ud.va)%TAU)+3*PI)%TAU-PI;ud.va+=Math.sign(df)*Math.min(Math.abs(df),dt*9);ud.tur.rotation.y=ud.va}
   else ud.tur.rotation.y=e.d.range?-e.tang:tt*1.2}continue}
  /* height: aircraft at their altitude (carrier drones also bank), ships on the water (a sub runs submerged: only the sail
     breaks the surface), everything else on the ground under it */
  let y;if(e.d.air){y=altOf(e)+(e.cdA!==undefined?0:Math.sin(tt*2+e.id)*1.6);if(e.d.cdr||e.d.jet||e.d.pass){g.rotation.order='YXZ';g.rotation.x=clamp(e.bank||0,-.9,.9)}
   if(e.type==='heli'||e.d.lift){/* rotorcraft lean into forward flight */ud.tl=(ud.tl||0)+((e.mv?-.13:0)-(ud.tl||0))*Math.min(1,dt*2.5);g.rotation.z=ud.tl}
   if(e.type==='ucav'){/* X-BAT: stands on its tail to hover when idle, levels out to fly */ud.pu=(ud.pu||0)+((e.mv?0:1)-(ud.pu||0))*Math.min(1,dt*1.8);g.rotation.order='YZX';g.rotation.z=ud.pu*1.45;y+=ud.pu*6}}
  else if(e.d.nav)y=(e.d.sub?-9.5-(1-e.vf)*9:0)+Math.sin(tt*1.5+e.id)*.6;else{y=surfH(e);if(e.d.arm==='inf'){/* plant boots: sink infantry a touch, more on slopes (visual only) */const s_=Math.abs(GH(e.x+6,e.y)-GH(e.x-6,e.y))+Math.abs(GH(e.x,e.y+6)-GH(e.x,e.y-6));y-=.35+Math.min(1.6,s_*.18)}}
  const xp=e.xb&&time-e.xt<3?exitPose(e,y,tt):null;if(xp){g.position.set(xp.x,xp.y,xp.z);g.rotation.y=-xp.a}else if(gho){g.position.set(e.lx,y,e.ly);g.rotation.y=-e.la}else{g.position.set(e.x,y,e.y);g.rotation.y=-e.ang}if(e.d.sub)subShade(e,g,fn);if(e.dpz!==undefined){g.rotation.order='YZX';g.rotation.z=e.dpz}
  if(!e.d.air&&!e.d.nav){let pt=0,rl=0;if(e.d.arm!=='inf'&&HMAX&&y-GH(e.x,e.y)<1){const c=Math.cos(e.ang),sn=Math.sin(e.ang),d=Math.max(9,e.r*.85),h0=GH(e.x,e.y),
     hs=(px,py)=>{const ti=tile(clamp(py,0,WORLD-1))*MW+tile(clamp(px,0,WORLD-1));return terr[ti]===9?h0:GH(px,py)};
    pt=clamp(Math.atan2(hs(e.x+c*d,e.y+sn*d)-hs(e.x-c*d,e.y-sn*d),2*d),-.56,.56);rl=-clamp(Math.atan2(hs(e.x-sn*d,e.y+c*d)-hs(e.x+sn*d,e.y-c*d),2*d),-.4,.4)}
   if(ud.pt===undefined){ud.pt=pt;ud.rl=rl}else{const k=dt>0?Math.min(1,dt*9):1;ud.pt+=(pt-ud.pt)*k;ud.rl+=(rl-ud.rl)*k}
   g.rotation.order='YZX';g.rotation.z=ud.pt;g.rotation.x=ud.rl}
  if(e.d.nav)g.rotation.x=Math.sin(tt*1.1+e.id)*.025;if(ud.tur)ud.tur.rotation.y=-(e.tang-e.ang);
  if(ud.tur&&ud.tp0){const r=ud.rec>0?(ud.rec=Math.max(0,ud.rec-dt*3.2)):0,q=r*r*3.4,a=ud.tur.rotation.y;ud.tur.position.set(ud.tp0[0]-Math.cos(a)*q,ud.tp0[1],ud.tp0[2]+Math.sin(a)*q);if(r>0&&!e.d.nav)g.rotation.z+=r*r*.05}
  if(ud.kit&&ud.kit.wk){/* soldiers: the legs follow the ground actually covered (one step per stride length), walk or run
     chosen from the measured speed, short hold times so the pose doesn't flicker; ghillie when camouflaged, kneel or prone
     while engaging (e.dn), else standing */const K=ud.kit,px=g.position.x,pz=g.position.z,dd=ud.lpx===undefined?0:Math.hypot(px-ud.lpx,pz-ud.lpz);ud.lpx=px;ud.lpz=pz;
   const sp=dt>0&&dd<40?dd/dt:0;ud.sp=(ud.sp||0)+(sp-(ud.sp||0))*Math.min(1,dt*8);if(sp>2)ud.mvC=.25;else ud.mvC=Math.max(0,(ud.mvC||0)-dt);
   const mv=ud.mvC>0,r0=ud.sp>e.d.spd*1.12;if(r0!==ud.rn0){ud.rnC=(ud.rnC||0)+dt;if(ud.rnC>.3){ud.rn0=r0;ud.rnC=0}}else ud.rnC=0;const run=mv&&!!ud.rn0;
   const want=mv?(run?K.rn:K.wk):e.camo&&K.gh?K.gh:e.dn&&K.dn?K.dn:K.st;
   if(ud.pk!==want){if(ud.pk)ud.pk.visible=false;else for(const k in K)K[k].visible=false;want.visible=true;ud.pk=want;if(ud.legs)for(const L of ud.legs)L.visible=mv}
   if(mv&&ud.legs){const A=(run?.78:.5)*clamp(ud.sp/(e.d.spd*(run?1.35:1)),.45,1),st_=Math.max(1.2,2*5.5*Math.sin(A));ud.lph=(ud.lph||0)+dd*PI/st_;const ph=ud.lph,L=ud.legs;
    for(let i=0;i<L.length;i++)L[i].rotation.z=Math.sin(ph+(i&1?PI:0)+(i>>1)*1.9)*A;g.position.y+=Math.abs(Math.cos(ph))*(run?.7:.35)*A*2}}
  else if(ud.legs&&e.d.arm==='inf'){/* cyborg: legs swing on their own groups */const mv=!!(e.mv||e.path),k=dt>0?Math.min(1,dt*9):0;ud.la=(ud.la||0)+((mv?.62:0)-(ud.la||0))*k;if(mv)ud.lph=(ud.lph||0)+dt*(7+e.d.spd*.09);const ph=ud.lph||0,L=ud.legs;
   for(let i=0;i<L.length;i++)L[i].rotation.z=Math.sin(ph+(i&1?PI:0)+(i>>1)*1.9)*ud.la;g.position.y+=Math.abs(Math.cos(ph))*ud.la*.9;g.rotation.z-=.08*ud.la;g.rotation.x+=Math.sin(ph)*.035*ud.la}
  else if(ud.legs&&e.d.lift){/* heavy lifter: the pods swing forward on their wingtip hinges as speed builds (about 1.5 s
     from straight up to straight forward, and back when it slows to hover); the rotors spin all the time, slow enough on
     screen to read as a smooth blur rather than a flicker */const L=ud.legs,px=g.position.x,pz=g.position.z,dd=ud.lpx===undefined?0:Math.hypot(px-ud.lpx,pz-ud.lpz);ud.lpx=px;ud.lpz=pz;
   const sp=dt>0&&dd<80?dd/dt:0;ud.sp=(ud.sp||0)+(sp-(ud.sp||0))*Math.min(1,dt*3);const want=clamp((ud.sp-18)/(e.d.spd*.55),0,1);
   ud.tlt=(ud.tlt||0)+clamp(want-(ud.tlt||0),-dt*.7,dt*.7);const th=-(ud.tlt*ud.tlt*(3-2*ud.tlt))*PI/2;ud.rsp=(ud.rsp||0)+dt*(9+ud.tlt*3);
   for(let i=0;i<L.length;i++){const q=L[i];if(i<2)q.rotation.z=th;else{q.rotation.order='ZYX';q.rotation.z=th;q.rotation.y=ud.rsp*(i===2?1:-1)}}}
  else if(ud.legs){const mv=!!e.mv,k=dt>0?Math.min(1,dt*8):0;ud.la=(ud.la||0)+((mv?.55:0)-(ud.la||0))*k;if(mv)ud.lph=(ud.lph||0)+dt*e.d.spd*.16;const ph=ud.lph||0;
   for(let i=0;i<4;i++)ud.legs[i].rotation.z=Math.sin(ph+(i===0||i===3?0:PI))*ud.la;g.position.y+=Math.abs(Math.sin(ph))*ud.la*1.1}
  if(ud.rot){if(e.type==='heli')ud.rot.rotation.y=tt*26;else if(e.type==='rdog'){const f=e.bl>0||(e.cd>0&&e.cd>e.d.rof-.7);ud.sv=(ud.sv||0)+((f?48:0)-(ud.sv||0))*Math.min(1,dt*6);ud.rot.rotation.x+=ud.sv*dt}else if(e.type==='lhd'){ud.rv=(ud.rv||0)+((e.ramp||0)-(ud.rv||0))*Math.min(1,dt*5);{/* open: the ramp's lip rests on the beach, sloping down or up to meet it */const k=SHIPK.lhd,c=Math.cos(e.ang),sn=Math.sin(e.ang),L=5.6*k,sx=e.x-c*33.1*k,sy=e.y-sn*33.1*k,gt=Math.max(.5,GH(clamp(sx-c*L*.9,0,WORLD),clamp(sy-sn*L*.9,0,WORLD))+.6),hp=g.position.y+2.1*k,ph=Math.asin(clamp((hp-gt)/L,-.85,.6));ud.rot.rotation.z=ud.rv*(PI/2+ph)}}else ud.rot.rotation.x=tt*40}
  if(ud.kit&&ud.kit.wk){}
  else if(ud.kit&&ud.kit.rampO){/* heavy lifter: ramp, slung vehicle on cables (pods and rotors: see the legs branch) */const K=ud.kit,v=e.cargoU&&e.cargoU.find(isVeh);K.rampO.visible=!!e.ramp;K.rampC.visible=!e.ramp;K.sling.visible=!!v;
   if(v&&(!ud.slg||ud.slgT!==v.type)){if(ud.slg)g.remove(ud.slg);ud.slg=makeModel({type:v.type,team:v.team,b:false,d:v.d});ud.slg.scale.setScalar(1.2/1.15);ud.slg.position.set(-3,-27.3,0);g.add(ud.slg);ud.slgT=v.type}else if(!v&&ud.slg){g.remove(ud.slg);ud.slg=null;ud.slgT=null}}
  else if(ud.kit&&ud.kit.gear){ud.kit.pods.visible=e.lo==='ag';ud.kit.gear.visible=e.js==='park'||(e.cdA!==undefined&&e.js!=='fly')}
  else if(ud.kit&&ud.kit.camR){const cm=e.camo;for(const c of g.children)c.visible=c===ud.kit.camR?cm==='rock':c===ud.kit.camT?cm==='tree':!cm}
  else if(ud.kit){const c=e.cargoU||[];for(const k in ud.kit)ud.kit[k].visible=k==='crate'?(e.cargo>0&&(e.st!=='load'||e.cargo>=(e.d.carry||150)-1)):k==='pack'?!e.brg&&!e.bdep:c.some(p=>p.type===k||(k==='atgm'&&p.type==='fpv'))}
  if(ud.cargoS&&e.bay){for(let i=0;i<ud.cargoS.length;i++){const b=e.bay[i],on=b.st==='rdy'||(b.st==='rel'&&b.land!==undefined);ud.cargoS[i].visible=on;if(on){const k=b.st==='rdy'?1:clamp((time-b.land-.5)/2.2,0,1);ud.cargoS[i].rotation.y=PI*(1-(k*k*(3-2*k)))}}}else if(ud.cargoS){const N=ud.cargoS.length,n=e.cargo>0?Math.min(N,Math.ceil(e.cargo*N/(e.d.carry||150)-1e-6)):0;for(let i=0;i<N;i++)ud.cargoS[i].visible=i<n}
  if(e.d.dozer){const dig=e.dz>0;ud.rk=(ud.rk||0)+((dig?1:0)-(ud.rk||0))*(dt>0?Math.min(1,dt*4):0);
   if(ud.rk>.01){// push forward slowly, back off quickly: the blade bites, then the dozer reverses for the next pass
    if(dig)ud.rph=(ud.rph||0)+dt/1.5;const ph=(ud.rph||0)%1,f=ph<.68?Math.sin(ph/.68*PI*.5):Math.cos((ph-.68)/.32*PI*.5),off=(f*7-3)*ud.rk,c=Math.cos(e.ang),sn=Math.sin(e.ang);
    g.position.x+=c*off;g.position.z+=sn*off;g.rotation.z+=(ph<.68?-.035*f:.02)*ud.rk;g.position.y+=ph<.68?Math.abs(Math.sin(ph*40))*.25*ud.rk:0;
    if(dig&&dt>0){const o_=e.ord||{},ti=o_.q&&o_.q[0]!==undefined?terr[o_.q[0]]:1,col=o_.dig?[.56,.45,.31]:ti===9||ti===3?[.64,.62,.58]:[.55,.5,.38],bx=e.x+c*(e.r*1.75+off),by=e.y+sn*(e.r*1.75+off),push=ph<.68;
     e.dust=(e.dust||0)-dt;if(e.dust<=0){e.dust=push?.035:.09;
      psS.add(bx+R1()*12,4,by+R1()*12,R1()*14+c*(push?14:0),8+Math.random()*12,R1()*14+sn*(push?14:0),1.2+Math.random()*.9,10,push?40:26,col[0],col[1],col[2],push?.62:.4);
      if(push&&Math.random()<.6)psS.add(bx+R1()*8,6,by+R1()*8,R1()*30+c*20,22+Math.random()*16,R1()*30+sn*20,.7,2.4,2,col[0]*.6,col[1]*.6,col[2]*.6,.95,70)}}}}
  if(e.path&&dt>0&&(e.d.nav||e.d.amph&&e.gh<0)){if(!nearCam(e.x,e.y,1.6))continue;FOAM.c++;e.dust=(e.dust||0)-dt;if(e.dust<=0){e.dust=(e.d.sub?.09:.04)*Math.max(1,FOAM.n/6);const c=Math.cos(e.ang),sn=Math.sin(e.ang),k=e.r*(e.d.amph?1.2:.95),W_=e.d.amph?20:Math.max(24,e.r*.7);psS.add(e.x-c*k+R1()*6,1.2,e.y-sn*k+R1()*6,R1()*6,1,R1()*6,2,7,e.d.sub?16:W_*1.25,.94,.97,.99,.72);
   if(!e.d.sub){psS.add(e.x+c*k*.8,1.2,e.y+sn*k*.8,-sn*12,1,c*12,.9,5,15,.96,.98,1,.6);psS.add(e.x+c*k*.8,1.2,e.y+sn*k*.8,sn*12,1,-c*12,.9,5,15,.96,.98,1,.6);if(!e.d.amph)for(const sd of[-1,1])psS.add(e.x-c*k*.6-sn*sd*e.r*.28,1.2,e.y-sn*k*.6+c*sd*e.r*.28,-sn*sd*10-c*4,1,c*sd*10-sn*4,1.5,5,W_*.8,.95,.98,1,.5)}}}
  else if((e.path||e.mv)&&!e.d.air&&e.d.arm!=='inf'&&dt>0&&!TRKV[e.type]){e.dust=(e.dust||0)-dt;if(e.dust<=0){e.dust=.13+Math.random()*.1;psS.add(e.x-Math.cos(e.ang)*e.r+R1()*6,1.5+(e.gh||0),e.y-Math.sin(e.ang)*e.r+R1()*6,R1()*5,5+Math.random()*4,R1()*5,.7+Math.random()*.4,4,13,.72,.65,.5,.2)}}}
 for(const[id,g]of live)if(!byId.has(id)||g.userData.sf!==fn){entRoot.remove(g);live.delete(id)}
 {const C=entRoot.children;for(let i=C.length-1;i>=0;i--)if(C[i].userData.sf!==fn&&!C[i].userData.fall){const g=C[i];entRoot.remove(g);for(const[id,h]of live)if(h===g)live.delete(id)}}
 sitesTick(tt,dt,fn);lifeTick(fn);
 pjN.shell=pjN.missile=pjN.fpv=pjN.torp=0;
 mrkDraw(dt);
 for(const p of projs){if(p.k==='mrk'||!visAt(p.x,p.y))continue;const k=p.k==='shell'?'shell':p.k==='fpv'?'fpv':p.k==='torp'?'torp':'missile',m=pjGet(k);const ph_=pH(p);m.position.set(p.x,ph_,p.y);if(k==='torp'&&dt>0&&Math.random()<.6)psS.add(p.x-Math.cos(p.a)*6,1,p.y-Math.sin(p.a)*6,R1()*3,1.5,R1()*3,.9,2,7,.92,.97,1,.55);const s=p.k==='brk'?2.6:p.k==='rocket'?1.5:1;m.scale.set(s,s,s);
  {let yaw=Math.atan2(p.ty-p.y,p.tx-p.x),pit=0;if(p.lx!==undefined){const dx=p.x-p.lx,dz=p.y-p.lz,hd=Math.hypot(dx,dz);const dh=ph_-p.lh;if(hd>.05){yaw=Math.atan2(dz,dx);pit=Math.atan2(dh,hd)}else if(dh>.05){yaw=p.yw!==undefined?p.yw:yaw;pit=PI/2-.02}else if(p.yw!==undefined){yaw=p.yw;pit=p.pt}}
   p.yw=yaw;p.pt=pit;m.rotation.set(0,-yaw,pit,'YZX');
   if(dt>0&&k==='missile'&&p.lx!==undefined){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),off=5.5*s;
    trailStep(p,p.tr||TRK0[p.k],p.x-cy*cp*off,ph_-Math.sin(pit)*off,p.y-sy*cp*off,cy*cp,Math.sin(pit),sy*cp,dt)}
   p.lx=p.x;p.lz=p.y;p.lh=ph_}}
 rtrFlush(dt);
 for(const s of strikes)if(s.t<.9){const q=s.t/.9,m=pjGet('missile');m.position.set(s.x+q*170,8+q*560,s.y-q*90);m.rotation.set(0,0,-1.27);m.scale.set(4,4,4);if(dt>0)psS.add(m.position.x,m.position.y,m.position.z,0,0,0,.8,6,16,.85,.85,.85,.5)}
 for(const k in pjPool)for(let i=pjN[k];i<pjPool[k].length;i++)pjPool[k][i].visible=false;
 if(placing){const d=D[placing.type];ghost.visible=true;ghost.position.set((placing.tx+d.w/2)*TS,4+GH((placing.tx+d.w/2)*TS,(placing.ty+d.h/2)*TS),(placing.ty+d.h/2)*TS);ghost.scale.set(d.w*TS,8,d.h*TS);ghost.material.color.setHex(placing.ok?0x5fd38a:0xff5a4a)}else ghost.visible=false}
function updFog(dt){const k=Math.min(1,dt*7);let ch=false;for(let i=0;i<NT;i++){const t=vis[i]||updFog.off?0:expl[i]?120:255,o=fogCur[i];if(o===t)continue;ch=true;let c=o+(t-o)*k;if(Math.abs(t-c)<.6)c=t;fogCur[i]=c;fogD[i*4+3]=c;fogD2[i*4+3]=c>200?255:c>140?(c-140)*4.2:0}if(ch||updFog.f){fogTex.needsUpdate=fogTex2.needsUpdate=true;updFog.f=0}}

