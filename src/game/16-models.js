/* ---------- modern warship kit: faceted lofts for stealth hulls, superstructures and masts ---------- */
const mixC=(a,b,t)=>{const A=parseInt(a.slice(1),16),Bc=parseInt(b.slice(1),16),f=s=>Math.round(((A>>s)&255)*(1-t)+((Bc>>s)&255)*t);return'#'+((1<<24)|(f(16)<<16)|(f(8)<<8)|f(0)).toString(16).slice(1)};
// solid between two rings of [x,z] points (same count, ordered from +x towards +z), flat-shaded
function loftG(R0,y0,R1,y1){const n=R0.length,P=[],v=(r,y)=>[r[0],y,r[1]];
 for(let i=0;i<n;i++){const j=(i+1)%n,a=v(R0[i],y0),b=v(R0[j],y0),c=v(R1[j],y1),d=v(R1[i],y1);P.push(...a,...c,...b,...a,...d,...c)}
 for(let i=1;i<n-1;i++){P.push(...v(R1[0],y1),...v(R1[i+1],y1),...v(R1[i],y1));P.push(...v(R0[0],y0),...v(R0[i],y0),...v(R0[i+1],y0))}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(P),3));g.computeVertexNormals();return g}
const LF=(l,c,R0,y0,R1,y1,o)=>l.push(mkP(loftG(R0,y0,R1,y1),c,0,0,0,1,1,1,o));
/* exact mirror (z -> -z) of a loft, winding flipped: use it to copy one side of an aircraft onto the other */
function mirG(g){const a=g.attributes.position.array;for(let i=0;i<a.length;i+=9){a[i+2]=-a[i+2];a[i+5]=-a[i+5];a[i+8]=-a[i+8];for(let k=0;k<3;k++){const t=a[i+3+k];a[i+3+k]=a[i+6+k];a[i+6+k]=t}}g.computeVertexNormals();return g}
/* smooth body from elliptical cross-sections along x: S=[[x,yCentre,halfWidth,halfHeight],...] from nose to tail */
function tubeG(S,n){n=n||14;const P=[],pt=(q,k)=>{const a=k/n*TAU;return[q[0],q[1]+Math.sin(a)*q[3],Math.cos(a)*q[2]]};
 for(let i=0;i<S.length-1;i++)for(let k=0;k<n;k++){const a=pt(S[i],k),b=pt(S[i],k+1),c=pt(S[i+1],k+1),d=pt(S[i+1],k);P.push(...a,...b,...c,...a,...c,...d)}
 for(const[q,f]of[[S[0],1],[S[S.length-1],0]])for(let k=0;k<n;k++){const c=[q[0],q[1],0],a=pt(q,k),b=pt(q,k+1);f?P.push(...c,...b,...a):P.push(...c,...a,...b)}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(P),3));g.computeVertexNormals();return g}
/* a painted panel lying on a tubeG body: same sections (interpolated) and facet count, facets k0..k1, lifted a hair off the skin */
function patchG(S,n,k0,k1,lift){lift=lift||1.012;const P=[],pt=(q,k)=>{const a=k/n*TAU;return[q[0],q[1]+Math.sin(a)*q[3]*lift,Math.cos(a)*q[2]*lift]};
 for(let i=0;i<S.length-1;i++)for(let k=k0;k<k1;k++){const a=pt(S[i],k),b=pt(S[i],k+1),c=pt(S[i+1],k+1),d=pt(S[i+1],k);P.push(...a,...b,...c,...a,...c,...d)}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(P),3));g.computeVertexNormals();return g}
/* painted panel on a tubeG body with its own front (F) and rear (R) x at each facet line ks: for wrap-around windows with angled corners */
function wrapG(HS,n,ks,F,R,m,lift){m=m||12;lift=lift||1.02;const P=[],pt=(x,k)=>{const q=secAt(HS,x),a=k/n*TAU;return[x,q[1]+Math.sin(a)*q[3]*lift,Math.cos(a)*q[2]*lift]};
 for(let i=0;i<ks.length-1;i++)for(let j=0;j<m;j++){const x=(c,t)=>F[c]+(R[c]-F[c])*t,a=pt(x(i,j/m),ks[i]),b=pt(x(i+1,j/m),ks[i+1]),c=pt(x(i+1,(j+1)/m),ks[i+1]),d=pt(x(i,(j+1)/m),ks[i]);P.push(...a,...b,...c,...a,...c,...d)}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(P),3));g.computeVertexNormals();return g}
const secAt=(S,x)=>{for(let i=0;i<S.length-1;i++){const A=S[i],B_=S[i+1];if(x<=A[0]&&x>=B_[0]){const t=(A[0]-x)/(A[0]-B_[0]);return[x,A[1]+(B_[1]-A[1])*t,A[2]+(B_[2]-A[2])*t,A[3]+(B_[3]-A[3])*t]}}return S[S.length-1]};
const TB=(l,c,S,n,o)=>l.push(mkP(tubeG(S,n),c,0,0,0,1,1,1,o));
const LF2=(l,c,R0,y0,R1,y1,o)=>{l.push(mkP(loftG(R0,y0,R1,y1),c,0,0,0,1,1,1,o));l.push(mkP(mirG(loftG(R0,y0,R1,y1)),c,0,0,0,1,1,1,o))};
const mvR=(R,dx,dz)=>R.map(p=>[p[0]+(dx||0),p[1]+(dz||0)]);
// hull plan at a given height: sharp raked bow, flat transom stern
function hullR(L,Bm,k,bow,st){const h=Bm/2*k,P=[[bow,0],[L*.34,h*.42],[L*.18,h*.86],[0,h],[-L*.3,h],[st+.6,h*.92],[st,h*.82]];return P.concat(P.slice(1).reverse().map(p=>[p[0],-p[1]]))}
const NAVG='#7a838a',NAVS='#8f989f',NAVD='#4b5257',NAVK='#2c3236';
// stealth hull: flared sides, raked bow, dark boot-top, deck plate, team stripe along the deck edge
function SHIP(l,L,Bm,dh,col,p,o){o=o||{};
 const W=hullR(L,Bm,.74,L*.41,-L*.47),C=hullR(L,Bm,.95,L*.47,-L*.495),Dk=hullR(L,Bm,1,L*.5,-L*.5);
 LF(l,NAVK,hullR(L,Bm,.66,L*.38,-L*.45),-3.2,W,-1.2);LF(l,col,W,-1.2,C,dh*.45);LF(l,col,C,dh*.45,Dk,dh);
 LF(l,o.deck||NAVD,hullR(L,Bm,.97,L*.485,-L*.49),dh,hullR(L,Bm,.97,L*.485,-L*.49),dh+.14);
 // team stripe along the deck edge, bending in with the bow so it stays on the plating (points from hullR)
 {const hw=Bm/2*.99,Q=[[-L*.37,1],[0,1],[L*.18,.86],[L*.3,.53]];for(const sd of[-1,1])for(let i=0;i<3;i++){const[x0,a]=Q[i],[x1,b]=Q[i+1],z0=a*hw+.03,z1=b*hw+.03,ln=Math.hypot(x1-x0,z1-z0);B(l,p.m,(x0+x1)/2,dh-.5,sd*(z0+z1)/2,ln+.12,.45,.12,{ry:-sd*Math.atan2(z1-z0,x1-x0)})}}
 // white hull-number panels on the upright upper band of the hull side, between the flare and the deck stripe, where the bow
 // starts to narrow (x = .22 L, where the side runs at
 // .75 of the half-beam and angles inward, see hullR) so they sit on the plating instead of hanging beside it
 {const c=dh*.45,ph=Math.min(1.5,(dh-.75-c)*.9),y=c+(dh-.75-c)/2,k=.95+.05*(y-c)/(dh-c),hw=Bm/2*k,z=hw*.75+.07,ry=Math.atan2(hw*.44,L*.16),pl=2.6*Math.min(1,L/45);for(const sd of[-1,1])B(l,'#e8ecee',L*.22,y,sd*z,pl,ph,.1,{ry:sd*ry})}}
// sloped superstructure block with chamfered front corners; s side inset, f front inset, k back inset
function SUPER(l,c,x0,x1,w,y0,h,o){o=o||{};const s=o.s===undefined?h*.16:o.s,f=o.f===undefined?h*.42:o.f,k=o.k===undefined?h*.1:o.k,z=o.z||0,ch=Math.min(w*.45,(x1-x0)*.25);
 const R=(a,b,ww,c2)=>[[b,-ww+c2],[b,ww-c2],[b-c2,ww],[a,ww],[a,-ww],[b-c2,-ww]];
 LF(l,c,mvR(R(x0,x1,w,ch),0,z),y0,mvR(R(x0+k,x1-f,w-s,ch*.8),0,z),y0+h);return{x0,x1,w,y0,h,s,f,k,z}}
// flat dark radar arrays leaning back with the faces of a SUPER block
function AESA(l,S,yk,sz){const y=S.y0+S.h*yk,t1=Math.atan2(S.f,S.h),t2=Math.atan2(S.s,S.h),xf=S.x1-S.f*yk+.08,ws=S.w-S.s*yk+.08,xm=(S.x0+S.x1-S.f*.5)/2;
 B(l,'#1f262b',xf,y,S.z,.18,sz,sz,{rz:t1});for(const sd of[-1,1])B(l,'#1f262b',xm,y,S.z+sd*ws,sz,sz,.18,{rx:-sd*t2})}
// integrated pyramid mast with a sensor head and team band
function MAST(l,x,y0,h,s,p,z){z=z||0;const R=w=>[[w,-w],[w,w],[-w,w],[-w,-w]].map(q=>[q[0]+x,q[1]+z]);LF(l,NAVS,R(s),y0,R(s*.34),y0+h);
 B(l,p.m,x,y0+h*.78,z,s*.7,h*.08,s*.7);CY(l,'#d9dee1',x,y0+h+.9,z,s*.32,1.8,{seg:8});CY(l,KC.mt,x,y0+h+2.6,z,.12,2.6,{seg:4});for(const sd of[-1,1])B(l,'#1f262b',x+sd*s*.66,y0+h*.55,z,.16,h*.3,s*.5,{rz:sd*Math.atan2(s*.66,h)})}
// vertical launch cells
// the cruiser's cruise-missile silos: a raised armoured bank of upright launch tubes with open dark mouths and hazard rings
function SILO(l,x,z,nx,nz,y){const P=1.9,W=nx*P+.8,D=nz*P+.8,x0=x+(nx-1)*P*.5;B(l,'#4c545a',x0,y+1.1,z,W,2.2,D);B(l,'#6b747a',x0,y+2.25,z,W+.3,.25,D+.3);
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const cx=x+i*P,cz=z+(j-(nz-1)/2)*P;CY(l,'#8d969c',cx,y+3.4,cz,.78,2.4,{seg:10});CY(l,'#d9a227',cx,y+4.35,cz,.84,.45,{seg:10});CY(l,'#121518',cx,y+4.62,cz,.56,.1,{seg:10})}
 for(const s of[-1,1])B(l,'#d9a227',x0,y+1.4,z+s*(D*.5+.02),W*.9,.35,.06)}
function VLS(l,x,z,nx,nz,y){for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)B(l,'#353b40',x+i*1.5,y,z+(j-(nz-1)/2)*1.5,1.25,.12,1.25);B(l,'#596167',x+(nx-1)*.75,y-.04,z,nx*1.5+.4,.06,nz*1.5+.4)}
function HPAD(l,x,y,r){CY(l,'#e6e9eb',x,y,0,r,.06,{seg:20});CY(l,'#454c51',x,y+.04,0,r*.88,.06,{seg:20});B(l,'#e6e9eb',x,y+.08,0,r*.9,.04,.3);B(l,'#e6e9eb',x+r*.45,y+.08,0,.3,.04,r*.9);B(l,'#e6e9eb',x-r*.45,y+.08,0,.3,.04,r*.9)}
function CIWS(l,x,y,z){CY(l,'#d9dee1',x,y+.7,z,.9,1.4,{seg:8});ICO(l,'#e6eaec',x,y+2,z,.85,.9,.85);CY(l,KC.gun,x+1.1,y+1.2,z,.18,1.6,{ax:'x',seg:5})}
// faceted naval gun on the turret list
function NGUN(u,k,len){k=k||1;const R=(a)=>[[3.2*a,0],[1.2*a,2.1*a],[-2.4*a,2.1*a],[-2.6*a,0],[-2.4*a,-2.1*a],[1.2*a,-2.1*a]];LF(u,NAVS,R(k),0,R(k*.62).map(p=>[p[0]-.5*k,p[1]]),2.6*k);
 CY(u,KC.gun,(2+(len||7)/2)*k,1.3*k,0,.34*k,(len||7)*k,{ax:'x',seg:8,top:.8});CY(u,NAVK,2.2*k,1.3*k,0,.55*k,.9*k,{ax:'x',seg:8})}
