/* ---------- units with a painted picture (v10.3; any number of types since v10.4) ----------
   Made in Blender as a very light shape plus one small picture, instead of plain-coloured primitives. All units of the type
   are drawn together (three InstancedMeshes: hull + wheels, turret, tracks). Visual only: each unit still has its usual
   group (e.m) that 18-effects.js poses; txSync copies it and adds rolling tracks, turning wheels, hull dip and gun recoil. */
const TXU={};
/* polished steel (the D9's blade): mirrors a simple sky, horizon and ground, worked out per pixel, so no extra pictures or passes. Works with
   rounded normals, so the flat pieces look like one curved sheet */
function steelNormals(g){const P=g.attributes.position.array,N=g.attributes.normal,A=g.attributes.aw.array,o=N.array.slice(),K={};for(let i=0;i<P.length/3;i++)if(A[i*3]>.5)(K[P[i*3].toFixed(1)+','+P[i*3+1].toFixed(1)+','+P[i*3+2].toFixed(1)]||=[]).push(i);
 for(const k in K)for(const i of K[k]){let x=0,y=0,z=0;for(const j of K[k])if(o[i*3]*o[j*3]+o[i*3+1]*o[j*3+1]+o[i*3+2]*o[j*3+2]>.55){x+=o[j*3];y+=o[j*3+1];z+=o[j*3+2]}const l=Math.hypot(x,y,z)||1;N.array[i*3]=x/l;N.array[i*3+1]=y/l;N.array[i*3+2]=z/l}N.needsUpdate=true}
function steelMat(m){const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.vertexShader=s.vertexShader.replace('void main','varying vec3 vWn,vWp;varying float vBy;\nvoid main');s.fragmentShader=s.fragmentShader.replace('void main','varying vec3 vWn,vWp;varying float vBy;\nvoid main').replace('#include <opaque_fragment>',`#include <opaque_fragment>
 if(vGn>.5){vec3 v=normalize(vWp-cameraPosition),r=reflect(v,normalize(vWn));float y=r.y;/* from above, the curved face mirrors sky at the bottom, the horizon, then ground up to the top edge */
  vec3 en=mix(vec3(.05,.055,.065),vec3(.30,.31,.33),smoothstep(-1.,-.30,y));en=mix(en,vec3(.52,.55,.59),smoothstep(-.10,.03,y));en*=1.-.75*exp(-pow((y+.13)*14.,2.));
  en+=vec3(.50,.51,.53)*exp(-pow((y+.52+.10*r.x)*11.,2.));/* the long light streak */en+=vec3(.15,.155,.165)*exp(-pow((y+.80)*16.,2.));
  en+=vec3(1.3,1.22,1.08)*pow(max(dot(r,normalize(vec3(SUN))),0.),40.);float tx=dot(texture2D(map,vMapUv).rgb,vec3(.333));
  float br=.95+.10*fract(sin(floor(vBy*2.2)*12.9)*43.7);gl_FragColor.rgb=en*br*(.10+.44*tx)+gl_FragColor.rgb*.06;}`.replace('SUN',[SUN.x,SUN.y,SUN.z].map(v=>v.toFixed(3)).join(',')))};const k=m.customProgramCacheKey();m.customProgramCacheKey=()=>k+'steel';return m}
