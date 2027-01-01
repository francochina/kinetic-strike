/* ---------- artillery rockets in flight (v11.3, drawing only; the flight itself is mrkStep in 07c) ----------
   A rocket with fins, flame while the motor burns, back-blast at the launcher, and a smoke trail that stays in the air: it widens, drifts with the
   wind and fades. All trails are one mesh (ribbons turned to the camera); the graphics chip ages them, so old trails cost nothing to keep. */
const RTR={N:150,S:40,life:9,at:0,end:-99,sl:[],m:null,wx:0,wz:0,U:{tN:{value:0},wd:{value:new T3.Vector2()}}};
{const V=RTR.N*(RTR.S+1)*2,g=new T3.BufferGeometry(),ix=[];RTR.P=new Float32Array(V*3);RTR.D=new Float32Array(V*3);RTR.Q=new Float32Array(V*4).fill(-1e4);/* Q: side -1/1, time it was made, strength, distance along the trail */
 for(let n=0;n<RTR.N;n++){const o=n*(RTR.S+1)*2;for(let i=0;i<RTR.S;i++){const a=o+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}RTR.sl.push({p:null,n:0,t:-99})}
 const A=(k,a,n)=>{const b=new T3.BufferAttribute(a,n);b.setUsage(T3.DynamicDrawUsage);g.setAttribute(k,b);return b};RTR.a=[A('position',RTR.P,3),A('aD',RTR.D,3),A('aQ',RTR.Q,4)];g.setIndex(ix);
 const c=document.createElement('canvas');c.width=128;c.height=32;const x=c.getContext('2d');x.fillStyle='#8a8a8a';x.fillRect(0,0,128,32);for(let i=0;i<90;i++){const X=Math.random()*128,Y=Math.random()*32,r=3+Math.random()*9,l=Math.random()<.5?255:30;for(const k of[-128,0,128]){const q=x.createRadialGradient(X+k,Y,0,X+k,Y,r);q.addColorStop(0,`rgba(${l},${l},${l},.45)`);q.addColorStop(1,`rgba(${l},${l},${l},0)`);x.fillStyle=q;x.fillRect(X+k-r,Y-r,r*2,r*2)}}
 const tx=new T3.CanvasTexture(c);tx.wrapS=T3.RepeatWrapping;
 const mat=new T3.ShaderMaterial({uniforms:{...RTR.U,map:{value:tx}},transparent:true,depthWrite:false,side:T3.DoubleSide,
  vertexShader:`attribute vec3 aD;attribute vec4 aQ;uniform float tN;uniform vec2 wd;varying vec4 vV;varying float vU,vH,vK;void main(){vK=0.;vH=aQ.z>.9?0.:1.;float g=tN-aQ.y,k=g/(${RTR.life.toFixed(1)}*length(aD));/* the length of aD = how long this kind of smoke lasts */
   vec3 p=position;if(g<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);vV=vec4(0.);vU=0.;return;}
   float s=sin(aQ.w*.045+aQ.y*3.),q=cos(aQ.w*.031+aQ.y*5.);p+=vec3(wd.x,0.,wd.y)+vec3(s,.45*q+.35,q)*.9*g;/* wd: how far the wind has blown in all; the start is taken off in rtrPut */
   vec3 v=normalize(cameraPosition-p),e=normalize(cross(aD,v)+vec3(1e-5));float w=(1.2+2.8*sqrt(g)+.7*g)*(.55+.45*aQ.z);p+=e*aQ.x*w;/* aQ.x: side, and the width of this kind */float sd=sign(aQ.x);
   vV=vec4(sd,(1.-k)*aQ.z*smoothstep(0.,.05,g),e.y*sd,g);vK=k;vU=aQ.w/66.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform sampler2D map;varying vec4 vV;varying float vU,vH,vK;void main(){float d=abs(vV.x),n=texture2D(map,vec2(vU,vV.x*.42+.5)).r;float k=vK;/* holes open up in it as it gets older */float a=smoothstep(1.,.25,d+(.5-n)*.75*min(1.,.35+vV.w*.5))*smoothstep(k*1.05-.35,k*1.05,n+.12)*vV.y*.92;if(a<.01)discard;
   vec3 c=mix(vec3(.70,.70,.72),vec3(1.,1.,.99),clamp(.55+.5*vV.z+(n-.5)*.5,0.,1.));c=mix(vec3(1.,.72,.36),c,max(smoothstep(.02,.22,vV.w),vH));gl_FragColor=vec4(c,a);}`});
 RTR.m=new T3.Mesh(g,mat);RTR.m.frustumCulled=false;RTR.m.renderOrder=4;RTR.m.visible=false;SC.add(RTR.m)}