// hull of revolution along x (submarines)
function LATHE(l,c,prof,x,y,z){const g=new T3.LatheGeometry(prof.map(q=>new T3.Vector2(q[0],q[1])),16).toNonIndexed();l.push(mkP(g,c,x,y,z,1,1,1,{rz:-PI/2}))}
let ICN=0;
function PARTS(t,tm){const p=PAL[tm],b=[],u=[],d=D[t];let tp=[0,0,0],rot=null,rp=null,cargo=null,cargoP=null,kit=null,legs=null,lp=null;
 const RUB='#1b1d1f',STL='#3d4348',DK='#25292c',HV=p.v,HW=p.w;
 // tracked running gear: belt loop, road wheels, drive sprocket, idler, return rollers, optional armour skirt
 const trk=(L,len,zh,h,n,o)=>{o=o||{};const w=o.w||4.6,r=h*.34,R_=h*.4;for(const s of[-1,1]){const z=s*zh;
   B(L,RUB,0,.55,z,len-h*.9,1.1,w);B(L,RUB,0,h-.55,z,len-1.2,1.1,w);B(L,RUB,len/2-h*.3,h*.5,z,h*.95,1.1,w,{rz:1.1});B(L,RUB,-len/2+h*.3,h*.5,z,h*.95,1.1,w,{rz:-1.1});
   for(let i=0,m=Math.floor(len/3.2);i<m;i++)B(L,'#2c2f32',-len/2+1.6+i*3.2,h,z,.7,.25,w+.2);
   for(let i=0;i<n;i++){const x=-len/2+h*.62+i*(len-h*1.24)/(n-1);CY(L,'#2a2e32',x,r+.6,z,r,w*.9,{ax:'z',seg:10});CY(L,'#555c62',x,r+.6,z+s*w*.46,r*.62,.25,{ax:'z',seg:8});CY(L,DK,x,r+.6,z+s*w*.5,r*.2,.3,{ax:'z',seg:6})}
   for(const x of[-len*.18,len*.14])CY(L,'#2a2e32',x,h-1.4,z,.55,w*.7,{ax:'z',seg:6});
   CY(L,STL,-len/2+R_*1.05,h*.56,z,R_,w*.78,{ax:'z',seg:12});for(let k=0;k<8;k++){const a=k*PI/4;B(L,DK,-len/2+R_*1.05+Math.cos(a)*R_,h*.56+Math.sin(a)*R_,z,.55,.55,w*.8,{rz:a})}
   CY(L,STL,len/2-R_*1.05,h*.52,z,R_*.92,w*.78,{ax:'z',seg:10});
   if(o.sk){B(L,o.sk,o.sx||0,h*.78,z+s*(w/2+.3),len*(o.sl||.82),h*.58,.5);for(let i=0;i<5;i++)B(L,DK,(o.sx||0)-len*(o.sl||.82)/2+len*(o.sl||.82)*(i+.5)/5,h*.78,z+s*(w/2+.58),.25,h*.5,.12)}}};
 // off-road wheels: tyre, sidewall, rim, hub, chunky tread blocks
 const whl=(L,xs,zh,r,o)=>{o=o||{};const w=o.w||r*.82;for(const x of xs)for(const s of[-1,1]){const z=s*zh;CY(L,RUB,x,r,z,r,w,{ax:'z',seg:12});CY(L,'#26292b',x,r,z+s*w*.5,r*.84,.22,{ax:'z',seg:12});CY(L,o.rim||'#59606a',x,r,z+s*w*.54,r*.52,.3,{ax:'z',seg:8});CY(L,DK,x,r,z+s*w*.6,r*.2,.35,{ax:'z',seg:6});
   for(let k=0;k<7;k++){const a=k*TAU/7;B(L,'#141618',x+Math.cos(a)*r*.98,r+Math.sin(a)*r*.98,z,r*.32,r*.2,w*.96,{rz:a})}}};
 const tracks=(len,zh,h)=>trk(b,len,zh,h,len>29?7:6,{sk:HV});
 const wheels=(xs,zh,r)=>whl(b,xs,zh,r);
 // soldiers: legs swing on their own groups; arms and rifle come in two poses kept as kits (low: at rest, muzzle
 // down; aim: shouldered, while moving or fighting) that sync (18-effects.js) switches. Icons draw the aim pose.
 const ileg=(x,z,c,bt)=>{if(!legs){legs=[];lp=[]}for(const sd of[-1,1]){const L=[];B(L,c,0,-1.2,0,1.15,2.5,1.05);B(L,c,.08,-3.35,0,.95,2.2,.9);B(L,'#2b2f2a',.55,-2.45,0,.25,.65,.8);B(L,bt,.38,-4.35,0,1.85,.6,1.05);legs.push(L);lp.push([x,4.7,z+sd*.62])}};
 const kitS=(l,x,z,U,V,H)=>{B(l,'#2a2e26',x,4.85,z,1.5,.8,2.3);B(l,U,x,6.4,z,1.55,2.7,2.25);B(l,V,x+.08,6.55,z,1.95,2.2,2.45);B(l,p.m,x,7.62,z,1.75,.26,2.5);for(const q of[-.7,0,.7])B(l,'#3f4534',x+1.05,5.95,z+q,.4,.8,.6);
  B(l,KC.skin,x,7.95,z,.6,.5,.6);B(l,KC.skin,x+.05,8.5,z,1.05,1.15,1);CY(l,H,x,9.08,z,.92,.82,{seg:8,top:.74});CY(l,H,x,8.74,z,1.04,.24,{seg:8});B(l,'#1b1e20',x+.86,8.95,z,.25,.38,.55);B(l,'#4a4f3c',x-1.15,6.55,z,.85,2.2,1.8)};
 // arms and rifle; pitch 0 = shouldered and level, negative = lowered, muzzle down
 const armsGun=(l,x,z,U,pitch)=>{const ox=x+.9,oy=pitch<0?5.7:7.15,oz=z+.75,c=Math.cos(pitch),s=Math.sin(pitch),P=(gx,gy)=>[ox+gx*c-gy*s,oy+gx*s+gy*c,oz];
  const G=(gx,gy,sx,sy,sz,r)=>{const q=P(gx,gy);B(l,KC.gun,q[0],q[1],q[2],sx,sy,sz,{rz:pitch+(r||0)})};
  G(1.6,0,3.6,.62,.48);G(-.5,-.1,1.4,.75,.42);G(4.2,.08,1.6,.22,.22);G(1.5,.42,1,.3,.3);G(1.9,-.7,.5,1,.4,.25);
  const grip=P(.6,-.35),fore=P(2.8,-.25),shR=[x+.15,7.35,z+1.2],shL=[x+.15,7.35,z-1.2],elR=[(shR[0]+grip[0])/2-.25,Math.min(shR[1],grip[1])-.55,z+1.55],elL=[(shL[0]+fore[0])/2,Math.min(shL[1],fore[1])-.45,z-.55];
  bdRod(l,U,shR,elR,.72);bdRod(l,U,elR,grip,.62);bdRod(l,U,shL,elL,.72);bdRod(l,U,elL,[fore[0],fore[1],z+.45],.62);B(l,KC.skin,grip[0],grip[1],grip[2]+.15,.55,.55,.55);B(l,KC.skin,fore[0],fore[1],z+.5,.55,.55,.55)};
 const gunS=(l,x,z,U)=>{if(ICN){armsGun(l,x,z,U,0);return}if(!kit)kit={low:[],aim:[]};armsGun(kit.low,x,z,U,-.7);armsGun(kit.aim,x,z,U,0)};
 const sfs=(l,x,z)=>{if(ICN){if(ICN>1)return;ICN++;z=0}ileg(x,z,'#24272a','#141516');B(l,'#2d3135',x,5.7,z,2.3,3.4,3.5);B(l,'#8b7b57',x+.25,5.9,z,2.7,2.6,3.8);B(l,KC.skin,x,8.3,z,1.8,1.8,1.8);B(l,'#1b1e20',x,9.25,z,2.5,1.15,2.5);B(l,'#72ff95',x+1.45,9.15,z,.7,.7,1.3,{glow:1});B(l,p.m,x-.2,6.7,z+1.95,1.3,.9,.25)};
 const sol=(l,x,z,ng)=>{if(ICN){if(ICN>1)return;ICN++;z=0}ileg(x,z,'#3b4134','#24271f');kitS(l,x,z,'#4d5442','#5a6048','#4b5240');if(!ng)gunS(l,x,z,'#4d5442')};
 if(d.b&&d.gar){B(b,KC.mt,d.w*TS*.3,30,d.h*TS*.3,.7,60,.7);B(b,p.m,d.w*TS*.3+3.6,56,d.h*TS*.3,6.4,4,.3);B(b,p.l,d.w*TS*.3+3.6,56,d.h*TS*.3+.2,2,1.4,.2,{glow:1});return{body:b,tur:null,tp}}
 if(d.b){const w=d.w*TS,dp=d.h*TS,wl=KC.wall;
  B(b,KC.cn2,0,.5,0,w-2,1,dp-2);B(b,KC.cn,0,1.1,0,w-6,1.2,dp-6);
  if(BLD[t]){tp=BLD[t](b,u,p,w,dp)||tp;return{body:b,tur:u.length?u:null,tp}}
  switch(t){
  case'cc':B(b,wl,-8,15,-8,56,27,48);B(b,p.m,-8,23,-8,56.8,3,48.8);B(b,p.d,-8,29.2,-8,58,1.6,50);B(b,KC.win,-8,12,16.2,42,3.2,.6,{glow:1});B(b,KC.win,-8,18,16.2,42,1.6,.6,{glow:1});
   B(b,wl,29,9.5,8,26,16,44);B(b,p.d,29,18,8,27.4,1.4,45.4);B(b,KC.win,29,10,30.2,18,3,.6,{glow:1});CY(b,p.m,29,19,10,9.5,.5,{seg:16});B(b,KC.wh,29,19.4,10,10,.2,1.6);B(b,KC.wh,29,19.4,10,1.6,.2,10);
   B(b,KC.cn2,-8,5.5,19,16,10,7);B(b,KC.door,-8,5,22.7,10,8,.6);CY(b,KC.mt,-24,38,-22,.6,18,{seg:5});B(b,KC.red,-24,47.4,-22,1.6,1.6,1.6,{glow:1});
   B(b,KC.cn2,10,31.5,-22,10,3,8);B(b,KC.mt,-20,31,2,8,2.4,8);CY(b,KC.mt,6,32.5,-6,1.3,6,{seg:6});
   tp=[6,36,-6];B(u,p.l,0,3.5,0,15,8,1.4,{rx:-.35});B(u,KC.mt,0,2,1.8,1.2,1.2,5);break;
  case'pp':for(const s of[-1,1]){CY(b,wl,s*15,11,-8,11.5,20,{seg:12,top:.72});CY(b,p.m,s*15,3,-8,12.2,3,{seg:12});CY(b,KC.teal,s*15,21.2,-8,6.6,.6,{seg:12,glow:1});CY(b,p.d,s*15,20.6,-8,8.6,1.4,{seg:12})}
   CY(b,KC.mt,0,8,-8,2,12,{ax:'x',seg:6});B(b,wl,0,7,18,42,11,14);B(b,p.d,0,13,18,43.4,1.3,15.4);B(b,p.m,0,10.5,25.2,42,2,.6);B(b,KC.win,0,6.5,25.2,26,2.6,.6,{glow:1});for(const s of[-1,1])B(b,KC.mt,s*15,14.4,18,7,1.6,7);break;
  case'sc':B(b,wl,-12,10,-4,58,18,42);PR(b,p.m,-12,19,-4,60,9,45);B(b,p.d,-12,19.3,-4,61,.8,46);B(b,KC.door,-12,7.5,17.2,24,13,.6);B(b,p.m,-12,15.5,17.3,27,2,.6);B(b,KC.cn2,-12,1.2,24,34,1.4,12);
   for(const[x,y,z,s]of[[30,4.6,-16,8],[30,4.6,-6,8],[38,4.6,-12,8],[31,12,-11,7],[28,4.2,8,7],[37,4.2,10,7],[33,3.6,20,6]])B(b,s%2?KC.cr2:KC.cr,x,y,z,s,s,s,{ry:x*.07});CY(b,KC.wh,-38,7,22,4.5,11,{seg:10});CY(b,p.m,-38,13,22,4.7,1,{seg:10});break;
  case'bk':B(b,wl,-2,7,-5,50,12,34);PR(b,p.m,-2,13,-5,52,8,37);B(b,KC.door,-2,5,12.2,8,8.5,.6);for(const x of[-18,14])B(b,KC.win,x,8,12.2,8,2.6,.6,{glow:1});
   for(const x of[-22,-12,10,20])B(b,KC.sb,x,2.6,22,9,3.2,4.4,{ry:x*.02});B(b,KC.sb,-17,5.3,22,9,2.4,4);B(b,KC.sb,15,5.3,22,9,2.4,4);CY(b,KC.wh,26,15,22,.5,28,{seg:5});B(b,p.m,30,25.5,22,7.5,5,.4);B(b,p.l,30,25.5,22.3,3,2,.2);break;
  case'wf':B(b,wl,0,14,-8,82,26,64);B(b,p.m,0,24.5,-8,82.8,2.6,64.8);for(let i=0;i<4;i++){PR(b,p.d,0,27,-32+i*16,82,7,16);B(b,KC.win,0,29,-39.6+i*16,74,2.4,.5,{glow:1,rx:.75})}
   B(b,KC.door,0,10.5,24.3,42,19,.8);for(let i=0;i<5;i++)B(b,KC.mt,0,3+i*4,24.9,42,.5,.4);for(const s of[-1,1]){B(b,'#e8b53a',s*23,10.5,24.6,2.4,19,1);B(b,KC.gun,s*23,14,24.9,2.6,3,.8);B(b,KC.gun,s*23,6,24.9,2.6,3,.8)}
   B(b,KC.cn2,0,1.3,36,48,1.6,20);CY(b,KC.cn2,-32,36,-30,3.6,20,{seg:8,top:.8});CY(b,KC.gun,-32,46.2,-30,3,.6,{seg:8});B(b,KC.mt,30,30,-26,12,6,10);CY(b,KC.mt,30,34,-26,3.4,2,{seg:8});break;
  case'af':B(b,'#474b4e',0,1.5,10,90,1.2,56);for(let i=0;i<5;i++)B(b,KC.wh,-34+i*17,2.2,10,9,.2,1.6);for(const s of[-1,1]){B(b,'#e8b53a',0,2.2,10+s*25,86,.2,1.2);for(let i=0;i<5;i++)B(b,KC.teal,-38+i*19,2.6,10+s*27,1.4,1,1.4,{glow:1})}
   CY(b,wl,-16,1.5,-30,15.5,54,{ax:'x',seg:14});CY(b,p.m,-16,1.5,-30,16.2,5,{ax:'x',seg:14});CY(b,KC.door,11.3,1.5,-30,13,.8,{ax:'x',seg:14});
   B(b,wl,34,14,-32,10,27,10);B(b,KC.win,34,30,-32,13.5,5,13.5,{glow:1});B(b,p.m,34,33.2,-32,15,1.5,15);CY(b,KC.mt,34,37,-32,.5,7,{seg:5});B(b,KC.red,34,40.8,-32,1.4,1.4,1.4,{glow:1});
   B(b,p.h,-22,3.6,12,16,2,2.2);B(b,p.m,-23,3.9,12,3,.4,24);B(b,p.m,-29.5,4.6,12,2,2,5);break;
  case'tc':B(b,wl,0,9,2,50,16,46);B(b,p.d,0,17.6,2,51.4,1.4,47.4);B(b,p.m,0,14,25.2,50,2.4,.6);B(b,KC.win,0,8,25.2,36,3,.6,{glow:1});B(b,KC.door,0,4,25.4,8,6,.5);
   ICO(b,'#e3e9ec',-10,17,0,14,14,14);CY(b,p.m,-10,18.6,0,14.6,1.4,{seg:14});CY(b,KC.mt,18,32,-12,.7,28,{seg:5});B(b,KC.mt,18,36,-12,8,.5,.5);B(b,KC.mt,18,41,-12,5,.5,.5);B(b,KC.red,18,46.6,-12,1.8,1.8,1.8,{glow:1});
   B(b,KC.mt,16,19.6,14,10,3,8);tp=[14,21,14];CY(u,p.l,0,4,0,5.5,1.2,{seg:10,rx:1.1,top:.5});CY(u,KC.mt,0,1.5,0,.7,3,{seg:5});break;
  case'sfc':B(b,wl,-9,8,-9,40,15,38);PR(b,p.m,-9,15.5,-9,42,7,40);B(b,p.d,-9,15.8,-9,42.6,.8,40.6);B(b,KC.door,-9,5,10.4,9,9,.6);for(const x of[-23,5])B(b,KC.win,x,9,10.4,8,2.6,.6,{glow:1});
   for(const[x,z]of[[16,-26],[27,-26],[16,-15],[27,-15]])B(b,KC.mt,x,15,z,1.4,30,1.4);B(b,'#7a5a3a',21.5,30.5,-20.5,13.6,1.2,13.6);for(const s of[-1,1]){B(b,KC.mt,21.5,33.6,-20.5+s*6.6,13.6,.5,.5);B(b,KC.mt,21.5+s*6.6,33.6,-20.5,.5,.5,13.6)}B(b,'#cdbb8c',24,16,-13.4,.5,29,.5);for(let k=0;k<4;k++)B(b,'#7a5a3a',16,6+k*6.5,-13.8,1.6,.5,.5);
   B(b,'#7a5a3a',20,4.5,8,14,9,2);B(b,'#7a5a3a',20,1,14,14,2,2);for(const z of[6,16,26]){B(b,'#e9e1c9',-28,6,z-30,.6,8,5);CY(b,KC.red,-27.6,7,z-30,1.4,.3,{ax:'x',seg:10})}CY(b,KC.wh,27,14,25,.45,26,{seg:5});B(b,p.m,30.6,24.6,25,7,4.6,.3);B(b,'#e8c95a',30.6,24.6,25.2,2.2,2.2,.2,{glow:1});break;
  case'stc':B(b,wl,-22,9,20,40,18,32);B(b,p.d,-22,18.6,20,41.4,1.4,33.4);B(b,p.m,-22,15,36.3,40,2.4,.6);B(b,KC.win,-22,8.5,36.3,30,3,.6,{glow:1});B(b,KC.door,-12,4,36.5,7,6,.5);
   CY(b,KC.cn2,16,3,-14,16,4,{seg:16});CY(b,KC.mt,16,15,-14,3,22,{seg:8});CY(b,'#e8edf0',16,30,-14,17,2.4,{seg:24,rx:.62});CY(b,'#cfd6da',16,30.6,-14,9,1.8,{seg:16,rx:.62});CY(b,KC.mt,16,35,-9.5,.6,11,{seg:4,rx:.62});B(b,KC.red,16,39.4,-6.4,1.6,1.6,1.6,{glow:1});
   CY(b,KC.cn2,-26,3,-22,9,4,{seg:12});ICO(b,'#eef2f4',-26,13,-22,12,12,12);B(b,KC.teal,-26,6,-13.4,4,1,.4,{glow:1});
   B(b,KC.mt,30,20,28,5,40,5);for(let i=0;i<5;i++)B(b,KC.mt,30,4+i*8,28,7,.6,7);CY(b,'#eef2f4',24,22,28,3.4,36,{seg:10});ICO(b,'#eef2f4',24,41,28,3.4,5,3.4);B(b,KC.red,30,41,28,1.6,1.6,1.6,{glow:1});break;
  case'gt':CY(b,KC.sb,0,3.2,0,13.5,6.4,{seg:10});CY(b,'#8d8058',0,6.6,0,12,.6,{seg:10});CY(b,KC.cn2,0,6.4,0,9.5,1.4,{seg:10});tp=[0,7,0];
   B(u,p.m,-1,3.6,0,11,6.2,9.5);B(u,p.d,-1,7.1,0,9,1,7.5);B(u,p.d,-6.5,3,0,3,5,7);for(const s of[-1,1]){CY(u,KC.gun,10,3.8,s*2.2,.85,15,{ax:'x',seg:6});CY(u,KC.mt,17,3.8,s*2.2,1.2,2,{ax:'x',seg:6})}B(u,KC.win,3,5.6,4.9,3,1.4,.4,{glow:1});break;
  case'rdr':CY(b,KC.cn2,0,1.6,0,14,3.2,{seg:10});B(b,KC.cn,0,3.6,0,16,1,16);B(b,p.d,0,3.9,0,10,.4,10);for(const[x,z]of[[-4,-4],[4,-4],[-4,4],[4,4]])B(b,KC.mt,x*.6,12,z*.6,1.2,18,1.2,{rx:z*.02,rz:-x*.02});B(b,KC.mt,0,9,0,6.4,.8,6.4);B(b,KC.mt,0,16,0,4.6,.8,4.6);B(b,p.m,0,4.8,6.4,5,2,1.6);B(b,KC.red,0,24,0,.9,.9,.9,{glow:1});tp=[0,21,0];CY(u,KC.mt,0,0,0,1.6,2.6,{seg:8});B(u,p.l,0,4.4,0,1.2,9,22,{rz:-.35});B(u,KC.wh,.5,4.4,0,.3,8.6,21.4,{rz:-.35});for(const z of[-6,0,6])B(u,KC.mt,-2,4,z,3.6,.6,.6,{rz:-.35});B(u,KC.teal,.9,4.6,0,.3,1.6,1.6,{glow:1,rz:-.35});break;
 case'sam':CY(b,KC.cn2,0,2.2,0,13.5,4.4,{seg:10});CY(b,p.d,0,4.7,0,11,.7,{seg:10});tp=[0,5,0];CY(u,KC.mt,0,2.2,0,3.2,4.4,{seg:8});B(u,p.m,0,8,0,13,6.4,12,{rz:.5});
   for(const z of[-3,3])for(const y of[-1.6,1.6]){const cx=6.6,cy=y;B(u,KC.wh,cx*Math.cos(.5)-cy*Math.sin(.5),8+cx*Math.sin(.5)+cy*Math.cos(.5),z,1,2.4,2.6,{rz:.5})}B(u,KC.mt,-7.5,8.5,0,1,6,8);B(u,KC.teal,-8.1,9.5,0,.3,2,3,{glow:1});break
  case'rd':B(b,'#4a4f53',4,1.8,6,40,.4,40);B(b,'#5fd38a',4,2.1,6,14,.2,3,{glow:1});B(b,'#5fd38a',4,2.1,6,3,.2,14,{glow:1});for(const s of[-1,1])B(b,p.m,4+s*19,10,6,3,17,3);B(b,p.m,4,18.6,6,41,2.8,3.4);B(b,'#e8b53a',4,16.4,6,6,2,6);CY(b,KC.mt,4,12.6,6,.5,5,{seg:4});
   B(b,wl,-20,6,-22,20,10,14);B(b,p.d,-20,11.4,-22,21,1,15);B(b,KC.win,-20,7,-14.7,12,2.4,.5,{glow:1});B(b,KC.cr,22,3.5,-22,6,5,6);B(b,KC.cr2,25,3,-15,5,4.5,5);break;
  case'rl':CY(b,KC.cn2,0,2.6,0,22,5.2,{seg:12});B(b,'#8d8058',0,5.4,0,34,.8,34);for(const s of[-1,1])B(b,KC.cr2,s*24,3,-24,8,6,6);tp=[0,6,0];
   CY(u,KC.mt,0,1.6,0,11,3.2,{seg:12});B(u,KC.mt,0,7,0,6,9,12);B(u,p.m,-2,13,0,26,11,18,{rz:.55});B(u,p.d,-2,13,0,8,11.4,18.4,{rz:.55});
   for(const z of[-6.3,-2.1,2.1,6.3])for(const yl of[-2.6,2.6]){const c=Math.cos(.55),s_=Math.sin(.55);B(u,KC.gun,-2+13*c-yl*s_,13+13*s_+yl*c,z,.6,3.6,3.6,{rz:.55})}B(u,KC.teal,-12,12,0,.3,2,3,{glow:1});break;
  case'ny':B(b,'#2a4a56',0,1.9,6,32,.4,80);for(const s of[-1,1])B(b,KC.cn2,s*18,2.6,6,4,3,82);
   B(b,'#8a8478',0,1.4,66,22,2.6,38);for(let i=0;i<4;i++)for(const s of[-1,1])CY(b,KC.mt,s*9.5,-3,52+i*9,1.3,9,{seg:6});for(let i=0;i<3;i++)for(const s of[-1,1])CY(b,KC.gun,s*10,3.4,54+i*11,.9,1.8,{seg:6});
   for(const s of[-1,1]){B(b,'#e8b53a',s*21,16,-6,2.4,28,2.4);B(b,'#e8b53a',s*21,16,24,2.4,28,2.4);B(b,'#e8b53a',s*21,29,9,2.4,2.4,32)}B(b,'#e8b53a',0,30,-6,46,3,3);B(b,'#e8b53a',0,30,24,46,3,3);B(b,p.m,4,32.6,9,9,4,34);CY(b,KC.mt,4,25,9,.4,10,{seg:4});
   B(b,wl,-30,10,-30,26,18,26);B(b,p.d,-30,19.6,-30,27.4,1.4,27.4);B(b,KC.win,-30,12,-16.7,18,2.6,.5,{glow:1});CY(b,KC.mt,-36,29,-37,.6,18,{seg:5});B(b,KC.red,-36,38.4,-37,1.4,1.4,1.4,{glow:1});
   B(b,wl,30,8,-30,26,14,26);PR(b,p.m,30,15,-30,27,6,27);for(let i=0;i<6;i++)B(b,['#b84b3d','#3d6fa8','#d9a23a'][i%3],32,4.4+((i/2)|0)*5,4+(i%2)*8,12,4.8,6.6);break;
  case'cb':CY(b,KC.cn2,0,2.6,0,13,5.2,{seg:8});B(b,'#8d8058',0,5.6,0,21,.8,21);tp=[0,6,0];CY(u,KC.mt,0,1.6,0,4,3.2,{seg:8});B(u,p.m,-1,6,0,15,5,11,{rz:.25});
   for(const z of[-2.8,2.8])for(const y of[-1.2,1.2])B(u,KC.wh,7.2*Math.cos(.25)-y*Math.sin(.25),6+7.2*Math.sin(.25)+y*Math.cos(.25),z,.6,2,4.6,{rz:.25});B(u,KC.teal,-8.6,7,0,.3,2,3,{glow:1});break}
  return{body:b,tur:u.length?u:null,tp}}
 switch(t){
 case'med':sol(b,0,0);B(b,'#eef1f2',-1.6,6.5,0,1.1,2.4,2);B(b,'#d8312b',-2.17,6.6,0,.14,1.5,.5);B(b,'#d8312b',-2.17,6.6,0,.14,.5,1.5);CY(b,'#eef1f2',0,9.1,0,.96,.86,{seg:8,top:.76});B(b,'#d8312b',0,9.55,0,.4,.1,1.1);B(b,'#d8312b',0,9.55,0,1.1,.1,.4);B(b,'#c9ced1',2.1,4.9,1.7,1.6,1.3,.9);break;
 case'cyb':{const AR='#4a5046',A2='#363b36',JT='#1c1f21';legs=[];lp=[];for(const sd of[-1,1]){const L=[];B(L,AR,0,-1.7,0,2.5,3.6,2.1);B(L,JT,.2,-3.6,0,1.6,1.2,1.6);B(L,A2,.25,-5,0,2.3,3,1.9);B(L,AR,1.35,-4.4,0,.5,2.2,1.7);B(L,JT,.8,-6.75,0,3.6,.9,2.3);legs.push(L);lp.push([0,7,sd*1.45])}
   B(b,A2,0,7.4,0,3.2,1.6,5);B(b,JT,0,8.5,0,2.7,1.4,4);B(b,AR,0,10.7,0,3.9,3.6,6.4);B(b,A2,.9,10.4,0,2.4,3,5.2);B(b,AR,1.7,11.4,0,.8,1.8,3.6,{rz:-.2});B(b,p.m,1.95,11.5,0,.2,.8,1.6);
   for(const s_ of[-1,1]){B(b,AR,0,12.7,s_*3.9,3.6,1.9,2.8,{rx:s_*.25});B(b,p.m,0,13.65,s_*3.95,2.4,.25,1.8,{rx:s_*.25});B(b,JT,.3,10.4,s_*4.1,1.7,3.6,1.7)}
   B(b,A2,1.1,8.4,-4.2,2.6,1.6,1.9);B(b,AR,.9,8.5,4.2,3.4,1.8,2.2);
   CY(b,'#22262a',5.6,8.3,4.3,.95,7.4,{ax:'x',seg:8});for(let k=0;k<3;k++){const a=k*TAU/3;CY(b,'#16181a',9.8,8.3+Math.cos(a)*.5,4.3+Math.sin(a)*.5,.22,2.6,{ax:'x',seg:5})}B(b,'#2a2e31',3.6,9.6,4.3,2.6,1.4,1.6);B(b,'#3a3f43',2.4,7.1,4.3,1.8,1.6,1.4);
   B(b,'#2f3438',.2,14.4,0,2.6,2.5,2.6);B(b,AR,.6,15.45,0,2.4,.7,2.8,{rz:-.18});B(b,A2,-.2,13.3,0,2.3,.9,2.2);B(b,'#ffb347',1.55,14.45,0,.16,.42,2.1,{glow:1});
   B(b,A2,-2.35,10.6,0,1.6,3.8,4.4);B(b,JT,-3.2,10.6,0,.2,2.6,3.2);for(const z of[-1.2,0,1.2])B(b,KC.teal,-3.32,11.4,z,.12,.9,.5,{glow:1});break}
 case'sdr':B(b,HV,0,0,0,7.4,2.2,5.4);B(b,HW,0,1.45,0,5.2,.8,3.8);B(b,'#1d2a33',3.6,.2,0,.3,1.2,2.4);B(b,p.m,0,1.9,0,3.2,.15,2.2);
   for(const r_ of[.785,-.785])B(b,DK,0,.6,0,17,.7,1,{ry:r_});
   for(const[x,z]of[[6,6],[6,-6],[-6,6],[-6,-6]]){CY(b,DK,x,1.1,z,1.1,1.4,{seg:8});TOR(b,'#111416',x,2,z,3.9);CY(b,'#3c4246',x,2,z,3.8,.06,{seg:18,blur:1});CY(b,'#4a5056',x,2.12,z,.5,.3,{seg:6})}
   B(b,'#7dff9a',6.6,.9,6.6,.5,.5,.5,{glow:1});B(b,'#ff5a4a',6.6,.9,-6.6,.5,.5,.5,{glow:1});for(const z of[-2.4,2.4])B(b,DK,0,-1.9,z,6.4,.4,.4);for(const x of[-2.2,2.2])for(const z of[-2.4,2.4])B(b,DK,x,-1.1,z,.3,1.6,.3);
   kit={crate:[]};B(kit.crate,'#cdbb8c',0,-11.5,0,.22,19,.22);B(kit.crate,DK,0,-2.2,0,1.4,.6,1.4);for(const[x,z]of[[1.6,1.6],[1.6,-1.6],[-1.6,1.6],[-1.6,-1.6]])B(kit.crate,'#cdbb8c',x*.5,-21.6,z*.5,.12,2.4,.12,{rz:x*.12,rx:-z*.12});B(kit.crate,KC.cr,0,-24.5,0,5,4.4,5);B(kit.crate,'#5c3d08',0,-24.5,0,5.3,.6,5.3);B(kit.crate,'#5c3d08',0,-24.5,0,.6,4.6,5.3);break;
 case'rifle':for(const[x,z]of ICN?[[0,0]]:[[4,0],[-4,-5.5],[-4,5.5]])sol(b,x,z);break;
 case'atgm':sol(b,-4,-4.5);sol(b,-4,4.5);CY(b,'#3b4232',3,6.6,0,1.9,11,{ax:'x',seg:10});CY(b,'#d9792b',8.3,6.6,0,2.05,1.1,{ax:'x',seg:10});CY(b,'#22262a',-2.8,6.6,0,2.1,1,{ax:'x',seg:10});B(b,'#2a2e2a',0,9.4,0,4,2.8,3);B(b,'#7fd4ff',2.05,9.4,0,.2,1.4,1.6,{glow:1});for(const a of[0,2.1,4.2])B(b,KC.mt,2+Math.cos(a)*1.6,2.6,Math.sin(a)*1.6,.5,5.4,.5,{rz:Math.cos(a)*.35,rx:-Math.sin(a)*.35});break;
 case'stinger':sol(b,-4,-4.5);sol(b,-4,4.5);CY(b,'#9aa38a',-1.4,9.8,-1.4,1.05,11,{rz:-.87,seg:8});CY(b,'#f2f4f5',2.85,13.35,-1.4,1.15,1,{rz:-.87,seg:8});CY(b,'#e8c43a',-3.2,8.3,-1.4,1.12,.8,{rz:-.87,seg:8});B(b,KC.gun,-1.9,8.1,-1.4,1.2,2.2,1,{rz:-.2});B(b,'#4a5056',-.6,12.2,-3.1,.25,3.4,2.6,{rz:-.87});B(b,'#ff5a4a',3.4,14,-1.4,.5,.5,.5,{glow:1});break;
 case'fpv':sol(b,-4,-4.5);sol(b,-4,4.5);B(b,KC.gun,-1.6,6,ICN?0:-4.5,1,2.4,3.2);B(b,KC.gun,6,13,0,3.4,.9,3.4);for(const[x,z]of[[3.6,-2.4],[8.4,-2.4],[3.6,2.4],[8.4,2.4]]){CY(b,p.l,x,13.7,z,2,.25,{seg:8})}B(b,KC.red,7.9,12.8,0,.6,.6,.6,{glow:1});break;
 case'd9':tracks(30,8.6,7.4);B(b,HV,-1,10,0,25,6.4,15);B(b,HW,-1,13.4,0,25.6,.8,15.6);B(b,HV,-6,18.6,0,11,9.4,12.6);B(b,HW,-6,23.6,0,12,1.2,13.6);for(const s of[-1,1])B(b,KC.gl,-6,19.6,s*6.4,7,1.6,.3);B(b,KC.gl,-.4,19.6,0,.3,1.6,8);
  B(b,'#4c4f52',21,8,0,3.2,12,24);B(b,HW,22.7,8,0,.6,12.6,24.6);B(b,KC.mt,23,2.4,0,1,1.6,24.6);for(const s of[-1,1]){B(b,KC.mt,14,8.6,s*9,13,2,2,{rz:-.18});B(b,KC.mt,16,13,s*5,2,8,2)}CY(b,KC.mt,6,17,4,.9,10,{seg:6});B(b,KC.mt,-18,7,0,3,3,6);B(b,KC.mt,-21,3.6,0,2,8,2.4,{rz:.35});B(b,KC.red,-12,24.4,0,1.2,1.2,1.2,{glow:1});B(b,p.m,-6,24.35,0,9,.2,9);for(const z of[-1,1])B(b,p.m,-1,11,z*7.6,12,1,.15);break;
 case'truck':{/* supply hauler, rev B from Isaac's reference (armoured sci-fi dump hauler): low faceted cab with meshed wrap-around windows,
   engine block with fan housings, big angular bed whose headboard reaches over the cab and tapers to the back, 1 + 2 axles on huge tyres */
  const HY='#ad9536',HY2='#8f7a2a',TR='#3a3328',BK='#1c1e1f';
  /* tyres: chunky flush tread, big team-colour hubs */for(const x of[11,-5.2,-14.6])for(const s of[-1,1]){const z=s*6.7,r=4.4,w=3.6;CY(b,RUB,x,r,z,r,w,{ax:'z',seg:16});
   for(let k=0;k<16;k++){const a=k*TAU/16;B(b,'#121314',x+Math.cos(a)*r*.975,r+Math.sin(a)*r*.975,z+s*w*(k%2?.2:-.2),r*.07,r*.24,w*.55,{rz:a})}
   CY(b,'#26292b',x,r,z+s*w*.5,r*.8,.2,{ax:'z',seg:14});CY(b,p.m,x,r,z+s*w*.53,r*.55,.3,{ax:'z',seg:12});CY(b,DK,x,r,z+s*w*.6,r*.18,.4,{ax:'z',seg:6});for(let k=0;k<6;k++){const a=k*PI/3;CY(b,DK,x+Math.cos(a)*r*.36,r+Math.sin(a)*r*.36,z+s*w*.6,.22,.3,{ax:'z',seg:5})}}
  B(b,BK,-1.2,4.8,0,32.4,1.6,6);for(const x of[11,-5.2,-14.6])CY(b,BK,x,4.4,0,.6,11,{ax:'z',seg:6});
  /* cab, rev C per Isaac's mark-up: tall flat roof; nose pointed at mid height with an armoured lower front sloping back; roof slopes down
     over the engine at the back; in plan a flat nose widening to the broadest point just behind it */
  LF(b,TR,[[17.6,-4.2],[17.6,4.2],[14.7,4.2],[14.7,-4.2]],1.6,[[20.6,-4.6],[20.6,4.6],[14.7,4.6],[14.7,-4.6]],7.2);
  LF(b,HY,[[20.6,-4.6],[20.6,4.6],[16.7,6.1],[11.3,5],[11.3,-5],[16.7,-6.1]],7.2,[[16.7,-4.4],[16.7,4.4],[15,5.2],[12.2,4.6],[12.2,-4.6],[15,-5.2]],11.5);
  LF(b,HY,[[11.3,-4.6],[11.3,4.6],[5.3,4.6],[5.3,-4.6]],7.2,[[12.3,-4.4],[12.3,4.4],[12.2,4.4],[12.2,-4.4]],11.5);
  /* rev F: wrap-around window strip: one dark band across the front face and on round the sides */
  {const R0=[[20.6,-4.6],[20.6,4.6],[16.7,6.1],[11.3,5],[11.3,-5],[16.7,-6.1]],R1=[[16.7,-4.4],[16.7,4.4],[15,5.2],[12.2,4.6],[12.2,-4.6],[15,-5.2]],Y0=7.2,Y1=11.5,
   at=(i,t)=>[R0[i][0]+(R1[i][0]-R0[i][0])*t,Y0+(Y1-Y0)*t,R0[i][1]+(R1[i][1]-R0[i][1])*t],
   seg=(i,j,u0,u1,t0,t1)=>{const P=(t,u)=>{const A=at(i,t),Bq=at(j,t);return[A[0]+(Bq[0]-A[0])*u,A[1],A[2]+(Bq[2]-A[2])*u]},ex=R0[j][0]-R0[i][0],ez=R0[j][1]-R0[i][1],L=Math.hypot(ex,ez),nx=ez/L,nz=-ex/L,
    off=(q,o)=>[q[0]+nx*o,q[1],q[2]+nz*o],F=o=>[off(P(t0,u0),o),off(P(t0,u1),o),off(P(t1,u1),o),off(P(t1,u0),o)];b.push(mkP(hexG([...F(.02),...F(.1)]),'#16202a',0,0,0,1,1,1))};
   const t0=.4,t1=.74;seg(0,1,.04,.96,t0,t1);seg(1,2,0,1,t0,t1);seg(5,0,0,1,t0,t1);seg(2,3,0,.62,t0,t1);seg(4,5,.38,1,t0,t1)}
  for(const s of[-1,1]){B(b,p.m,13.2,8.2,s*5.3,3,.7,.12,{ry:-s*.1});
   {const px=y=>17.6+(y-1.6)*3/5.6,pt=(y,z,o)=>[px(y)+o,y,s*z];for(const[o,c,g]of[[.02,'#16191c',0],[.06,'#e9edef',1]]){const k=g?.2:0,Q=o_=>[pt(7.05-k*.5,4.55-k,o_),pt(7.05-k*.5,3.0+k*.4,o_),pt(5.75+k*.5,2.1+k*.8,o_),pt(5.75+k*.5,3.75-k*.4,o_)];b.push(mkP(hexG([...Q(o),...Q(o+.1)]),c,0,0,0,1,1,1,g?{glow:1}:undefined))}}B(b,'#ff4a3a',-19.4,11.2,s*5.2,.2,.7,.9,{glow:1})}
  B(b,TR,18.4,1.6,0,1.2,1.4,8.6);for(const z of[-3,0,3])B(b,BK,19.05,1.6,z,.1,.9,2);/* roof light bar along the front edge, 4 lamps */B(b,DK,16.1,11.7,0,.7,.4,8.2);for(const z of[-3.3,-1.9,1.9,3.3]){B(b,'#2a2d31',16.15,12.25,z,.8,.8,1.1);B(b,'#f2f0e2',16.58,12.25,z,.08,.6,.9,{glow:1})}
  /* engine block (under the sloping cab roof) with fan housings */B(b,HY2,7.2,6.3,0,4.8,3,9.2);for(const s of[-1,1]){CY(b,BK,7.2,6.3,s*4.62,1.3,.2,{ax:'z',seg:12});CY(b,HY,7.2,6.3,s*4.72,.95,.12,{ax:'z',seg:12});CY(b,DK,7.2,6.3,s*4.78,.28,.12,{ax:'z',seg:6})}
  /* side pods between the wheels (tanks / lockers), tapered */for(const s of[-1,1]){const zi=s*4.6,zo=s*6.5,R=(f,r)=>s>0?[[f,zi],[f,zo],[r,zo],[r,zi]]:[[f,zo],[f,zi],[r,zi],[r,zo]];LF(b,HY2,R(3.8,1),2.8,R(4.9,-.4),7);B(b,TR,2.2,5,s*6.55,4,.25,.1)}
  /* bed: headboard over the cab, then stepping down and tapering to the back */const BS=[[10.2,11.2,14.2,4.8,5.2],[4.4,7.8,14.6,5.6,6.4],[1.4,7.6,13.2,5.6,6.4],[-6.5,8.1,12.1,5.5,6.3],[-10.7,8.4,13.5,5.3,6.1],[-17.4,8.6,12.5,5,5.8],[-19.6,12,12.25,4.9,5.7]];
  /* rev D: a real open tub. Solid headboard (front) and tailgate block (rear), floor slab at y FL, side walls up to the rim */
  const FL=10,WT=.6,lerpS=(P0,P1,x)=>{const t=(x-P0[0])/(P1[0]-P0[0]);return P0.map((v,i)=>v+(P1[i]-v)*t)},hwAt=(q,y)=>q[3]+(q[4]-q[3])*(y-q[1])/(q[2]-q[1]),
   F0=lerpS(BS[1],BS[2],3.9),TS=[F0,BS[2],BS[3],BS[4],BS[5]];
  b.push(mkP(secG([BS[0],BS[1],F0]),HY,0,0,0,1,1,1));b.push(mkP(secG([BS[5],BS[6]]),HY,0,0,0,1,1,1));
  b.push(mkP(secG(TS.map(q=>[q[0],q[1],FL,q[3],hwAt(q,FL)])),HY,0,0,0,1,1,1));
  b.push(mkP(secG(TS.map(q=>[q[0],FL,FL+.08,hwAt(q,FL)-WT,hwAt(q,FL)-WT])),'#454b50',0,0,0,1,1,1));
  for(let i=0;i<TS.length-1;i++)for(const sd of[-1,1]){const P_=q=>[[q[0],FL,sd*hwAt(q,FL)],[q[0],q[2],sd*q[4]],[q[0],q[2],sd*(q[4]-WT)],[q[0],FL,sd*(hwAt(q,FL)-WT)]];
   b.push(mkP(hexG([...P_(TS[i]),...P_(TS[i+1])]),HY,0,0,0,1,1,1));const A_=TS[i],B_=TS[i+1];B(b,HY2,(A_[0]+B_[0])/2,(A_[2]+B_[2])/2+.06,sd*((A_[4]+B_[4])/2-WT/2),Math.hypot(A_[0]-B_[0],A_[2]-B_[2]),.14,WT+.1,{rz:Math.atan2(A_[2]-B_[2],A_[0]-B_[0])})}
  /* floor ribs */for(const x of[2.6,-1.9,-7.1,-12.2,-16.4])B(b,'#5d646a',x,FL+.15,0,.35,.2,9);

  /* trims and team stripe lying on the bed sides (main section x 1.4 -> -18.6: top 13.2 -> 10.8, bottom 7.6 -> 8.8, half-width 5.6/6.4 -> 5/5.8) */
  /* trims and team stripe lying on the bed sides, section by section */
  const BT=(f,i0,i1,col,h)=>{for(let i=i0;i<i1;i++){const P0=BS[i],P1=BS[i+1],at=q=>[q[1]+(q[2]-q[1])*f,q[3]+(q[4]-q[3])*f],A=at(P0),B2=at(P1),L=Math.hypot(P0[0]-P1[0],A[0]-B2[0]);
   for(const s_ of[-1,1])B(b,col,(P0[0]+P1[0])/2,(A[0]+B2[0])/2,s_*((A[1]+B2[1])/2+.06),L,h,.12,{rz:Math.atan2(A[0]-B2[0],P0[0]-P1[0]),ry:-s_*Math.atan2(A[1]-B2[1],P0[0]-P1[0])})}};
  BT(.86,2,5,TR,.3);BT(.2,2,5,TR,.25);BT(.5,2,4,p.m,.8);
  for(const x of[-8,-11])bdRod(b,BK,[x,5.4,0],[x-.6,8.6,0],.7);
  cargo=[];/* 6 crates, 2 rows x 3, shown one by one as the load grows */for(const[x,z,s_]of[[1,-2.4,3.4],[1,2.4,3.4],[-4.6,-2.4,3.4],[-4.6,2.4,3.4],[-10.2,-2.4,3.4],[-10.2,2.4,3.4]]){const c=[],y=10.08+s_/2;B(c,(x+z)%2?KC.cr2:KC.cr,x,y,z,s_,s_,s_);B(c,'#5c3d08',x,y+s_*.5,z,s_+.2,.4,s_+.2);cargo.push(c)}break}
 case'scout':wheels([6.4,0,-6.4],6,3.1);B(b,HV,0,6.5,0,19.5,4.2,10.4);B(b,HW,10,6.3,0,2.6,3.2,10.4,{rz:-.6});B(b,HW,0,8.8,0,18,.7,9.6);for(const s_ of[-1,1]){B(b,HW,0,6.1,s_*5.4,17.5,2.2,.5);B(b,KC.wh,11.2,6.9,s_*3.5,.4,1,1.4,{glow:1})}CY(b,KC.mt,5,12.4,3,.5,7.4,{seg:6});B(b,'#2a2d31',5,16.4,3,2.6,2,2.6);B(b,KC.teal,6.35,16.4,3,.3,1,1.6,{glow:1});CY(b,KC.mt,-7.6,12.6,-3.5,.25,8,{seg:4});B(b,KC.mt,-5.4,9.9,0,4.2,1.4,6.6);B(b,KC.red,-9.85,7.4,0,.3,1,3,{glow:1});tp=[-1.4,9.2,0];CY(u,KC.mt,0,.6,0,2.6,1.2,{seg:8});B(u,HV,0,2.7,0,4.8,2.8,4.4);B(u,'#2a2d31',.6,4.6,-2.6,2,1.5,1.3);B(u,KC.teal,1.65,4.6,-2.6,.2,.8,.8,{glow:1});CY(u,KC.gun,5.4,2.8,0,.55,8.5,{ax:'x',seg:6});CY(u,KC.gun,9.4,2.8,0,.8,1.3,{ax:'x',seg:6});B(u,KC.gun,1.8,2.6,0,3,1.4,1.4);B(u,'#c9a24a',-.4,2.1,2.5,2.4,1.3,.8);kit={camR:[],camT:[]};ICO(kit.camR,'#8f897d',0,6.5,0,11,8,9.5,{ry:.5});ICO(kit.camR,'#7e786d',-6,4,4.5,6.5,5,6,{ry:1.3});ICO(kit.camR,'#9a948a',5.5,3.5,-4.5,5,4,5);CY(kit.camT,'#4a3a28',0,4,0,1.5,8,{seg:5});CY(kit.camT,'#2f5a2a',0,15,0,10.5,18,{seg:7,top:0});CY(kit.camT,'#3b6c31',0,25,0,8,14,{seg:7,top:0});ICO(kit.camT,'#36622d',7,3.6,-3.5,5,4,5);ICO(kit.camT,'#2e5627',-6,3.2,4,4.2,3.4,4.2);B(b,p.m,-2,9.2,0,7,.2,6);break;
 case'ifv':trk(b,30,6.4,6.6,6,{sk:HV,sl:.84});B(b,HV,0,8.4,0,28.5,4.2,10.8);B(b,HV,-.6,11.4,0,28,3.4,15.4);B(b,HV,12.4,9.6,0,6.4,1.2,15,{rz:-.55});B(b,HW,14.4,7.2,0,2,3,10.4,{rz:.4});
  B(b,DK,-14.3,10.2,0,.5,6,8);B(b,HW,-14.5,13.2,0,.6,.4,15);B(b,p.m,-7.5,13.2,0,6.4,.2,6.4);for(const z of[-1,1]){B(b,p.m,-3,11.4,z*7.75,10,1,.15);B(b,KC.gl,-11,12,z*7.75,1.6,1,.2);B(b,'#e9edef',15.1,10,z*5.2,.3,.6,1,{glow:1});B(b,STL,7,13.2,z*6.4,8,.4,1.4)}
  tp=[4,13.2,0];B(u,HV,0,2.1,0,10,3.6,9.4);B(u,HV,5.6,1.8,0,3,3,8,{rz:-.4});B(u,HW,-5.6,2.2,0,2.4,3,8.6);B(u,p.m,-1.4,3.95,0,5,.2,6);
  B(u,STL,6.6,2.2,0,2.4,2.4,2.6);CY(u,DK,13,2.3,0,.45,13,{ax:'x',seg:8});CY(u,STL,9.4,2.3,0,.7,3,{ax:'x',seg:8});B(u,'#3c4247',-.5,2.6,-5.6,7,2.6,2.2);for(const y of[2,3.2])CY(u,'#e2e6e8',3.1,y,-5.6,.5,.3,{ax:'x',seg:8});
  B(u,'#2a2d31',-1,4.8,2.6,2,1.4,1.8);B(u,KC.teal,.05,4.8,2.6,.15,.6,1,{glow:1});CY(u,DK,-3,5.8,-2,.15,5,{seg:4});break;
 case'mbt':{/* Main Battle Tank, Merkava Mk 4 style (Isaac, 22 Dec): low hull with the engine in front (long sloped front deck),
   six road wheels under big side skirts, rear door; wedge turret set well back with a long pointed sloped front, flat side armour,
   big rear bustle with a chain-ball curtain; Trophy launchers on the turret sides */
  trk(b,31,6.1,5.4,6,{sk:HV,sl:.86});
  for(const s of[-1,1]){/* skirt: top edge follows the hull, level along the side, then down with the front slope */const zi=s*8.4,zo=s*8.8,SR=(f,r)=>s>0?[[f,zi],[f,zo],[r,zo],[r,zi]]:[[f,zo],[f,zi],[r,zi],[r,zo]];LF(b,HV,SR(15.6,-14),2.7,SR(15.6,-14),5);LF(b,HV,SR(15.6,-14),5,SR(8.4,-14),6.6);for(let k=0;k<6;k++){const x=-13+k*5.2,top=Math.min(6.5,5+(16.4-x)/8.9*1.8);B(b,DK,x,(2.8+top)/2,s*8.82,.14,top-2.8,.06)}
   B(b,DK,.5,3.15,s*8.55,27.5,.25,.4);B(b,p.m,-6,4.9,s*8.75,8,.8,.12);B(b,'#e9edef',15.4,4.6,s*6.6,.3,.6,1.2,{glow:1});B(b,'#ff4a3a',-15.6,5.6,s*7.4,.25,.6,.9,{glow:1})}
  LF(b,HW,[[13.8,-5.6],[13.8,5.6],[-15,5.6],[-15,-5.6]],1.8,[[16.4,-8.4],[16.4,8.4],[-15.5,8.4],[-15.5,-8.4]],5);
  LF(b,HV,[[16.4,-8.4],[16.4,8.4],[-15.5,8.4],[-15.5,-8.4]],5,[[7.5,-8.2],[7.5,8.2],[-15.3,8.2],[-15.3,-8.2]],6.8);
  for(let i=0;i<5;i++)B(b,DK,13.6-i*1.25,5.75+i*.24,3.6,.5,.12,4.6,{rz:-.2});B(b,DK,9,6.5,-4.4,2.6,.3,2.4);B(b,HW,-15.6,4.4,0,.4,3,4.4);B(b,DK,-15.85,4.4,0,.12,2.4,3.6);
  tp=[-3.8,6.4,0];
  /* turret from Isaac's blueprint mark-up: about 2/3 of the hull long and almost full width; narrow flat front face, long angled cheeks,
     squared bustle; six-sided section (widest at mid height); wedge in side view (roof slopes up from the face, belly slopes back) */
  const TR0=[[8.35,2.51],[8.35,3.42],[6.3,5.45],[0.3,5.63],[-2.4,5.38],[-2.4,3.74],[-2.4,-3.74],[-2.4,-5.38],[0.3,-5.63],[6.3,-5.45],[8.35,-3.42],[8.35,-2.51]],TR1=[[12.8,3.74],[11.8,5.1],[6.3,8.14],[0.3,8.4],[-2.9,8.03],[-7.8,5.58],[-7.8,-5.58],[-2.9,-8.03],[0.3,-8.4],[6.3,-8.14],[11.8,-5.1],[12.8,-3.74]],TR3=[[4.56,2.13],[4.46,2.91],[3.91,4.64],[0.3,4.79],[-2.9,4.58],[-7.8,3.18],[-7.8,-3.18],[-2.9,-4.58],[0.3,-4.79],[3.91,-4.64],[4.46,-2.91],[4.56,-2.13]];
  LF(u,HW,TR0,0,TR1,1.2);LF(u,HV,TR1,1.2,TR1,2.35);LF(u,HV,TR1,2.35,TR3,3.9);
  for(const z of[-1,1]){B(u,p.m,-3,1.8,z*8.42,9,.7,.12,{ry:z*.03});for(const k of[0,1,2,3])CY(u,DK,6.6+k*.45,3.05,z*(5.6+k*.25),.28,1.1,{rz:-.4,rx:z*.5,seg:6})}
  /* gun: small mantlet in the front face, thick thermal-sleeved barrel, muzzle reference rings */B(u,STL,13.2,1.7,0,1.2,1.6,2.2);CY(u,'#3c4247',16.4,1.7,0,1,5.6,{ax:'x',seg:10});CY(u,'#454b50',19.4,1.7,0,1.18,1.8,{ax:'x',seg:10});
  CY(u,DK,23.6,1.7,0,.72,7.4,{ax:'x',seg:10});for(let k=0;k<6;k++)CY(u,'#3c4247',25.2+k*.42,1.7,0,.84,.22,{ax:'x',seg:10});CY(u,STL,28,1.7,0,.86,.7,{ax:'x',seg:10});
  /* roof: commander's cupola + MG, loader's hatch, gunner's sight, 60 mm mortar, stowage basket on the bustle, antennas */
  CY(u,HW,0,4.2,2,1.7,.7,{seg:8});B(u,STL,0,4.85,2,1.4,.7,1.4);B(u,KC.teal,.75,4.9,2,.12,.4,.8,{glow:1});CY(u,DK,1.6,5.2,2,.18,3.2,{ax:'x',seg:5});B(u,STL,.4,5.2,2,1.2,.5,.5);
  CY(u,HW,2.2,4.05,-2.6,1.1,.35,{seg:8});B(u,STL,4.6,4.25,2.6,1.6,.8,1.2);B(u,'#2a2d31',5.45,4.3,2.6,.12,.45,.8);CY(u,DK,6.2,4.6,-3.4,.38,2.6,{rz:-1.1,seg:6});
  B(u,'#3a4146',-6.4,4.15,0,4.6,.5,6.4);for(const z of[-3,0,3])B(u,DK,-6.4,4.45,z,4.4,.1,.12);CY(u,DK,-6.6,5.9,4,.14,4,{seg:4});CY(u,DK,-7.4,5.9,-4,.14,3.4,{seg:4});
  /* chain-ball curtain under the bustle (rear and sides) */for(let i=0;i<11;i++){const z=-4.6+i*.92;B(u,'#24282b',-7.75,.35,z,.12,1.5,.12);B(u,'#2c3135',-7.75,-.35,z,.42,.42,.42)}
  for(const z of[-1,1])for(let i=0;i<4;i++){const x=-6.9+i*1;B(u,'#24282b',x,.4,z*(5.2-i*.2),.12,1.4,.12);B(u,'#2c3135',x,-.25,z*(5.2-i*.2),.42,.42,.42)}
  for(const z of[-1,1]){/* Trophy on the turret sides */B(u,'#363e44',-2.9,2.6,z*8.75,2.6,1.4,.9);B(u,'#22282c',-1.55,2.6,z*8.75,.2,1.1,.8);for(const k of[-.3,.3])CY(u,'#101315',-1.5,2.6+k,z*8.75,.24,.1,{ax:'x',seg:6});B(u,'#6dff7a',-4.25,2.95,z*8.75,.2,.35,.35,{glow:1})}
  break}
 case'shorad':whl(b,[10.6,4,-3,-9.8],6.4,3.4);B(b,HW,0,5.4,0,29,3,9.4);B(b,HV,0,8.6,0,30,4.6,12.6);B(b,HV,14.6,8,0,4.4,4,12.6,{rz:-.6});B(b,HV,-.4,11.2,0,28,.8,11);for(const z of[-1,1]){B(b,HW,.5,9.4,z*6.5,28,.7,.5);for(const x of[10.6,4,-3,-9.8])B(b,HW,x,8,z*6.8,6.2,.5,2)}
  B(b,STL,-9.5,13.4,0,9,4,10);for(let i=0;i<6;i++)B(b,DK,-13.2+i*1.5,15.45,0,.6,.2,8);B(b,p.m,-9.5,15.5,0,3,.2,9);for(const z of[-1,1]){B(b,'#2a3238',11.4,12.6,z*4.2,1,4.2,4.2,{ry:z*.5,rz:-.2});B(b,KC.teal,11.95,12.6,z*4.6,.2,3.4,.25,{glow:1,ry:z*.5});B(b,p.m,-1,9,z*6.36,8,1,.15);B(b,'#e9edef',16.6,8.4,z*4.8,.3,.6,1,{glow:1})}
  tp=[3,11.6,0];CY(u,STL,0,.7,0,3.4,1.4,{seg:12});B(u,HV,0,3,0,5.4,3.4,5);B(u,p.m,-.6,4.75,0,3.6,.2,3.6);ICO(u,'#3a4046',1.2,6.6,0,3.4,3.2,3.4);CY(u,'#202427',4.3,6.6,0,2.1,1,{ax:'x',seg:14});CY(u,'#bfefff',4.85,6.6,0,1.5,.2,{ax:'x',seg:14,glow:1});CY(u,'#ffffff',4.95,6.6,0,.6,.2,{ax:'x',seg:10,glow:1});
  B(u,'#2a2d31',-2.2,6.4,2.6,2,1.6,1.6);B(u,KC.teal,-1.15,6.4,2.6,.15,.7,1,{glow:1});break;
 case'mlrs':whl(b,[11,-3,-11],6.6,3.6);B(b,HW,0,4.8,0,31,1.8,9.6);B(b,HV,11,9.8,0,8.6,7.6,12.8);B(b,HV,14.6,9.4,0,2.4,6,12.8,{rz:-.3});B(b,p.m,10.4,13.75,0,4.4,.2,7.6);B(b,KC.gl,15.6,11.4,0,.4,2.4,10.4,{rz:-.3});for(const s of[-1,1]){B(b,KC.gl,11.5,11.4,s*6.45,4.4,2.2,.3);B(b,HW,11,7.4,s*6.6,6.6,.5,2.2);B(b,HW,-7,7.4,s*6.6,14,.5,2.2)}B(b,HV,-5,6.6,0,20,2,12.6);
  tp=[-5,7.8,0];CY(u,KC.mt,0,.8,0,5.6,1.6,{seg:10});B(u,HV,0,6.4,0,18.5,6.8,11.6,{rz:.3});B(u,p.m,0,6.4,0,6,7.2,12,{rz:.3});
  for(const z of[-3.6,0,3.6])for(const y of[-1.7,1.7]){const cx=9.3;CY(u,KC.gun,cx*Math.cos(.3)-y*Math.sin(.3),6.4+cx*Math.sin(.3)+y*Math.cos(.3),z,1.35,.5,{ax:'x',seg:8,rz:PI/2+.3})}break;
 case'loiter':CY(b,p.l,0,0,0,1.1,14,{ax:'x',seg:6});B(b,p.m,1.5,0,0,3,.4,17);B(b,p.m,-5.5,0,0,2,.4,8);B(b,p.m,-5.5,1.3,0,2,2.6,.4);B(b,'#ffd24a',7.4,0,0,1.4,1.4,1.4,{glow:1});break;
 case'cdr':
 case'heli':B(b,HV,2,0,0,16,5.4,5.6);B(b,HV,11,-.6,0,6,4,4.4,{rz:.12});B(b,'#1d2a33',8.6,2.4,0,9,2.4,3.6);B(b,KC.win,9.4,2.5,0,6,1.4,3.8,{glow:1});B(b,HV,-12,.8,0,16,2.4,2.4);B(b,p.m,-3,2.85,0,7,.2,3);for(const z of[-1,1])B(b,p.m,-8,.8,z*1.25,6,1,.15);
  CY(b,HW,-21.4,.8,0,3.2,1.4,{ax:'x',seg:14});CY(b,'#2a2d31',-21.4,.8,0,2.6,1.6,{ax:'x',seg:10});B(b,HV,-18,3.4,0,3,4.4,.6,{rz:-.3});B(b,HV,-18,.8,0,3,.5,8);
  B(b,HW,1,-1.6,0,4.4,.8,14);for(const z of[-1,1]){CY(b,STL,1,-2.8,z*6.4,1.2,5,{ax:'x',seg:8});for(const y of[-2.2,-3.4])CY(b,'#e2e6e8',3.6,y,z*6.4+.6,.3,.2,{ax:'x',seg:6});B(b,DK,-2,-3.6,z*2,.4,2.4,.4)}
  CY(b,DK,13.6,-3.4,0,.45,5,{ax:'x',seg:6});B(b,'#2a2d31',14.4,-2.4,0,2,2,2);B(b,KC.teal,15.45,-2.4,0,.15,1,1.2,{glow:1});B(b,HW,2,3.3,0,6,1.4,3.4);CY(b,STL,1,5.2,0,.7,3.6,{seg:6});
  rot=[];rp=[1,6.8,0];for(const y of[0,1.7]){B(rot,KC.tr,0,y,0,38,.25,1.5,{ry:y?.8:0});B(rot,KC.tr,0,y,0,1.5,.25,38,{ry:y?.8:0})}CY(rot,STL,0,.85,0,1.4,2.2,{seg:8});break
 case'rdog':B(b,HV,0,14,0,18,4,8);B(b,HV,9.4,13.7,0,2.4,3.2,7.4);B(b,HV,-9.2,13.8,0,2.2,3.4,7.4);B(b,KC.tr,10.9,13.6,0,1.4,2.8,6.8);for(const s of[-1,1]){B(b,KC.teal,11.65,14.1,s*2.1,.3,.9,1.3,{glow:1});B(b,HW,0,13.1,s*4.05,17,1.5,.3);CY(b,KC.tr,7,11.9,s*4.5,1.7,1.4,{ax:'z',seg:8});CY(b,KC.tr,-7,11.9,s*4.5,1.7,1.4,{ax:'z',seg:8})}
  B(b,KC.tr,-10.4,13.8,0,1.2,2.8,6.8);B(b,'#2a2d31',0,16.3,0,12,.6,6);B(b,KC.mt,0,11.8,0,14,.8,6);B(b,KC.red,-10.9,15,0,.4,.6,.6,{glow:1});
  tp=[1.2,16.6,0];CY(u,KC.mt,0,.5,0,2.4,1,{seg:8});B(u,'#2a2d31',.8,2.4,0,5.6,2.6,3.2);B(u,KC.mt,-.9,2.2,2.7,3.2,2.4,1.6);B(u,'#c9a24a',1.4,2,1.95,2.6,.5,.6);CY(u,KC.mt,-2.3,2.4,0,.9,1.4,{ax:'x',seg:8});
  rot=[];rp=[3.6,2.4,0];for(let k=0;k<6;k++){const a=k*PI/3;CY(rot,KC.gun,5,Math.cos(a)*.8,Math.sin(a)*.8,.28,10,{ax:'x',seg:5})}CY(rot,KC.mt,1.4,0,0,1.35,1.2,{ax:'x',seg:8});CY(rot,KC.mt,7.3,0,0,1.25,.7,{ax:'x',seg:8});CY(rot,'#3a3f44',9.7,0,0,1.15,.5,{ax:'x',seg:8});
  legs=[];lp=[];for(const[x,z]of[[7,-5.3],[7,5.3],[-7,-5.3],[-7,5.3]]){const L=[];B(L,HW,-1.3,-3,0,2.3,6.6,2.3,{rz:-.42});CY(L,KC.mt,-2.65,-6,0,1.3,2.6,{ax:'z',seg:8});B(L,'#2a2d31',-1.33,-8.7,0,1.6,6.2,1.6,{rz:.455});ICO(L,KC.tr,0,-11.3,0,1.3,1,1.3);legs.push(L);lp.push([x,11.6,z])}B(b,p.m,0,16.65,0,7,.15,4);break;
 case'sf':for(const[x,z]of ICN?[[0,0]]:[[5,0],[-3,-5.5],[-3,5.5]]){sfs(b,x,z);B(b,'#1a1c1e',x+3.6,6.2,z+1.35,7.2,.8,.8);B(b,'#0d0e0f',x+7.9,6.2,z+1.35,2.4,1,1);B(b,'#1a1c1e',x+2.2,5.2,z+1.35,1,1.8,.6)}break;
 case'mbr':tracks(32,8.6,7.4);B(b,HV,-1,10,0,30,6.2,15.6);B(b,HW,-1,13.3,0,30.6,.8,16.2);B(b,HV,11,15.4,0,7,5,12);B(b,HW,11,18,0,7.4,.7,12.4);for(const s of[-1,1])B(b,KC.gl,13.6,15.8,s*4,.3,1.6,3);B(b,KC.gl,14.6,15.8,0,.3,1.6,3);
  for(const s of[-1,1]){B(b,KC.mt,16.6,12,s*5.5,3,8,2.4);CY(b,KC.mt,16.6,15.6,s*5.5,1.5,3,{ax:'z',seg:8});B(b,KC.mt,8,14.6,s*6.8,14,1.4,1.4,{rz:.16})}B(b,'#e8c95a',17.8,8,0,.5,2,14,{glow:0});B(b,KC.red,-15,14.6,0,1,1,1,{glow:1});
  kit={pack:[]};for(let i=0;i<5;i++){const y=15.4+i*2.25;B(kit.pack,i%2?'#727563':'#7c7f6c',-2.5,y,0,33,2,18);B(kit.pack,'#3b3e37',-2.5,y,8.6,33,2.2,.8);B(kit.pack,'#3b3e37',-2.5,y,-8.6,33,2.2,.8)}B(kit.pack,'#e8c95a',-18.8,19.6,0,.6,10,18);B(kit.pack,'#e8c95a',13.8,19.6,0,.6,10,18);B(b,p.m,11,18.4,0,5,.2,9);for(const z of[-1,1])B(b,p.m,-4,11,z*7.9,12,1,.15);break;
 case'eng':sol(b,0,0);B(b,'#e8b53a',.05,6.5,0,2.05,2.3,2.6);CY(b,'#e8b53a',0,9.12,0,.98,.86,{seg:8,top:.74});B(b,KC.mt,-1.7,6.3,0,1.1,2.8,2.1);B(b,KC.cr2,3.4,1.6,2.6,3.4,2.2,2);B(b,KC.mt,3,6.4,-2,4.4,.7,.7);break;
 case'apc':whl(b,[11.2,4.2,-3.6,-10.6],6.6,3.6);B(b,HW,0,5.6,0,30,3.2,9.6);B(b,HV,0,8.8,0,31,4.8,12.8);for(const z of[-1,1]){B(b,HV,0,11.6,z*5.7,30,2.6,1.6,{rx:z*.38});B(b,HW,.5,9.6,z*6.7,29,.7,.5);for(const x of[11.2,4.2,-3.6,-10.6])B(b,HW,x,8.2,z*7,6.6,.5,2.2)}
  B(b,HV,15.2,8.4,0,4.6,4.4,12.8,{rz:-.62});B(b,HW,16.8,6.2,0,2.4,2.4,10,{rz:.6});B(b,HV,-.4,12.6,0,29,.6,9.6);B(b,p.m,-8,13,0,7,.2,6);for(const z of[-1,1]){B(b,p.m,-2,9.4,z*6.46,8,1,.15);B(b,'#e9edef',17.4,8.8,z*5,.3,.6,1,{glow:1});B(b,KC.gl,10,11.4,z*5.3,3,1.2,.3,{rx:z*.38})}
  B(b,DK,-15.6,8.8,0,.5,5,7);CY(b,DK,-12,15,4.4,.16,6,{seg:4});B(b,STL,6,13.2,-3.6,3,1,3);
  tp=[2,13,0];CY(u,STL,0,.6,0,2.6,1.2,{seg:10});B(u,'#3c4247',0,2.2,0,4.6,2.2,3.6);CY(u,DK,4.6,2.4,0,.38,7,{ax:'x',seg:6});B(u,'#2a2d31',-.6,3.8,1.6,1.6,1.1,1.4);B(u,KC.teal,.25,3.8,1.6,.15,.5,.8,{glow:1});
  kit={rifle:[],stinger:[],atgm:[],eng:[]};for(const s_ of[-1,1])for(const x of[-7,3]){B(kit.rifle,'#2b2f33',x,11.2,s_*7.4,2.6,2.6,1.2);CY(kit.rifle,'#2b2f33',x+5.2,11.2,s_*7.8,.55,9,{ax:'x',seg:6});B(kit.rifle,'#d9dde0',x,12.8,s_*7.4,2.8,.4,1.4)}
  B(kit.stinger,KC.mt,-8,13.6,-3.4,2,1.6,2);B(kit.stinger,'#6e7a5c',-8,15.8,-3.4,8,3.4,6);B(kit.stinger,'#4a5340',-8,17.6,-3.4,8.2,.4,6.2);for(const[y,z]of[[14.9,-4.9],[14.9,-1.9],[16.7,-4.9],[16.7,-1.9]]){CY(kit.stinger,'#eef1f3',-3.8,y,z,.75,.6,{ax:'x',seg:8});B(kit.stinger,KC.red,-3.4,y,z,.25,.7,.7,{glow:1})}
  for(const z of[3.4,5.6])CY(kit.atgm,'#55604b',-1,14.3,z,.9,8,{ax:'x',seg:8});B(kit.atgm,KC.mt,-1,13.4,4.5,3,.8,4);
  CY(kit.eng,KC.mt,-10,13.8,4,1.6,1.4,{seg:10});B(kit.eng,'#e8b53a',-7,16.6,4,7,1.5,1.5,{rz:.75});B(kit.eng,'#e8b53a',-1.6,18.8,4,7,1.3,1.3,{rz:-.35});B(kit.eng,KC.mt,1.8,17.6,4,1.6,1.6,1.6);B(kit.eng,KC.mt,2.8,15.8,3.2,.5,2.4,.5);B(kit.eng,KC.mt,2.8,15.8,4.8,.5,2.4,.5);break;
 case'pb':{const H=mixC(NAVG,p.h,.18),dh=4;SHIP(b,30,8,dh,H,p);
  const S=SUPER(b,H,-8,3,3,dh,3.6,{f:2,s:.7});AESA(b,S,.55,1.4);B(b,KC.gl,2,dh+2.6,0,.2,.9,4.4,{rz:Math.atan2(2,3.6)});MAST(b,-3.5,dh+3.6,4.2,1.3,p);
  B(b,NAVK,-13.6,1.2,0,1.2,2,5.2);for(const s of[-1,1])B(b,'#d9dee1',-10,dh+.7,s*2.6,3.4,1.1,1.4);
  tp=[8.5,dh+.1,0];NGUN(u,.62,5);break}
 case'ffg':{const H=mixC(NAVG,p.h,.18),dh=5;SHIP(b,46,11,dh,H,p);
  const S=SUPER(b,H,-6,10,4.4,dh,5.6,{f:2.6});AESA(b,S,.5,2.2);B(b,KC.gl,9,dh+4.3,0,.2,1,6.2,{rz:Math.atan2(2.6,5.6)});MAST(b,1.5,dh+5.6,7,2.6,p);
  SUPER(b,H,-17,-6,4.3,dh,4.4,{f:0,k:.3,s:.6});CIWS(b,-11.5,dh+4.4,0);B(b,NAVK,-17.05,dh+1.8,0,.1,3.2,6);HPAD(b,-20,dh+.16,3.4);
  VLS(b,11.5,0,3,2,dh+.2);CY(b,NAVS,-3,dh+6.3,3.4,.9,1.6,{seg:6});
  tp=[16,dh+.1,0];NGUN(u,.85,7);break}
 case'ddg':{const H=mixC(NAVG,p.h,.16),dh=5.5;SHIP(b,56,13,dh,H,p);
  const S=SUPER(b,H,-3,12,5.4,dh,7,{f:3.2,s:1});AESA(b,S,.52,2.8);B(b,KC.gl,10.8,dh+5.6,0,.2,1.1,6.4,{rz:Math.atan2(3.2,7)});MAST(b,3.5,dh+7,8,3.2,p);
  SUPER(b,H,-7,-3,3.4,dh,4.6,{f:0,k:1.2,s:1});const S2=SUPER(b,H,-19,-7,4.6,dh,5.2,{f:1,k:.4});AESA(b,S2,.5,1.8);MAST(b,-13,dh+5.2,4.6,1.9,p);
  VLS(b,13.6,0,4,3,dh+.2);VLS(b,-24.5,0,2,3,dh+.2);CIWS(b,-17,dh+5.2,0);CIWS(b,10,dh+7,0);HPAD(b,-23,dh+.16,3.6);
  tp=[20.5,dh+.1,0];NGUN(u,1,8);break}
 case'cg':{const H=mixC(NAVG,p.h,.16),dh=6;SHIP(b,62,15,dh,H,p);
  const S=SUPER(b,H,0,15,6.3,dh,8,{f:3.6,s:1.2});AESA(b,S,.52,3.2);B(b,KC.gl,13.6,dh+6.4,0,.2,1.2,7.6,{rz:Math.atan2(3.6,8)});MAST(b,6,dh+8,8.5,3.6,p);
  const S2=SUPER(b,H,-15,-3,5.6,dh,6.6,{f:1.4,k:.5});AESA(b,S2,.5,2.4);MAST(b,-9,dh+6.6,5.6,2.4,p);SUPER(b,H,-3,0,3.8,dh,4.4,{f:0,k:0,s:.8});
  SILO(b,17.6,0,2,4,dh);SILO(b,-22,0,3,4,dh);CIWS(b,13,dh+8,0);CIWS(b,-13,dh+6.6,0);
  tp=[23,dh+.1,0];{const R=a=>[[3.4*a,-2.4*a],[3.4*a,2.4*a],[-3*a,2.6*a],[-3*a,-2.6*a]];LF(u,NAVS,R(1),0,R(.8),1.4)}
  B(u,NAVS,0,4.2,0,8,4.4,6.4,{rz:.35});B(u,NAVK,3.5,5.6,0,.3,4,5.6,{rz:.35});for(const z of[-1.4,1.4])for(const y of[-1,1])CY(u,KC.gun,3.7*Math.cos(.35)-y*Math.sin(.35),4.2+3.7*Math.sin(.35)+y*Math.cos(.35),z,.75,.3,{seg:8,rz:PI/2+.35});break}
 case'dcs':{const H=mixC(NAVG,p.h,.16),dh=8.8;SHIP(b,60,15,dh,H,p,{deck:'#3e454a'});
  const FD=[[29,-2],[29,2],[22,7.4],[-29,7.4],[-29,-7.4],[22,-7.4]];LF(b,'#4a5156',FD,dh,FD,dh+.5);
  for(let x=-26;x<22;x+=7)B(b,'#e6e9eb',x,dh+.52,0,3.6,.04,.5);for(const s of[-1,1])B(b,'#e2c55a',-3,dh+.52,s*6.2,48,.04,.3);
  const I=SUPER(b,H,12,24,1.9,dh+.5,6.4,{f:2.2,s:.4,z:5.3});AESA(b,I,.5,1.5);MAST(b,17,dh+6.9,5,1.6,p,5.3);CIWS(b,26,dh+.5,-4.6);CIWS(b,-26,dh+.5,4.6);
  B(b,KC.red,-27,dh+.7,0,.8,.3,.8,{glow:1});
  cargo=[];cargoP=[];{const k=.7/SHIPK.dcs,dr=PARTS('cdr',tm).body.map(q=>Object.assign({},q,{x:q.x*k,y:q.y*k,z:q.z*k,sx:q.sx*k,sy:q.sy*k,sz:q.sz*k}));for(const x of DCS_SLOT){cargo.push(dr.slice());cargoP.push([x,dh+.5+1.3,0])}}break}
 case'ss':{const H='#2b3135';LATHE(b,H,[[0,-21.5],[.9,-21],[2.2,-18.5],[3.6,-14],[4.2,-9],[4.2,10],[3.9,15],[2.9,18.6],[1.4,20.4],[0,20.9]],0,0,0);
  const R=(a,c2)=>[[a,0],[a-c2,1.1],[-a+c2*.4,1.1],[-a,0],[-a+c2*.4,-1.1],[a-c2,-1.1]];LF(b,H,R(4.2,1.6).map(q=>[q[0]+7,q[1]]),3,R(3.4,1.2).map(q=>[q[0]+6.6,q[1]*.8]),9.2);
  B(b,H,7.6,7.4,0,2.4,.3,7.4);CY(b,KC.mt,6,10.6,0,.22,2.8,{seg:4});CY(b,KC.mt,7.6,10,0,.3,1.8,{seg:6});
  for(const a of[PI/4,-PI/4,3*PI/4,-3*PI/4])B(b,H,-18.6,Math.sin(a)*3.4,Math.cos(a)*3.4,3.4,.3,4.2,{rx:-a});CY(b,'#3a4045',-21.4,0,0,1.6,1.6,{ax:'x',seg:12});B(b,p.m,7,9.3,0,6.2,.25,2);break}
 case'lhd':{const H=mixC(NAVG,p.h,.16),dh=7.5;SHIP(b,66,16,dh,H,p,{deck:'#3e454a'});
  const S=SUPER(b,H,-6,15,6.2,dh,7.4,{f:3.4,s:1.3});AESA(b,S,.5,2.8);B(b,KC.gl,13.6,dh+5.9,0,.2,1.1,7.2,{rz:Math.atan2(3.4,7.4)});MAST(b,4.5,dh+7.4,8.5,3.2,p);
  SUPER(b,H,-22,-6,6.6,dh,4.2,{f:0,k:.2,s:.6});HPAD(b,-15,dh+4.36,3.4);HPAD(b,-27.5,dh+.16,3.4);CIWS(b,12,dh+7.4,0);CIWS(b,-21,dh+4.2,4.6);
  VLS(b,17.5,0,2,2,dh+.2);for(const s of[-1,1])B(b,'#d9dee1',-9,dh+5.2,s*5.4,4,1.4,1.6);
  B(b,NAVK,-32.9,dh*.4,0,.12,dh*.8,10.6);B(b,H,-33.05,.7,0,.34,3,10.2);/* stern ramp hinged above the waterline: opened, it slopes gently down onto the beach */rot=[];rp=[-33.1,2.1,0];B(rot,H,-.25,(dh-1.9)*.5,0,.5,dh-1.9,10);for(let y=1.1;y<dh-2.2;y+=1.4)B(rot,NAVK,-.55,y,0,.12,.25,9.4);for(const z of[-4.9,4.9])B(rot,'#e2c55a',-.55,(dh-1.9)*.5,z,.1,dh-2.2,.3);
  tp=[25,dh+.1,0];NGUN(u,.55,4);break}
 /* ---------- v9.4 designs ---------- */
 case'ucav':case'zxup':{/* X-BAT per Isaac's mark-up (21 Dec): chisel nose, one straight leading edge from nose to tip (body and wing
   as one shape), kinked trailing edge, low flat top sloping straight down to the wingtips; charcoal with light hexagon markings */
  const J='#30353a',J2='#262a2e',J3='#3a4045',MK='#8d949a',M=P=>P.map(q=>[q[0],-q[1]]).reverse();
  const mid=[[16.3,0],[14.7,2.6],[4,5],[-10.1,6],[-13,.9],[-13,-.9],[-10.1,-6],[4,-5],[14.7,-2.6]];
  LF(b,J2,[[11,0],[9,1.8],[2,3.2],[-8,3.6],[-11.4,.7],[-11.4,-.7],[-8,-3.6],[2,-3.2],[9,-1.8]],-1.6,mid,0);
  LF(b,J,mid,0,[[13,0],[11,1.5],[3,1.9],[-6,1.9],[-11,.6],[-11,-.6],[-6,-1.9],[3,-1.9],[11,-1.5]],2);
  const hx=(x,w)=>[[x+w,0],[x+w*.5,w*.85],[x-w*.5,w*.85],[x-w,0],[x-w*.5,-w*.85],[x+w*.5,-w*.85]];
  for(const[x,w]of[[6.6,1.4],[3.6,1.5]]){const H=hx(x,w);LF(b,MK,H,2,H,2.06)}
  const w1=[[4,5],[-8.1,19.2],[-12.6,17],[-8.7,9.3],[-3,5.4]],w2=[[-3,5.4],[-8.7,9.3],[-10.1,6]],
   g1=[[4,2.2],[-5,2.4],[-8,2.2],[-9,1.8],[0,2.2]],g2=[[0,2.2],[-9,1.8],[-10.5,1.4]],
   fl=[[-8.6,10.6],[-11.4,16],[-12.3,15.7],[-9.5,10.2]],ins=[[-6.2,17],[-8.1,19.2],[-12.6,17],[-11.6,15]];
  {/* left side (z<0) is the reference; LF2 adds its exact mirror for the right side */const L=M;
   LF2(b,J3,L(w1),-.3,L(w1),.3);LF2(b,J3,L(w2),-.3,L(w2),.3);LF2(b,J,L(w1),.3,L(g1),2);LF2(b,J,L(w2),.3,L(g2),2);LF2(b,J2,L(fl),.32,L(fl),.4);LF2(b,p.m,L(ins),.3,L(ins),.62);
   for(const s of[-1,1])B(b,s>0?'#6dff7a':'#ff4a3a',-10.3,.1,s*18.2,1,.5,.3,{glow:1,ry:s*1.1})}
  B(b,'#11151a',12.4,-.55,0,2.2,.3,1.4);B(b,'#1d2a33',12,1.55,0,1.4,.1,.6);
  /* jet exhaust: fairing, nozzle with petals, dark inside, glow */CY(b,J2,-12.4,.2,0,1.45,2.2,{ax:'x',seg:14});CY(b,'#3b4046',-14.2,.2,0,1.45,1.5,{ax:'x',seg:14,top:.84});for(let k=0;k<7;k++){const a_=k*TAU/7;B(b,'#2c3035',-14.2,.2+Math.cos(a_)*1.33,Math.sin(a_)*1.33,1.4,.08,.08,{rx:-a_})}CY(b,'#0d0f11',-14.98,.2,0,1.08,.12,{ax:'x',seg:14});B(b,'#ffb75a',-14.9,.2,0,.1,1.3,1.3,{glow:1});break}
 case'f47':case'f47g':case'f47p':{/* F-47 per Isaac's mark-up (21 Dec): diamond wing (swept leading edge, short square tips, forward-swept
   trailing edge), V-notch between the engines, low canopy in a straight nose line, engine humps falling to the tail, upturned tips */
  const J='#737b82',J2='#5b636a',J3='#80888f',M=P=>P.map(q=>[q[0],-q[1]]).reverse();
  LF(b,J2,[[15,0],[6.6,2.6],[-4,4],[-12.9,4],[-12.9,-4],[-4,-4],[6.6,-2.6]],-1.4,[[21,0],[6.6,3.9],[-4,6],[-12.9,6],[-12.9,-6],[-4,-6],[6.6,-3.9]],0);
  LF(b,J,[[21,0],[6.6,3.9],[-4,6],[-12.9,6],[-12.9,-6],[-4,-6],[6.6,-3.9]],0,[[8,0],[4,2.4],[-4,3.2],[-12.9,2.8],[-12.9,-2.8],[-4,-3.2],[4,-2.4]],1.9);
  ICO(b,'#2d3d49',10.4,1.55,0,3,.62,1);B(b,'#3a4248',10.2,1.95,0,.22,.3,1.5);B(b,'#a9c4d4',11.2,2.02,0,1.4,.05,.4,{glow:1,rz:-.2});
  const wg=[[6.6,3.9],[-5.4,15.4],[-8.6,15.4],[-15.2,5.9]],gl=[[5.6,3.6],[-4,6.2],[-11.6,6.2],[-14.2,4.6]],gu=[[4.6,3],[-4,5.2],[-11,5.2],[-13.4,4]],nz=[[-12.9,.15],[-12.9,6],[-15.2,6],[-15.2,1.9]],nt=[[-12.9,.6],[-12.9,4.8],[-14.6,4.8],[-14.6,2.2]];
  for(const s of[-1,1]){const W=s>0?wg:M(wg),G=s>0?gl:M(gl),U=s>0?gu:M(gu),N=s>0?nz:M(nz),Nt=s>0?nt:M(nt);
   LF(b,J3,W,-.3,W,.3);LF(b,J,W,.3,G,1.5);LF(b,J2,U,-1.2,W,-.3);LF(b,J2,N,-1.2,N,0);LF(b,J,N,0,Nt,1.2);
   ICO(b,J,-5,1.2,s*3.3,9.6,1.1,2.1);B(b,'#2a2f33',-15.1,-.1,s*3.95,.4,1.3,3.5);B(b,'#ffb75a',-15.32,-.1,s*3.95,.08,.8,2.9,{glow:1});
   B(b,J3,-7,1.05,s*15.55,3.2,1.6,.3,{rx:s*.28});B(b,p.m,-7.3,1.35,s*15.65,2.2,.7,.32,{rx:s*.28});B(b,s>0?'#6dff7a':'#ff4a3a',-5.4,.1,s*15.4,.6,.4,.3,{glow:1});
   B(b,J2,-2,-1.25,s*2.6,9,.5,1.7);B(b,'#121518',2.6,-1.2,s*2.6,.15,.4,1.5);B(b,'#4f575d',-4.8,.32,s*9.6,6,.05,.12,{ry:-s*.76})}
  B(b,p.m,1,1.92,0,6,.08,.9);
  if(t==='f47g')for(const s of[-1,1]){/* ground attack: a rocket pod under each wing */B(b,DK,-5.9,-.9,s*9,1,1.2,.5);CY(b,'#4b5258',-5.5,-2.4,s*9,1.15,7,{ax:'x',seg:10});CY(b,'#2a2d31',-1.9,-2.4,s*9,1.15,.6,{ax:'x',seg:10,top:.6});
   for(let k=0;k<6;k++){const a=k*PI/3;CY(b,'#0e1012',-1.55,-2.4+Math.cos(a)*.6,s*9+Math.sin(a)*.6,.22,.1,{ax:'x',seg:5})}B(b,p.m,-6.8,-2.4,s*9,1,2.35,2.35)}
  if(t==='f47p'){/* parked: gear down */for(const[x,z]of[[11,0],[-5,3.6],[-5,-3.6]]){CY(b,STL,x,-3,z,.3,3.2,{seg:5});CY(b,RUB,x,-4.3,z,1,.8,{ax:'z',seg:10})}}
  break}
 case'tlt':case'tltc':case'tltr':case'tlts':{/* heavy lifter, rev B per Isaac's mark-up: smooth wide oval fuselage with rounded nose and upswept tail, H-tail
   (tailplane with end fins), wingtip nacelles reaching down to landing feet in hover (tlt); cruise (tltc): pods forward, blades folded back */
  const J='#4e5459',J2='#3d4247',J3='#565c62',cr=t==='tltc';
  const HS=[[20.5,.3,.2,.2],[18.5,.2,2,1.5],[15.5,.3,3.6,2.5],[11,.4,4.9,3.1],[4,.5,5.5,3.4],[-5,.6,5.6,3.4],[-12,1.1,4.6,2.9],[-17.5,1.9,2.9,2.1],[-21.5,2.4,1.4,1.3]];TB(b,J,HS,16);
  /* cockpit windows painted black on the hull skin: two windscreen panes and a side window each side */  /* one wrap-around window each side of the centre frame, angled corners */for(const[ks,F,R]of[[[1,2,3,3.92],[15,15.9,16.4,16.4],[12.4,12.9,13.6,13.6]],[[4.08,5,6,7],[16.4,16.4,15.9,15],[13.6,13.6,12.9,12.4]]])b.push(mkP(wrapG(HS,16,ks,F,R),'#0e1215',0,0,0,1,1,1));
  /* cockpit: wide two-pane windscreen with a centre frame */B(b,p.m,-2,4.02,0,10,.1,1.6);
  for(const s of[-1,1]){B(b,s>0?'#6dff7a':'#ff4a3a',.5,1.8,s*13.7,.6,.4,.3,{glow:1})}
  const wg=[[2.6,-4],[.6,-12.4],[-5,-12.4],[-6.4,-4]];LF2(b,J3,wg,1.2,wg,2.1);
  const tp=[[-17.2,-1.5],[-18.6,-10],[-22,-10],[-22,-1.5]];LF2(b,J3,tp,2.2,tp,2.8);
  for(const s of[-1,1]){/* end fins: swept parallelogram, flat top and bottom */const z=s*10.15,R=(f,r,w)=>[[f,z-w],[f,z+w],[r,z+w],[r,z-w]];LF(b,J,R(-18.6,-22,.22),2.8,R(-20.6,-23.6,.22),7.7);LF(b,p.m,R(-20.1,-23.2,.25),6.5,R(-20.65,-23.65,.25),7.75)}
  CY(b,J2,-21.9,2.4,0,1.2,1.4,{ax:'x',seg:12});CY(b,'#0d0f11',-22.65,2.4,0,1,.12,{ax:'x',seg:12});B(b,'#ffb75a',-22.6,2.4,0,.1,1.1,1.1,{glow:1});
  for(const s of[-1,1]){const z=s*13.6;
   if(!cr){/* pod: straight upper half, lower half tapering to a jet exhaust with its cone sticking out; two small landing legs */CY(b,J,-2,4.4,z,1.9,5.6,{seg:12});CY(b,J,-2,-.8,z,1.15,4.8,{seg:12,top:1.65});CY(b,'#0d0f11',-2,-3.25,z,1.05,.14,{seg:12});CY(b,'#ffb75a',-2,-3.3,z,.95,.06,{seg:12});CY(b,J2,-2,-3.95,z,.04,1.5,{seg:10,top:18});
    /* rotor at the pod top, pointed spinner above it */CY(b,J2,-2,7.55,z,1.7,.7,{seg:12});CY(b,J3,-2,9.6,z,1.75,3.6,{seg:12,top:.04});
    CY(b,'#8d959b',-2,8,z,10.4,.1,{seg:28,blur:1});for(let k=0;k<3;k++){const a=k*TAU/3+(s>0?0:.6);B(b,KC.tr,-2+Math.cos(a)*5.2,8,z+Math.sin(a)*5.2,10.2,.22,1.25,{ry:-a})}}
   else{/* cruise: same pod lying forward, exhaust cone pointing back */CY(b,J,1,1.65,z,1.9,5.6,{ax:'x',seg:12});CY(b,J,-4.2,1.65,z,1.9,4.8,{ax:'x',seg:12,top:.605});CY(b,'#0d0f11',-6.65,1.65,z,1.05,.14,{ax:'x',seg:12});CY(b,'#ffb75a',-6.7,1.65,z,.95,.06,{ax:'x',seg:12});CY(b,J2,-7.35,1.65,z,.7,1.5,{ax:'x',seg:10,top:.06});CY(b,J2,4.15,1.65,z,1.7,.7,{ax:'x',seg:12});CY(b,J3,6.3,1.65,z,.07,3.6,{ax:'x',seg:12,top:25});for(let k=0;k<3;k++){const a=k*TAU/3+.5,dy=Math.cos(a)*2.2,dz=Math.sin(a)*2.2;B(b,'#2c3136',-.8,1.65+dy,z+dz,9.4,.18,.65,{rx:a})}}}
  /* rear loading ramp under the upswept tail: closed = panel outline (tlt/tltc/tlts); open = lowered to the ground (tltr) */
  {const SR=[secAt(HS,-14),secAt(HS,-17),secAt(HS,-20)];if(t==='tltr'){b.push(mkP(patchG(SR,16,10.6,13.4),'#0e1215',0,0,0,1,1,1));const h=SR[0],hy=h[1]-h[3];
   B(b,J2,-17.05,hy-1.85,0,7.1,.35,4.4,{rz:.51});for(const k of[-2.4,-.8,.8,2.4])B(b,'#2b3035',-17.05+k*.87,hy-1.85+k*.49+.2,0,.25,.12,4.2,{rz:.51});
   for(const sd of[-1,1])B(b,STL,-17.05,hy-1.5,sd*2.25,7.1,.5,.2,{rz:.51})}
   else b.push(mkP(patchG(SR,16,10.6,13.4),'#43494e',0,0,0,1,1,1))}
  /* cargo hook + winch under the middle of the body; tlts shows cables down to a slung vehicle */
  B(b,J2,-2,-3.05,0,3,.7,2.2);CY(b,STL,-2,-3.6,0,.5,.6,{seg:6});
  
  CY(b,STL,12,-3.4,0,.3,1.6,{seg:5});CY(b,RUB,12,-4.3,0,.9,.7,{ax:'z',seg:10});/* rear wheels out near the hull edge on short sponson struts */for(const z of[-4.7,4.7]){B(b,J2,-6,-2.2,z*.86,2.4,1.2,1.4);CY(b,STL,-6,-3.3,z,.3,1.6,{seg:5});CY(b,RUB,-6,-4.3,z,.9,.7,{ax:'z',seg:10})}
  /* whole lifter 50% bigger (Isaac, 22 Dec) */for(const q of b){q.x*=1.5;q.y*=1.5;q.z*=1.5;q.sx*=1.5;q.sy*=1.5;q.sz*=1.5}
  if(t==='tlts'){/* cables (added after scaling: they run to the hull corners of a normal-size vehicle) */const L=21;for(const[dx,dz]of[[-11,-5.2],[-11,5.2],[11,-5.2],[11,5.2]])bdRod(b,'#1a1c1e',[-3,-6.3,0],[-3+dx,-6.3-L,dz],.18);B(b,'#e0a020',-3,-6.3,0,.8,.4,.8)}
  break}
 case'qdf':{/* heavy lift idea 2: four tilting ducted fans on a lifting body */const J=HV,J2=HW;
  LF(b,J2,[[12,-3],[12,3],[-15,3.4],[-15,-3.4]],-3,[[16,-4.4],[16,4.4],[-16,4.8],[-16,-4.8]],0);LF(b,J,[[16,-4.4],[16,4.4],[-16,4.8],[-16,-4.8]],0,[[11,-3.4],[11,3.4],[-14,3.8],[-14,-3.8]],3.6);
  B(b,'#1d2a33',14.6,1.5,0,3.4,1.6,7,{rz:-.62});B(b,KC.win,15.2,1.4,0,2,.8,7.2,{rz:-.62,glow:1});B(b,p.m,-2,3.65,0,12,.1,2.4);
  for(const[x,s]of[[9,1],[9,-1],[-11,1],[-11,-1]]){const z=s*(x>0?11:12.5);B(b,J2,x,1.2,s*6.5,3,1.4,(x>0?9:12)-2);TOR(b,J,x,1.8,z,4.4,{});CY(b,J2,x,1.8,z,4.5,1.8,{seg:20});CY(b,DK,x,2.75,z,4,.1,{seg:20});CY(b,'#8d959b',x,2.6,z,3.9,.1,{seg:20,blur:1});CY(b,J,x,2.4,z,.9,1.4,{seg:8});B(b,p.m,x,1.8,z+s*4.55,3,1.8,.15)}
  for(const s of[-1,1])B(b,J,-15,4.4,s*3.4,4.4,4,.35,{rx:s*.6,rz:.35});B(b,'#20262b',-3,-.6,4.85,8,3.6,.2);break}
 case'cox':{/* heavy lift idea 3: compound coaxial rotors with a tail pusher propeller */const J=HV,J2=HW;
  LF(b,J2,[[11,-2.4],[11,2.4],[-10,2.8],[-10,-2.8]],-3,[[16,-3.6],[16,3.6],[-11,3.8],[-11,-3.8]],0);LF(b,J,[[16,-3.6],[16,3.6],[-11,3.8],[-11,-3.8]],0,[[11,-2.9],[11,2.9],[-10,3],[-10,-3]],3.8);
  B(b,'#1d2a33',14,1.6,0,4,1.8,6.2,{rz:-.55});B(b,KC.win,14.7,1.4,0,2.2,.9,6.4,{rz:-.55,glow:1});
  LF(b,J2,[[-10,-2.4],[-10,2.4],[-28,.9],[-28,-.9]],-.4,[[-10,-1.4],[-10,1.4],[-28,.6],[-28,-.6]],2.6);B(b,J,-26.5,2.6,0,4,6,.5,{rz:.35});B(b,J,-26.5,-.8,0,3,4,.5,{rz:-.3});B(b,p.m,-26.8,3.6,0,2.4,1.8,.55,{rz:.35});
  for(const s of[-1,1])B(b,J,-24,1.2,s*3,4,.35,5);CY(b,'#8d959b',-31,1.2,0,5.6,.1,{rz:PI/2,seg:20,blur:1});for(let k=0;k<4;k++)B(b,KC.tr,-31,1.2,0,.25,10.6,1,{rx:k*PI/4});CY(b,J2,-30,1.2,0,1,2.4,{ax:'x',seg:8,top:.4});
  B(b,J2,1,4.6,0,7,1.6,4.2);CY(b,STL,1,6.8,0,.8,4,{seg:8});for(const y of[6,8.6]){CY(b,'#8d959b',1,y,0,19,.1,{seg:28,blur:1});for(let k=0;k<4;k++)B(b,KC.tr,1,y,0,37,.25,1.4,{ry:k*PI/4+(y>7?.4:0)})}
  B(b,p.m,1,4.0,0,5,.1,2);B(b,'#20262b',-1,-.6,3.85,7,3.6,.2);break}
 case'snp':case'snpc':case'zpall':case'zpp':case'zpk':case'zpw':case'zpr':{/* infantry poses (design review figures) and the sniper team */
    const fig=(x,z,P_,o)=>figB(b,p.m,x,z,P_,o);
  /* poses: hip, torso lean, legs [knee x,y, foot x,y, spread, foot tilt], gun [x,y,pitch] */
  const WALK={hip:[0,4.7],lean:.08,legs:[[.9,2.45,1.25,.3],[-.45,2.4,-1.5,.45,0,.25]],gun:[.9,6.6,-.32]},
   RUN={hip:[.2,4.35],lean:.34,legs:[[2.1,3.0,1.7,1.0,0,-.3],[-.7,2.0,-2.3,.35,0,.55]],gun:[1.2,6.0,.62,0]},
   KNEEL={hip:[-.4,3.2],lean:.12,legs:[[1.6,2.6,1.55,.3],[-.1,.75,-2.3,1.24,0,-.75]],gun:[.45,6.55,.02],head:-.12,hd:[.22,3.72]},
   PRONE={hip:[-1.6,1.05],lean:1.42,legs:[[-3.95,.75,-6.2,.55,.35,1.2],[-3.95,.75,-6.2,.55,.35,1.2]],gun:[1.6,1.75,.03],head:1.15,hd:[-.6,3.6],elb:[[1.4,.45],[2.6,.45]]};
  if(t==='zpall'){fig(-26,0,WALK);fig(-10,0,RUN);fig(5,0,KNEEL);fig(22,0,PRONE,{bip:0})}else if(t==='zpw')fig(0,0,WALK);else if(t==='zpr')fig(0,0,RUN);else if(t==='zpk')fig(0,0,KNEEL);else if(t==='zpp')fig(0,0,PRONE,{bip:0});
  else{/* sniper (prone, Barrett .50 on its bipod) + spotter (kneeling, spotting scope); snpc = camouflage mode: ghillie suits */
   fig(2,-3,PRONE,{long:1,bip:1});fig(-4,4,KNEEL);
   if(t==='snpc'){ghillie(b,-5.4,3.4,.7,2.9,-4.7,-1.3,60,7);ghillie(b,2.6,5.2,1.4,2.4,-3.6,-1.9,10,11);ghillie(b,-5.6,-2.2,2.2,7.4,2.9,5.1,40,13);ghillie(b,-2.6,-.8,.4,3.4,3.2,5,10,17)}}
  break}
 case'mor':{/* mortar team: tube on a bipod and baseplate, a loader and an aimer kneeling, ammo crate */
  const KN=(hx,ln)=>({hip:[hx,3.2],lean:ln,legs:[[hx+2,2.6,hx+1.95,.3],[hx+.3,.75,hx-2,.45,0,1.3]],gun:[0,0,0]});
  CY(b,'#2c312a',4,.35,0,2.4,.5,{seg:10});const a=.8,L=8.6,bx=4,by=.8,tx=bx+Math.sin(a)*L,ty=by+Math.cos(a)*L;CY(b,'#3a4034',(bx+tx)/2,(by+ty)/2,0,.62,L,{seg:10,rz:-a});CY(b,'#22261f',tx,ty,0,.75,.5,{seg:10,rz:-a});
  for(const sd of[-1,1])bdRod(b,'#2c312a',[bx+Math.sin(a)*5.4,by+Math.cos(a)*5.4,0],[bx+5.6,.2,sd*2.4],.3);B(b,'#2c312a',bx+Math.sin(a)*5.4,by+Math.cos(a)*5.4+.4,1,1,.8,1.8);B(b,'#1d2a33',bx+Math.sin(a)*5,by+Math.cos(a)*5+.9,1.6,.8,.7,.7);
  /* aimer at the sight, loader holding a shell at the muzzle */figB(b,p.m,3.2,-3.4,KN(-1,.35),{nogun:1,hands:[[bx+1.4,4.4,-1.1],[bx+1.8,4.9,-1.9]]});figB(b,p.m,7.4,3.4,KN(-1,.2),{nogun:1,hands:[[tx-1.2,ty-.6,.9],[tx-.6,ty+.4,.9]]});CY(b,'#b8a24a',tx-.9,ty+.1,.9,.42,1.6,{seg:6,rz:-.6});
  B(b,'#4a5236',-6,1.1,0,4.2,2.2,2.6);B(b,'#373e2a',-6,2.3,0,4.3,.25,2.7);for(const z of[-.6,.6])CY(b,'#b8a24a',-6.9,2.9,z,.42,1.4,{seg:6,rz:.3});
  break}
 case'aav':trk(b,25,5,4.8,5,{w:3.6});B(b,HV,0,7,0,25,5.4,12.4);B(b,HV,12,6.4,0,5,4,12.4,{rz:-.7});B(b,HW,-2,10,0,16,.8,11);B(b,KC.mt,-12.8,7,0,.6,4,9);for(const s of[-1,1])B(b,HW,0,6,s*6.4,24,1.4,.4);
  tp=[3,10.4,0];B(u,HV,0,2,0,7,3.6,6.4);CY(u,KC.gun,6,2.2,0,.5,9,{ax:'x',seg:6});B(u,KC.gl,-1.5,4,2,1.6,1.2,1.6);B(b,p.m,-2,10.45,0,9,.2,8);for(const z of[-1,1])B(b,p.m,2,8,z*6.3,8,1,.15);break}
 return{body:b,tur:u.length?u:null,tp,rot,rp,cargo,cargoP,kit,legs,lp}}
