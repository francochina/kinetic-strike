/* ---------- scenery: ground surfaces, villages, farms ---------- */
let SURF=new Uint8Array(1),CTRY=new Uint8Array(1),FIELDS=[],VILLS=[],SCEN_TH='temperate';
const SURFC={1:[128,104,72],2:[206,186,138],3:[86,74,56],4:[142,138,128],5:[170,152,98],6:[106,134,64],7:[92,124,50],8:[204,172,92],9:[116,88,60]};

function canonT(x,y){let bx=x,by=y,bk=y*MW+x;for(const im of IMG){const p=im.f(x,y);if(p[0]<0||p[1]<0||p[0]>NN||p[1]>NN)continue;const k=p[1]*MW+p[0];if(k<bk){bk=k;bx=p[0];by=p[1]}}return[bx,by]}
function mkNz(seed){const P=new Float32Array(4096);let s=(seed>>>0)||1;for(let i=0;i<4096;i++){s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;P[i]=(s%2000)/1000-1}
 const g=(x,y)=>P[((x&63)*64+(y&63))&4095],sm=t=>t*t*(3-2*t),n=(x,y)=>{const ix=Math.floor(x),iy=Math.floor(y),fx=sm(x-ix),fy=sm(y-iy),a=g(ix,iy),b=g(ix+1,iy),c=g(ix,iy+1),d=g(ix+1,iy+1);return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy};
 return(x,y)=>n(x,y)*.65+n(x*2.1+7,y*2.1+3)*.35}
function fieldsOf(){const F=[],seen=new Uint8Array(NT);for(let s=0;s<NT;s++){const v=SURF[s];if(seen[s]||v<7||v>9)continue;let x0=1e9,y0=1e9,x1=-1,y1=-1;const q=[s],T=[];seen[s]=1;
  while(q.length){const i=q.pop();T.push(i);const x=i%MW,y=(i/MW)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>NN||yy>NN)continue;const j=yy*MW+xx;if(!seen[j]&&SURF[j]===v){seen[j]=1;q.push(j)}}}
  F.push({v,x0,y0,x1,y1,dir:(x1-x0)>=(y1-y0)?0:1,tiles:T})}return F}
const isCountry=i=>{if(terr[i]!==8)return false;if(CTRY[i])return true;const x=i%MW,y=(i/MW)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<MW&&yy<MH&&terr[yy*MW+xx]===8)return false}return true};
function genScenery(rec,rd,nearBase){const th=rec.th||'temperate',R=rnd;
 if(rec.custom){for(let i=0;i<NT;i++)if(SURF[i]&&!(terr[i]===0||terr[i]===1))SURF[i]=0;VILLS=[];FIELDS=fieldsOf();return}
 const open=i=>(terr[i]===0||terr[i]===1)&&!(LV[i]%1)&&!hgt[i];
 // patches of other ground, mirrored so every side gets the same
 const nA=mkNz(R()*1e9|0),nB=mkNz(R()*1e9|0),P_=th==='desert'||th==='canyon'?[4,2,1]:th==='arctic'?[4,0,0]:th==='urban'?[1,4,0]:th==='tropical'||th==='jungle'?[6,1,3]:[6,5,1];
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x;if(!open(i)||nearBase(x,y,13))continue;const[a,b]=canonT(x,y),u=nA(a/13,b/13),v=nB(a/7+40,b/7+40);let s=0;
  if(u>.5)s=P_[0];else if(u<-.5)s=P_[1];if(!s&&v>.62)s=P_[2];
  if(!s&&th!=='arctic'&&th!=='desert'){for(let dy=-1;dy<=1&&!s;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<MW&&yy<MH&&terr[yy*MW+xx]===2){s=3;break}}}
  SURF[i]=s}
 // villages of country houses with farm fields around them
 VILLS=[];if(th!=='urban'){const want=(th==='arctic'||th==='desert'?1:2)+(MW>150?1:0);let tries=0;
  while(VILLS.length<want*IMG.length&&tries++<160){const px=7+(R()*(MW-14)|0),py=7+(R()*(MH-14)|0),cs=IMG.map(im=>im.f(px,py));
   if(cs.some((c,k)=>cs.some((d,j)=>j>k&&hyp(c[0]-d[0],c[1]-d[1])<15)))continue;
   const ok=cs.every(([cx,cy])=>{if(nearBase(cx,cy,24))return false;for(const v of VILLS)if(hyp(v[0]-cx,v[1]-cy)<16)return false;for(const p of mapPiles)if(hyp(p[0]-cx,p[1]-cy)<6)return false;let lv=null;
    for(let dy=-5;dy<=5;dy++)for(let dx=-5;dx<=5;dx++){const x=cx+dx,y=cy+dy;if(x<2||y<2||x>NN-2||y>NN-2)return false;const i=y*MW+x;if(!open(i)||rd[i]>=999||terr[i]===7)return false;if(lv===null)lv=LV[i];else if(LV[i]!==lv)return false}return true});
   if(!ok)continue;
   const SL=[[-3,-3],[0,-4],[3,-3],[-4,0],[4,0],[-3,3],[0,4],[3,3],[-1,-1],[1,1]],slots=SL.slice().sort(()=>R()-.5).slice(0,4+(R()*4|0));let kind=R()<.8?2:1;
   for(let k=-4;k<=4;k++)for(const[dx,dy]of[[k,0],[0,k]])for(const im of IMG){const[x,y]=im.f(px+dx,py+dy);SURF[y*MW+x]=1}
   for(const[dx,dy]of slots){for(const im of IMG){const[x,y]=im.f(px+dx,py+dy),i=y*MW+x;terr[i]=8;CTRY[i]=kind;SURF[i]=0}kind=1}
   if(th!=='arctic'){const nF=2+(R()*3|0);for(let f=0;f<nF;f++){const a=R()*TAU,dist=8+R()*5,w=4+(R()*4|0),h=3+(R()*4|0),fx=Math.round(px+Math.cos(a)*dist-w/2),fy=Math.round(py+Math.sin(a)*dist-h/2),typ=th==='desert'?7:[7,8,9,8][R()*4|0];
     let good=true;for(let y=fy;y<fy+h&&good;y++)for(let x=fx;x<fx+w&&good;x++)for(const im of IMG){const[X,Y]=im.f(x,y);if(X<1||Y<1||X>NN-1||Y>NN-1){good=false;break}const i=Y*MW+X;if(!open(i)||terr[i]===8||(SURF[i]>=7)||nearBase(X,Y,16)||mapPiles.some(p=>Math.abs(p[0]-X)<=1&&Math.abs(p[1]-Y)<=1)){good=false;break}}
     if(!good)continue;for(let y=fy;y<fy+h;y++)for(let x=fx;x<fx+w;x++)for(const im of IMG){const[X,Y]=im.f(x,y);SURF[Y*MW+X]=typ}}}
   for(const c of cs)VILLS.push(c)}}
 FIELDS=fieldsOf()}

