/* ---------- Robo Dog (v11.5): four legs with real hips and knees ----------
   The feet are worked out first (on the ground while the body moves over them, then lifted and swung forward), the joints follow from that.
   Trot: two diagonal legs at a time, one step per distance covered, so the feet do not slide. Drawing only. Sizes in model units. */
const DGK=DGV.s/4.5455,DG={hip:[7.6,-7.6],hy:11.2,l1:6.1,l2:6.3,st:10.4,z:5.05,ft:.25};
{const G='#5b5e46',E='#686b50',K='#27292a',S='#74786f',R='#1b1c1c',Y='#35e6f2';
 /* L: [top x,y,z, half x, half z, bottom x,y,z, half x, half z, colour] = a tapered block; discs: [x,y,z,r,thickness,colour] */
 const mk=(k,L,D_,ms)=>{const P=MLP[k]={p:[],u:[],c:[],h:[]},tri=(a,b,c,col)=>{_c.set(col).convertSRGBToLinear();const h=parseInt(col.slice(1),16);P.h.push([h>>16,h>>8&255,h&255,0]);for(const v of[a,b,c]){P.p.push(v[0]*DGK,v[1]*DGK,v[2]*DGK);P.u.push(0,0);P.c.push(_c.r,_c.g,_c.b)}};
  for(const[ax,ay,az,ah,aw,bx,by,bz,bh,bw,col]of L){const V=[[bx-bh,by,bz-bw],[bx+bh,by,bz-bw],[bx+bh,by,bz+bw],[bx-bh,by,bz+bw],[ax-ah,ay,az-aw],[ax+ah,ay,az-aw],[ax+ah,ay,az+aw],[ax-ah,ay,az+aw]];for(const f of[[4,7,6,5],[0,4,5,1],[3,2,6,7],[1,5,6,2],[0,3,7,4]]){tri(V[f[0]],V[f[1]],V[f[2]],col);tri(V[f[0]],V[f[2]],V[f[3]],col)}}
  for(const[x,y,z,r,t,col,cap]of D_){const n=r>1.5?8:6,q=(i,w)=>[x+r*Math.cos(i*TAU/n),y+r*Math.sin(i*TAU/n),z+w];for(let i=0;i<n;i++){tri(q(i,0),q(i+1,0),q(i+1,t),col);tri(q(i,0),q(i+1,t),q(i,t),col);tri([x,y,z+t],q(i,t),q(i+1,t),cap||col)}}};
 /* made for the right side (z = outwards); the left side is the same part turned over by a mirrored matrix, so its own copy keeps the faces right */
 const both=(k,L,D_)=>{mk(k+'R',L,D_);const A=MLP[k+'R'],B=MLP[k+'L']={p:[],u:A.u,c:A.c,h:A.h};for(let i=0;i<A.p.length;i+=9)for(const j of[0,2,1])B.p.push(A.p[i+j*3],A.p[i+j*3+1],-A.p[i+j*3+2])};
 both('dgu',[[0,.3,0,1.45,.75,0,-5.9,0,1.0,.7,G]],[[0,0,-1.9,1.8,2.9,G,S],[0,-6.1,-.85,1.1,1.75,K,S]]);
 both('dgl',[[0,.1,0,.8,.5,0,-5.6,0,.5,.45,K],[.55,-.7,0,.5,.6,.35,-4.4,0,.32,.55,E],[0,-4.9,0,.62,.62,.15,-6.5,0,.95,.72,R]],[]);
 mk('dgh',[[16.15,13.5,1,.3,.6,16.15,12.9,1,.3,.6,Y],[16.15,13.5,-1,.3,.6,16.15,12.9,-1,.3,.6,Y]],[])}