const geoCache={};
function modelGeo(type,tm){const k=type+tm+(ICN?'i':'');if(geoCache[k])return geoCache[k];const o=PARTS(type,tm);const G=geoCache[k]={body:build(o.body),tur:o.tur?build(o.tur):null,tp:o.tp,rot:o.rot?build(o.rot):null,rp:o.rp,legs:o.legs?o.legs.map(build):null,lp:o.lp,cargo:o.cargo?o.cargo.map(build):null,cargoP:o.cargoP,kit:o.kit?Object.fromEntries(Object.entries(o.kit).map(([k,v])=>[k,build(v)])):null};G.muz=muzOf(G,type);return G}
// front-most point of the weapon: the turret's barrel tip, else the front of the body above its lower third
function tipOf(gg,yf){const P=gg&&gg.lit&&gg.lit.attributes.position;if(!P)return null;let y0=1e9,y1=-1e9;for(let i=0;i<P.count;i++){const y=P.getY(i);if(y<y0)y0=y;if(y>y1)y1=y}
 const ym=y0+(y1-y0)*yf;let mx=-1e9;for(let i=0;i<P.count;i++)if(P.getY(i)>=ym&&P.getX(i)>mx)mx=P.getX(i);let sy=0,sz=0,n=0;for(let i=0;i<P.count;i++)if(P.getY(i)>=ym&&P.getX(i)>mx-1.4){sy+=P.getY(i);sz+=P.getZ(i);n++}
 return n?[mx+.6,sy/n,sz/n,y1]:null}
