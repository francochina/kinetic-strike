/* ---------- soldier figures (v9.4): tapered limbs and torso, army boots, modern helmet ---------- */
/* kept light for phones: 6-sided limbs, 20-triangle joints, 12x3 helmet (about 2x the old soldier, not 5x) */
const ICO0G=new T3.IcosahedronGeometry(1,0),IC0=(l,c,x,y,z,sx,sy,sz)=>l.push(mkP(ICO0G,c,x,y,z,sx,sy,sz));
/* a tapered, octagonal limb segment from point a to point b; w = half-width sideways (z), d = half-depth, at each end */
function segG(a,b,w0,d0,w1,d1,n){n=n||8;const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...u)||1;u[0]/=L;u[1]/=L;u[2]/=L;
 let s=[-u[2]*u[0],-u[2]*u[1],1-u[2]*u[2]];if(Math.hypot(...s)<.2)s=[1-u[0]*u[0],-u[0]*u[1],-u[0]*u[2]];const sl=Math.hypot(...s);s=s.map(v=>v/sl);
 const f=[u[1]*s[2]-u[2]*s[1],u[2]*s[0]-u[0]*s[2],u[0]*s[1]-u[1]*s[0]],ring=(p,w,d)=>{const R=[];for(let k=0;k<n;k++){const t=(k+.5)/n*TAU,c=Math.cos(t)*w,si=Math.sin(t)*d;R.push([p[0]+s[0]*c+f[0]*si,p[1]+s[1]*c+f[1]*si,p[2]+s[2]*c+f[2]*si])}return R};
 const A=ring(a,w0,d0),Bq=ring(b,w1,d1),P=[],tri=(p,q,r,ref)=>{const e1=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],e2=[r[0]-p[0],r[1]-p[1],r[2]-p[2]],nx=e1[1]*e2[2]-e1[2]*e2[1],ny=e1[2]*e2[0]-e1[0]*e2[2],nz=e1[0]*e2[1]-e1[1]*e2[0];
  (nx*ref[0]+ny*ref[1]+nz*ref[2]<0)?P.push(...p,...r,...q):P.push(...p,...q,...r)};
 for(let k=0;k<n;k++){const j=(k+1)%n,cx=(A[k][0]+Bq[j][0])/2,cy=(A[k][1]+Bq[j][1])/2,cz=(A[k][2]+Bq[j][2])/2,t=(cx-a[0])*u[0]+(cy-a[1])*u[1]+(cz-a[2])*u[2],rad=[cx-a[0]-u[0]*t,cy-a[1]-u[1]*t,cz-a[2]-u[2]*t];
  tri(A[k],A[j],Bq[j],rad);tri(A[k],Bq[j],Bq[k],rad);if(k>0&&k<n-1){tri(A[0],A[k],A[k+1],[-u[0],-u[1],-u[2]]);tri(Bq[0],Bq[k],Bq[k+1],u)}}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(P),3));g.computeVertexNormals();return g}
const SGm=(l,c,a,b,w0,d0,w1,d1,n)=>l.push(mkP(segG(a,b,w0,d0,w1,d1,n),c,0,0,0,1,1,1));
/* modern combat helmet: round shell, brow cut above the eyes, sides cut high over the ears, longer at the back; inner shell dark */
function helmetG(cx,cy,cz,r,rot,inner){const nA=12,nE=3,ry=r*.9,k=inner?.9:1,co=Math.cos(rot),si=Math.sin(rot),P=[],
 el=ph=>{const sd=Math.sin(ph)**2,fr=Math.max(0,Math.cos(ph));return -.32+.62*sd+.28*fr*fr},
 pt=(ph,e)=>{const x=Math.cos(e)*Math.cos(ph)*r*k,y=Math.sin(e)*ry*k,z=Math.cos(e)*Math.sin(ph)*r*k;return[cx+x*co-y*si,cy+x*si+y*co,cz+z]};
 for(let i=0;i<nA;i++){const p0=i/nA*TAU,p1=(i+1)/nA*TAU,e0=el(p0),e1=el(p1);for(let j=0;j<nE;j++){const t0=j/nE,t1=(j+1)/nE,
  a=pt(p0,e0+(PI/2-e0)*t0),b=pt(p1,e1+(PI/2-e1)*t0),c=pt(p1,e1+(PI/2-e1)*t1),d=pt(p0,e0+(PI/2-e0)*t1);inner?P.push(...a,...b,...c,...a,...c,...d):P.push(...a,...c,...b,...a,...d,...c)}}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(P),3));g.computeVertexNormals();return g}