/* hip and knee angles for a foot at (fx forward, h below the hip); the knee always points back */
function dogIK(fx,h){const a=DG.l1,b=DG.l2,d=Math.min(Math.hypot(fx,h),a+b-.05);return[Math.atan2(fx,h)-Math.acos((a*a+d*d-b*b)/(2*a*d)),PI-Math.acos((a*a+b*b-d*d)/(2*a*b))]}
const dogLegs=[[0,1,0],[0,-1,.5],[1,1,.5],[1,-1,0]];/* front/back, side, place in the step: diagonal legs together */
/* icon and wreck are made once: standing legs for the icon, folded legs for the wreck */
function dogStill(h,lie){const p=[],c=[],m=new T3.Matrix4(),n=new T3.Matrix4(),v=new T3.Vector3();for(const[i,s]of dogLegs){const[a,b]=lie?[i?-1.15:1.2,i?2.1:-1.7]:dogIK(-.8,DG.st);
  m.makeTranslation(DG.hip[i]*DGK,h*DGK,s*DG.z*DGK).multiply(n.makeRotationZ(a));for(const k of['dgu','dgl']){if(k==='dgl')m.multiply(n.makeTranslation(0,-DG.l1*DGK,0)).multiply(n.makeRotationZ(b));const P=MLP[k+(s>0?'R':'L')];for(let q=0;q<P.p.length;q+=3){v.set(P.p[q],P.p[q+1],P.p[q+2]).applyMatrix4(m);p.push(v.x,v.y,v.z)}c.push(...P.h)}}return{p,c}}
{const e=MLP.dgh,L=dogStill(DG.hy,0);DGV.icn={p:L.p.concat(e.p),c:L.c.concat(e.h)};
 /* wreck: lies on its belly, legs folded out */const W=TXU.rdog.wk,Q=dogStill(3.6,1),drop=-7.4*DGK;
 for(const k of['body','tur'])W[k]=W[k].map(g=>{if(k==='tur'){g.translate(0,drop,0);return g}g.translate(0,drop,0);const A=g.attributes,n=Q.p.length/3,P=new Float32Array(A.position.array.length+n*3),U=new Float32Array(A.uv.array.length+n*2),C=new Float32Array(P.length);P.set(A.position.array);P.set(Q.p,A.position.array.length);U.set(A.uv.array);C.set(A.color.array);
  for(let i=0;i<n;i++){U[A.uv.array.length+i*2]=DGV.dark[0];U[A.uv.array.length+i*2+1]=DGV.dark[1];const s=.55+.35*Math.sin(i*.7);C[A.color.array.length+i*3]=s;C[A.color.array.length+i*3+1]=s*.92;C[A.color.array.length+i*3+2]=s*.85}
  const r=new T3.BufferGeometry();r.setAttribute('position',new T3.BufferAttribute(P,3));r.setAttribute('uv',new T3.BufferAttribute(U,2));r.setAttribute('color',new T3.BufferAttribute(C,3));r.computeVertexNormals();return r})}
/* walking: ds = distance covered since the last picture, da = turned; puts the four legs and raises or lowers the body */
function dogPut(e,q,o,c,ds,da,dt){const u=1.2*DGK,v=dt>0?ds/u/dt:0,sp=Math.abs(v)+Math.abs(da)/(dt||1)*5;if(q.gv===undefined){q.gv=0;q.ph=(e.id*.37)%1;q.am=0}
 if(dt>0){q.gv+=(sp-q.gv)*Math.min(1,dt*7);q.am+=((q.gv>2?1:0)-q.am)*Math.min(1,dt*(q.gv>2?10:7))}
 const k=Math.min(1,q.gv/95),A=(1.6+4.6*k)*q.am,du=.56-.19*k,lift=(1.3+1.7*k)*q.am;q.ph=(q.ph+(ds<0?-1:1)*(Math.abs(ds)/u+Math.abs(da)*5)*du/Math.max(2,2*(1.6+4.6*k)))%1;if(q.ph<0)q.ph+=1;
 const bob=Math.sin(q.ph*TAU*2+.6)*.38*k*q.am,breathe=(1-q.am)*Math.sin(time*1.6+e.id)*.1,hh=DG.st-.45*k*q.am+bob+breathe;q.pit+=Math.sin(q.ph*TAU*2)*.012*k*q.am;
 o.matrixWorld.elements[13]+=(hh+DG.ft-DG.hy)*u;const H=_ah.makeTranslation(0,3,0).multiply(_tr.makeRotationZ(q.pit)).multiply(_tr.makeTranslation(0,-3,0)).premultiply(o.matrixWorld);
 for(const[i,s,f]of dogLegs){const t=(q.ph+f)%1;let x,y=0;if(t<du)x=A-2*A*t/du;else{const w=(t-du)/(1-du);x=-A+2*A*w*w*(3-2*w);y=lift*Math.sin(PI*w)}
  const[a,b]=dogIK(x-.8*(1-.6*q.am)+(i?.5:-.2)*k,Math.max(5,hh-y)),sd=s>0?'R':'L';_aw.copy(H).multiply(_tr.makeTranslation(DG.hip[i]*DGK,DG.hy*DGK,s*DG.z*DGK)).multiply(_tr.makeRotationZ(a));apmAdd('dgu'+sd,_aw,c,0);
  apmAdd('dgl'+sd,_aw.multiply(_tr.makeTranslation(0,-DG.l1*DGK,0)).multiply(_tr.makeRotationZ(b)),c,0)}
 apmAdd('dgh',H,c,0)}