function rtrPut(s,i,x,y,z,dx,dy,dz,st,ds){const b=(s*(RTR.S+1)+i)*2;for(let k=0;k<2;k++){const o=b+k,P=RTR.P,D_=RTR.D,Q=RTR.Q;P[o*3]=x-RTR.wx;P[o*3+1]=y;P[o*3+2]=z-RTR.wz;D_[o*3]=dx;D_[o*3+1]=dy;D_[o*3+2]=dz;Q[o*4]=k?RTR.w:-RTR.w;Q[o*4+1]=RTR.now;Q[o*4+2]=st;Q[o*4+3]=ds}}
/* the first slot whose smoke is gone, else the oldest: keeps the part of the mesh that is drawn short */
function rtrSlot(){let b=0,bt=1e9;for(let i=0;i<RTR.N;i++){const S=RTR.sl[i];if(!S.p&&RTR.now-S.t>RTR.life)return i;if(S.t<bt){bt=S.t;b=i}}return b}
/* one more piece of trail; a fresh slot when the rocket is new or its slot is full */
function rtrAdd(p,x,y,z,dx,dy,dz,st){let s=p._rs,S=RTR.sl[s];
 if(s===undefined||S.p!==p||S.n>RTR.S){const go=S&&S.p===p?p._rl:null;s=p._rs=rtrSlot();S=RTR.sl[s];S.w=RTR.w;S.p=p;S.n=0;S.done=0;S.d=go?go[7]:Math.random()*400;const q=(s*(RTR.S+1))*2*4;RTR.Q.fill(-1e4,q,q+(RTR.S+1)*8);if(go){rtrPut(s,0,...go);S.n=1}else{rtrPut(s,0,x,y,z,dx,dy,dz,0,S.d);S.n=1;S.x=x;S.y=y;S.z=z}}
 const L=Math.hypot(x-S.x,y-S.y,z-S.z),i=Math.min(S.n,RTR.S);/* the last piece follows the rocket until it is long enough */
 for(let k=i;k<=RTR.S;k++)rtrPut(s,k,x,y,z,dx,dy,dz,st,S.d+L);
 if(L>=(p.seg||13)){S.n++;S.d+=L;S.x=x;S.y=y;S.z=z;p._rl=[x,y,z,dx,dy,dz,st,S.d]}S.f=RTR.fr;S.t=RTR.now;RTR.end=RTR.now+RTR.life;S.ch=1}