function muzOf(G,type){const d=D[type]||{};const t=G.tur?tipOf(G.tur,0):null,b=G.kit&&G.kit.aim?tipOf(G.kit.aim,0):tipOf(G.body,d.arm==='inf'?.35:.3);let dk=null;
 if(d.nav&&b){const P=G.body.lit.attributes.position;let x0=1e9,x1=-1e9;for(let i=0;i<P.count;i++){const x=P.getX(i);if(x<x0)x0=x;if(x>x1)x1=x}dk=[x0+(x1-x0)*.62,b[3]*.62,0]}
 return{t:!!t,p:t||b,dk}}
function addMeshes(par,g,sh,rc){let m=null;if(g.lit){m=new T3.Mesh(g.lit,rc?MAT_RS:MAT);m.castShadow=sh;m.receiveShadow=!!rc;par.add(m)}if(g.glow)par.add(new T3.Mesh(g.glow,MATG));if(g.blur){const q=new T3.Mesh(g.blur,MATB);q.renderOrder=2;par.add(q)}return m}
function makeModel(e){const g=modelGeo(e.type,e.team>=0&&teams&&teams[e.team]?teams[e.team].col:0),o=new T3.Group();addMeshes(o,g.body,true,e.b);
 if(g.tur){const t=new T3.Group();t.position.set(g.tp[0],g.tp[1],g.tp[2]);addMeshes(t,g.tur,true,false);o.add(t);o.userData.tur=t;o.userData.tp0=[g.tp[0],g.tp[1],g.tp[2]]}o.userData.muz=g.muz;
 if(g.rot){const t=new T3.Group();t.position.set(g.rp[0],g.rp[1],g.rp[2]);addMeshes(t,g.rot,e.type==='rdog',false);(e.type==='rdog'&&o.userData.tur?o.userData.tur:o).add(t);o.userData.rot=t}
 if(g.legs)o.userData.legs=g.legs.map((L,i)=>{const t=new T3.Group();t.position.set(g.lp[i][0],g.lp[i][1],g.lp[i][2]);addMeshes(t,L,true,false);o.add(t);return t});
 if(g.kit){o.userData.kit={};for(const k in g.kit){const t=new T3.Group();addMeshes(t,g.kit[k],true,false);t.visible=false;o.add(t);o.userData.kit[k]=t}}
 if(g.cargo)o.userData.cargoS=g.cargo.map((c,i)=>{const t=new T3.Group();addMeshes(t,c,true,false);t.visible=false;if(g.cargoP)t.position.set(...g.cargoP[i]);o.add(t);return t});if(!e.b){const d=D[e.type],k=e.type==='cdr'?.7:d.arm==='inf'?1.15:d.air?1.15:d.nav?(SHIPK[e.type]||1.9):1.2;o.scale.set(k,k,k)}return o}