function txType(LTK){const TX={d:LTK,list:new Set(),n:0,cap:0,mats:[],G:null,M:null,wk:null},tl=new T3.TextureLoader(),T=(u,srgb)=>{const t=tl.load(u);if(srgb)t.colorSpace=T3.SRGBColorSpace;t.anisotropy=Math.min(4,REN.capabilities.getMaxAnisotropy());return t};
 const col=T(LTK.col,1),msk=T(LTK.mask,0);
 /* the repeating track link */const c=document.createElement('canvas');c.width=64;c.height=32;const x=c.getContext('2d');x.fillStyle='#57524b';x.fillRect(0,0,64,32);x.fillStyle='#7c7266';x.fillRect(4,10,24,19);x.fillRect(36,10,24,19);x.fillStyle='#918678';x.fillRect(4,27,24,2);x.fillRect(36,27,24,2);x.fillStyle='#26221e';x.fillRect(0,3,64,5);
 const tr=new T3.CanvasTexture(c);tr.colorSpace=T3.SRGBColorSpace;tr.wrapS=tr.wrapT=T3.RepeatWrapping;tr.anisotropy=4;
 const geo=(o,extra)=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(o.p),3));g.setAttribute('uv',new T3.BufferAttribute(new Float32Array(o.u),2));g.computeVertexNormals();if(extra)g.setAttribute('aw',new T3.BufferAttribute(new Float32Array(extra),3));return g};
 const tw=[];for(const f of LTK.tur.g)tw.push(f,0,0);
 const kw=[];for(let i=0;i<LTK.trk.p.length;i+=3)kw.push(LTK.trk.p[i+2]>0?1:-1,0,0);
 TX.G=[geo(LTK.body,LTK.body.w),geo(LTK.tur,tw),geo(LTK.trk,kw)];
 const mk=(o,vs,fs)=>{const m=new T3.MeshStandardMaterial(Object.assign({flatShading:true,roughness:.82,metalness:.04},o));m.onBeforeCompile=s=>{s.uniforms.uMsk={value:msk};
   s.vertexShader=s.vertexShader.replace('void main','attribute vec3 aw;attribute vec4 iT;attribute vec4 iM;varying vec4 vTm;varying float vGn;\nvoid main').replace('#include <begin_vertex>','#include <begin_vertex>\n vTm=iT;vGn=0.;'+vs).replace('#include <uv_vertex>','#include <uv_vertex>\n'+(o.trk||''));
   s.fragmentShader=s.fragmentShader.replace('void main','uniform sampler2D uMsk;varying vec4 vTm;varying float vGn;\nvoid main').replace('#include <map_fragment>','#include <map_fragment>\n'+fs)};m.customProgramCacheKey=()=>vs+fs;return m};
 /* amphibious carrier: iM.w carries two things, 10 x board step (200 = fully open) + gun recoil */
 const vn=s=>LTK.vane?s.replace('float c=cos(iM.w),s=sin(iM.w)','float w=-.0124*floor(iM.w/10.+.001),c=cos(w),s=sin(w)').replace('transformed.x-=iM.w','transformed.x-=mod(iM.w,10.)'):s;
 if(LTK.steel)steelNormals(TX.G[1]);
 /* paint: other sides' tanks lean towards their team colour so they can be told apart from far away (vTm.a; blue keeps the plain green) */
 const f1=v=>v.toFixed(3),team='diffuseColor.rgb*=vGn>.5?'+f1(LTK.gpaint)+':'+f1(LTK.paint)+';if(vGn<.5){float lm=dot(diffuseColor.rgb,vec3(.3,.55,.15));vec3 tn=vTm.rgb/max(max(vTm.r,vTm.g),max(vTm.b,.01));diffuseColor.rgb=mix(diffuseColor.rgb,lm*2.1*mix(vec3(1.),tn,.62),vTm.a);}float tk=texture2D(uMsk,vMapUv).r;diffuseColor.rgb=mix(diffuseColor.rgb*1.12,vTm.rgb*(.25+1.1*diffuseColor.r),tk);';
 const bodyM=mk({map:col},vn(`if(abs(aw.x)>.5){vTm.a=0.;/* tyres and road wheels keep their own colour */float ph=-(aw.x<0.?iM.x:iM.y);float c=cos(ph),s=sin(ph);vec2 q=transformed.xy-aw.yz;transformed.xy=aw.yz+vec2(c*q.x-s*q.y,s*q.x+c*q.y);}
  else{if(aw.y!=0.){/* the D9's ripper swings on its hinge */float c=cos(iM.w),s=sin(iM.w);vec2 q=transformed.xy-aw.yz;transformed.xy=aw.yz+vec2(c*q.x-s*q.y,s*q.x+c*q.y);}float c=cos(iM.z),s=sin(iM.z);vec2 q=transformed.xy-vec2(0.,3.);transformed.xy=vec2(0.,3.)+vec2(c*q.x-s*q.y,s*q.x+c*q.y);}`),team);
 const turM=LTK.steel?steelMat(mk({map:col},'if(aw.x>.5)vGn=1.;vBy=transformed.y;vWn=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);vWp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;',team)):mk({map:col},vn('if(aw.x>.5){vGn=1.;float dz=distance((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz,cameraPosition);transformed.yz=vec2(GY,0.)+(transformed.yz-vec2(GY,0.))*(1.+.7*smoothstep(260.,800.,dz));transformed.x-=iM.w;}'.replaceAll('GY',f1(LTK.gy))),team);
 const trkM=new T3.MeshStandardMaterial({map:tr,flatShading:true,roughness:.7,metalness:.15});trkM.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('void main','attribute vec3 aw;attribute vec4 iM;\nvoid main').replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv.y+=aw.x<0.?iM.x:iM.y;')};trkM.customProgramCacheKey=()=>'ltrk';
 TX.mats=[bodyM,turM,trkM];TX.col=col;
 /* burnt-out version: the same picture under soot and rust, smooth dents (the shape is too thin for crumple()) and closed track sides */
 const S=LTK.s,burn=(P,U,v)=>{const n=P.length/3,p=new Float32Array(n*3),c=new Float32Array(n*3),q=(x,y,z,k)=>Math.sin(x*.31+k*2.1+v)*Math.cos(z*.37+k*1.3)+Math.sin(y*.5+x*.13+k+v*2)*.6;
   for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];p[i*3]=x+q(x,y,z,1)*.45;p[i*3+1]=y+q(x,y,z,2)*.4-(y>7?.7:0);p[i*3+2]=z+q(x,y,z,3)*.45;
    const s=.5+.5*Math.sin(x*.55+v*3)*Math.cos(z*.6+y*.8+v),k=.16+.34*s*s;c[i*3]=k*(1.1+.5*s);c[i*3+1]=k*(1+.12*s);c[i*3+2]=k*.92}
   const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('uv',new T3.BufferAttribute(new Float32Array(U),2));g.setAttribute('color',new T3.BufferAttribute(c,3));g.computeVertexNormals();return g};
 const BP=LTK.body.p.slice(),BU=LTK.body.u.slice(),zo=LTK.zo*S,zi=LTK.zi*S;for(let i=0;i<LTK.body.p.length;i+=9){const a=LTK.body.p;if([2,5,8].every(k=>Math.abs(Math.abs(a[i+k])-zo)<.06)&&!LTK.body.w[i])for(const k of[0,2,1]){BP.push(a[i+k*3],a[i+k*3+1],Math.sign(a[i+k*3+2])*zi);BU.push(LTK.body.u[i/3*2+k*2],LTK.body.u[i/3*2+k*2+1])}}
 for(let i=0;i<LTK.trk.p.length;i+=3){BP.push(LTK.trk.p[i],LTK.trk.p[i+1],LTK.trk.p[i+2]);BU.push(...LTK.dark)}
 TX.wk={mat:new T3.MeshStandardMaterial({map:col,vertexColors:true,flatShading:true,roughness:.95,metalness:.05,side:T3.DoubleSide}),body:[0,1].map(v=>burn(BP,BU,v*1.7)),tur:[0,1].map(v=>burn(LTK.tur.p,LTK.tur.u,v*1.7+.6))};
 TX.wk.mat.onBeforeCompile=s=>{s.uniforms.uMsk={value:msk};s.fragmentShader=s.fragmentShader.replace('void main','uniform sampler2D uMsk;\nvoid main').replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb*=1.-.72*texture2D(uMsk,vMapUv).r;')}
 return TX}
