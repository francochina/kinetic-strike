/* ---------- track marks and dust behind tracked vehicles (v10.3, visual only). Marks are flat pieces laid end to end behind each tank, all drawn in one go; they
   fade with age, and the oldest are reused when the pool is full ---------- */
/* half the distance between the tracks, and from the middle to the back end, in world units */
const TRKV={ifv:[7.27,14],mbt:[9.13,18.75],apc:[6.45,17.5],truck:[6.43,15.2],aav:[6.66,16],d9:[10.7,19],mbr:[10.44,24],mlrs:[5.9,19.5]};
const TMK={cap:4000,head:0,m:null,step:15,last:0,mv:1,U:{now:{value:0},hd:{value:0}}};
{const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d'),W1=.46/(2.56+.46);
 for(const s of[0,1]){const w=128*W1,y=s?128-w:0;x.fillStyle='rgba(255,255,255,.42)';x.fillRect(0,y+1,64,w-2);x.fillStyle='rgba(255,255,255,.95)';for(let i=0;i<8;i++)x.fillRect(i*8+1,y+2,4,w-4)}
 const tx=new T3.CanvasTexture(c);tx.anisotropy=4;const wd=(2.56+.46)*LTK.s*1.2,g=new T3.BufferGeometry(),h=wd/2;
 g.setAttribute('position',new T3.BufferAttribute(new Float32Array([-.5,0,-h,-.5,0,h,.5,0,h,-.5,0,-h,.5,0,h,.5,0,-h]),3));g.setAttribute('uv',new T3.BufferAttribute(new Float32Array([0,0,0,1,1,1,0,0,1,1,1,0]),2));
 TMK.B=new T3.InstancedBufferAttribute(new Float32Array(TMK.cap*2),2);TMK.B.setUsage(T3.DynamicDrawUsage);g.setAttribute('iB',TMK.B);
 const m=new T3.MeshBasicMaterial({map:tx,color:0x1a1008,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tN:TMK.U.now,tH:TMK.U.hd});s.vertexShader=s.vertexShader.replace('void main','attribute vec2 iB;uniform float tN,tH;varying float vF;\nvoid main').replace('#include <begin_vertex>',`#include <begin_vertex>\n vF=(1.-smoothstep(16.,30.,tN-iB.x))*(1.-smoothstep(${(TMK.cap*.8).toFixed(1)},${TMK.cap.toFixed(1)},tH-iB.y));`);
  s.fragmentShader=s.fragmentShader.replace('void main','varying float vF;\nvoid main').replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.a*=vF;')};m.customProgramCacheKey=()=>'tmk';
 const M=TMK.m=new T3.InstancedMesh(g,m,TMK.cap);M.instanceMatrix.setUsage(T3.DynamicDrawUsage);M.count=0;M.frustumCulled=false;M.renderOrder=1;M.visible=false;SC.add(M)}
function tmkClear(){TMK.head=0;TMK.m.count=0;TMK.m.visible=false}
const _ta=new T3.Vector3(),_tb=new T3.Vector3(),_tc=new T3.Vector3();
function tmkAdd(x0,z0,x1,z1,wk){const d=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/d,uz=(z1-z0)/d,cx=(x0+x1)/2,cz=(z0+z1)/2,w=8;
 _ta.set(x1-x0,GH(x1,z1)-GH(x0,z0),z1-z0);_tc.set(-uz*2*w,GH(cx-uz*w,cz+ux*w)-GH(cx+uz*w,cz-ux*w),ux*2*w).normalize();_tb.crossVectors(_tc,_ta).normalize();
 _tc.multiplyScalar(wk);_tm.makeBasis(_ta,_tb,_tc);_tm.setPosition(cx,(GH(x0,z0)+GH(x1,z1))/2+.3,cz);const i=TMK.head%TMK.cap,M=TMK.m;_tm.toArray(M.instanceMatrix.array,i*16);TMK.B.array[i*2]=time;TMK.B.array[i*2+1]=TMK.head;TMK.head++;
 M.instanceMatrix.addUpdateRange(i*16,16);TMK.B.addUpdateRange(i*2,2);M.instanceMatrix.needsUpdate=TMK.B.needsUpdate=true;M.count=Math.min(TMK.head,TMK.cap);M.visible=true}
const TMK_OK=[1,1,0,1,0,0,0,0,0,0,0];
function tmkSync(dt){if(time<TMK.last-1)tmkClear();TMK.last=time;TMK.m.instanceMatrix.clearUpdateRanges();TMK.B.clearUpdateRanges();let mv=0;
 for(let i=0,n=ents.length;i<n;i++){const e=ents[i],V=TRKV[e.type];if(!V||e.dead||!e.m||e.m.parent!==entRoot)continue;const q=e.m.userData;if(!e.m.visible){q.sx=q.tx0=undefined;continue}
  const E=e.m.matrixWorld.elements,x=E[12],z=E[14],an=Math.atan2(E[2],E[0]),c=Math.cos(an),s=Math.sin(an),rx=x-c*(V[1]-1),rz=z-s*(V[1]-1);
  if(q.tx0===undefined){q.tx0=x;q.tz0=z}const ds=Math.hypot(x-q.tx0,z-q.tz0);q.tx0=x;q.tz0=z;if(ds>.02)mv++;
  if(q.sx===undefined||Math.hypot(rx-q.sx,rz-q.sz)>70){q.sx=rx;q.sz=rz}const l=Math.hypot(rx-q.sx,rz-q.sz);if(l<TMK.step&&ds<.02)continue;
  const ok=TMK_OK[terr[tile(clamp(rz,0,WORLD-1))*MW+tile(clamp(rx,0,WORLD-1))]]&&E[13]-GH(x,z)<2;
  /* a piece only where it really drove along its own direction, not when turning on the spot or being pushed */
  if(l>=TMK.step){if(ok&&Math.abs(((rx-q.sx)*c+(rz-q.sz)*s)/l)>.8)tmkAdd(q.sx,q.sz,rx,rz,V[0]/7.27);q.sx=rx;q.sz=rz}
  /* dust: starts small (and takes a moment to appear, so a little early) where each track leaves the ground at the back, then is
     thrown back and outwards as it grows. A shade darker or lighter than the ground so it shows; big armies share the budget */
  if(ok&&dt>0&&ds/dt>12&&nearCam(x,z,1.6)){q.du=(q.du||0)-dt;if(q.du<=0){q.du=Math.max(.06,TMK.mv*.0032)*(.8+Math.random()*.4)/FXQ();const v=Math.min(1,ds/dt/60),g0=(TH&&TH.g[0])||[190,165,120];
   for(const k of[-1,1]){const lt=(Math.random()<.5?1.22:.80)/255,px=x-c*V[1]-s*k*V[0]+R1()*2,pz=z-s*V[1]+c*k*V[0]+R1()*2,back=10+14*v*Math.random(),side=k*(3+9*Math.random());
    psS.add(px,GH(px,pz)+1,pz,-c*back-s*side,3+Math.random()*5,-s*back+c*side,1.2+Math.random()*.9,6,32+14*v,Math.min(1,g0[0]*lt),Math.min(1,g0[1]*lt),Math.min(1,g0[2]*lt+lt*(lt>.004?6:0)),.9)}}}}
 TMK.mv=Math.max(1,mv);TMK.U.now.value=time;TMK.U.hd.value=TMK.head}