let pileGeo=null;
function makePile(){if(!pileGeo){const l=[];for(let i=0;i<3;i++)for(let j=0;j<2;j++){B(l,(i+j)%2?KC.cr:KC.cr2,-9+i*9,4,-5+j*10,8,8,8.6,{ry:(i*3+j)*.05});}B(l,KC.cr,-4.5,12,-4,8,8,8,{ry:.3});B(l,KC.cr2,5,12,3,8,8,8,{ry:-.2});B(l,KC.cr,0,19.6,0,7,7,7,{ry:.5});for(const q of l.slice())B(l,'#5c3d08',q.x,q.y,q.z,q.sx+.3,1,q.sz+.3,{ry:q.ry});pileGeo=build(l)}const o=new T3.Group();addMeshes(o,pileGeo,true,false);return o}

/* world */
const entRoot=new T3.Group();SC.add(entRoot);entRoot.matrixWorldAutoUpdate=false;const live=new Map();let world=null;
/* batched drawing: every unit/building part is one instance in a BatchedMesh per material.
   The model groups stay as invisible 'proxies' that the game logic moves; batSync copies their transforms. */
const BAT={fr:0,models:new Set(),list:[]};
function batMake(mat,sh){const b=new T3.BatchedMesh(1024,200000,0,mat);b.castShadow=sh;b.receiveShadow=sh;b.frustumCulled=false;b.perObjectFrustumCulled=true;b.sortObjects=false;b.userData.mv=200000;b.userData.mi=1024;b.userData.geo=new Map();SC.add(b);BAT.list.push(b);return b}
const BL=batMake(MAT_BAT,true),BG=batMake(MATG_BAT,false);
function batGeo(b,g){let id=b.userData.geo.get(g);if(id!==undefined)return id;const n=g.attributes.position.count;
 if(b.unusedVertexCount<n){const nv=Math.max(b.userData.mv*2,b.userData.mv+n*2);b.setGeometrySize(nv,0);b.userData.mv=nv}
 id=b.addGeometry(g);b.userData.geo.set(g,id);return id}