TXU.ifv=txType(LTK);TXU.mbt=txType(MKV);TXU.apc=txType(APV);TXU.truck=txType(HLV);TXU.d9=txType(D9V);TXU.mbr=txType(BLV);TXU.aav=txType(AVV);TXU.mlrs=txType(MLV);TXU.rdog=txType(DGV);
const txMats=()=>[...Object.values(TXU).flatMap(q=>[...q.mats,q.wk.mat]),APX.mat,APX.cm,APX.bm,APX.pm,APX.lm];
/* ---------- APC add-ons (shapes in 16d-apc-mods.js). One InstancedMesh per
   kind, all with one shared picture; only the kinds in use are drawn ---------- */
const APX={M:{},mat:null};{const t=new T3.TextureLoader().load(APM.col);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=Math.min(4,REN.capabilities.getMaxAnisotropy());
 const m=APX.mat=new T3.MeshStandardMaterial({map:t,flatShading:true,roughness:.78,metalness:.06,side:T3.DoubleSide});
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('void main','attribute vec4 iT;varying vec4 vTm;\nvoid main').replace('#include <begin_vertex>','#include <begin_vertex>\n vTm=iT;');
  s.fragmentShader=s.fragmentShader.replace('void main','varying vec4 vTm;\nvoid main').replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb*=.80;{float lm=dot(diffuseColor.rgb,vec3(.3,.55,.15));vec3 tn=vTm.rgb/max(max(vTm.r,vTm.g),max(vTm.b,.01));diffuseColor.rgb=mix(diffuseColor.rgb,lm*2.1*mix(vec3(1.),tn,.62),vTm.a*.55);}')};m.customProgramCacheKey=()=>'apm';
 /* the hauler's crates are drawn the same way, with the hauler's own picture */APX.cm=new T3.MeshStandardMaterial({map:TXU.truck.col,flatShading:true,roughness:.85,metalness:0,color:0xe8e8e8});
 APX.pm=new T3.MeshStandardMaterial({color:0x8d9294,flatShading:true,roughness:.5,metalness:.3,side:T3.DoubleSide});/* propeller blades */
 APX.lm=new T3.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.8,metalness:.05});/* Rocket Artillery: legs, cradle, rocket tips */
 /* bridge sections, on the bridge layer and laid: the bridge layer's own picture, team stripe through the mask */
 const bm=APX.bm=TXU.mbr.mats[0].clone(),mk_=new T3.TextureLoader().load(BLV.mask);bm.onBeforeCompile=s=>{s.uniforms.uMsk={value:mk_};s.vertexShader=s.vertexShader.replace('void main','attribute vec4 iT;varying vec4 vTm;\nvoid main').replace('#include <begin_vertex>','#include <begin_vertex>\n vTm=iT;');
  s.fragmentShader=s.fragmentShader.replace('void main','uniform sampler2D uMsk;varying vec4 vTm;\nvoid main').replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb*1.12,vTm.rgb*(.25+1.1*diffuseColor.r),texture2D(uMsk,vMapUv).r);')};bm.customProgramCacheKey=()=>'mbsec'}
function apmGrow(k){const o=APX.M[k],P=k==='crate'?HLV.crate:k==='mbs'?BLV.sec:k==='prop'?AVP:MLP[k]||APM.parts[k],cap=o?o.cap*2:16,g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(P.p),3));g.setAttribute('uv',new T3.BufferAttribute(new Float32Array(P.u),2));if(P.c)g.setAttribute('color',new T3.BufferAttribute(new Float32Array(P.c),3));g.computeVertexNormals();
 const iT=new T3.InstancedBufferAttribute(new Float32Array(cap*4),4);iT.setUsage(T3.DynamicDrawUsage);g.setAttribute('iT',iT);const m=new T3.InstancedMesh(g,k==='crate'?APX.cm:k==='mbs'?APX.bm:k==='prop'?APX.pm:MLP[k]?APX.lm:APX.mat,cap);m.instanceMatrix.setUsage(T3.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;
 if(o){m.instanceMatrix.array.set(o.m.instanceMatrix.array);iT.array.set(o.iT.array);SC.remove(o.m);o.m.geometry.dispose();o.m.dispose()}SC.add(m);return APX.M[k]={m,iT,cap,n:o?o.n:0}}
/* Isaac's rules (28 Dec): the plain APC has no turret. A weapon needs APN of the same kind inside. It rises through the two-sided roof door,
   which then closes under it (the mortar's stays open); riflemen get four side guns that each cover half a circle. Two medics bring the
   crosses, two engineers the welding arm. */
const _ah=new T3.Matrix4(),_aw=new T3.Matrix4(),_ax=new T3.Matrix4(),_ay=new T3.Matrix4(),_av=new T3.Vector3(),APA=[.15*APM.s,2.34*APM.s],AL=[1.45*APM.s,1.35*APM.s,1.05*APM.s],ASH=.46*APM.s,APL=.62*APM.s;
function apmAdd(k,m,c,a){let Q=APX.M[k];if(!Q||Q.n>=Q.cap)Q=apmGrow(k);Q.m.setMatrixAt(Q.n,m);const t=Q.iT.array,n=Q.n*4;t[n]=c.r;t[n+1]=c.g;t[n+2]=c.b;t[n+3]=a;Q.n++}
const apEase=x=>x*x*(3-2*x),apTo=(v,t,d)=>v<t?Math.min(t,v+d):Math.max(t,v-d),apWrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* door and weapon, step by step: 0 shut, 1 door opens, 2 weapon rises (extra high, so the door clears it), 3 door closes, 4 ready (settles
   down), 5 lifts and door opens again, 6 weapon goes in, 7 door closes */