/* the rocket has hit: its trail thins out at the end instead of being cut off */
function rtrClose(s,S){S.done=1;S.p=null;const o=s*(RTR.S+1);for(let k=Math.max(0,Math.min(S.n,RTR.S)-1);k<=RTR.S;k++)for(const e of[0,1])RTR.Q[((o+k)*2+e)*4+2]*=k<Math.min(S.n,RTR.S)?.5:0;S.ch=1}
/* the rocket itself: pale body, dark nose, yellow band, four fins; points along +x */
pjG.mrk=build((l=>{CY(l,'#dcdcd4',-.5,0,0,.95,11,{ax:'x',seg:8,glow:1});CY(l,'#3c4234',6.1,0,0,.7,2.4,{ax:'x',seg:8,glow:1});B(l,'#3c4234',7.7,0,0,1.2,.7,.7,{glow:1});CY(l,'#e0a528',3.6,0,0,1.02,.8,{ax:'x',seg:8,glow:1});B(l,'#8f968f',-5.2,0,0,2.2,.25,4.6,{glow:1});B(l,'#8f968f',-5.2,0,0,2.2,4.6,.25,{glow:1});return l})([]));
pjG.mfl=build((l=>{CY(l,'#fff6cf',-8.2,0,0,.75,4,{ax:'x',seg:6,glow:1});CY(l,'#ffb347',-11,0,0,.5,5,{ax:'x',seg:6,glow:1});return l})([]));
pjPool.mrk=[];pjPool.mfl=[];pjN.mrk=pjN.mfl=0;
/* back-blast: fire and smoke out of the rear of the tube, dust rolling away over the ground */
function mrkBlast(x,y,h,ux,uh,uz){const bx=x-ux*30,bz=y-uz*30,bh=Math.max(GH(bx,bz)+3,h-uh*30),hl=Math.hypot(ux,uz)||1,cx=ux/hl,cz=uz/hl;
 for(let i=0;i<nq(9);i++){const v=50+Math.random()*120;psF.add(bx,bh,bz,-ux*v+R1()*26,-uh*v*.5+R1()*18,-uz*v+R1()*26,.14+Math.random()*.16,7+Math.random()*4,2,1,.68,.26,.95)}
 for(let i=0;i<nq(14);i++){const v=34+Math.random()*95;psS.add(bx-cx*i*1.3,bh*.6+GH(bx,bz)*.4+R1()*3,bz-cz*i*1.3,-cx*v+R1()*34,4+Math.random()*13,-cz*v+R1()*34,1.9+Math.random()*1.8,9,34+Math.random()*20,.93,.91,.87,.8)}
 for(let i=0;i<nq(8);i++){const a=i/8*TAU+Math.random(),v=26+Math.random()*26;psS.add(bx+Math.cos(a)*7,GH(bx,bz)+2,bz+Math.sin(a)*7,Math.cos(a)*v,2+Math.random()*4,Math.sin(a)*v,1.5+Math.random()*.9,8,30,.74,.64,.49,.6)}
 for(let i=0;i<4;i++)psF.add(x+ux*i*3,h+uh*i*3,y+uz*i*3,ux*40,uh*40,uz*40,.12+i*.02,11-i*1.5,3,1,.80,.42,1);
 fxLight(x,y,h+4,130,1.9,.22,0xffb35a)}
function mrkDraw(dt){RTR.fr=(RTR.fr||0)+1;RTR.now=RTR.U.tN.value=(RTR.now||0)+dt;/* its own clock: the game's stands still in the highlights */if(time<RTR.gt){RTR.Q.fill(-1e4);RTR.end=-99;RTR.dirty=1;for(const S of RTR.sl){S.p=null;S.t=-99}}/* a new battle */RTR.gt=time;RTR.wx+=WIND.x*.22*dt;RTR.wz+=WIND.y*.22*dt;RTR.U.wd.value.set(RTR.wx,RTR.wz);pjN.mrk=pjN.mfl=0;
 for(const p of projs){if(p.k!=='mrk')continue;const h=pH(p);if(!p.sv){if(!visAt(p.x,p.y))continue;p.sv=1;}/* once seen it can be followed over unexplored ground */
  let yaw=p.a||0,pit=p.pt===undefined?ML_UP:p.pt;if(p.lx!==undefined){const dx=p.x-p.lx,dz=p.y-p.lz,dh=h-p.lh,l=Math.hypot(dx,dz);if(l+Math.abs(dh)>.05){yaw=Math.atan2(dz,dx);pit=Math.atan2(dh,l)}else if(p.yw!==undefined)yaw=p.yw}
  const cp=Math.cos(pit),ux=Math.cos(yaw)*cp,uh=Math.sin(pit),uz=Math.sin(yaw)*cp;if(p.q0===undefined){p.q0=1;if(h-GH(p.x,p.y)<60&&dt>0)mrkBlast(p.x,p.y,h,ux,uh,uz);p.bt=RTR.now}
  const m=pjGet('mrk');m.position.set(p.x,h,p.y);m.rotation.set((RTR.now*7+(p._rs||0))%TAU,-yaw,pit,'YZX');m.scale.setScalar(.92);
  const burn=RTR.now-p.bt<MRK_BURN,tx=p.x-ux*6,th=h-uh*6,tz=p.y-uz*6;
  if(burn){const f=pjGet('mfl'),s=.85+Math.random()*.5;f.position.copy(m.position);f.rotation.copy(m.rotation);f.scale.set(.92*s,.92,.92);
   if(dt>0){psF.add(tx-ux*3,th-uh*3,tz-uz*3,0,0,0,.07,12,7,1,.62,.22,.8);psF.add(tx,th,tz,-ux*60+R1()*12,-uh*60+R1()*12,-uz*60+R1()*12,.16,4.5,1,1,.8,.4,.9)}}
  if(dt>0){RTR.w=1;rtrAdd(p,tx,th,tz,ux,uh,uz,burn?1:.72)}p.yw=yaw;p.pt=pit;p.lx=p.x;p.lz=p.y;p.lh=h}}