function batInst(b,gid){try{return b.addInstance(gid)}catch(e){const ni=b.userData.mi*2;b.setInstanceCount(ni);b.userData.mi=ni;return b.addInstance(gid)}}
function batReg(o){const recs=[];o.traverse(m=>{if(!m.isMesh||m.material===MATB)return;const b=m.material===MATG?BG:BL;m.layers.set(1);const r={b,id:batInst(b,batGeo(b,m.geometry)),f:0,v:1};m.userData.br=r;recs.push(r)});o.userData.recs=recs;BAT.models.add(o)}
function batSync(){const fr=++BAT.fr;entRoot.updateMatrixWorld(true);
 for(const o of entRoot.children)if(!o.userData.recs&&!o.userData.bld)batReg(o);// buildings join the batch once finished
 entRoot.traverseVisible(m=>{const r=m.userData.br;if(!r)return;r.b.setMatrixAt(r.id,m.matrixWorld);r.f=fr;if(!r.v){r.b.setVisibleAt(r.id,true);r.v=1}});
 for(const o of BAT.models){if(o.parent!==entRoot){for(const r of o.userData.recs)try{r.b.deleteInstance(r.id)}catch(e){}o.userData.recs=null;o.traverse(m=>{if(m.userData)delete m.userData.br});BAT.models.delete(o);continue}
  for(const r of o.userData.recs)if(r.f!==fr&&r.v){r.b.setVisibleAt(r.id,false);r.v=0}}}