/* ---------- trees: several kinds, mixed by theme ---------- */
const TREEMIX={temperate:{con:.42,brd:.4,bir:.18},marsh:{brd:.5,con:.25,bir:.12,ded:.13},tropical:{plm:.45,brd:.55},jungle:{brd:.68,plm:.32},desert:{plm:.45,aca:.35,ded:.2},canyon:{con:.38,aca:.37,ded:.25},arctic:{sno:.82,ded:.18},urban:{brd:.62,con:.38}};
function treeGeos(){const ICO0=new T3.IcosahedronGeometry(1,0),I0=(L,c,x,y,z,sx,sy,sz)=>L.push(mkP(ICO0,c,x,y,z,sx,sy,sz)),h=c=>'#'+c.map(v=>Math.round(clamp(v,0,1)*255).toString(16).padStart(2,'0')).join(''),g1=h(TH.tr[0]),g2=h(TH.tr[1]),g3=h(TH.tr[0].map(v=>v*1.25)),bark='#4a3a28',G={};
 let L=[];CY(L,bark,0,3,0,.8,6,{seg:4,top:.6});CY(L,g1,0,11.5,0,7,15,{seg:7,top:0});CY(L,g3,0,17,0,5,12,{seg:7,top:0});CY(L,g1,0,22,0,2.8,6,{seg:6,top:0});G.con=merge(L);
 L=[];CY(L,bark,0,3,0,.8,6,{seg:4,top:.6});CY(L,g1,0,11.5,0,7,15,{seg:7,top:0});CY(L,'#eef3f6',0,14.6,0,4.6,6.5,{seg:7,top:0});CY(L,g1,0,17,0,5,12,{seg:7,top:0});CY(L,'#f4f8fa',0,20.4,0,3,5.2,{seg:7,top:0});CY(L,'#f4f8fa',0,23.2,0,1.8,3.6,{seg:6,top:0});G.sno=merge(L);
 L=[];CY(L,bark,0,4,0,1,8,{seg:4,top:.65});I0(L,g1,0,13,0,8,6.5,8);I0(L,g2,3.2,15.6,2,5.6,5,5.6);I0(L,g3,-3,15,-2.6,5.2,4.6,5.2);G.brd=merge(L);
 L=[];CY(L,'#e6e3da',0,6,0,.6,12,{seg:4,top:.75});for(const y of[3.5,8])B(L,'#2a2a28',.62,y,0,.12,.5,.7);I0(L,h([TH.tr[1][0]*1.25,TH.tr[1][1]*1.3,TH.tr[1][2]*1.1]),0,14,0,4.6,6.4,4.6);I0(L,g3,1.6,11.4,1,3,3.6,3);G.bir=merge(L);
 L=[];CY(L,'#8a6e48',.7,4.5,0,.75,9,{seg:4,top:.8,rz:-.1});CY(L,'#937652',2.4,12.6,0,.6,7.6,{seg:4,top:.85,rz:-.24});
  for(let k=0;k<5;k++){const a=k*TAU/5+.3;B(L,k&1?g1:g3,3.3+Math.cos(a)*4.2,15.2,Math.sin(a)*4.2,8.6,.35,1.7,{ry:-a,rz:-.42})}I0(L,'#5a4426',3.2,15.4,0,1.2,1,1.2);G.plm=merge(L);
 L=[];CY(L,'#5d4a34',0,4,0,.7,8,{seg:4,top:.7});CY(L,'#5d4a34',1.5,8.4,0,.42,5,{seg:4,rz:-.55});I0(L,g1,0,11.4,0,10.5,2.4,9.5);I0(L,g3,2,12.6,1,6,1.6,6);G.aca=merge(L);
 L=[];CY(L,'#6b5d4c',0,5,0,.8,10,{seg:4,top:.5});CY(L,'#6b5d4c',1.7,9.4,0,.32,5,{seg:4,rz:-.75});CY(L,'#6b5d4c',-1.5,8.2,0,.28,4.4,{seg:4,rz:.85});CY(L,'#625545',.6,11,1.2,.24,3.6,{seg:4,rz:-.3});G.ded=merge(L);
 return G}
const TREEMAT=new T3.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.9});
function buildTrees(tr,RN){const G=treeGeos(),mix=TREEMIX[SCEN_TH]||TREEMIX.temperate,keys=Object.keys(mix),pick=()=>{let r=RN(),k=keys[0];for(const q of keys){r-=mix[q];if(r<=0){k=q;break}}return k};
 const by={};for(const t of tr){const k=pick();(by[k]=by[k]||[]).push(t)}const tt={};
 for(const k in by){const L=by[k],m=new T3.InstancedMesh(G[k],TREEMAT,L.length);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;
  L.forEach((t,i)=>{const s=t[2]*1.25*TH.ts*(k==='plm'?1.15:k==='bir'?.95:1),g0=GH(t[0],t[1]);_e.set((RN()-.5)*.08,RN()*TAU,(RN()-.5)*.08);_q.setFromEuler(_e);_m.compose(_p.set(t[0],g0,t[1]),_q,_s.set(s,s*(.9+RN()*.25),s));m.setMatrixAt(i,_m);const v=.78+RN()*.4;m.setColorAt(i,_c.setRGB(v,v,v))});
  world.add(m);const W=splitInst(m);L.forEach((t,i)=>{if(t[3]!==undefined)(tt[t[3]]=tt[t[3]]||[]).push([W,i])})}
 return tt}
/* ---------- cliff faces along plateau edges: layered rock slabs that sit on the real slope ---------- */
function buildCliffs(rk,RN){const cl=[];
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x;if(terr[i]!==9)continue;const cx=(x+.5)*TS,cz=(y+.5)*TS;
  const gx=GH(cx-12,cz)-GH(cx+12,cz),gz=GH(cx,cz-12)-GH(cx,cz+12),gl=Math.hypot(gx,gz);if(gl<9)continue;const nx=gx/gl,nz=gz/gl,yaw=Math.atan2(-nz,nx),dh=Math.min(LH*1.6,gl*1.3);
  for(let k=0;k<3;k++){const off=-10+k*10+R1()*2.5,sh=R1()*6,px=cx+nx*off-nz*sh,pz=cz+nz*off+nx*sh,gy=GH(px,pz),w=26+RN()*14,th_=8+RN()*5,hh=dh*(.24+RN()*.14)+RN()*3;cl.push([px+nx*3,gy+hh*.15,pz+nz*3,th_,hh,w,k,i,yaw])}
  if(RN()<.8){const bx=cx+nx*(24+RN()*8)+R1()*12,bz=cz+nz*(24+RN()*8)+R1()*12;if(!WET[terr[tile(bz)*MW+tile(bx)]]&&terr[tile(bz)*MW+tile(bx)]!==9)rk.push([bx,bz,3+RN()*4,3+RN()*5])}}
 if(!cl.length)return null;const g=new T3.DodecahedronGeometry(1,0),m=new T3.InstancedMesh(g,new T3.MeshStandardMaterial({flatShading:true,roughness:1}),cl.length);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;
 const at={};cl.forEach((c,i)=>{_e.set((RN()-.5)*.45,c[8]+(RN()-.5)*.9,(RN()-.5)*.45);_q.setFromEuler(_e);_m.compose(_p.set(c[0],c[1],c[2]),_q,_s.set(c[3]*.55,c[4],c[5]*.55));m.setMatrixAt(i,_m);(at[c[7]]=at[c[7]]||[]).push(i);
  const v=TH.rv+.05+(c[6]===0?.16:c[6]===1?.08:0)+RN()*.07;m.setColorAt(i,_c.setRGB(v*TH.rk[0],v*TH.rk[1]*.97,v*TH.rk[2]*.92).convertSRGBToLinear())});
 world.add(m);return{m:splitInst(m),at}}