function apmDoor(q,want,dt){if(q.ds===undefined){q.ds=0;q.ho=q.hr=q.hl=0}const mor=q.hk==='mor',D1=dt/.65;
 switch(q.ds){case 0:if(want){q.hk=want;q.ds=1}break;
  case 1:q.ho=apTo(q.ho,1,D1);if(q.ho===1)q.ds=want===q.hk?2:7;break;
  case 2:q.hr=apTo(q.hr,1,dt/.8);q.hl=apTo(q.hl,mor?0:1,dt/.8);if(q.hr===1)q.ds=mor?4:3;break;
  case 3:q.ho=apTo(q.ho,0,D1);if(!q.ho)q.ds=4;break;
  case 4:q.hl=apTo(q.hl,0,dt/.45);if(want!==q.hk)q.ds=5;break;
  case 5:if(!mor)q.hl=apTo(q.hl,1,dt/.3);if(mor||q.hl===1)q.ho=apTo(q.ho,1,D1);if(q.ho===1)q.ds=6;break;
  case 6:q.hr=apTo(q.hr,0,dt/.7);q.hl=apTo(q.hl,0,dt/.7);if(!q.hr)q.ds=want?1:7;if(!q.hr&&want)q.hk=want;break;
  case 7:q.ho=apTo(q.ho,0,D1);if(!q.ho)q.ds=0}}
function apmPut(e,o,q,c,a,dt){const N=apcCount(e),H=_ah.makeTranslation(0,3,0).multiply(_tr.makeRotationZ(q.pit)).multiply(_tr.makeTranslation(0,-3,0)).premultiply(o.matrixWorld);let want=null;
 for(const k in N)if(N[k]>=APN&&APM.parts[k]&&APM.parts[k].w)want=k;
 if(q.wi!==e.mi){q.wi=e.mi;q.wr=1;q.wf=time}q.wr=Math.max(0,(q.wr||0)-dt*4);const busy=q.wf!==undefined&&time-q.wf<3,rel=apWrap(e.tang-e.ang);/* where the target is: + = to the right (z) */
 if(N.rifle>=APN){apmAdd('rifle',H,c,a);if(!q.rg)q.rg=[0,0,0,0];for(let i=0;i<4;i++){const G=APM.guns[i],sd=G[2]>0?1:-1,can=busy&&rel*sd>-.05,w=can?-sd*clamp(rel*sd,0,PI):-sd*.12;q.rg[i]=apTo(q.rg[i],w,dt*5);
   _aw.copy(H).multiply(_tr.makeTranslation(G[0],G[1],G[2])).multiply(_tr.makeRotationY(q.rg[i]));if(can&&q.wr)_aw.multiply(_tr.makeTranslation(-q.wr*q.wr*.7,0,0));apmAdd('rgun',_aw,c,a)}}
 if(N.med>=2)apmAdd('med',H,c,a);
 apmDoor(q,want,dt);const X0=APM.door[0],Y0=APM.door[1];
 if(q.ho>0){apmAdd('pit',H,c,a);const f=apEase(q.ho)*-2.6;for(const s of[-1,1]){_aw.copy(H).multiply(_tr.makeTranslation(X0,Y0,s*.75*APM.s));if(s>0)_aw.multiply(_tr.makeRotationY(PI));apmAdd('door',_aw.multiply(_tr.makeRotationX(f)),c,a)}}
 if(q.hr>0){const k=q.hk,yw=k==='fpv'?0:q.ds===4?-rel:0;q.hy=q.hy===undefined?0:q.hy+apWrap(yw-q.hy)*Math.min(1,dt*9);
  _aw.copy(H).multiply(_tr.makeTranslation(X0,Y0-(1-apEase(q.hr))*1.75*APM.s+apEase(q.hl)*APL,0)).multiply(_tr.makeRotationY(q.hy));if(q.wr&&k!=='fpv')_aw.multiply(_tr.makeTranslation(-q.wr*q.wr*(k==='sf'?.35:1.3),0,0));apmAdd(k,_aw,c,a);
  if(k==='sf'){/* the six barrels spin up to fire and run down afterwards */q.sp=apTo(q.sp||0,busy&&time-q.wf<.8?26:0,dt*(busy?60:14));q.sa=((q.sa||0)+q.sp*dt)%TAU;apmAdd('sfb',_aw.multiply(_tr.makeTranslation(.26*APM.s,.62*APM.s,0)).multiply(_tr.makeRotationX(q.sa)),c,a)}}else q.hy=undefined;
 /* welding arm, three links on a turning base: reaches for the nearest damaged vehicle or building in the repair circle, on any side */
 const en=N.eng>=2;q.ar=clamp((q.ar||0)+(en?dt:-dt)/.9,0,1);if(q.ar>0){let T=null;if(en&&dt>0){q.wt=(q.wt||0)-dt;if(q.wt<=0){q.wt=.35;q.wid=apcWeldT(e,N.eng)}}if(en&&q.wid)T=byId.get(q.wid);if(T&&(T.dead||T.hp>=T.max||!T.m))T=null;
  let yw=0,a1=1.25,a2=-1.0,a3=-1.2,st=1,near=false;
  if(T){const P=weldPt(e,T),t=time*2.3+e.id,h0=T.b?(T.bh||0)+7:altOf(T)+T.r*.42,dx=(P.x-e.x)/(P.d||1),dy=(P.y-e.y)/(P.d||1),sw=Math.sin(t)*(T.b?2.6:1.6);_av.set(P.x-dy*sw,h0+Math.sin(t*1.7),P.y+dx*sw).applyMatrix4(_ax.copy(H).invert());
   const x=_av.x-APA[0],z=_av.z,r=Math.hypot(x,z),h=_av.y-APA[1]-ASH;yw=Math.atan2(-z,x);const D0=Math.hypot(r,h),L=AL[0]+AL[1]+AL[2];st=clamp(D0*1.04/L,1,1.4);const l1=AL[0]*st,l2=AL[1]*st,l3=AL[2]*st;near=D0<=L*1.4+1;
   /* the torch comes in from above, flatter the further away it is; the other two links follow from that */
   const dn=-Math.min(1.05,1.5*(1-clamp(D0/(L*st),0,1))+.12)+Math.min(0,Math.atan2(h,r))*.6,wx=r-l3*Math.cos(dn),wy=h-l3*Math.sin(dn),D1=clamp(Math.hypot(wx,wy),Math.abs(l1-l2)+.4,l1+l2-.01),cE=clamp((D1*D1-l1*l1-l2*l2)/(2*l1*l2),-1,1);
   a2=-Math.acos(cE);a1=Math.atan2(wy,wx)+Math.atan2(l2*Math.sin(-a2),l1+l2*cE);a3=dn-a1-a2}
  const f=apEase(q.ar),g=Math.min(1,dt*5);if(q.ay===undefined){q.ay=yw;q.a1=a1;q.a2=a2;q.a3=a3;q.as=1}q.ay+=apWrap(yw-q.ay)*Math.min(1,dt*3.5);q.a1+=(a1-q.a1)*g;q.a2+=(a2-q.a2)*g;q.a3+=(a3-q.a3)*g;q.as+=(st-q.as)*g;
  const mx=(u,v)=>u+(v-u)*f;_aw.copy(H).multiply(_tr.makeTranslation(APA[0],APA[1]-(1-Math.min(1,q.ar*3))*.45*APM.s,0)).multiply(_tr.makeRotationY(q.ay*f));apmAdd('armb',_aw,c,a);
  _ay.copy(_aw).multiply(_tr.makeTranslation(0,ASH,0)).multiply(_tr.makeRotationZ(mx(.10,q.a1)));apmAdd('armu',_ax.copy(_ay).multiply(_tr.makeScale(q.as,1,1)),c,a);
  _ay.multiply(_tr.makeTranslation(AL[0]*q.as,0,0)).multiply(_tr.makeRotationZ(mx(2.95,q.a2)));apmAdd('armm',_ax.copy(_ay).multiply(_tr.makeScale(q.as,1,1)),c,a);
  _ay.multiply(_tr.makeTranslation(AL[1]*q.as,0,0)).multiply(_tr.makeRotationZ(mx(-2.9,q.a3)));apmAdd('armf',_ax.copy(_ay).multiply(_tr.makeScale(q.as,1,1)),c,a);
  if(T&&near&&dt>0&&Math.abs(a1-q.a1)<.2&&Math.abs(a2-q.a2)<.25&&Math.abs(a3-q.a3)<.3&&Math.abs(Math.sin(yw-q.ay))<.15&&Math.cos(yw-q.ay)>0){q.sk=(q.sk||0)-dt;if(q.sk<=0){q.sk=.04+Math.random()*.09;if(Math.random()<.12)q.sk+=.35;_av.set(AL[2]*q.as,0,0).applyMatrix4(_ay);weldFx(_av.x,_av.z,_av.y)}}}
 else{q.ay=undefined;q.wid=0}}