const groundTex=new T3.CanvasTexture(terrC);groundTex.flipY=false;groundTex.colorSpace=T3.SRGBColorSpace;groundTex.anisotropy=Math.min(8,REN.capabilities.getMaxAnisotropy());
const quadUV=(x0,z0,x1,z1,y)=>{const g=quad(x0,z0,x1,z1,y),uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/WORLD,p.getZ(i)/WORLD);uv.needsUpdate=true;return g};
const quad=(x0,z0,x1,z1,y)=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array([x0,y,z0,x1,y,z1,x1,y,z0,x0,y,z0,x0,y,z1,x1,y,z1]),3));g.setAttribute('normal',new T3.BufferAttribute(new Float32Array([0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0]),3));const u=(x,z)=>[(x-x0)/(x1-x0),(z-z0)/(z1-z0)];g.setAttribute('uv',new T3.BufferAttribute(new Float32Array([...u(x0,z0),...u(x1,z1),...u(x1,z0),...u(x0,z0),...u(x0,z1),...u(x1,z1)]),2));return g};
const groundMat=new T3.MeshStandardMaterial({map:groundTex,roughness:1,metalness:0});
/* v9.2 ground shader: surface patterns from 16a-ground.js at two sizes (the second turned, so no repeat shows), mixed by
   the weight maps, a large-scale light/dark variation, and a little bump lighting from the same patterns */