/* one soldier. P_: hip [x,y], torso lean, legs [[kneeX,kneeY,ankleX,ankleY,spread,footTilt]x2], gun [x,y,pitch(,z)], head tilt, elbows.
   o: U uniform, V vest, H helmet colour, long (rifle), bip (bipod), nogun + hands [[x,y,z],[x,y,z]] for crew holding something */
function figB(l,pm,x,z,P_,o){o=o||{};const[hx,hy]=P_.hip,ln=P_.lean,cs=Math.cos(ln),sn=Math.sin(ln),R=(vx,vy)=>[x+hx+vx*cs+vy*sn,hy-vx*sn+vy*cs],R3=(vx,vy,vz)=>[...R(vx,vy),z+(vz||0)];
 const U=o.U||'#4d5442',V=o.V||'#5a6048',H=o.H||'#4b5240',PN=o.P||'#3b4134',BT='#131416',GL='#2a2c28';
 if(!o.noLegs)for(let i=0;i<2;i++){const sd=i?1:-1,Lg=P_.legs[i],sp=Lg[4]||0,hp=[x+hx,hy,z+sd*.6],kn=[x+Lg[0],Lg[1],z+sd*(.6+sp)],an=[x+Lg[2],Lg[3]+.15,z+sd*(.6+sp*1.6)];
  {const d=[kn[0]-hp[0],kn[1]-hp[1],kn[2]-hp[2]],L=Math.hypot(...d),kx=[kn[0]+d[0]/L*.3,kn[1]+d[1]/L*.3,kn[2]+d[2]/L*.3];SGm(l,PN,hp,kx,.66,.72,.45,.49,6)}/* thigh runs a little past the knee */
  IC0(l,PN,kn[0],kn[1],kn[2],.47,.47,.5);SGm(l,PN,kn,an,.46,.52,.33,.36,6);
  const fa=Lg[5]||0,dx=Math.cos(fa),dy=Math.sin(fa),hl=[an[0]-dx*.35,an[1]-.1-dy*.35,an[2]],to=[an[0]+dx*1.45,an[1]-.1+dy*1.45,an[2]];
  {const d=[kn[0]-an[0],kn[1]-an[1],kn[2]-an[2]],L=Math.hypot(...d);SGm(l,BT,[an[0]-d[0]/L*.15,an[1]-d[1]/L*.15,an[2]],[an[0]+d[0]/L*.75,an[1]+d[1]/L*.75,an[2]],.4,.42,.38,.4,6)}/* boot shaft follows the shin */SGm(l,BT,hl,to,.44,.34,.38,.24,6)}
 SGm(l,'#2a2e26',R3(0,-.15),R3(0,.55),1.05,.8,1.02,.78,6);SGm(l,U,R3(0,.4),R3(0,2.95),.92,.68,1.2,.9);SGm(l,V,R3(.05,.95),R3(.05,2.7),1.3,.98,1.36,1.06);SGm(l,pm,R3(.05,2.55),R3(.05,2.8),1.38,1.08,1.38,1.08);
 {const bp=R(-1.2,1.75);B(l,'#4a4f3c',bp[0],bp[1],z,.85,2.1,1.7,{rz:-ln})}
 SGm(l,KC.skin,R3(0,2.85),R3(0,3.35),.32,.32,.3,.3,6);
 const hl=P_.head||0,hc=P_.hd?R(...P_.hd):R(.08,3.8);IC0(l,KC.skin,hc[0],hc[1],z,.55,.62,.52);
 l.push(mkP(helmetG(hc[0]-.05,hc[1]+.12,z,.86,-ln+hl),H,0,0,0,1,1,1));l.push(mkP(helmetG(hc[0]-.05,hc[1]+.12,z,.86,-ln+hl,1),'#22251f',0,0,0,1,1,1));
 {const a=-ln+hl,m=[hc[0]-.05+Math.cos(a)*.86*.83-Math.sin(a)*.2,hc[1]+.12+Math.sin(a)*.86*.83+Math.cos(a)*.2];B(l,'#1d1f1c',m[0],m[1],z,.2,.32,.42,{rz:a-.5})}
 const shR=R3(0,2.55,1.25),shL=R3(0,2.55,-1.25);let grip,fore;
 if(o.nogun){grip=o.hands[0];fore=o.hands[1]}else{const G=P_.gun,c=Math.cos(G[2]),s2=Math.sin(G[2]),ox=x+G[0],oy=G[1],oz=z+(G[3]===undefined?.75:G[3]),Q=(gx,gy)=>[ox+gx*c-gy*s2,oy+gx*s2+gy*c,oz],
   GB=(gx,gy,sx,sy,sz,r,col)=>{const q=Q(gx,gy);B(l,col||KC.gun,q[0],q[1],q[2],sx,sy,sz,{rz:G[2]+(r||0)})};
  if(o.long){/* Barrett .50 (M82/M107 style), 0.62 scale: long receiver, barrel jacket, continuous barrel, square double-port muzzle brake, big scope, box magazine */
   const k=.62,K=(gx,gy,sx,sy,sz,r,col)=>GB(gx*k,gy*k,sx*k,sy*k,sz*k,r,col);
   K(1.5,0,6.2,.75,.6);K(.7,-.6,2.6,.55,.5);K(1.7,-1.05,1.05,1,.45);K(.1,-1.05,.5,1.1,.42,.3);K(-2.6,-.1,2.6,.95,.5);K(-3.95,-.2,.35,1.35,.55);K(-3.4,-.85,.5,.7,.4,0,'#202326');
   K(5.6,.05,2.2,.55,.55);for(let i=0;i<4;i++)K(4.9+i*.48,.05,.18,.58,.58,0,'#2b2f33');K(9.2,.05,5.4,.26,.26);
   K(12.2,.05,1,.62,.72);K(12.05,.05,.16,.66,.76,0,'#2b2f33');K(12.45,.05,.16,.66,.76,0,'#2b2f33');
   K(1.6,.95,3.6,.62,.62,0,'#1a1d1f');K(3.45,.95,.25,.78,.78,0,'#1a1d1f');K(-.25,.95,.22,.72,.72,0,'#1a1d1f');K(.6,.5,.35,.4,.3);K(2.5,.5,.35,.4,.3)}
  else{GB(1.6,0,3.6,.62,.48);GB(-.5,-.1,1.4,.75,.42);GB(4.2,.08,1.6,.22,.22);GB(1.5,.42,1,.3,.3);GB(1.9,-.7,.5,1,.4,.25)}
  if(o.bip)for(const sd of[-1,1]){const q=Q(o.long?4.4*.62:4.4,-.15);bdRod(l,KC.gun,q,[q[0]+.3,Math.max(.1,q[1]-1.4),q[2]+sd*.7],.18)}
  grip=Q(o.long?.25:.6,-.35);fore=Q(o.long?2.6:2.8,-.25);fore=[fore[0],fore[1],z+.45]}
 const elR=P_.elb?[x+P_.elb[0][0],P_.elb[0][1],z+1.5]:[(shR[0]+grip[0])/2-.25,Math.min(shR[1],grip[1])-.55,(shR[2]+grip[2])/2+.45],
  elL=P_.elb?[x+P_.elb[1][0],P_.elb[1][1],z-.9]:[(shL[0]+fore[0])/2,Math.min(shL[1],fore[1])-.45,(shL[2]+fore[2])/2-.35];
 SGm(l,U,shR,elR,.46,.46,.36,.36,6);SGm(l,U,elR,grip,.36,.36,.28,.28,6);SGm(l,U,shL,elL,.46,.46,.36,.36,6);SGm(l,U,elL,fore,.36,.36,.28,.28,6);IC0(l,U,elR[0],elR[1],elR[2],.37,.37,.37);IC0(l,U,elL[0],elL[1],elL[2],.37,.37,.37);IC0(l,U,shR[0],shR[1],shR[2],.48,.48,.48);IC0(l,U,shL[0],shL[1],shL[2],.48,.48,.48);
 IC0(l,GL,grip[0],grip[1],grip[2],.32,.32,.32);IC0(l,GL,fore[0],fore[1],fore[2],.32,.32,.32)}