/* ---------- civilian details: farms, cars, power lines, turbines, fuel station, boats ---------- */
let BOATS=[],DECO=[],DECO_AT=null,decoG=null,TURB=[],boatG=null;
/* civilian props are drawn larger than their simple footprint so they read at true size next to the units
   (a car about half a supply truck, a farmhouse clearly bigger than a tank, a container ship many times a warship) */
const DECK={car:1.9,trac:1.8,hay:1.5,fuel:1.6,boat:2,bigship:2.3,pier:1.6,house:1.45};
function decoXf(L,x,z,a,g,k){const c=Math.cos(a),s=Math.sin(a);k=k||1;for(const p of L){if(k!==1){p.x*=k;p.y*=k;p.z*=k;p.sx*=k;p.sy*=k;p.sz*=k}const px=p.x,pz=p.z;p.x=x+px*c+pz*s;p.z=z-px*s+pz*c;p.ry+=a;p.y+=g}return L}
const DCAR=['#b8312b','#2f5f9c','#d9d4c8','#2b2e31','#7c8a94','#c9a227','#3f6b45','#8a8f93'];
function dCar(x,z,a,g,RN){const L=[],c=DCAR[RN()*DCAR.length|0],pick=RN();
 if(pick<.6){B(L,c,0,2.5,0,6,2.2,12);B(L,c,0,4.5,-.6,5.4,2,6.4);B(L,'#22394a',0,4.6,-.6,5.6,1.3,5.8);B(L,'#e9e6c8',0,2.8,6.05,4.6,.7,.1);}
 else{B(L,c,0,2.8,-2.6,6.2,3,5.6);B(L,'#22394a',0,4.2,-2.4,6.4,1.4,4.4);B(L,c,0,3,4.1,6.2,1.4,7.4);B(L,'#5a5d60',0,3.9,4.1,5.4,.3,6.6);B(L,c,0,2.4,0,6.2,1.6,13.4)}
 for(const sx of[-1,1])for(const sz of[-1,1])CY(L,'#151719',sx*3.1,1.2,sz*3.8,1.25,1,{ax:'x',seg:8});return decoXf(L,x,z,a,g,DECK.car)}
function dTractor(x,z,a,g,RN){const L=[],c=RN()<.5?'#3f7a3a':'#b8322b';B(L,c,0,4,1.6,4.6,3,8);B(L,c,0,7.6,-2,4.8,4.6,4.6);B(L,'#22394a',0,8.4,-2,5,2.6,4.8);B(L,'#1b1d1f',0,10.2,-2,5.2,.4,5.2);CY(L,'#2b2d2f',0,7.6,3.8,.35,3.4,{seg:5});
 for(const s of[-1,1]){CY(L,'#151719',s*3.2,3.6,-2.6,3.6,1.6,{ax:'x',seg:10});CY(L,'#c9a227',s*3.2,3.6,-2.6,1.4,1.7,{ax:'x',seg:8});CY(L,'#151719',s*2.8,1.9,4.6,1.9,1.2,{ax:'x',seg:8})}return decoXf(L,x,z,a,g,DECK.trac)}
function dHay(x,z,a,g){const L=[];CY(L,'#d6b45a',0,2.3,0,2.3,3.6,{ax:'x',seg:10});CY(L,'#c4a24c',0,2.3,0,1.2,3.7,{ax:'x',seg:8});return decoXf(L,x,z,a,g,DECK.hay)}
function dFence(L,x0,z0,x1,z1){const len=hyp(x1-x0,z1-z0),n=Math.max(1,Math.round(len/11)),a=Math.atan2(-(z1-z0),x1-x0);for(let k=0;k<=n;k++){const t=k/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;B(L,'#6b5236',x,GH(x,z)+2.2,z,.7,4.4,.7)}
 const mx=(x0+x1)/2,mz=(z0+z1)/2,g=GH(mx,mz);for(const y of[2,3.7])B(L,'#8a6a46',mx,g+y,mz,len,.45,.35,{ry:a})}
function dPole(L,x,z){const g=GH(x,z);CY(L,'#5a4632',x,g+11,z,.55,22,{seg:6});B(L,'#5a4632',x,g+20.5,z,7,.6,.6);for(const o of[-3,0,3])B(L,'#cfd6da',x+o,g+21.3,z,.4,.9,.4);return[x,g+21,z]}
function dWire(L,p,q,dy){const dx=q[0]-p[0],dz=q[2]-p[2],h=hyp(dx,dz);if(h<1)return;const a=Math.atan2(-dz,dx),pitch=Math.atan2(q[1]-p[1],h);for(const o of dy)B(L,'#1d2023',(p[0]+q[0])/2-Math.sin(a)*0+0,(p[1]+q[1])/2-1.2,(p[2]+q[2])/2,Math.hypot(h,q[1]-p[1]),.18,.18,{ry:a,rz:pitch,_o:o})}
function dPylon(L,x,z){const g=GH(x,z);CY(L,'#9ba1a5',x,g+19,z,4.2,38,{seg:4,top:.22});CY(L,'#8a9094',x,g+19,z,3.4,36,{seg:4,top:.18});for(const[y,w]of[[33,16],[26,12]]){B(L,'#9ba1a5',x,g+y,z,w,.9,1.2);for(const s of[-1,1])B(L,'#d5dade',x+s*(w/2-.6),g+y-1.6,z,.6,2.6,.6)}B(L,'#9ba1a5',x,g+39,z,.8,3,.8);return[x,g+31,z]}
function dTurbine(x,z,RN){const L=[],g=GH(x,z);CY(L,'#e7eaec',x,g+36,z,1.7,72,{seg:10,top:.55});B(L,'#dfe3e6',x,g+73,z,3,3,7);B(L,'#c9ced2',x,g+70.5,z,4.6,1,4.6);
 const r=new T3.Group(),RL=[];CY(RL,'#d5dade',0,0,0,1.4,2.4,{ax:'z',seg:8});for(let k=0;k<3;k++){const a=k*TAU/3;B(RL,'#f1f3f4',Math.cos(a)*13,Math.sin(a)*13,0,26,2.2,.5,{rz:a})}addMeshes(r,build(RL),true,false);r.position.set(x,g+73,z+4.6);r.rotation.y=0;r.userData.sp=.7+RN()*.5;return{L,rotor:r}}