/* a burst of welding sparks and a blue-white flash */
function weldFx(x,y,h){if(!visAt(x,y))return;psF.add(x,h,y,0,0,0,.09,7+Math.random()*4,2,.75,.9,1,1);for(let i=0;i<nq(6);i++)psF.add(x,h,y,R1()*34,10+Math.random()*34,R1()*34,.25+Math.random()*.3,1.9,.8,1,.8+Math.random()*.2,.45,1,170);if(Math.random()<.3)psS.add(x,h+1,y,R1()*3,7+Math.random()*4,R1()*3,.9,2,8,.75,.77,.8,.28);fxLight(x,y,h+3,46,1.5,.1,0x9fd0ff)}
/* the hauler's load: crates fill the bed in order; each new one is let down into its place */
function cratePut(e,o,q,c,dt){const P=HLV.cp,N=P.length,w=e.cargo>0?Math.min(N,Math.ceil(e.cargo*N/(e.d.carry||150)-1e-6)):0;if(q.cn===undefined)q.cn=w;q.cn=w<q.cn?w:Math.min(w,q.cn+dt*2.6);const n=Math.ceil(q.cn);if(!n)return;
 const H=_ah.makeTranslation(0,3,0).multiply(_tr.makeRotationZ(q.pit)).multiply(_tr.makeTranslation(0,-3,0)).premultiply(o.matrixWorld);for(let i=0;i<n;i++){const k=clamp(i+1-q.cn,0,1);apmAdd('crate',_aw.copy(H).multiply(_tr.makeTranslation(P[i][0],P[i][1]+k*k*12,P[i][2])),c,0)}}
/* blade and ripper of the D9: the blade is carried a little above the ground while driving, comes down to work, shudders as it bites and lifts
   as the dozer backs off; the ripper drops into the ground for trenches */