groundMat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('void main','varying float gdY;\nvoid main').replace('#include <begin_vertex>','#include <begin_vertex>\n gdY=position.y;');Object.assign(sh.uniforms,{gMk:{value:maskTex},gdA:{value:GDA},gdB:{value:GDB},gwA:{value:GWA},gwB:{value:GWB},gdW:{value:WORLD},gdQ:{value:gfx?1:0}});groundMat.userData.sh=sh;
 sh.fragmentShader=sh.fragmentShader.replace('void main','uniform sampler2D gdA,gdB,gwA,gwB,gMk;uniform float gdW,gdQ;varying float gdY;float gdH;\nvoid main')
 .replace('#include <map_fragment>',`#include <map_fragment>
 vec2 gwp=vMapUv*gdW,gp1=gwp/64.,gp2=mat2(.8,.6,-.6,.8)*gwp/151.+.31;
 vec4 gA=texture2D(gdA,gp1),gB=texture2D(gdB,gp1);
 if(gdQ>.5){gA=mix(gA,texture2D(gdA,gp2),.42);gB=mix(gB,texture2D(gdB,gp2),.42);}
 vec4 gwa=texture2D(gwA,vMapUv),gwb=texture2D(gwB,vMapUv);
 gdH=dot(gA-.5,gwa)+dot(gB.rgb-.5,gwb.rgb);
 float gm=texture2D(gdB,gwp/1100.).a,gm2=texture2D(gdB,gwp/2900.+.37).a,gm3=texture2D(gdB,mat2(.6,-.8,.8,.6)*gwp/330.+.71).a;
 diffuseColor.rgb*=(1.+gdH*1.25)*(.86+.28*gm)*(.93+.14*gm3);
 diffuseColor.rgb*=mix(vec3(1.04,1.,.94),vec3(.95,1.,1.05),gm2);
 diffuseColor.rgb*=.95+clamp(gdY,-30.,90.)*.0024;
 vec2 gwo=vec2(texture2D(gdB,gwp/620.).a,texture2D(gdB,gwp/620.+.5).a)-.5;gwo=gwo*1.5+(vec2(texture2D(gdB,gwp/170.+.2).a,texture2D(gdB,gwp/170.+.7).a)-.5)*.5;
 float gwet=smoothstep(.1,.36,texture2D(gMk,vMapUv+gwo*32./gdW).r);diffuseColor.rgb*=1.-.3*gwet;gdH*=1.-.6*gwet;`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {float gf=clamp(1.-length(vViewPosition)/2600.,0.,1.)*gdQ;if(gf>0.){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),R1=cross(sy,normal),R2=cross(normal,sx);float fd=dot(sx,R1);vec3 gg=sign(fd)*(dFdx(gdH)*R1+dFdy(gdH)*R2);normal=normalize(mix(normal,normalize(abs(fd)*normal-gg*2.2),gf));}}`)};
function gridGeo(){const pos=new Float32Array(NV*NV*3),uv=new Float32Array(NV*NV*2),idx=new Uint32Array(NG*NG*6);let k=0;
 for(let y=0;y<NV;y++)for(let x=0;x<NV;x++){const i=y*NV+x;pos[i*3]=x*16;pos[i*3+2]=y*16;uv[i*2]=x/NG;uv[i*2+1]=y/NG}
 for(let y=0;y<NG;y++)for(let x=0;x<NG;x++){const a=y*NV+x,b=a+1,c=a+NV,d=c+1;idx[k++]=a;idx[k++]=c;idx[k++]=b;idx[k++]=b;idx[k++]=c;idx[k++]=d}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(pos,3));g.setAttribute('uv',new T3.BufferAttribute(uv,2));g.setAttribute('normal',new T3.BufferAttribute(new Float32Array(NV*NV*3),3));g.setIndex(new T3.BufferAttribute(idx,1));return g}
const ground=new T3.Mesh(gridGeo(),groundMat);
function chunkGrid(G,mat,yc){const grp=new T3.Group(),CS=64,I=G.index.array;
 for(let cy=0;cy<NG;cy+=CS)for(let cx=0;cx<NG;cx+=CS){const ex=Math.min(NG,cx+CS),ey=Math.min(NG,cy+CS),w=(ex-cx)*6,idx=new Uint32Array(w*(ey-cy));let k=0;
  for(let y=cy;y<ey;y++){const a=(y*NG+cx)*6;idx.set(I.subarray(a,a+w),k);k+=w}
  const g=new T3.BufferGeometry();for(const a in G.attributes)g.setAttribute(a,G.attributes[a]);g.setIndex(new T3.BufferAttribute(idx,1));
  const hx=(ex-cx)*8,hz=(ey-cy)*8;g.boundingSphere=new T3.Sphere(new T3.Vector3(cx*16+hx,yc,cy*16+hz),Math.hypot(hx,hz,220));g.boundingBox=null;
  const m=new T3.Mesh(g,mat);grp.add(m)}
 return grp}
const groundCh=chunkGrid(ground.geometry,groundMat,40);groundCh.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=true}});SC.add(groundCh);
function rampSmooth(){const S=new Set();for(let i=0;i<NT;i++){if(!(LV[i]%1)||terr[i]===9)continue;const x=i%MW,y=(i/MW)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=MW||yy>=MH)continue;const j=yy*MW+xx;if(terr[j]!==9)S.add(j)}}if(!S.size)return;
 const V=new Set();for(const j of S){const x=j%MW,y=(j/MW)|0;for(let b=0;b<=2;b++)for(let a=0;a<=2;a++)V.add((2*y+b)*NV+2*x+a)}
 const fixed=v=>{const vx=v%NV,vy=(v/NV)|0;if(vx<1||vy<1||vx>=NG||vy>=NG)return true;for(const ty of(vy&1?[vy>>1]:[(vy>>1)-1,vy>>1]))for(const tx of(vx&1?[vx>>1]:[(vx>>1)-1,vx>>1])){if(tx<0||ty<0||tx>=MW||ty>=MH)continue;if(terr[ty*MW+tx]===9)return true}return false};
 const M=[...V].filter(v=>!fixed(v));for(let it=0;it<10;it++){const nv=M.map(v=>(VH[v-1]+VH[v+1]+VH[v-NV]+VH[v+NV]+VH[v]*2)/6);M.forEach((v,k)=>VH[v]=nv[k])}}
function trenchVH(){if(!TRN.size)return;const V=new Set();for(const i of TRN){const x=i%MW,y=(i/MW)|0;V.add((2*y+1)*NV+2*x+1);for(const[dx,dy,v]of[[1,0,(2*y+1)*NV+2*x+2],[-1,0,(2*y+1)*NV+2*x],[0,1,(2*y+2)*NV+2*x+1],[0,-1,(2*y)*NV+2*x+1]]){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<MW&&yy<MH&&TRN.has(yy*MW+xx))V.add(v)}}for(const v of V)VH[v]-=TRD;
 /* v9.2 spoil banks: the dug earth sits as a low ridge in the ground itself next to the ditch (was a row of pillows) */
 const wetV=v=>{const vx=v%NV,vy=(v/NV)|0;for(const ty of(vy&1?[vy>>1]:[(vy>>1)-1,vy>>1]))for(const tx of(vx&1?[vx>>1]:[(vx>>1)-1,vx>>1])){if(tx<0||ty<0||tx>=MW||ty>=MH)return true;const t=terr[ty*MW+tx];if(WET[t]||t===9||t===5)return true}return false},BM=new Map(),bump=(v,h)=>{if(!V.has(v)&&!wetV(v))BM.set(v,Math.max(BM.get(v)||0,h))};
 for(const i of TRN){const x=i%MW,y=(i/MW)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=MW||yy>=MH)continue;const j=yy*MW+xx;if(TRN.has(j)||WET[terr[j]]||terr[j]===8||terr[j]===9)continue;
  const cx=2*xx+1,cy=2*yy+1,h=3.2+((i*7+j*13)%5)*.35;bump(cy*NV+cx,h);
  if(dx)for(const o of[-1,1])bump((cy+o)*NV+cx,h*.72);else for(const o of[-1,1])bump(cy*NV+cx+o,h*.72);
  bump((cy+dy)*NV+cx+dx,h*.3)}}
 for(const[v,h]of BM)VH[v]+=h;HMAX=Math.max(HMAX,1)}
function updGround(){for(const[m,off]of[[ground,0],[fogMesh,25]]){const p=m.geometry.attributes.position.array;for(let i=0;i<NV*NV;i++)p[i*3+1]=VH[i]+off;m.geometry.attributes.position.needsUpdate=true}ground.geometry.computeVertexNormals()}
groundTex.wrapS=groundTex.wrapT=T3.MirroredRepeatWrapping;const OB=WORLD;
const skirt=new T3.Mesh(quadUV(-OB,-OB,WORLD+OB,WORLD+OB,-.8),groundMat);skirt.receiveShadow=true;skirt.frustumCulled=false;SC.add(skirt);
const outDim=new T3.Mesh(quad(-OB,-OB,WORLD+OB,WORLD+OB,1.2),new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{W:{value:WORLD}},
 vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float W;varying vec3 vP;void main(){vec2 o=max(vec2(0.),max(-vP.xz,vP.xz-W));float d=length(o);if(d<=0.)discard;float a=.12*smoothstep(0.,160.,d)+.5*smoothstep(120.,1200.,d)+.3*smoothstep(1200.,3000.,d);gl_FragColor=vec4(.02,.03,.035,a);}'}));outDim.renderOrder=3;outDim.frustumCulled=false;SC.add(outDim);

const maskD=new Uint8Array(NT*4),maskTex=new T3.DataTexture(maskD,MW,MH,T3.RGBAFormat);maskTex.magFilter=maskTex.minFilter=T3.LinearFilter;maskTex.wrapS=maskTex.wrapT=T3.MirroredRepeatWrapping;
const waterMat=new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{mask:{value:maskTex},nz:{value:GDB},mw:{value:MW},t:{value:0},c0:{value:new T3.Vector3(.2,.5,.52)},c1:{value:new T3.Vector3(.03,.17,.27)}},
 vertexShader:'varying vec2 vUv;varying vec3 vP;void main(){vUv=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D mask,nz;uniform float t,mw;uniform vec3 c0;uniform vec3 c1;varying vec2 vUv;varying vec3 vP;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){vec2 wo=vec2(texture2D(nz,vP.xz/620.).a,texture2D(nz,vP.xz/620.+.5).a)-.5;wo=wo*1.5+(vec2(texture2D(nz,vP.xz/170.+.2).a,texture2D(nz,vP.xz/170.+.7).a)-.5)*.5;vec4 mk=texture2D(mask,vUv+wo/mw);float m=mk.r;if(m<.4)discard;vec2 p=vP.xz*.03;float a1=p.x*1.3+t*1.1,a2=p.y*1.7-t*.9,a3=(p.x+p.y)*2.3+t*1.6,a4=(p.x*.7-p.y*1.2)*3.4+t*2.3,a5=(p.x*2.9+p.y*.8)*2.2-t*1.9;float w=(sin(a1)+sin(a2)+sin(a3)+.6*sin(a4)+.4*sin(a5))/4.;vec2 gr=vec2(1.3*cos(a1)+2.3*cos(a3)+.6*2.38*cos(a4)+.4*6.38*cos(a5),1.7*cos(a2)+2.3*cos(a3)-.6*4.08*cos(a4)+.4*1.76*cos(a5))*.05;vec3 n=normalize(vec3(-gr.x,1.,-gr.y));vec3 v=normalize(cameraPosition-vP);vec3 L=normalize(vec3(-.55,.75,-.4));vec3 hv=normalize(L+v);float spec=pow(max(dot(n,hv),0.),260.)*.85;float fres=pow(1.-max(dot(n,v),0.),4.);float deep=smoothstep(.2,.95,mk.g);vec3 col=mix(c0,c1,deep);col+=.05*w;col=mix(col,vec3(.66,.8,.9),fres*.45);vec2 q=floor(vP.xz*.2),fq=fract(vP.xz*.2)-.5+(vec2(hs(q+3.1),hs(q+7.7))-.5)*.5;float r=hs(q);float gl=step(.972,r)*pow(max(0.,sin(t*(2.5+r*4.)+r*60.)),6.)*smoothstep(.16,.0,length(fq*vec2(1.,1.8)));col+=spec*vec3(1.,.95,.82)+gl*vec3(.9,.95,1.)*.9*(.4+deep*.6);float foam=smoothstep(.4,.47,m)*(1.-smoothstep(.47,.6,m));col=mix(col,vec3(.9,.95,.93),foam*(.45+.3*sin(t*2.+p.x*5.+p.y*3.)));gl_FragColor=vec4(col,min(1.,mix(.62,.94,deep)+spec*.4+gl*.3));}'});
const water=new T3.Mesh(quadUV(-OB,-OB,WORLD+OB,WORLD+OB,.5),waterMat);water.frustumCulled=false;water.renderOrder=0;SC.add(water);
const fogD=new Uint8Array(NT*4),fogCur=new Float32Array(NT),fogTex=new T3.DataTexture(fogD,MW,MH,T3.RGBAFormat);fogTex.magFilter=fogTex.minFilter=T3.LinearFilter;
fogTex.wrapS=fogTex.wrapT=T3.MirroredRepeatWrapping;
function fogFrameGeo(){const g=gridGeo(),P0=g.attributes.position.array,U0=g.attributes.uv.array,I0=g.index.array,pos=[...P0],uv=[...U0],idx=[...I0];let n=NV*NV;const V=(x,z)=>{pos.push(x,25,z);uv.push(x/WORLD,z/WORLD);return n++},G=(cx,cy)=>cy*NV+cx,Q=(a,b,c,d)=>idx.push(a,c,b,b,c,d);
 for(const side of['T','B','L','R']){const out=[];for(let k=0;k<=NG;k++){const x=side==='L'?-OB:side==='R'?WORLD+OB:k*16,z=side==='T'?-OB:side==='B'?WORLD+OB:k*16;out.push(V(x,z))}for(let k=0;k<NG;k++){const a=side==='T'?G(k,0):side==='B'?G(k,NG):side==='L'?G(0,k):G(NG,k),b=side==='T'?G(k+1,0):side==='B'?G(k+1,NG):side==='L'?G(0,k+1):G(NG,k+1);Q(a,b,out[k],out[k+1])}g['o'+side]=out}
 const cs=[[G(0,0),-OB,-OB,'oL',0,'oT',0],[G(NG,0),WORLD+OB,-OB,'oR',0,'oT',NG],[G(0,NG),-OB,WORLD+OB,'oL',NG,'oB',0],[G(NG,NG),WORLD+OB,WORLD+OB,'oR',NG,'oB',NG]];for(const[c,x,z,s1,k1,s2,k2]of cs){const o=V(x,z);Q(c,g[s1][k1],g[s2][k2],o)}
 const G2=new T3.BufferGeometry();G2.setAttribute('position',new T3.BufferAttribute(new Float32Array(pos),3));G2.setAttribute('uv',new T3.BufferAttribute(new Float32Array(uv),2));G2.setIndex(new T3.BufferAttribute(new Uint32Array(idx),1));return G2}
const fogMesh=new T3.Mesh(fogFrameGeo(),new T3.MeshBasicMaterial({map:fogTex,transparent:true,depthWrite:false,fog:false,side:T3.DoubleSide,forceSinglePass:true}));
{const G=fogMesh.geometry,ch=chunkGrid(G,fogMesh.material,60);ch.traverse(o=>{if(o.isMesh)o.renderOrder=2});SC.add(ch);
 const fr=new T3.BufferGeometry();for(const a in G.attributes)fr.setAttribute(a,G.attributes[a]);fr.setIndex(new T3.BufferAttribute(G.index.array.slice(NG*NG*6),1));const fm=new T3.Mesh(fr,fogMesh.material);fm.renderOrder=2;fm.frustumCulled=false;SC.add(fm)}
const fogD2=new Uint8Array(NT*4),fogTex2=new T3.DataTexture(fogD2,MW,MH,T3.RGBAFormat);fogTex2.magFilter=fogTex2.minFilter=T3.LinearFilter;fogTex2.wrapS=fogTex2.wrapT=T3.MirroredRepeatWrapping;
const fogMesh2=new T3.Mesh(quadUV(-OB,-OB,WORLD+OB,WORLD+OB,54),new T3.MeshBasicMaterial({map:fogTex2,transparent:true,depthWrite:false,fog:false}));fogMesh2.renderOrder=2;SC.add(fogMesh2);
let HOUSES=[],HOUSE_AT=null,urbG=null;
function buildHouses(RN){HOUSES=[];HOUSE_AT=new Int32Array(NT).fill(-1);const COL=['#9a958c','#a9a397','#8b8a86','#b3a88f','#8e9396','#a39283','#b8ad9a','#8f8a80'];
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x;if(terr[i]!==8||HOUSE_AT[i]>=0)continue;const fr=j=>terr[j]===8&&HOUSE_AT[j]<0;
  if(isCountry(i)){const H_={x,y,w:1,h:1,tiles:[i],parts:[],ent:0,dead:false,ctry:1};HOUSE_AT[i]=HOUSES.length;H_.cx=(x+.5)*TS;H_.cy=(y+.5)*TS;H_.ht=countryHouse(H_.parts,i,H_.cx,H_.cy,GH(H_.cx,H_.cy),RN);HOUSES.push(H_);continue}
  let w=x+1<MW&&fr(i+1)&&!CTRY[i+1]?2:1,h=y+1<MH&&fr(i+MW)&&!CTRY[i+MW]?2:1;if(w===2&&h===2&&!fr(i+MW+1))w=1;
  const H_={x,y,w,h,tiles:[],parts:[],ent:0,dead:false};for(let b=0;b<h;b++)for(let a=0;a<w;a++){const j=(y+b)*MW+x+a;HOUSE_AT[j]=HOUSES.length;H_.tiles.push(j)}
  const cx=(x+w/2)*TS,cy=(y+h/2)*TS,g0=GH(cx,cy),big=w*h>=4,hh=(big?20:13)+RN()*(big?28:18),ww=w*TS-7-RN()*4,dd=h*TS-7-RN()*4,col=COL[RN()*COL.length|0],L=H_.parts;H_.cx=cx;H_.cy=cy;H_.ht=hh;
  B(L,col,cx,g0+hh/2,cy,ww,hh,dd);B(L,'#5d5f60',cx,g0+hh+.5,cy,ww+1,1,dd+1);
  for(const[ox,oz,sx,sz]of[[0,dd/2,ww+1,1],[0,-dd/2,ww+1,1],[ww/2,0,1,dd+1],[-ww/2,0,1,dd+1]])B(L,'#6c6e70',cx+ox,g0+hh+1.6,cy+oz,sx,2.2,sz);
  for(let f=1;f*8<hh-3;f++)B(L,'#38434c',cx,g0+f*8,cy,ww+.4,1.8,dd+.4);
  B(L,'#2a2f33',cx+(RN()<.5?-1:1)*ww*.2,g0+3.6,cy+dd/2+.2,5,7.2,.6);
  if(RN()<.7)B(L,'#7a7d80',cx+R1()*ww*.4,g0+hh+2.6,cy+R1()*dd*.4,6,3.2,6);
  if(RN()<.4)CY(L,'#8a8f94',cx-ww*.25,g0+hh+4.4,cy+dd*.2,3.2,6.4,{seg:8});
  if(big&&RN()<.45)B(L,'#2f4a66',cx+ww*.18,g0+hh+1.4,cy-dd*.18,ww*.35,.6,dd*.3,{rx:.12});
  HOUSES.push(H_)}}
function rebuildUrban(){if(urbG){world.remove(urbG);urbG.traverse(o=>{if(o.isMesh)o.geometry.dispose()})}urbG=new T3.Group();const L=[];for(const h of HOUSES)if(!h.dead)for(const q of h.parts)L.push(q);if(L.length)addMeshes(urbG,build(L),true,true);world.add(urbG)}
function garMake(hi,team){const H_=HOUSES[hi],g=mk('gh'+H_.w+H_.h,team,H_.x,H_.y);g.house=hi;g.t0=time;H_.ent=g.id;return g}
function garRelease(b){b.dead=true;byId.delete(b.id);blockDirty=true;const H_=HOUSES[b.house];if(H_&&H_.ent===b.id)H_.ent=0;const i=sel.indexOf(b);if(i>=0)sel.splice(i,1);uiDirty=true}
function houseDestroy(b){const H_=HOUSES[b.house];if(!H_||H_.dead)return;if(FR&&!XR)frEv(['hd',b.house]);if(NETS)nsEv(['hd',b.house]);H_.dead=true;H_.ent=0;const c=terrC.getContext('2d'),k=terrC.width/MW,m_=miniT.getContext('2d');c.save();c.setTransform(1,0,0,1,0,0);
 for(const j of H_.tiles){terr[j]=1;HOUSE_AT[j]=-1;const x=j%MW,y=(j/MW)|0;c.fillStyle='rgba(92,88,80,.9)';c.fillRect(x*k,y*k,k,k);c.fillStyle='rgba(40,36,30,.5)';for(let n=0;n<14;n++)c.fillRect((x+Math.random())*k-2,(y+Math.random())*k-2,3+Math.random()*4,3+Math.random()*3);m_.fillStyle=TH.mc[1];m_.fillRect(x,y,1,1)}
 c.restore();groundTex.needsUpdate=true;blockDirty=true;rebuildUrban();addChunks(H_.cx,H_.cy,GH(H_.cx,H_.cy)+H_.ht*.5,H_.w*TS*.45,16)}
function garUpd(b,dt){if(!b.cargoU.length){if(time-b.t0>4&&!ents.some(u=>!u.dead&&u.ord&&u.ord.t==='load'&&u.ord.id===b.id))garRelease(b);return}updCargoW(b,dt)}
function splitInst(im){const n=im.count,par=im.parent;if(!par||n<48)return im;const CS=TS*32,nc=Math.ceil(WORLD/CS),A=im.instanceMatrix.array,C=im.instanceColor?im.instanceColor.array:null;
 im.geometry.computeBoundingSphere();const gs=im.geometry.boundingSphere,gr=gs.radius+gs.center.length(),Bk=new Map();
 for(let i=0;i<n;i++){const k=clamp(Math.floor(A[i*16+14]/CS),0,nc-1)*nc+clamp(Math.floor(A[i*16+12]/CS),0,nc-1);let b=Bk.get(k);if(!b)Bk.set(k,b=[]);b.push(i)}
 const map=new Int32Array(n*2),parts=[],_v=new T3.Vector3();
 for(const L of Bk.values()){const m=new T3.InstancedMesh(im.geometry,im.material,L.length),M=m.instanceMatrix.array;if(C)m.setColorAt(0,new T3.Color());
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;
  L.forEach((i,j)=>{for(let q=0;q<16;q++)M[j*16+q]=A[i*16+q];if(C)for(let q=0;q<3;q++)m.instanceColor.array[j*3+q]=C[i*3+q];map[i*2]=parts.length;map[i*2+1]=j;const x=A[i*16+12],y=A[i*16+13],z=A[i*16+14];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z});
  const c=new T3.Vector3((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);let r=0;
  L.forEach(i=>{const s=Math.max(Math.hypot(A[i*16],A[i*16+1],A[i*16+2]),Math.hypot(A[i*16+4],A[i*16+5],A[i*16+6]),Math.hypot(A[i*16+8],A[i*16+9],A[i*16+10]));r=Math.max(r,_v.set(A[i*16+12],A[i*16+13],A[i*16+14]).distanceTo(c)+s*gr)});
  m.boundingSphere=new T3.Sphere(c,r+2);m.frustumCulled=true;m.castShadow=im.castShadow;m.receiveShadow=im.receiveShadow;parts.push(m);par.add(m)}
 par.remove(im);
 return{parts,setMatrixAt(i,mx){const p=parts[map[i*2]];if(!p)return;p.setMatrixAt(map[i*2+1],mx);p._d=1},instanceMatrix:{set needsUpdate(v){for(const p of parts)if(p._d){p.instanceMatrix.needsUpdate=true;p._d=0}}}}}