function dFuel(x,z,a){const L=[];B(L,'#e9eef0',0,13.2,0,30,1.6,20);B(L,'#c22f2a',0,12.1,0,30.4,.8,20.4);for(const sx of[-12,12])for(const sz of[-7,7])B(L,'#cfd5d9',sx,6.4,sz,1.2,12.8,1.2);
 for(const sx of[-5,5]){B(L,'#d9dde0',sx,2.6,0,2.4,5.2,1.6);B(L,'#c22f2a',sx,4.6,.85,1.6,1,.1)}B(L,'#bfb7a3',0,5,-17,22,10,10);B(L,'#22394a',0,5,-11.9,16,4,.2);B(L,'#6c6e70',0,10.4,-17,23,.8,11);
 CY(L,'#8a8f94',16,9,8,.5,18,{seg:6});B(L,'#c22f2a',16,18,8,1,5,6,{glow:1});return decoXf(L,x,z,a,0,DECK.fuel).map(p=>(p.y+=GH(x,z),p))}
function dBoat(L,x,z,a,kind,RN){const P=[];
 if(kind===0){const c=['#c74431','#2f5f9c','#e9e6df','#3f6b45'][RN()*4|0];B(P,c,0,1.4,0,6,2.6,15);PR(P,c,0,0,9,6,2.6,3,{ry:PI/2,rz:0});B(P,'#e9e6df',0,4,-2.5,4.4,3.4,4.6);B(P,'#22394a',0,4.6,-.2,4.6,1.2,.2);CY(P,'#8a8f94',0,8,2.6,.25,9,{seg:5});B(P,'#8a8f94',0,10,4.8,.2,.2,4.4)}
 else if(kind===1){B(P,'#f1efe9',0,1.2,0,4.6,2.2,13);B(P,'#2f5f9c',0,.5,0,4.8,.8,13.2);CY(P,'#d7dbdd',0,11,1,.22,19,{seg:5});PR(P,'#f6f3ea',0,2.6,-1.6,.2,16,7.4,{ry:0})}
 else if(kind===2){B(P,'#7a5a38',0,.9,0,3.2,1.4,7.4);B(P,'#5e4429',0,1.4,0,2.4,.4,6)}
 else{const H='#4a5560';B(P,H,0,3,0,16,6,92);B(P,'#a3342a',0,.6,0,16.2,1.4,92.4);PR(P,H,0,0,50,16,6,8,{ry:PI/2});B(P,'#e9ecee',0,10,-36,14,8,14);B(P,'#e9ecee',0,16,-37,10,5,9);B(P,'#22394a',0,16.4,-32.4,10.4,1.6,.2);CY(P,'#c22f2a',0,21.5,-39,1.4,6,{seg:8});
  const CC=['#c2402f','#2f6aa8','#d9a227','#3f7a4a','#8a8f94','#e2e5e7'];for(let r=0;r<5;r++)for(let s=-1;s<=1;s+=2)for(let h=0;h<(RN()<.7?2:1);h++)B(P,CC[RN()*CC.length|0],s*3.7,8.2+h*3.6,-20+r*13,7,3.4,12)}
 for(const p of decoXf(P,x,z,a,.6,kind===3?DECK.bigship:kind===2?1.4:DECK.boat))L.push(p)}
