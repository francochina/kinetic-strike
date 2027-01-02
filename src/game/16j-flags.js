/* ---------- country flags on units and bases ----------
   Isaac's rule (2 Jan 2027): every unit has a place for the player's flag; the team colour stays. Pictures: 16h (one small sheet), places: 16i (written by
   tests/flag_spots.py, run it after a new or changed model). All patches are drawn together as one InstancedMesh. teams[i].fl = place in the list, -1 = none. */
const FLI={};FLAGS.L.forEach((f,i)=>FLI[f[0]]=i);
const FL={cap:0,m:null,n:0,tx:null,wave:{}};
{const t=FL.tx=new T3.TextureLoader().load(FLAGS.img);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=Math.min(8,REN.capabilities.getMaxAnisotropy());
 const m=FL.mat=new T3.MeshStandardMaterial({map:t,color:0xdcdcd6,roughness:.85,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('void main','attribute vec2 iF;\nvoid main').replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv=vec2((iF.x+.02+uv.x*.96)*'+(64/FLAGS.w).toFixed(6)+',1.-(iF.y+1.-(.02+uv.y*.96))*'+(48/FLAGS.h).toFixed(6)+');')};m.customProgramCacheKey=()=>'flag'}
const _fv=[0,1,2].map(()=>new T3.Vector3()),_fm=new T3.Matrix4();
/* every place as a fixed matrix: the flag reads the right way round from either side; on top it lies along the vehicle */
const FLM={};for(const t in FLGP)FLM[t]=FLGP[t].map(([part,x,y,z,nx,ny,nz,w])=>{const[u,v,n]=_fv;n.set(nx,ny,nz).normalize();const top=ny>.8;u.set(top||nz>0?1:-1,0,0);u.addScaledVector(n,-u.dot(n)).normalize();v.crossVectors(n,u);
 return{part,m:new T3.Matrix4().makeBasis(u,v,n).setPosition(x+n.x*.1,y+n.y*.1,z+n.z*.1).scale(new T3.Vector3(w,w,1))}});
function flGrow(n){const o=FL.m,cap=FL.cap=Math.max(256,n*2),g=new T3.PlaneGeometry(1,.75);FL.iF=new T3.InstancedBufferAttribute(new Float32Array(cap*2),2);FL.iF.setUsage(T3.DynamicDrawUsage);g.setAttribute('iF',FL.iF);const m=FL.m=new T3.InstancedMesh(g,FL.mat,cap);m.instanceMatrix.setUsage(T3.DynamicDrawUsage);m.frustumCulled=false;m.receiveShadow=true;
 if(o){m.instanceMatrix.array.set(o.instanceMatrix.array);FL.iF.array.set(FL.oF);SC.remove(o);o.geometry.dispose();o.dispose()}FL.oF=FL.iF.array;SC.add(m)}
function flPut(type,fl,B,T){const L=FLM[type];if(!L||!(fl>=0))return;if(FL.n+L.length>FL.cap)flGrow(FL.n+L.length);for(const p of L){const M=p.part===1?T:B;if(!M)continue;FL.m.setMatrixAt(FL.n,_fm.multiplyMatrices(M,p.m));FL.oF[FL.n*2]=fl%FLAGS.n;FL.oF[FL.n*2+1]=(fl/FLAGS.n)|0;FL.n++}}
const flOf=i=>{const t=teams&&teams[i];return t&&t.fl>=0?t.fl:-1};
/* units with a painted picture are added by txSync1 (they dip, trot and turn there); the others here */
function flSync(){if(!teams)return;for(const e of ents){if(e.dead||e.b||!e.m||!e.m.visible||TXU[e.type]||e.m.parent!==entRoot)continue;const f=flOf(e.team);if(f>=0)flPut(e.type,f,e.m.matrixWorld,e.m.userData.tur&&e.m.userData.tur.matrixWorld)}
 if(FL.m){FL.m.count=FL.n;FL.m.visible=FL.n>0;if(FL.n){FL.m.instanceMatrix.needsUpdate=true;FL.iF.needsUpdate=true}}FL.n=0}
/* the cloth flags on the poles of the base */
function flCloth(m,team){const f=flOf(team);if(m.userData.fl===f)return;m.userData.fl=f;const mt=m.material;if(f<0){mt.map=null;mt.color.set(PAL[teams[team].col].m)}else{let t=FL.wave[f];if(!t){t=FL.wave[f]=FL.tx.clone();t.repeat.set(62/FLAGS.w,46/FLAGS.h);t.offset.set(((f%FLAGS.n)*64+1)/FLAGS.w,1-(((f/FLAGS.n)|0)*48+47)/FLAGS.h);t.needsUpdate=true}mt.map=t;mt.color.set('#e4e4de')}mt.needsUpdate=true}
/* who flies what: the player's own choice; computer players get a random one (the same for the same seed) unless one was chosen */
function flTeams(seed){const me=FLI[SET.flag];for(const t of teams){if(NETTEAMS){const f=FLI[NETTEAMS[t.i].fl];t.fl=f===undefined?-1:f;continue}if(t.i===0){t.fl=me===undefined?-1:me;continue}const s=CFG.ai[t.i-1],c=s&&s.f;if(c==='-'||c===undefined&&me===undefined){t.fl=-1;continue}if(c){t.fl=FLI[c];continue}
  let h=seed*31+t.i*7919;do{h=(Math.imul(h^h>>>15,0x2c1b3c6d)+0x9e37)>>>0;t.fl=h%FLAGS.L.length}while(teams.some(o=>o!==t&&o.fl===t.fl&&o.i<t.i))}}