/* ghillie suit (camouflage mode): shaggy tufts of burlap in mottled greens and browns over a figure's back, legs, head and rifle */
function ghillie(l,x0,x1,y0,y1,z0,z1,n,seed){const C=['#4f5a2e','#6b6a3a','#5d4f33','#3f4a28','#7a7448','#55603a'];let h=seed||1;const r=()=>{h=(h*16807)%2147483647;return h/2147483647};
 for(let i=0;i<n;i++){const x=x0+(x1-x0)*r(),y=y0+(y1-y0)*r(),z=z0+(z1-z0)*r();B(l,C[Math.floor(r()*C.length)],x,y,z,.7+r()*1.5,.14+r()*.12,.28+r()*.35,{rx:(r()-.5)*2.4,ry:r()*PI,rz:(r()-.5)*1.6})}}
/* hexG: convex 8-corner block (any order of two quads: c[0..3] one face, c[4..7] the opposite face, same winding) */
function hexG(c){const P=[],m=[0,0,0];for(const q of c)for(let i=0;i<3;i++)m[i]+=q[i]/8;
 const tri=(p,q,r)=>{const e1=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],e2=[r[0]-p[0],r[1]-p[1],r[2]-p[2]],n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],d=[(p[0]+q[0]+r[0])/3-m[0],(p[1]+q[1]+r[1])/3-m[1],(p[2]+q[2]+r[2])/3-m[2]];
  (n[0]*d[0]+n[1]*d[1]+n[2]*d[2]<0)?P.push(...p,...r,...q):P.push(...p,...q,...r)},Q=(a,b,c_,d)=>{tri(c[a],c[b],c[c_]);tri(c[a],c[c_],c[d])};
 Q(0,1,2,3);Q(4,5,6,7);for(let k=0;k<4;k++){const j=(k+1)%4;Q(k,j,4+j,4+k)}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.computeVertexNormals();return g}