function dPier(L,x,z,dx,dz,n){const a=Math.atan2(-dz,dx)+PI/2;const P=[];for(let k=0;k<n;k++){B(P,'#7a5a38',0,1.6,k*11,9,.9,10.6);for(const s of[-1,1])CY(P,'#5e4429',s*4,0,k*11+4,.6,5,{seg:5})}for(const p of decoXf(P,x,z,a,0,DECK.pier))L.push(p)}
function buildDecor(RN){DECO=[];BOATS=[];TURB=[];decoG=null;boatG=null;DECO_AT=new Int32Array(NT).fill(-1);const rec=MAPS[CFG.map]||{},on=!rec.custom||(rec.auto||{}).deco!==false;if(!on)return rebuildDecor();
 const BCs=IMG.map(im=>im.f(BASEC[0],BASEC[1])),nearB=(x,y,r)=>BCs.some(b=>hyp(x-b[0],y-b[1])<r),pileN=(x,y)=>mapPiles.some(p=>Math.abs(p[0]-x)<=1&&Math.abs(p[1]-y)<=1);
 const land=i=>(terr[i]===0||terr[i]===1)&&!(LV[i]%1)&&!hgt[i];
 const free=(x,y,r)=>{x|=0;y|=0;if(x<2||y<2||x>NN-2||y>NN-2)return false;const i=y*MW+x;return DECO_AT[i]<0&&land(i)&&!nearB(x,y,r||15)&&!pileN(x,y)};
 const add=(tiles,parts,extra)=>{const k=DECO.length;DECO.push(Object.assign({tiles,parts,dead:false},extra||{}));for(const i of tiles)if(i>=0&&i<NT&&DECO_AT[i]<0)DECO_AT[i]=k;return k};
 const T=(x,z)=>tile(z)*MW+tile(x);
 // fields: fences, hay, tractors
 for(const F of FIELDS){if(nearB((F.x0+F.x1)/2,(F.y0+F.y1)/2,16))continue;const rect=F.tiles.length>=(F.x1-F.x0+1)*(F.y1-F.y0+1)*.85,L=[],X0=F.x0*TS+2,X1=(F.x1+1)*TS-2,Z0=F.y0*TS+2,Z1=(F.y1+1)*TS-2,ts=F.tiles.slice();
  const sides=rect?[[X0,Z0,X1,Z0],[X1,Z0,X1,Z1],[X1,Z1,X0,Z1],[X0,Z1,X0,Z0]]:[];for(const[a,b,c,d]of sides){if(RN()<.35)continue;const mx=(a+c)/2,mz=(b+d)/2;if(terr[T(mx,mz)]===7)continue;const gap=.35+RN()*.3;dFence(L,a,b,a+(c-a)*gap,b+(d-b)*gap);dFence(L,a+(c-a)*(gap+.12),b+(d-b)*(gap+.12),c,d)}
  if(F.v===8){const n=2+(RN()*5|0);for(let k=0;k<n;k++){const i=ts[RN()*ts.length|0],x=(i%MW+.5)*TS+R1()*8,z=(((i/MW)|0)+.5)*TS+R1()*8;for(const p of dHay(x,z,RN()*TAU,GH(x,z)))L.push(p)}}
  if(F.v!==8&&RN()<.55){const i=ts[RN()*ts.length|0],x=(i%MW+.5)*TS,z=(((i/MW)|0)+.5)*TS;for(const p of dTractor(x,z,(F.dir?0:PI/2)+(RN()<.5?PI:0),GH(x,z),RN))L.push(p)}
  add(ts,L)}
 // villages: cars, wells and water towers
 const houses=[];for(let i=0;i<NT;i++)if(isCountry(i))houses.push(i);
 for(const i of houses){if(RN()>.45)continue;const x=i%MW,y=(i/MW)|0;const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[x+dx,y+dy]).filter(([a,b])=>free(a,b,16));if(!nb.length)continue;const[a,b]=nb[RN()*nb.length|0],cx=(a+.5)*TS+R1()*5,cz=(b+.5)*TS+R1()*5;add([b*MW+a],dCar(cx,cz,RN()<.5?0:PI/2,GH(cx,cz),RN))}
 const vs=VILLS.length?VILLS:(()=>{const c=[];for(const i of houses){const x=i%MW,y=(i/MW)|0;if(!c.some(v=>hyp(v[0]-x,v[1]-y)<8))c.push([x,y])}return c})();
 for(const[vx,vy]of vs){for(let r=0;r<3;r++){const x=vx+(r?(RN()*3|0)-1:0),y=vy+(r?(RN()*3|0)-1:0);if(!free(x,y,18))continue;const cx=(x+.5)*TS,cz=(y+.5)*TS,g=GH(cx,cz),L=[];
   if(RN()<.5){for(const sx of[-1,1])for(const sz of[-1,1])CY(L,'#7d8184',cx+sx*4,g+12,cz+sz*4,.6,24,{seg:5});CY(L,'#a9b0b5',cx,g+28,cz,7,9,{seg:12});CY(L,'#8a9196',cx,g+33.5,cz,7.4,2,{seg:12,top:.4})}
   else{CY(L,'#8f8a80',cx,g+1.6,cz,3.4,3.2,{seg:10});CY(L,'#2a3540',cx,g+3.1,cz,2.7,.2,{seg:10});for(const s of[-1,1])B(L,'#5a4632',cx+s*3,g+5,cz,.5,7,.5);PR(L,'#7a3a2a',cx,g+8.4,cz,8,2.6,5.6)}
   add([y*MW+x],L);break}}
 // roads: power poles with wires, parked cars, fuel station
 const rl=roads.map(r=>r.map(q=>[(q[0]+.5)*TS,(q[1]+.5)*TS]));
 for(const P of rl){let acc=0,prev=null,L=[],tl=[];for(let k=1;k<P.length;k++){const[a,b]=P[k-1],[c,d]=P[k],seg=hyp(c-a,d-b);if(seg<1)continue;const nx=-(d-b)/seg,nz=(c-a)/seg;let t=0;
   while(t<seg){const step=Math.min(seg-t,150-acc);t+=step;acc+=step;if(acc>=150){acc=0;const x=a+(c-a)*t/seg+nx*24,z=b+(d-b)*t/seg+nz*24;if(free(x/TS,z/TS,14)){const top=dPole(L,x,z);if(prev&&hyp(prev[0]-top[0],prev[2]-top[2])<230)dWire(L,prev,top,[0]);prev=top;tl.push(T(x,z))}else prev=null;
     if(RN()<.18){const x2=a+(c-a)*t/seg-nx*20,z2=b+(d-b)*t/seg-nz*20;if(free(x2/TS,z2/TS,16))add([T(x2,z2)],dCar(x2,z2,Math.atan2(c-a,d-b),GH(x2,z2),RN))}}}}
  if(L.length)add(tl,L)}
 if(rl.length){for(let tr=0;tr<40;tr++){const P=rl[RN()*rl.length|0],k_=Math.max(1,(P.length*(.2+RN()*.6))|0),q=P[k_],q0=P[k_-1],dl=hyp(q[0]-q0[0],q[1]-q0[1])||1,sd=(RN()<.5?-1:1)*(76+RN()*20),x=q[0]-(q[1]-q0[1])/dl*sd,z=q[1]+(q[0]-q0[0])/dl*sd,tx=tile(x),ty=tile(z);let ok=true;for(let dy=-1;dy<=1&&ok;dy++)for(let dx=-1;dx<=1;dx++)if(!free(tx+dx,ty+dy,22)||terr[(ty+dy)*MW+tx+dx]===7){ok=false;break}if(!ok)continue;
   const ts=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)ts.push((ty+dy)*MW+tx+dx);add(ts,dFuel((tx+.5)*TS,(ty+.5)*TS,RN()<.5?0:PI/2),{k:'fuel',at:[tx,ty]});break}}
 // town streets: parked cars
 for(let i=0;i<NT;i++){if(terr[i]!==7||hgt[i]||DECO_AT[i]>=0||RN()>.05)continue;const x=i%MW,y=(i/MW)|0;let town=false;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=(y+dy)*MW+x+dx;if(j>=0&&j<NT&&terr[j]===8&&!isCountry(j))town=true}if(!town||nearB(x,y,15))continue;const cx=(x+.5)*TS+R1()*6,cz=(y+.5)*TS+R1()*6;add([i],dCar(cx,cz,RN()<.5?0:PI/2,GH(cx,cz),RN))}
 // a high-voltage line across the map
 if(MW>=100){const a0=RN()*TAU,cx=MW/2,cy=MH/2,R_=MW*.72,p0=[cx+Math.cos(a0)*R_,cy+Math.sin(a0)*R_],p1=[cx-Math.cos(a0)*R_,cy-Math.sin(a0)*R_],n=Math.ceil(hyp(p1[0]-p0[0],p1[1]-p0[1])/7),L=[],tl=[];let prev=null;
  for(let k=0;k<=n;k++){const x=p0[0]+(p1[0]-p0[0])*k/n,y=p0[1]+(p1[1]-p0[1])*k/n;if(!free(x,y,18)){prev=null;continue}const top=dPylon(L,(x+.5)*TS,(y+.5)*TS);if(prev)dWire(L,prev,top,[0]);prev=top;tl.push((y|0)*MW+(x|0))}if(L.length)add(tl,L,{k:'hv'})}
 // wind turbines, on high ground when there is some
 {const hi=[],lo=[];for(let y=4;y<MH-4;y+=2)for(let x=4;x<MW-4;x+=2){const i=y*MW+x;if(!free(x,y,20))continue;let flat=true;for(let dy=-2;dy<=2&&flat;dy++)for(let dx=-2;dx<=2;dx++){const j=(y+dy)*MW+x+dx;if(LV[j]!==LV[i]||terr[j]===8||terr[j]===9){flat=false;break}}if(!flat)continue;(LV[i]>=1?hi:lo).push([x,y])}
  const C=hi.length>=3?hi:lo,want=2+(RN()*3|0),got=[];for(let tr=0;tr<200&&got.length<want&&C.length;tr++){const[x,y]=C[RN()*C.length|0];if(got.some(g=>hyp(g[0]-x,g[1]-y)<6)||!free(x,y,20))continue;got.push([x,y]);const t=dTurbine((x+.5)*TS,(y+.5)*TS,RN);world.add(t.rotor);TURB.push(t.rotor);add([y*MW+x],t.L,{rotor:t.rotor,k:'turb',at:[x,y]})}}
 // boats, ships and piers
 {const BL=[],sea=[],lake=[],shore=[];for(let y=2;y<MH-2;y++)for(let x=2;x<MW-2;x++){const i=y*MW+x;if(WET[terr[i]]&&terr[i]!==5){(seaM[i]?sea:lake).push(i)}else if(land(i)&&!nearB(x,y,16)){for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=(y+dy)*MW+x+dx;if(seaM[j]&&terr[j]!==5&&landD[j]<=1){shore.push([x,y,dx,dy]);break}}}}
  const okW=(i,r)=>{const x=i%MW,y=(i/MW)|0;if(nearB(x,y,14)||hgt[i])return false;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>NN||yy>NN)return false;const j=yy*MW+xx;if(!WET[terr[j]]||terr[j]===5||DECO_AT[j]>=0)return false}return true};
  const place=(list,want,r,kind,minD,maxD)=>{let n=0;for(let tr=0;tr<want*30&&n<want&&list.length;tr++){const i=list[RN()*list.length|0];if(landD[i]<minD||landD[i]>maxD||!okW(i,r))continue;const x=(i%MW+.5)*TS,z=(((i/MW)|0)+.5)*TS;dBoat(BL,x,z,RN()*TAU,kind,RN);BOATS.push([i%MW,(i/MW)|0,kind]);for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)DECO_AT[i+dy*MW+dx]=-2;n++}};
  const big=sea.length>300;place(sea,big?1:0,3,3,6,99);place(sea,big?4:2,1,0,2,4);place(sea,big?3:1,1,1,2,7);place(lake,2,0,2,1,2);
  let np=0;for(let tr=0;tr<60&&np<(big?3:shore.length?1:0);tr++){const s=shore[RN()*shore.length|0];if(!s)break;const[x,y,dx,dy]=s,i=y*MW+x;if(DECO_AT[i]>=0)continue;const L=[];dPier(L,(x+.5+dx*.4)*TS,(y+.5+dy*.4)*TS,dx,dy,3);dBoat(BL,(x+.5+dx*1.6)*TS+dy*10,(y+.5+dy*1.6)*TS+dx*10,Math.atan2(dx,dy),0,RN);add([i],L);np++}
  if(BL.length){boatG=new T3.Group();addMeshes(boatG,build(BL),true,false);world.add(boatG)}else boatG=null}
 rebuildDecor()}