function dozPose(e,q,ud,dt){const w=ud.rk||0,ph=(ud.rph||0)%1,push=ph<.68,mv=Math.abs(q.sv)>3,tr=e.ord&&e.ord.dig,h=Math.min(1,dt*(w>.3?7:3)),sh=push?Math.sin(time*47+e.id)*.012+Math.sin(time*31)*.008:0;
 const b=w>.3?(push?-.012:.13):mv?.18:0,r=w>.3?(tr?.24:-.28):mv?-.28:0;q.bl=(q.bl||0)+(b-(q.bl||0))*h;q.rp=(q.rp||0)+(r-(q.rp||0))*h;return[q.bl+sh*w,q.rp+(tr?sh*1.4*w:0)]}
/* bridge layer: the front claws go down and the arms swing up while the bridge is being laid or taken back; the sections that are not in use
   ride on top (all four without a bridge out). Section 0 is the top one, see mbPose in 07 */
const BLC=-.02,BLU=.42;
function brlPose(e,q,o,c,dt){const P=e.bdep,w=P?1:0;q.cl=apTo(q.cl===undefined?w:q.cl,w,dt/.8);let ar=0;if(P&&P.dur){const t=clamp((P.t-MB_T0)/2.6,0,1);ar=.62*Math.sin(PI*t)}q.am=(q.am||0)+(ar-(q.am||0))*Math.min(1,dt*8);
 const out=P?P.m||4:e.brg?e.brg.m||4:e.noB?4:0;if(out<4){const H=_ah.makeTranslation(0,3,0).multiply(_tr.makeRotationZ(q.pit)).multiply(_tr.makeTranslation(0,-3,0)).premultiply(o.matrixWorld);for(let i=0;i<4-out;i++)apmAdd('mbs',_aw.copy(H).multiply(_tr.makeTranslation(-30,9.09+i*1.2,0)),c,0)}
 return[q.am,BLU+(BLC-BLU)*apEase(q.cl)]}
/* amphibious carrier: the board on the bow swings open just before it drives into the water and folds back on land; afloat it sits deeper
   (the hull carries it, not the wheels) and the two propellers turn */
const AVP={p:[],u:[]};for(let i=0;i<4;i++){const a=i*PI/2,q=(r,b,x)=>[x,r*Math.sin(a+b),r*Math.cos(a+b)];for(const v of[q(.2,0,0),q(1.65,-.24,-.3),q(1.65,.24,.3)])AVP.p.push(...v);AVP.u.push(0,0,0,0,0,0)}
function aavPose(e,q,o,c,dt){const c_=Math.cos(e.ang),s_=Math.sin(e.ang),wet=e.gh<-1,ahead=!!e.path&&(onWater(e.x+c_*52,e.y+s_*52)||onWater(e.x+c_*26,e.y+s_*26));if(q.vo===undefined){q.vo=wet?1:0;q.dp=wet?1:0;q.wt=wet}
 q.vo=apTo(q.vo,wet||ahead?1:0,dt/.9);q.dp+=((wet?1:0)-q.dp)*Math.min(1,dt*3);o.matrixWorld.elements[13]-=5.4*q.dp-(q.dp>.5?Math.sin(time*1.7+e.id)*.45:0);
 if(wet!==q.wt){q.wt=wet;if(dt>0&&nearCam(e.x,e.y,1.6)&&visAt(e.x,e.y)){for(let i=0;i<nq(18);i++)psS.add(e.x+c_*22+R1()*12,1,e.y+s_*22+R1()*12,c_*14+R1()*16,14+Math.random()*20,s_*14+R1()*16,.8+Math.random()*.5,4,13,.92,.96,1,.65,60);}}
 if(wet)q.ps=((q.ps||0)+dt*(e.path?21:5))%TAU;const H=_ah.makeTranslation(0,3,0).multiply(_tr.makeRotationZ(q.pit)).multiply(_tr.makeTranslation(0,-3,0)).premultiply(o.matrixWorld);
 for(const s of[-1,1])apmAdd('prop',_aw.copy(H).multiply(_tr.makeTranslation(-19.55,5,s*5)).multiply(_tr.makeRotationX(s*(q.ps||0))),c,0);
 return Math.round(200*apEase(q.vo))*10}
/* Rocket Artillery: four stabiliser legs (a beam slides out of the chassis, then the plate goes down), the cradle and its lifting ram, and a tip in
   every loaded tube; sizes in model units, x forward, y up, z to the side */
const MLK=MLV.s/4.5455*1,MLP={};{const bxs=(k,L)=>{const P=MLP[k]={p:[],u:[],c:[]};for(const[x,y,z,a,b,c,col,tp]of L){const X=a/2,Y=b/2,Z=c/2,q=tp||1,V=[[-X,-Y,-Z],[X,-Y,-Z],[X,-Y,Z],[-X,-Y,Z],[-X*q,Y,-Z*q],[X*q,Y,-Z*q],[X*q,Y,Z*q],[-X*q,Y,Z*q]].map(v=>[(v[0]+x)*MLK,(v[1]+y)*MLK,(v[2]+z)*MLK]);_c.set(col).convertSRGBToLinear();
  for(const f of[[4,7,6,5],[0,4,5,1],[3,2,6,7],[1,5,6,2],[0,3,7,4]])for(const i of[0,1,2,0,2,3]){P.p.push(...V[f[i]]);P.u.push(0,0);P.c.push(_c.r,_c.g,_c.b)}}};
 bxs('mlb',[[0,4.75,-3,1.3,1.2,7.2,'#2a2c2a'],[0,4.75,.1,1.9,3.0,1.7,'#59614a']]);bxs('mlf',[[0,4.6,0,.95,3,.95,'#b9bcbb'],[0,3.0,0,3.5,.55,3.5,'#c8962a',.8]]);
 bxs('mlc',[[-1.6,8.3,0,7.4,1.7,1.5,'#2e302d',.7],[-4.9,8.6,0,2.0,2.0,2.3,'#4f5742',.8]]);bxs('mlr',[[.5/MLK,0,0,1/MLK,.9,.9,'#b9bcbb']]);
 {const P=MLP.mlt={p:[],u:[],c:[]},n=6;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,r=.74*MLK,w=(x,r,a)=>[x*MLK,r*Math.sin(a),r*Math.cos(a)];_c.set('#d9d3bf').convertSRGBToLinear();for(const v of[[.5,0,0],w(.08,r,b),w(.08,r,a)]){P.p.push(...v);P.u.push(0,0);P.c.push(_c.r,_c.g,_c.b)}}}}