/* a solid swept along x through rectangular-ish sections S=[[x, yBottom, yTop, halfWidthBottom, halfWidthTop],...] (front to back): for truck beds, hulls */
function secG(S){const P=[],cn=q=>[[q[0],q[1],-q[3]],[q[0],q[1],q[3]],[q[0],q[2],q[4]],[q[0],q[2],-q[4]]],cen=q=>[q[0],(q[1]+q[2])/2,0],
 tri=(p,q,r,c)=>{const e1=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],e2=[r[0]-p[0],r[1]-p[1],r[2]-p[2]],n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],m=[(p[0]+q[0]+r[0])/3-c[0],(p[1]+q[1]+r[1])/3-c[1],(p[2]+q[2]+r[2])/3-c[2]];
  (n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0)?P.push(...p,...r,...q):P.push(...p,...q,...r)};
 for(let i=0;i<S.length-1;i++){const A=cn(S[i]),B_=cn(S[i+1]),c0=cen(S[i]),c1=cen(S[i+1]),c=[(c0[0]+c1[0])/2,(c0[1]+c1[1])/2,0];for(let k=0;k<4;k++){const j=(k+1)%4;tri(A[k],A[j],B_[j],c);tri(A[k],B_[j],B_[k],c)}}
 for(const[q,dx]of[[S[0],1],[S[S.length-1],-1]]){const C=cn(q),c=[q[0]-dx,(q[1]+q[2])/2,0];tri(C[0],C[1],C[2],c);tri(C[0],C[2],C[3],c)}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(P),3));g.computeVertexNormals();return g}

/* ---------- v9.4 soldier poses and pose kits ----------
   A pose: hip [x,y], torso lean, legs [[knee x,y, ankle x,y, spread, foot tilt] x2], gun [x,y,pitch(,z)], optional head tilt / head pos / elbows.
   Squads are drawn as kits, one per pose (st stand, w0..w3 walk, r0..r3 run, dn kneel or prone, gh ghillie); 18-effects.js shows one. */