function rebuildDecor(){if(decoG){world.remove(decoG);decoG.traverse(o=>{if(o.isMesh)o.geometry.dispose()})}decoG=new T3.Group();const L=[];for(const d of DECO)if(!d.dead)for(const p of d.parts)L.push(p);if(L.length)addMeshes(decoG,build(L),true,true);world.add(decoG)}
function decoHit(tx,ty,w,h,pad){if(!DECO_AT)return;pad=pad===undefined?1:pad;let hit=false;for(let y=ty-pad;y<ty+h+pad;y++)for(let x=tx-pad;x<tx+w+pad;x++){if(x<0||y<0||x>NN||y>NN)continue;const k=DECO_AT[y*MW+x];if(k>=0&&DECO[k]&&!DECO[k].dead){const d=DECO[k];d.dead=true;hit=true;if(d.rotor){world.remove(d.rotor);d.rotor=null}for(const i of d.tiles)if(DECO_AT[i]===k)DECO_AT[i]=-1}}if(hit)rebuildDecor()}
function decoAnim(dt,tt){for(const r of TURB)r.rotation.z+=dt*r.userData.sp;if(boatG){boatG.position.y=Math.sin(tt*.9)*.5;boatG.rotation.z=Math.sin(tt*.6)*.002}}

function paintSurf(c){const RR=Math.random;
 for(let i=0;i<NT;i++){const sf=SURF[i],t=terr[i];if(!sf||!(t===0||t===1))continue;const x=(i%MW)*TS,y=((i/MW)|0)*TS;
  if(sf>=7){const F=sf===7?['rgba(52,84,30,.55)','rgba(130,160,70,.35)']:sf===8?['rgba(150,112,40,.45)','rgba(236,206,120,.4)']:['rgba(70,48,28,.6)','rgba(160,128,92,.35)'],hor=(()=>{for(const f of FIELDS)if(f.v===sf&&(i%MW)>=f.x0&&(i%MW)<=f.x1&&((i/MW)|0)>=f.y0&&((i/MW)|0)<=f.y1)return f.dir===0;return true})();
   for(let k=0;k<TS;k+=5.33){c.fillStyle=F[0];hor?c.fillRect(x,y+k,TS,1.9):c.fillRect(x+k,y,1.9,TS);c.fillStyle=F[1];hor?c.fillRect(x,y+k+2.6,TS,1.1):c.fillRect(x+k+2.6,y,1.1,TS)}
   const X=i%MW,Y=(i/MW)|0;c.fillStyle='rgba(58,66,36,.6)';for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=X+dx,yy=Y+dy;if(xx>=0&&yy>=0&&xx<MW&&yy<MH&&SURF[yy*MW+xx]===sf)continue;c.fillRect(dx>0?x+TS-2.4:x,dy>0?y+TS-2.4:y,dx?2.4:TS,dy?2.4:TS)}}
  else if(sf===6){for(let k=0;k<14;k++){c.fillStyle=['#f4f1e6','#ecd24a','#b58ad8','#e07a6a'][RR()*4|0];c.fillRect(x+RR()*TS,y+RR()*TS,1.8,1.8)}}
  else if(sf===4){for(let k=0;k<16;k++){c.fillStyle=RR()<.5?'rgba(190,186,176,.6)':'rgba(70,68,64,.5)';c.fillRect(x+RR()*TS,y+RR()*TS,1.6+RR()*1.6,1.4+RR()*1.2)}}
  else if(sf===2){c.strokeStyle='rgba(240,226,190,.35)';c.lineWidth=1.4;for(let k=0;k<3;k++){const yy=y+5+k*10+RR()*3;c.beginPath();c.moveTo(x,yy);c.quadraticCurveTo(x+TS/2,yy+R1()*4,x+TS,yy+R1()*2);c.stroke()}}
  else if(sf===3){for(let k=0;k<2;k++){const px=x+RR()*TS,py=y+RR()*TS,r=5+RR()*7,g=c.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(48,40,30,.55)');g.addColorStop(1,'rgba(48,40,30,0)');c.fillStyle=g;c.fillRect(px-r,py-r,r*2,r*2)}}
  else if(sf===5){c.strokeStyle='rgba(120,100,58,.45)';c.lineWidth=1;for(let k=0;k<8;k++){const px=x+RR()*TS,py=y+RR()*TS;c.beginPath();c.moveTo(px,py);c.lineTo(px+R1()*3,py-3);c.stroke()}}
  else if(sf===1){for(let k=0;k<6;k++){c.fillStyle='rgba(80,62,40,.35)';c.fillRect(x+RR()*TS,y+RR()*TS,3,2)}}}}
function paintCliffs(c){const rc=TH.g[9],RR=Math.random;
 for(let i=0;i<NT;i++){if(terr[i]!==9)continue;const X=i%MW,Y=(i/MW)|0,x=X*TS,y=Y*TS,cx=x+TS/2,cz=y+TS/2,gx=GH(cx-12,cz)-GH(cx+12,cz),gz=GH(cx,cz-12)-GH(cx,cz+12),gl=Math.hypot(gx,gz)||1,ux=gx/gl,uz=gz/gl;
  c.fillStyle=`rgba(${rc[0]+18},${rc[1]+16},${rc[2]+14},.9)`;c.fillRect(x-1,y-1,TS+2,TS+2);
  const gr=c.createLinearGradient(cx-ux*16,cz-uz*16,cx+ux*16,cz+uz*16);gr.addColorStop(0,'rgba(255,248,230,.14)');gr.addColorStop(1,'rgba(20,16,12,.38)');c.fillStyle=gr;c.fillRect(x-1,y-1,TS+2,TS+2);
  c.strokeStyle='rgba(36,32,26,.5)';c.lineWidth=1.6;for(let k=0;k<5;k++){const o=-13+k*6.5+R1()*1.5;c.beginPath();c.moveTo(cx+ux*o-uz*17,cz+uz*o+ux*17);c.lineTo(cx+ux*(o+R1()*2.5),cz+uz*(o+R1()*2.5));c.lineTo(cx+ux*o+uz*17,cz+uz*o-ux*17);c.stroke()}
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=X+dx,yy=Y+dy;if(xx<0||yy<0||xx>=MW||yy>=MH)continue;const j=yy*MW+xx;if(terr[j]===9||WET[terr[j]]||LV[j]>=LV[i])continue;
   for(let k=0;k<12;k++){const a=RR(),b=RR()*RR()*14,px=dx?(dx>0?xx*TS+b:(xx+1)*TS-b):xx*TS+a*TS,py=dy?(dy>0?yy*TS+b:(yy+1)*TS-b):yy*TS+a*TS;c.fillStyle=RR()<.5?`rgba(${rc[0]+40},${rc[1]+36},${rc[2]+30},.7)`:'rgba(40,36,30,.5)';c.fillRect(px,py,1.6+RR()*2.4,1.4+RR()*2)}}}}