/* after all missiles are drawn: close the trails of those that have gone, send only the changed trails to the graphics chip */
function rtrFlush(dt){let hi=-1;const V=(RTR.S+1)*2;for(const a of RTR.a)a.clearUpdateRanges();
 for(let i=0;i<RTR.N;i++){const S=RTR.sl[i];if(dt>0&&S.p&&!S.done&&S.f!==RTR.fr)rtrClose(i,S);if(S.p||RTR.now-S.t<RTR.life)hi=i;if(S.ch){S.ch=0;if(!RTR.dirty)for(const a of RTR.a)a.addUpdateRange(i*V*a.itemSize,V*a.itemSize);S.up=1}}
 if(RTR.dirty||RTR.sl.some(S=>S.up)){for(const a of RTR.a)a.needsUpdate=true;if(RTR.dirty)for(const a of RTR.a)a.clearUpdateRanges();for(const S of RTR.sl)S.up=0}RTR.dirty=0;RTR.m.geometry.setDrawRange(0,(hi+1)*RTR.S*6);RTR.m.visible=hi>=0}
/* ---- smoke of the other missiles, each like the real kind (Isaac) ----
   b: seconds the motor burns, s/c: smoke while it burns / afterwards (0 = none), w: width, l: how long it lasts (1 = 9 s), f: size of the flame
   Cruise and anti-ship missiles: a booster with thick smoke, then a small jet engine without any. Modern air missiles: low-smoke motors. */
const TRK={bal:{b:1.9,s:1,c:.3,w:2.3,l:1,f:2.2},cruise:{b:1.5,s:1,c:0,w:1.35,l:1,f:1.5},skim:{b:1,s:.95,c:0,w:1.05,l:.8,f:1.2},vls:{b:1,s:1,c:.34,w:1,l:.75,f:1.1},sam:{b:.8,s:1,c:.34,w:1,l:.75,f:1},
 pad:{b:.45,s:.75,c:.26,w:.6,l:.4,f:.6},aam:{b:9,s:.3,c:.3,w:.6,l:.3,f:.6},agm:{b:.9,s:.42,c:.16,w:.6,l:.35,f:.6},top:{b:.4,s:.5,c:.13,w:.55,l:.3,f:.5},hyd:{b:.5,s:.75,c:.2,w:.5,l:.4,f:.5}};
function trailStep(p,k,x,y,z,ux,uh,uz,dt){const T=TRK[k];if(!T)return;p.bt=(p.bt||0)+dt;const on=p.bt<T.b;
 if(on){psF.add(x-ux*2*T.f,y-uh*2*T.f,z-uz*2*T.f,0,0,0,.07,9*T.f,5*T.f,1,.64,.26,.75);if(T.f>=1)psF.add(x,y,z,-ux*50+R1()*9,-uh*50+R1()*9,-uz*50+R1()*9,.15,3.6*T.f,1,1,.8,.42,.85)}
 const st=on?T.s:T.c;if(st<=0)return;RTR.w=T.w;if(p.seg===undefined)p.seg=p.d0?Math.max(9,p.d0*(k==='bal'?1.5:k==='cruise'?.8:1.15)/36):14;rtrAdd(p,x,y,z,ux*T.l,uh*T.l,uz*T.l,st)}