function mlrsPut(e,q,o,c,dt){let d=e.dep||0;if(typeof XR!=='undefined'&&XR){/* highlights and replays do not record the legs: up while it drives, down while it aims */const w=!e.path&&!e.mv&&Math.abs(apWrap(e.tang-e.ang))>.03;if(w)q.xt=time;q.xd=apTo(q.xd||0,!e.path&&!e.mv&&(w||time-(q.xt||-99)<5)?1:0,dt/2);d=q.xd}
 const P=mlPose(d),S=MLK;o.matrixWorld.elements[13]+=.9*P.down;/* the legs take some of the weight */
 const H=_ah.makeTranslation(0,3,0).multiply(_tr.makeRotationZ(q.pit)).multiply(_tr.makeTranslation(0,-3,0)).premultiply(o.matrixWorld);
 if(d>0)for(const x of[5,-18.9])for(const s of[1,-1]){_aw.copy(H).multiply(_tr.makeTranslation(x*S,0,0));if(s<0)_aw.multiply(_tr.makeRotationY(PI));_aw.multiply(_tr.makeTranslation(0,0,(5.7+5.4*P.out)*S));apmAdd('mlb',_aw,c,0);apmAdd('mlf',_aw.multiply(_tr.makeTranslation(0,-3.35*S*P.down,0)),c,0)}
 /* boxes: turn round the ring on the deck, rise round the pin at the back */
 const up=ML_UP*P.up,yw=-apWrap(e.tang-e.ang)*P.up,R=_ay.copy(H).multiply(_tr.makeTranslation(ML_RING*S,0,0)).multiply(_tr.makeRotationY(yw));
 if(P.up>0){apmAdd('mlc',R,c,0);const ax=3*S,ay=7.6*S,L=14*S,bx=-5.1*S+L*Math.cos(up),by=8.3*S+L*Math.sin(up),l=Math.hypot(bx-ax,by-ay);apmAdd('mlr',_aw.copy(R).multiply(_tr.makeTranslation(ax,ay,0)).multiply(_tr.makeRotationZ(Math.atan2(by-ay,bx-ax))).multiply(_tr.makeScale(l,1,1)),c,0)}
 _tm.copy(R).multiply(_tr.makeTranslation(-5.1*S,8.6*S,0)).multiply(_tr.makeRotationZ(up));
 /* tubes empty one after the other, and fill again after the twelfth */const ld=!(e.sn>0)&&!(e.bl>0)&&e.lfT!==undefined,n=ld?0:e.mi||0,all=ld?clamp((time-e.lfT-3)*1.05,0,12):12;
 for(let i=0;i<12;i++){if(n?i>0&&i<=n:i>=all)continue;const T=ML_TUBE[i];apmAdd('mlt',_aw.copy(_tm).multiply(_tr.makeTranslation(22.2*S,(T[1]-8.6)*S,T[0]*S)),c,0)}
 _mlM.copy(_tm)}
const _mlM=new T3.Matrix4();
/* the laid bridges */
function mbDraw(){for(const P of MBS){if(!P.g||!P.g.visible)continue;P.g.updateMatrixWorld(true);_c.set(PAL[P.tm||0].m).convertSRGBToLinear();for(const m of P.mv)apmAdd('mbs',m.matrixWorld,_c,0)}}
function txGrow(TX,n){if(TX.M)for(const m of TX.M){SC.remove(m);m.dispose()}const cap=TX.cap=Math.max(64,n*2);
 const iT=new T3.InstancedBufferAttribute(new Float32Array(cap*4),4),A=[0,1].map(()=>new T3.InstancedBufferAttribute(new Float32Array(cap*4),4));for(const a of[iT,...A])a.setUsage(T3.DynamicDrawUsage);
 TX.iT=iT;TX.A=A;/* A[0]: wheel turn left, right, body pitch, gun recoil; A[1]: track roll left, right */
 TX.M=TX.G.map((g0,i)=>{const g=g0.clone();g.setAttribute('iT',iT);g.setAttribute('iM',A[i===2?1:0]);const m=new T3.InstancedMesh(g,TX.mats[i],cap);m.instanceMatrix.setUsage(T3.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;m.count=0;SC.add(m);return m})}
/* the same shape in plain colours, for icons and wrecks */
function txGeo(type,tm){const LTK=TXU[type].d,p=PAL[tm]||PAL[0],mkG=o=>{const n=o.p.length/3,c=new Float32Array(n*3);for(let i=0;i<n;i++){const f=o.c[(i/3)|0];if(f[3])_c.set(p.m).convertSRGBToLinear();else _c.setRGB(f[0]/255,f[1]/255,f[2]/255).convertSRGBToLinear();c[i*3]=_c.r*1.15;c[i*3+1]=_c.g*1.15;c[i*3+2]=_c.b*1.15}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(o.p),3));g.setAttribute('color',new T3.BufferAttribute(c,3));g.computeVertexNormals();return g};
 const trk={p:LTK.trk.p,c:LTK.trk.p.map(()=>[84,78,70,0])},X=LTK.icn||{p:[],c:[]},body={p:LTK.body.p.concat(trk.p,X.p),c:LTK.body.c.concat(trk.c,X.c)};
 const G={body:{lit:mkG(body),glow:null,blur:null},tur:LTK.tur.p.length?{lit:mkG(LTK.tur),glow:null,blur:null}:null,tp:LTK.tp,rot:null,kit:null};G.muz=muzOf(G,type);return G}