function countryHouse(L,i,cx,cy,g0,RN){const kind=CTRY[i]===2?(RN()<.35?2:1):(RN()<.22?3:0),a=RN()<.5?0:PI/2,P=[],WC=['#e8e1cf','#d9cdb2','#f0ece2','#c9b79a','#bdb4a4'],RC=['#8a3b2e','#6e4a36','#4f5458','#9a5a3a','#5b3d2e'],wc=WC[RN()*WC.length|0],rc=RC[RN()*RC.length|0];let ht;
 if(kind===3){const bc=RN()<.7?'#9c3a2c':'#7a6a58';B(P,bc,-2,6.5,0,20,13,18);PR(P,'#4a4d50',-2,13,0,22,8,20);B(P,'#efe9dc',-2,5,9.1,9,10,.4);B(P,bc,-2,5,9.3,7.4,8.4,.3);B(P,'#efe9dc',-2,5,9.45,9,.8,.2,{rz:.85});B(P,'#efe9dc',-2,5,9.45,9,.8,.2,{rz:-.85});
  CY(P,'#b9bcbe',11.5,12,-3,3.6,24,{seg:10});CY(P,'#8f9396',11.5,25,-3,3.7,2.4,{seg:10,top:.2});ht=21}
 else if(kind===2){B(P,wc,0,8,-1,20,16,15);PR(P,rc,0,16,-1,22.4,7,17.4);B(P,'#d8d2c4',0,.8,8.6,20,1.6,4.4);for(const s of[-9,-3,3,9])B(P,'#8a7a62',s,4.6,10.4,.8,7.6,.8);B(P,rc,0,8.6,8.8,21,.7,5,{rx:-.25});
  B(P,'#5e4429',-4,3.8,6.6,3.4,7,.4);for(const s of[3,8])B(P,'#2f4a66',s,4.6,6.6,3,3,.3);for(const s of[-6,0,6])B(P,'#2f4a66',s,12,6.6,3,3,.3);B(P,'#7a6e62',6,20,-4,2.6,7,2.6);ht=23}
 else{B(P,wc,0,5.5,0,19,11,14);PR(P,rc,0,11,0,21.6,7,16.6);B(P,'#5e4429',-3,3.5,7.1,3.2,7,.4);for(const s of[2.5,7])B(P,'#2f4a66',s,6,7.1,2.8,2.8,.3);B(P,'#2f4a66',-6,6,-7.1,2.8,2.8,.3);B(P,'#7a6e62',5,15.5,-2.5,2.4,6,2.4);ht=17;
  if(kind===0&&RN()<.5){B(P,'#6b5236',-12.5,1.6,0,.5,3.2,26);B(P,'#6b5236',0,1.6,-13.5,26,3.2,.5)}}
 for(const p of decoXf(P,cx,cy,a,g0,DECK.house))L.push(p);return ht*DECK.house}