const figPt=(x,z,P,vx,vy,vz)=>{const[hx,hy]=P.hip,c=Math.cos(P.lean),s=Math.sin(P.lean);return[x+hx+vx*c+vy*s,hy-vx*s+vy*c,z+(vz||0)]};
const FP={ST:{hip:[0,4.95],lean:.04,legs:[[.12,2.62,0,.3,.12],[-.12,2.62,-.15,.3,.12]],gun:[.95,6.25,-.6]},
 DEAD:{hip:[-1.6,.95],lean:1.5,legs:[[-3.95,.7,-6.2,.5,.3,1.2],[-3.5,.65,-5.7,.55,.75,1.25]],gun:[1.6,1.6,.03],head:.55,hd:[-.6,3.5],elb:[[1.3,.45],[2.3,.45]]},
 KNEEL:{hip:[-.4,3.2],lean:.12,legs:[[1.6,2.6,1.55,.3],[-.1,.75,-2.3,1.24,0,-.75]],gun:[.45,6.55,.02],head:-.12,hd:[.22,3.72]},
 PRONE:{hip:[-1.6,1.05],lean:1.42,legs:[[-3.95,.75,-6.2,.55,.35,1.2],[-3.95,.75,-6.2,.55,.35,1.2]],gun:[1.6,1.75,.03],head:1.15,hd:[-.6,3.6],elb:[[1.4,.45],[2.6,.45]]}};
/* moving soldiers: an upper body pose (walk / run) plus two legs that swing from the hip (18-effects.js) */
const FPW={hip:[0,4.85],lean:.08,legs:[],gun:[.9,6.75,-.32]},FPR={hip:[.1,4.85],lean:.3,legs:[],gun:[1.2,6.5,.62,0]};
function legG(l,PN){const BT='#131416',kn=[.08,-2.35,0],an=[0,-4.4,0];SGm(l,PN,[0,0,0],[.09,-2.65,0],.66,.72,.45,.49,6);IC0(l,PN,kn[0],kn[1],0,.47,.47,.5);SGm(l,PN,kn,an,.46,.52,.33,.36,6);
 SGm(l,BT,[0,-4.55,0],[.06,-3.65,0],.4,.42,.38,.4,6);SGm(l,BT,[-.35,-4.6,0],[1.45,-4.6,0],.44,.34,.38,.24,6)}
/* men: [{x,z,o (figB options), st, dn (poses; null = not shown), ex(l,x,z,P,mode) extras}]; returns the kit object */
function squadKits(pm,men,cfg){cfg=cfg||{};const K={st:[]};const put=(l,m,P,mode)=>{if(!P)return;figB(l,pm,m.x,m.z,P,Object.assign({},m.o,mode!=='st'&&mode!=='dn'&&mode!=='gh'&&m.mo?m.mo:{},cfg.perPose?cfg.perPose(m,P):null,mode==='w'||mode==='r'?{noLegs:1}:null));if(m.ex)m.ex(l,m.x,m.z,P,mode)};
 if(ICN){const m=men[0],m0=Object.assign({},m,{x:0,z:0});put(K.st,m0,m.st===undefined?FP.ST:(m.st||m.dn),'st');return K}
 men.forEach(m=>put(K.st,m,m.st===undefined?FP.ST:m.st,'st'));
 if(men.some(m=>m.dn)){K.dn=[];men.forEach(m=>put(K.dn,m,m.dn||(m.st===undefined?FP.ST:m.st),'dn'))}
 K.wk=[];K.rn=[];K.legs=[];K.lp=[];men.forEach(m=>{put(K.wk,m,FPW,'w');put(K.rn,m,FPR,'r');for(const sd of[-1,1]){const L=[];legG(L,(m.o&&m.o.P)||'#3b4134');K.legs.push(L);K.lp.push([m.x+FPW.hip[0],FPW.hip[1],m.z+sd*.6])}});
 if(men.some(m=>m.dn===FP.PRONE||m.st===FP.PRONE)){/* killed while prone: flat on the ground, arms flung out, rifle dropped */K.dd=[];men.forEach((m,i)=>{const sd=i&1?-1:1;
  figB(K.dd,pm,m.x,m.z,FP.DEAD,Object.assign({},m.o,{nogun:1,hands:[[m.x+1.2,.45,m.z-sd*2.4],[m.x+2.2,.45,m.z+sd*1.7]]}));B(K.dd,'#202326',m.x+3.2,.35,m.z-sd*2.6,4.2,.45,.5,{ry:sd*.5})})}
 if(cfg.gh){K.gh=[];men.forEach(m=>put(K.gh,m,m.dn||m.st,'gh'));cfg.gh(K.gh)}
 return K}