/* e.m for a painted unit: empty groups that 18-effects.js poses as usual */
function txModel(e){const tm=e.team>=0&&teams&&teams[e.team]?teams[e.team].col:0,LTK=TXU[e.type].d,G=modelGeo(e.type,tm),o=new T3.Group(),t=new T3.Group();t.position.set(...LTK.tp);o.add(t);o.userData.tur=t;o.userData.tp0=LTK.tp.slice();o.userData.muz=G.muz;o.userData.tx={e,tm,l:0,r:0,sv:0,pit:0,x:null};o.scale.setScalar(1.2);TXU[e.type].list.add(o);return o}
const _tm=new T3.Matrix4(),_tr=new T3.Matrix4();
function txSync(dt){for(const k in APX.M)APX.M[k].n=0;for(const k in TXU)txSync1(TXU[k],dt);mbDraw();for(const k in APX.M){const Q=APX.M[k];Q.m.count=Q.n;Q.m.visible=Q.n>0;if(Q.n){Q.m.instanceMatrix.needsUpdate=true;Q.iT.needsUpdate=true}}}
function txSync1(TX,dt){const LTK=TX.d,L=[];for(const o of TX.list){if(o.parent!==entRoot){TX.list.delete(o);continue}if(o.visible&&entRoot.visible)L.push(o)}
 if(L.length>TX.cap||!TX.M)txGrow(TX,L.length);const[B_,U_,K_]=TX.M,iT=TX.iT.array,a=TX.A[0].array,k=TX.A[1].array,R=LTK.wr*LTK.s*1.2,LK=LTK.lk*LTK.s*1.2,W2=LTK.hw*LTK.s*1.2;let n=0;
 for(const o of L){const q=o.userData.tx,e=q.e,me=o.matrixWorld.elements,x=me[12],z=me[14],an=Math.atan2(me[2],me[0]);/* where it really is on screen */
  if(LTK===AVV)q.vw=aavPose(e,q,o,_c,dt);
  if(q.x===null){q.x=x;q.z=z;q.an=an}const dx=x-q.x,dz=z-q.z,ds=Math.hypot(dx,dz)<60?dx*Math.cos(an)+dz*Math.sin(an):0;let da=an-q.an;da=Math.atan2(Math.sin(da),Math.cos(da));q.x=x;q.z=z;q.an=an;
  q.l=(q.l+ds+da*W2)%(LK*R*400);q.r=(q.r+ds-da*W2)%(LK*R*400);
  if(dt>0){const v=ds/dt,h=Math.min(1,dt*3.5);q.sv+=(v-q.sv)*h;const want=clamp((v-q.sv)/(e.d.spd||60),-1,1)*.075+(Math.abs(v)>4?Math.sin(time*13+e.id)*.004:0);q.pit+=(want-q.pit)*Math.min(1,dt*9)}
  const ud=o.userData;if(e.cd>(q.cd||0)+.12&&e.tgt)ud.rec=Math.max(ud.rec||0,.75);/* just fired */q.cd=e.cd;const rec=ud.rec>0?ud.rec*ud.rec:0,c=_c.set(PAL[q.tm].m).convertSRGBToLinear();
  iT[n*4]=c.r;iT[n*4+1]=c.g;iT[n*4+2]=c.b;iT[n*4+3]=q.tm?(LTK.tnt===undefined?.62:LTK.tnt):0;a[n*4]=q.l/R;a[n*4+1]=q.r/R;a[n*4+2]=q.pit;const dzp=LTK===D9V?dozPose(e,q,ud,dt):LTK===BLV?brlPose(e,q,o,c,dt):null;a[n*4+3]=dzp?dzp[1]:rec*LTK.slide+(q.vw||0);k[n*4]=(q.l/LK)%64;k[n*4+1]=(q.r/LK)%64;
  if(LTK===MLV)mlrsPut(e,q,o,c,dt);else if(LTK===DGV)dogPut(e,q,o,c,ds,da,dt);B_.setMatrixAt(n,o.matrixWorld);K_.setMatrixAt(n,o.matrixWorld);
  /* turret: follows the hull's dip, turns on its own; only the barrel slides back */
  _tm.makeTranslation(0,3,0).multiply(_tr.makeRotationZ(q.pit)).multiply(_tr.makeTranslation(LTK.tp[0],LTK.tp[1]-3,LTK.tp[2])).multiply(dzp?_tr.makeRotationZ(dzp[0]):_tr.makeRotationY(ud.tur.rotation.y));_tm.premultiply(o.matrixWorld);if(LTK===MLV)_tm.copy(_mlM);U_.setMatrixAt(n,_tm);{const f=flOf(e.team);if(f>=0)flPut(e.type,f,_ax.makeTranslation(0,3,0).multiply(_tr.makeRotationZ(q.pit)).multiply(_tr.makeTranslation(0,-3,0)).premultiply(o.matrixWorld),_tm)}if(LTK===APV&&(e.cargoU&&e.cargoU.length||q.ds||q.ar>0)){apmPut(e,o,q,c,q.tm?1:0,dt);c.set(PAL[q.tm].m)}if(LTK===HLV&&(e.cargo>0||q.cn))cratePut(e,o,q,c,dt);n++}
 for(const m of TX.M){m.count=n;m.visible=n>0&&m.geometry.attributes.position.count>0;m.instanceMatrix.needsUpdate=true}for(const q of[TX.iT,...TX.A])q.needsUpdate=true;TX.n=n}