function buildWorld(){if(world){SC.remove(world);world.traverse(o=>{if(o.isInstancedMesh){o.dispose();o.geometry.dispose()}else if(o.isMesh&&o.userData.own)o.geometry.dispose()})}world=new T3.Group();SC.add(world);
 while(entRoot.children.length)entRoot.remove(entRoot.children[0]);live.clear();
 updGround();groundTex.needsUpdate=true;waterMat.uniforms.c0.value.set(...TH.w0);waterMat.uniforms.c1.value.set(...TH.w1);
 for(let i=0;i<NT;i++){const w=WET[terr[i]];maskD[i*4]=w?255:0;maskD[i*4+1]=w?Math.min(255,40+landD[i]*44):0;maskD[i*4+3]=255;fogCur[i]=255;fogD[i*4]=5;fogD[i*4+1]=8;fogD[i*4+2]=10;fogD[i*4+3]=255;fogD2[i*4]=5;fogD2[i*4+1]=8;fogD2[i*4+2]=10;fogD2[i*4+3]=255}maskTex.needsUpdate=true;
 const RN=Math.random,rk=[],bs=[],tr=[],ub=[];
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x,t=terr[i],cx=(x+.5)*TS,cy=(y+.5)*TS;
  if(t===3){let core=true;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const xx=x+b,yy=y+a;if(xx<0||yy<0||xx>=MW||yy>=MH||terr[yy*MW+xx]!==3)core=false}
   if(core){if((x*7+y*13)%3===0)rk.push([cx+R1()*8,cy+R1()*8,19+RN()*14,28+RN()*34,i]);else if((x+y)%2===0)rk.push([cx+R1()*12,cy+R1()*12,10+RN()*7,14+RN()*14,i])}else{const n=2+(RN()*2|0);for(let k=0;k<n;k++)rk.push([cx+R1()*16,cy+R1()*16,6+RN()*7,6+RN()*10,i])}}
  else if(t===6){const cf=x>0&&y>0&&x<NN&&y<NN&&terr[i-1]===6&&terr[i+1]===6&&terr[i-MW]===6&&terr[i+MW]===6,n=cf?1+(RN()<.3?1:0):2+(RN()<.6?1:0);for(let k=0;k<n;k++)tr.push([cx+R1()*28,cy+R1()*28,(cf?1.25:.85)+RN()*.55,i])}
  else if(t===1){if(RN()<.5){const n=1+(RN()*2|0);for(let k=0;k<n;k++)bs.push([(x+RN())*TS,(y+RN())*TS,2+RN()*2.6])}if(RN()<.035)tr.push([cx+R1()*20,cy+R1()*20,.7+RN()*.4])}
  else if(t===0&&RN()<.05)bs.push([(x+RN())*TS,(y+RN())*TS,-(1.5+RN()*2)]);
  else if(t===9){if(RN()<.45)rk.push([cx+R1()*14,cy+R1()*14,5+RN()*6,7+RN()*10,i])}
  }
 const ct=buildCliffs(rk,RN);buildHouses(RN);
 const rm=new T3.InstancedMesh(new T3.DodecahedronGeometry(1,0),new T3.MeshStandardMaterial({flatShading:true,roughness:1}),Math.max(1,rk.length));rm.frustumCulled=false;rm.castShadow=true;rm.receiveShadow=true;
 rk.forEach((r,i)=>{_e.set(RN()*3,RN()*3,RN()*3);_q.setFromEuler(_e);_m.compose(_p.set(r[0],r[3]*.25+GH(r[0],r[1]),r[1]),_q,_s.set(r[2],r[3],r[2]*(.7+RN()*.5)));rm.setMatrixAt(i,_m);const v=TH.rv+RN()*.2;rm.setColorAt(i,_c.setRGB(v*TH.rk[0],v*TH.rk[1],v*TH.rk[2]).convertSRGBToLinear())});rm.count=rk.length;world.add(rm);
 const bm=new T3.InstancedMesh(new T3.IcosahedronGeometry(1,0),new T3.MeshStandardMaterial({flatShading:true,roughness:1}),Math.max(1,bs.length));bm.frustumCulled=false;bm.castShadow=true;
 bs.forEach((r,i)=>{const st=r[2]<0,s=Math.abs(r[2]);_e.set(RN(),RN()*6,RN());_q.setFromEuler(_e);_m.compose(_p.set(r[0],s*.45+GH(r[0],r[1]),r[1]),_q,_s.set(s*1.3,s*.8,s*1.2));bm.setMatrixAt(i,_m);if(st){const v=.4+RN()*.15;_c.setRGB(v,v*.95,v*.86)}else{const v=.75+RN()*.4;_c.setRGB(TH.bu[0]*v,TH.bu[1]*v,TH.bu[2]*v)}bm.setColorAt(i,_c.convertSRGBToLinear())});bm.count=bs.length;world.add(bm);
 const tt=buildTrees(tr,RN);
 wInst={rm:splitInst(rm),rt:{},tt,ct};splitInst(bm);rk.forEach((r,j)=>{if(r[4]!==undefined)(wInst.rt[r[4]]=wInst.rt[r[4]]||[]).push(j)});buildDecor(RN);
 const bl0=[];for(const br of bridges){const bl=[],V_=br.ax===1,A0=(V_?br.y0:br.x0)*TS,A1=((V_?br.y1:br.x1)+1)*TS,MID=(A0+A1)/2,CZ=((V_?br.x0:br.y0)+1)*TS,xa=A0-MID,xb=A1-MID,len=xb-xa,cz=0;
  const NS=Math.max(2,Math.round((len+4)/120)),SL=(len+4)/NS,secs=[];
  for(let k=0;k<NS;k++){const a=xa-2+k*SL,b=a+SL,m=(a+b)/2,w=SL-.8,L=[];
   B(L,'#8c9093',m,18.4,cz,w,3.2,62);B(L,'#3c3f42',m,20.1,cz,w,.3,46);for(let x=xa+12;x<xb-6;x+=28)if(x>=a&&x<b)B(L,'#e2c55a',x,20.3,cz,13,.2,1.4);
   for(const s of[-1,1]){B(L,'#b3b7ba',m,22.2,cz+s*29.5,w,2.8,2);for(let x=xa+8;x<xb;x+=16)if(x>=a&&x<b)B(L,'#9a9ea1',x,21.4,cz+s*29.5,1.4,3,1.4);B(L,'#5b6064',m,15,cz+s*21,w,4.4,3.4)}
   secs.push({L,a,b,m})}
  const n0=bl.length;for(let x=xa+40;x<xb-30;x+=72)for(const s of[-1,1]){B(bl,'#7d8184',x,6,cz+s*21,7,24,7);B(bl,'#9a9ea1',x,-2,cz+s*21,11,6,11)}
  const ang=Math.atan2(20,96);for(const side of[-1,1]){const rx=(side<0?xa:xb)+side*48,rz=side<0?ang:-ang;B(bl,'#8c9093',rx,8.4,cz,99,3.2,62,{rz});B(bl,'#3c3f42',rx,10.1,cz,99,.3,46,{rz});for(const s of[-1,1])B(bl,'#a2a6a9',rx,11.4,cz+s*29.5,99,2.6,2,{rz})}
  const TF=p=>{if(V_){const t=p.x;p.x=p.z+CZ;p.z=-t+MID;p.ry+=PI/2}else{p.x+=MID;p.z+=CZ}};for(const p of bl)TF(p);
  br.secs=secs.map(S=>{S.L.forEach(TF);return{parts:S.L,cx:V_?CZ:S.m+MID,cy:V_?MID-S.m:CZ,lo:V_?MID-S.b:S.a+MID,hi:V_?MID-S.a:S.b+MID,st:0,hp:SEC_HP}});
  br.parts=bl.concat(...br.secs.map(S=>S.parts));br.ruin=bl.slice(n0)}
 for(const L of[ub,bl0])if(L.length){const g=build(L);addMeshes(world,g,true,true)}
  urbG=null;rebuildUrban();trG=null;rebuildTrench();brG=null;rebuildBridges();if(byId)brgInit();
 world.children.forEach(o=>{if(o.isMesh&&!o.isInstancedMesh)o.userData.own=1});
 for(const d of decals)d.visible=false;for(const s of[psF,psS])s.n=0;warmShaders()}
/* compile every shader the battle will need while the loading screen is up, so the first explosion or new unit
   doesn't stall a frame. Hidden pooled objects (effects, projectiles, rings) are shown just for the compile. */
function warmShaders(){if(SRVMODE)return;const hid=[];try{SC.traverse(o=>{if(!o.visible){o.visible=true;hid.push(o)}});REN.compile(SC,CAMR)}catch(e){}for(const o of hid)o.visible=false}

