/* ---- high ground: LV = tile level (k = flat, k-.5 = cliff/ramp ring), VH = ground height grid (2 cells per tile) ---- */
const LH=30,NG=2*MW,NV=NG+1;let LV=new Float32Array(NT),VH=new Float32Array(NV*NV),HMAX=0;
function GH(x,y){if(!HMAX)return 0;const fx=clamp(x/16,0,NG-.001),fy=clamp(y/16,0,NG-.001),ix=fx|0,iy=fy|0,ax=fx-ix,ay=fy-iy,i=iy*NV+ix;return VH[i]*(1-ax)*(1-ay)+VH[i+1]*ax*(1-ay)+VH[i+NV]*(1-ax)*ay+VH[i+NV+1]*ax*ay}
function computeVH(){VH=new Float32Array(NV*NV);HMAX=0;const baseOf=i=>{const l=LV[i];return(l%1?l-.5:l)*LH};
 for(let vy=0;vy<NV;vy++)for(let vx=0;vx<NV;vx++){let h=0;
  if(vx&1&&vy&1){const i=(vy>>1)*MW+(vx>>1),l=LV[i];h=l%1?(terr[i]===9?(l+.5)*LH:l*LH):l*LH}
  else{const xs=vx&1?[vx>>1]:[(vx>>1)-1,vx>>1],ys=vy&1?[vy>>1]:[(vy>>1)-1,vy>>1];for(const ty of ys)for(const tx of xs){if(tx<0||ty<0||tx>=MW||ty>=MH)continue;const b=baseOf(ty*MW+tx);if(b>h)h=b}}
  VH[vy*NV+vx]=h;if(h>HMAX)HMAX=h}
 if(RH){for(let i=0;i<VH.length;i++){VH[i]+=RH[i];if(VH[i]>HMAX)HMAX=VH[i]}HMAX=Math.max(HMAX,1)}/* v9.3 hills */
 if(HMAX)rampSmooth();trenchVH();
 {let lo=0;for(let i=0;i<VH.length;i++)if(VH[i]<lo)lo=VH[i];if(typeof skirt!=='undefined')skirt.position.y=Math.min(0,lo-1)}/* keep the outer skirt below any valley */}
const lvlOf=e=>{const l=LV[tile(e.y)*MW+tile(e.x)];return Math.floor(l+.01)+(RHM?RHat(e.x,e.y)/LH:0)};/* v9.3: hills add their real height */
const hgB=(u,T)=>!HMAX||u.d.air||T.d.air||u.d.nav||T.d.nav?1:1+.2*Math.max(0,lvlOf(u)-lvlOf(T));
const upP=(u,T)=>{if(!HMAX||u.d.air||T.d.air||u.d.nav||T.d.nav)return 1;const dl=lvlOf(T)-lvlOf(u);if(dl<=0)return 1;const w=Math.floor(dl);return Math.pow(.75,w)*(1-.25*(dl-w))};

function genMap(rec,sym){setBaseOff(rec);RH=null;RHM=0;const RS0=rs|0;
 setSym(sym);TH=THEMES[rec.th]||THEMES.temperate;if(!TH.g[9]){TH.g[9]=(TH.g[3]||[104,96,84]).map(v=>v*.62|0);TH.mc[9]='#3e3932'}LV=new Float32Array(NT);
 terr=new Uint8Array(NT).fill(rec.fill||0);hgt=new Float32Array(NT);hax=new Uint8Array(NT);bridges=[];roads=[];SURF=new Uint8Array(NT);CTRY=new Uint8Array(NT);SCEN_TH=rec.th||'temperate';
 const Z=new Uint8Array(NT),ZD={4:1,0:2,2:3,1:4,6:5,8:6,7:7,3:8,9:9},nz=mkNoise(1),nz2=mkNoise(1.7),avn=[];
 const BC=IMG.map(im=>im.f(BASEC[0],BASEC[1])),EX=IMG.map(im=>im.f(P_EX[0],P_EX[1]).map(Math.round));
 const nearBase=(x,y,r)=>BC.some(b=>hyp(x-b[0],y-b[1])<r);
 const inside=(f,u,v)=>{if(f.hp)return f.a*u+f.b*v<f.c+(f.n||0)*nz(u,v);
  if(f.x2!==undefined){const dx=f.x2-f.x,dy=f.y2-f.y,t=clamp(((u-f.x)*dx+(v-f.y)*dy)/(dx*dx+dy*dy||1),0,1);return hyp(u-f.x-dx*t,v-f.y-dy*t)<f.r+(f.n===undefined?.5:f.n)*nz2(u,v)}
  const dx=u-f.x,dy=v-f.y,d=hyp(dx,dy),a=Math.atan2(dy,dx);
  if(f.R!==undefined){if(Math.abs(d-f.R)>=f.w+.4*nz2(u,v))return false;if(f.gaps)for(const g of f.gaps){let da=Math.abs(a-g)%TAU;if(da>PI)da=TAU-da;if(da<f.gw)return false}return true}
  return d<f.r*(.74+.26*Math.sin(a*(f.k||3)+(f.p||0)))+(f.n||0)*nz(u,v)};
 const paint=f=>{const z=f.z||ZD[f.t];let bb;
  if(f.hp)bb=[0,0,NN,NN];else if(f.x2!==undefined){const m=f.r+3;bb=[Math.min(f.x,f.x2)-m,Math.min(f.y,f.y2)-m,Math.max(f.x,f.x2)+m,Math.max(f.y,f.y2)+m]}else{const m=(f.R!==undefined?f.R+f.w:f.r)+4;bb=[f.x-m,f.y-m,f.x+m,f.y+m]}
  for(const im of IMG){const a=im.f(bb[0],bb[1]),b=im.f(bb[2],bb[3]);const x0=Math.max(0,Math.floor(Math.min(a[0],b[0]))),x1=Math.min(NN,Math.ceil(Math.max(a[0],b[0]))),y0=Math.max(0,Math.floor(Math.min(a[1],b[1]))),y1=Math.min(NN,Math.ceil(Math.max(a[1],b[1])));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*MW+x;if(z<Z[i])continue;const[u,v]=im.v(x,y);if(!inside(f,u,v))continue;let t=f.t;
    if(t===9)t=0;else if(t===8){const g=f.g||3,uu=Math.round(u),vv=Math.round(v);t=(((uu%g)+g)%g===0||((vv%g)+g)%g===0)?7:hash2(Math.floor(uu/g),Math.floor(vv/g))<.9?8:0}
    terr[i]=t;Z[i]=z}}wdDirty=true};
 let wd=null,wdDirty=true;
 const distF=(src,ok)=>{const D_=new Uint16Array(NT).fill(999),q=[];for(let i=0;i<NT;i++)if(src(i)){D_[i]=0;q.push(i)}for(let h=0;h<q.length;h++){const c=q[h],x=c%MW,y=(c/MW)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>NN||ny>NN)continue;const n=ny*MW+nx;if(D_[n]<=D_[c]+1||!ok(n))continue;D_[n]=D_[c]+1;q.push(n)}}return D_};
 const c={two:IMG.length===2,refl:sym==='r',
  blob:(t,x,y,r,o)=>paint(Object.assign({t,x,y,r,k:3,p:rnd()*TAU},o)),
  cap:(t,x,y,x2,y2,r,o)=>paint(Object.assign({t,x,y,x2,y2,r},o)),
  path:(t,P,r,o)=>{for(let i=0;i<P.length-1;i++)c.cap(t,P[i][0],P[i][1],P[i+1][0],P[i+1][1],r,o)},
  ring:(t,x,y,R,w,o)=>paint(Object.assign({t,x,y,R,w},o)),
  hp:(t,a,b,cc,o)=>paint(Object.assign({t,hp:1,a,b,c:cc},o)),
  town:(x,y,r)=>c.blob(8,x,y,r,{k:2}),
  avenue:P=>{c.path(7,P,1.3,{n:0});avn.push(P)},
  seed:(ax,x,y)=>seeds.push([ax,x,y]),
  spot:(m,rb,o)=>{o=o||{};if(wdDirty){wd=distF(i=>WET[terr[i]]===1,()=>true);wdDirty=false}const on=o.on||[0,1];
   for(let k=0;k<80;k++){const x=3+rnd()*(MW-6),y=3+rnd()*(MH-6),i=(y|0)*MW+(x|0);if(wd[i]<m||nearBase(x,y,rb)||!on.includes(terr[i]))continue;
    if(o.clear){let bad=0;const R=Math.ceil(o.clear*(o.r||3)+1);for(let dy=-R;dy<=R&&!bad;dy++)for(let dx=-R;dx<=R;dx++){const xx=(x|0)+dx,yy=(y|0)+dy;if(xx<0||yy<0||xx>NN||yy>NN||terr[yy*MW+xx]>1){bad=1;break}}if(bad)continue}
    return[x,y]}return null},
  scatter:(t,n,r0,r1,o)=>{o=o||{};n=Math.round(n*2/IMG.length);for(let i=0;i<n;i++){const r=r0+rnd()*(r1-r0),p=c.spot(o.m===undefined?r1*.6+2:o.m,o.rb===undefined?r1+12:o.rb,Object.assign({r},o));if(!p)continue;
   if(o.line){const a=rnd()*TAU,L=7+rnd()*11;c.cap(t,p[0],p[1],p[0]+Math.cos(a)*L,p[1]+Math.sin(a)*L,r,o)}else c.blob(t,p[0],p[1],r,Object.assign({k:2+(rnd()*3|0)},o))}},
  deco:o=>{const q=(k,d)=>o[k]===undefined?d:o[k];c.scatter(3,q('ridge',5),1.1,2.3,{line:1,m:7,rb:20});c.scatter(3,q('rock',4),1.5,3.1,{m:6,rb:18});c.scatter(6,q('forest',9),2.6,6,{m:o.fm===undefined?5:o.fm,rb:16});c.scatter(2,q('pond',3),1.3,2.7,{m:7,rb:18});c.scatter(1,q('scrub',18),3,8,{m:2,rb:10,on:[0]})}};
 const seeds=[];
 rec.gen(c);
 // clear the base areas
 for(const b of BC)for(let y=Math.max(0,b[1]-16|0);y<=Math.min(NN,b[1]+16|0);y++)for(let x=Math.max(0,b[0]-16|0);x<=Math.min(NN,b[0]+16|0);x++){const d=hyp(x-b[0],y-b[1]),i=y*MW+x,t=terr[i];if(d<11.5||(d<15&&(t===2||t===3||t===6||t===8||t===4&&d<13)))terr[i]=d<9?0:t===4||t===2?0:t===3||t===8?1:0}
 const setT=(x,y,t,h,ax)=>{for(const im of IMG){const[X,Y]=im.f(x,y);if(X<0||Y<0||X>NN||Y>NN)continue;const i=Y*MW+X;if(t!==null)terr[i]=t;if(h!==undefined)hgt[i]=h;if(ax!==undefined)hax[i]=1+(ax^im.odd)}};
 // bridges: ax 0 = deck along x (rows v0,v0+1), ax 1 = deck along y (cols v0,v0+1)
 const wetAt=(x,y)=>x>=0&&y>=0&&x<=NN&&y<=NN&&WET[terr[y*MW+x]]&&terr[y*MW+x]!==5;
 const mkBridge=(ax,v0,uc)=>{const T=(u,v)=>ax?[v,u]:[u,v],W_=(u,v)=>wetAt(...T(u,v));let a=1e9,b=-1;
  for(const v of[v0,v0+1]){if(!W_(uc,v))continue;let p=uc,q=uc;while(p>0&&W_(p-1,v))p--;while(q<NN&&W_(q+1,v))q++;a=Math.min(a,p);b=Math.max(b,q)}
  if(b<0||b-a>44||a<4||b>NN-4)return false;
  for(const v of[v0,v0+1]){for(let u=a;u<=b;u++)setT(...T(u,v),5,20,ax);for(let k=1;k<=4;k++){const h=k<4?20*(3.5-k)/3:0;for(const uu of[a-k,b+k]){const[x,y]=T(uu,v);if(k<4)setT(x,y,7,h,ax);else setT(x,y,terr[y*MW+x]>1&&!WET[terr[y*MW+x]]?0:null,undefined,ax)}}}
  if(!rec.custom||(rec.auto||{}).rocks)for(let k=1;k<=4;k++)for(const v of[v0-1,v0+2])for(const uu of[a-k,b+k]){const[x,y]=T(uu,v);if(x<0||y<0||x>NN||y>NN)continue;const t=terr[y*MW+x];if(k<=2&&!WET[t])setT(x,y,3);else if(t===3||t===6||t===8)setT(x,y,0)}
  for(const v of[v0-1,v0+2])for(let u=a;u<=b;u++){const[x,y]=T(u,v);if(wetAt(x,y))setT(x,y,null,20,ax)}
  const c1=T(a,v0),c2=T(b,v0+1);
  for(const im of IMG){const p=im.f(c1[0],c1[1]),q=im.f(c2[0],c2[1]),o={ax:ax^im.odd,x0:Math.min(p[0],q[0]),y0:Math.min(p[1],q[1]),x1:Math.max(p[0],q[0]),y1:Math.max(p[1],q[1])};
   if(!bridges.some(B=>B.ax===o.ax&&B.x0===o.x0&&B.y0===o.y0))bridges.push(o)}return true};
 const seedB=(ax,x,y)=>{x=Math.round(x);y=Math.round(y);const T=(u,v)=>ax?[v,u]:[u,v],v0=ax?x:y,u0=ax?y:x;const isB=(u,v)=>{const[X,Y]=T(u,v);return X>=0&&Y>=0&&X<=NN&&Y<=NN&&terr[Y*MW+X]===5};for(let d=-3;d<=3;d++)if(isB(u0+d,v0)||isB(u0+d,v0+1))return false;for(let d=0;d<(rec.custom?3:14);d++)for(const s of[1,-1]){const u=u0+d*s;if(wetAt(...T(u,v0))&&wetAt(...T(u,v0+1)))return mkBridge(ax,v0,u)}return false};
 for(const s of seeds)seedB(...s);
 if(rec.plat!==0)genPlateaus();
function genPlateaus(){const per=rec.plat||(IMG.length===4?1:2),P_=[],okT=t=>t===0||t===1||t===3||t===6||t===7||t===8;
  const clearAround=(x,y,R)=>{for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){if(dx*dx+dy*dy>R*R)continue;const xx=Math.round(x)+dx,yy=Math.round(y)+dy;if(xx<2||yy<2||xx>NN-2||yy>NN-2)return false;const i=yy*MW+xx;if(!okT(terr[i])||hgt[i])return false}return true};
  for(let n=0;n<per;n++)for(let k=0;k<320;k++){const r=7+rnd()*5,u=r+4+rnd()*(MW-2*r-8),v=r+4+rnd()*(MH-2*r-8),C=IMG.map(im=>im.f(u,v));
   if(C.some(c=>nearBase(c[0],c[1],r+14)))continue;if(C.some((c,a)=>C.some((c2,b)=>a<b&&hyp(c[0]-c2[0],c[1]-c2[1])<2*r+10)))continue;
   if(P_.some(p=>C.some(c=>IMG.some(im=>{const q=im.f(p.u,p.v);return hyp(q[0]-c[0],q[1]-c[1])<r+p.r+9}))))continue;
   if(!C.every(c=>clearAround(c[0],c[1],Math.ceil(r+2))))continue;
   const pl={u,v,r,k:2+(rnd()*3|0),p:rnd()*TAU};if(r>=8.6&&rnd()<.85){const a=rnd()*TAU,o=r*.08;pl.m={u:u+Math.cos(a)*o,v:v+Math.sin(a)*o,r:r*.52,k:2,p:rnd()*TAU}}P_.push(pl);break}
  if(!P_.length)return;
  const inP=(f,u,v,nn)=>{const dx=u-f.u,dy=v-f.v,d=hyp(dx,dy),a=Math.atan2(dy,dx);return d<f.r*(.82+.18*Math.sin(a*f.k+f.p))+(nn?.9*nz(u,v):0)};
  const L=new Uint8Array(NT);
  for(const pl of P_)for(const im of IMG){const a=im.f(pl.u-pl.r-3,pl.v-pl.r-3),b=im.f(pl.u+pl.r+3,pl.v+pl.r+3);
   for(let y=Math.max(0,Math.floor(Math.min(a[1],b[1])));y<=Math.min(NN,Math.ceil(Math.max(a[1],b[1])));y++)for(let x=Math.max(0,Math.floor(Math.min(a[0],b[0])));x<=Math.min(NN,Math.ceil(Math.max(a[0],b[0])));x++){const[uu,vv]=im.v(x,y);
    if(inP(pl,uu,vv,1)){const i=y*MW+x;L[i]=Math.max(L[i],pl.m&&inP(pl.m,uu,vv,0)?2:1)}}}
  // the top mesa must sit at least 3 tiles inside its plateau
  for(let it=0;it<2;it++)for(let i=0;i<NT;i++){if(L[i]!==2)continue;const x=i%MW,y=(i/MW)|0;let bad=false;for(let dy=-3;dy<=3&&!bad;dy++)for(let dx=-3;dx<=3;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>NN||yy>NN||L[yy*MW+xx]===0){bad=true;break}}if(bad)L[i]=1}
  for(let i=0;i<NT;i++){const k=L[i];if(!k)continue;const x=i%MW,y=(i/MW)|0;let ring=false;for(let dy=-1;dy<=1&&!ring;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>NN||yy>NN||L[yy*MW+xx]<k){ring=true;break}}
   if(ring){LV[i]=k-.5;terr[i]=9}else LV[i]=k}
  // ramps: 2 onto each plateau, 1 onto each mesa (cut in the first copy, mirrored to every side)
  const ramp=(cu,cv,k,a0)=>{for(let tr=0;tr<10;tr++){const a=a0+tr*.63*(tr%2?1:-1)*Math.ceil(tr/2);let x=cu,y=cv,hit=-1;
    for(let st=0;st<60;st++){x+=Math.cos(a)*.5;y+=Math.sin(a)*.5;const tx=Math.round(x-.5),ty=Math.round(y-.5);if(tx<1||ty<1||tx>NN-1||ty>NN-1)break;const i=ty*MW+tx;if(LV[i]===k-.5&&terr[i]===9){hit=i;break}if(LV[i]<k-.5)break}
    if(hit<0)continue;const hx_=hit%MW,hy=(hit/MW)|0,ox=Math.round(hx_+Math.cos(a)*1.5),oy=Math.round(hy+Math.sin(a)*1.5);if(ox<1||oy<1||ox>NN-1||oy>NN-1)continue;const o=oy*MW+ox;if(LV[o]!==k-1||!PASS_V[terr[o]])continue;
    const T_=[];for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const xx=hx_+dx,yy=hy+dy,j=yy*MW+xx;if(xx<1||yy<1||xx>NN-1||yy>NN-1)continue;if(LV[j]===k-.5&&hyp(dx,dy)<=1.5)T_.push([xx,yy])}
    for(const[xx,yy]of T_)setT(xx,yy,0);return true}return false};
  for(const pl of P_){const a0=rnd()*TAU;ramp(pl.u,pl.v,1,a0);ramp(pl.u,pl.v,1,a0+PI+(rnd()-.5)*.7);if(pl.m)ramp(pl.m.u,pl.m.v,2,rnd()*TAU)}}
 // connectivity: carve land lanes, then bridge water gaps
 const N4=[[1,0],[-1,0],[0,1],[0,-1]];
 const label=()=>{const lab=new Int32Array(NT).fill(-1),sz=[];let n=0;for(let s=0;s<NT;s++){if(lab[s]>=0||!PASS_V[terr[s]])continue;const q=[s];lab[s]=n;let k=0;while(q.length){const v=q.pop();k++;const x=v%MW,y=(v/MW)|0;for(const[dx,dy]of N4){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>NN||ny>NN)continue;const j=ny*MW+nx;if(lab[j]<0&&PASS_V[terr[j]]){lab[j]=n;q.push(j)}}}sz.push(k);n++}return{lab,sz}};
 const carve=(s,t)=>{const dist=new Float32Array(NT).fill(1e9),from=new Int32Array(NT).fill(-1),H=[];const push=(d,i)=>{H.push([d,i]);let k=H.length-1;while(k>0){const p=(k-1)>>1;if(H[p][0]<=H[k][0])break;[H[p],H[k]]=[H[k],H[p]];k=p}};
  const pop=()=>{const top=H[0],l=H.pop();if(H.length){H[0]=l;let k=0;for(;;){const a=2*k+1,b=a+1;let m=k;if(a<H.length&&H[a][0]<H[m][0])m=a;if(b<H.length&&H[b][0]<H[m][0])m=b;if(m===k)break;[H[m],H[k]]=[H[k],H[m]];k=m}}return top};
  dist[s]=0;push(0,s);while(H.length){const[d,v]=pop();if(v===t)break;if(d>dist[v])continue;const x=v%MW,y=(v/MW)|0;for(const[dx,dy]of N4){const nx=x+dx,ny=y+dy;if(nx<1||ny<1||nx>NN-1||ny>NN-1)continue;const j=ny*MW+nx,tt=terr[j];if(WET[tt]&&tt!==5)continue;const w=PASS_V[tt]?1:9,nd=d+w;if(nd<dist[j]){dist[j]=nd;from[j]=v;push(nd,j)}}}
  if(dist[t]>=1e9)return false;let v=t,n=0;while(v!==s&&v>=0){const x=v%MW,y=(v/MW)|0;for(const[ox,oy]of[[0,0],[1,0],[0,1]]){const xx=x+ox,yy=y+oy,j=yy*MW+xx;if(xx<=NN&&yy<=NN&&!PASS_V[terr[j]]&&!WET[terr[j]]&&!hgt[j]){setT(xx,yy,0);n++}}v=from[v]}return n>0};
 const brC=()=>bridges.map(B=>[(B.x0+B.x1)/2,(B.y0+B.y1)/2]);
 const findCross=(okA,okB,maxL,sp)=>{const out=[],bc=brC();
  for(let i=0;i<NT;i++){if(!okA(i)||hgt[i])continue;const x=i%MW,y=(i/MW)|0;
   for(const[dx,dy]of N4){let L=0,xx=x+dx,yy=y+dy;while(wetAt(xx,yy)&&L<=maxL){L++;xx+=dx;yy+=dy}if(L<2||L>maxL||xx<0||yy<0||xx>NN||yy>NN)continue;const j=yy*MW+xx;if(!PASS_V[terr[j]]||!okB(j)||hgt[j])continue;
    const px=dy?1:0,py=dx?1:0;let ok=x+px<=NN&&y+py<=NN;for(let k=1;k<=3&&ok;k++)for(const[ex,ey]of[[xx+dx*(k-1),yy+dy*(k-1)],[x-dx*k,y-dy*k]])for(const s of[0,1]){const qx=ex+px*s,qy=ey+py*s;if(qx<1||qy<1||qx>NN-1||qy>NN-1||WET[terr[qy*MW+qx]]){ok=false;break}}
    if(!ok||nearBase(x,y,13)||nearBase(xx,yy,13))continue;const cx=(x+xx)/2,cy=(y+yy)/2;if(bc.some(b=>hyp(b[0]-cx,b[1]-cy)<sp))continue;
    out.push({L,ax:dx?0:1,v0:dx?y:x,uc:dx?Math.min(x,xx)+1:Math.min(y,yy)+1,i,j,cx,cy})}}
  return out.sort((a,b)=>a.L-b.L)};
 const e0=EX[0][1]*MW+EX[0][0];
 const skipC=new Set();
 for(let it=0;it<(rec.custom&&!(rec.auto||{}).connect?0:30);it++){const{lab,sz}=label(),m=lab[e0];
  let tg=EX.slice(1).map(e=>e[1]*MW+e[0]).find(j=>lab[j]!==m);
  if(tg===undefined){for(let j=0;j<NT;j++){const L=lab[j];if(L>=0&&L!==m&&sz[L]>=60&&!skipC.has(j)){tg=j;break}}if(tg===undefined)break;
   if(carve(e0,tg))continue;if(!rec.isl){for(let j=0;j<NT;j++)if(lab[j]===lab[tg])skipC.add(j);continue}}
  else if(carve(e0,tg))continue;
  const L0=lab[tg];let cs=findCross(i=>lab[i]===m,j=>lab[j]===L0,26,9);if(!cs.length)cs=findCross(i=>lab[i]===m,j=>lab[j]>=0&&lab[j]!==m,26,9);if(!cs.length)cs=findCross(i=>lab[i]===m,j=>lab[j]>=0&&lab[j]!==m,44,6);
  if(!cs.length||!mkBridge(cs[0].ax,cs[0].v0,cs[0].uc)){for(let j=0;j<NT;j++)if(lab[j]===L0)skipC.add(j)}}
 if(rec.extra){let n=0;const{lab}=label(),cs=findCross(i=>lab[i]>=0,j=>lab[j]>=0,22,16);
  for(const b of cs.slice(0,90)){if(n>=Math.ceil(rec.extra*2/IMG.length))break;if(brC().some(q=>hyp(q[0]-b.cx,q[1]-b.cy)<16))continue;
   const D_=distF(k=>k===b.i,k=>PASS_V[terr[k]]&&!hgt[k]);if(D_[b.j]<b.L*2.5+30)continue;if(mkBridge(b.ax,b.v0,b.uc))n++}}
 // roads from the base exit to the nearest bridge ends and the centre (mirrored for every side)
 blk=new Uint8Array(NT);for(let i=0;i<NT;i++)blk[i]=PASS_V[terr[i]]?0:1;
 const reachF=()=>distF(k=>k===e0,k=>!blk[k]);
 let rd=reachF();const snap=(x,y)=>{x=Math.round(clamp(x,1,NN-1));y=Math.round(clamp(y,1,NN-1));for(let r=0;r<14;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const xx=x+dx,yy=y+dy;if(xx<1||yy<1||xx>NN-1||yy>NN-1)continue;const i=yy*MW+xx;if(rd[i]<999&&!hgt[i]&&terr[i]!==5)return[xx,yy]}return null};
 const ends=[];for(const B of bridges){if(B.ax===0)ends.push([B.x0-4,B.y0],[B.x1+4,B.y0]);else ends.push([B.x0,B.y0-4],[B.x0,B.y1+4])}
 let tg=ends.map(p=>snap(p[0],p[1])).filter(Boolean).map(p=>[p,rd[p[1]*MW+p[0]]]).filter(q=>q[1]<160).sort((a,b)=>a[1]-b[1]).slice(0,3).map(q=>q[0]);
 const cp=snap(NN/2,NN/2);if(cp)tg.push(cp);if(!bridges.length)for(const p of[[24,66],[62,104]].map(q=>[Math.round(q[0]*NN/127),Math.round(q[1]*NN/127)])){const s=snap(...p);if(s)tg.push(s)}
 if(rec.custom&&!(rec.auto||{}).roads)tg.length=0;const RS=new Uint8Array(NT);RS[e0]=1;
 for(const[tx,ty]of tg){const r=astar(tx,ty,P_EX[0],P_EX[1],blk);if(!r.ok)continue;const pts=[[tx,ty]];
  for(const cc of r.p){const x=cc%MW,y=(cc/MW)|0;pts.push([x,y]);let hit=-1;for(let a=-1;a<=1&&hit<0;a++)for(let b=-1;b<=1;b++){const xx=x+b,yy=y+a;if(xx>=0&&yy>=0&&xx<=NN&&yy<=NN&&RS[yy*MW+xx]){hit=yy*MW+xx;break}}
   if(hit>=0&&pts.length>3){if(hit!==cc)pts.push([hit%MW,(hit/MW)|0]);break}}
  for(const q of pts){const i=q[1]*MW+q[0];RS[i]=1;if(terr[i]<=1)setT(q[0],q[1],7)}
  for(const im of IMG)roads.push(pts.map(q=>im.f(q[0],q[1])))}
 for(const P of avn)for(const im of IMG)roads.push(P.map(q=>im.f(clamp(Math.round(q[0]),0,NN),clamp(Math.round(q[1]),0,NN))));
 // drop pockets cut off from the main land network
 for(let i=0;i<NT;i++)blk[i]=PASS_V[terr[i]]?0:1;rd=reachF();
 if(!rec.custom||(rec.auto||{}).forest)for(let i=0;i<NT;i++)if(rd[i]>=999&&PASS_V[terr[i]]&&terr[i]!==5&&!hgt[i])terr[i]=6;
 // sea mask (big water bodies), distance fields
 seaM=new Uint8Array(NT);{const seen_=new Uint8Array(NT);for(let s=0;s<NT;s++){if(seen_[s]||!WET[terr[s]])continue;const q=[s];seen_[s]=1;for(let h=0;h<q.length;h++){const v=q[h],x=v%MW,y=(v/MW)|0;for(const[dx,dy]of N4){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>NN||ny>NN)continue;const j=ny*MW+nx;if(!seen_[j]&&WET[terr[j]]){seen_[j]=1;q.push(j)}}}if(q.length>=200)for(const v of q)seaM[v]=1}}
 seaD=distF(i=>seaM[i],()=>true);landD=distF(i=>!WET[terr[i]],n=>WET[terr[n]]);
 navOK=new Uint8Array(NT);let nn=0;for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x;if(!seaM[i])continue;let w=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>NN||yy>NN||WET[terr[yy*MW+xx]])w++}const ok=w>=5?1:0;navOK[i]=ok;nn+=ok}
 HAS_SEA=nn>150;
 // supply piles (one side's share, copied to every side)
 const K_=NN/127,PC0=rec.pc||(IMG.length===4?[[17,122,14000],[4,104,14000],[26,98,18000],[12,86,20000],[30,76,22000],[44,108,20000],[46,90,22000],[56,72,26000]]:[[17,122,14000],[4,104,14000],[26,98,18000],[12,86,20000],[30,76,22000],[16,58,22000],[44,52,24000],[6,30,26000],[30,16,26000],[54,30,22000]]),PC=K_>1&&!rec.custom?PC0.map(([x,y,a],i)=>i<2?[x,NN-(127-y),a]:[Math.round(x*K_),Math.round(NN-(127-y)*K_),a]).concat(K_>1.5?[[Math.round(NN*.22),Math.round(NN*.5),26000],[Math.round(NN*.45),Math.round(NN*.66),26000],[Math.round(NN*.12),Math.round(NN*.3),24000]]:[[Math.round(NN*.3),Math.round(NN*.55),24000]]):PC0;
 const used=new Set();mapPiles=[];
 for(const[px,py,amt]of PC.concat(rec.piles||[])){let got=null;
  for(let r=0;r<20&&!got;r++)for(let dy=-r;dy<=r&&!got;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=px+dx,y=py+dy;if(x<2||y<2||x>NN-2||y>NN-2)continue;const i=y*MW+x;
   if((rd[i]>=999&&!rec.custom)||terr[i]>1||hgt[i]>0||used.has(i)||nearBase(x,y,6)||LV[i]%1||LV[i-MW-1]!==LV[i]||LV[i+MW+1]!==LV[i]||LV[i-MW+1]!==LV[i]||LV[i+MW-1]!==LV[i])continue;let n=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(PASS_V[terr[(y+a)*MW+x+b]])n++;if(n<9)continue;got=[x,y];break}
  if(!got)continue;for(const im of rec.custom?IMG.slice(0,1):IMG){const m=im.f(got[0],got[1]),k=m[1]*MW+m[0];if(used.has(k))continue;used.add(k);mapPiles.push([m[0],m[1],amt])}}
 genScenery(rec,rd,nearBase);if(!rec.custom)hillsBuiltin(rec,BC,RS0);rhFinish();computeVH()}
function groundH(x,y){return bridgeH(x,y)+GH(x,y)}
// where a ground unit stands, from its position now: the stored e.gh is only refreshed while the unit walks, so it goes
// stale when a unit is pushed, unstuck, unloaded or spawned. Amphibious vehicles afloat keep their water line (gh<0).
const surfH=e=>e.d&&e.d.amph&&(e.gh||0)<0?e.gh:groundH(e.x,e.y);
function bridgeH(x,y){const tx=tile(x),ty=tile(y),i=ty*MW+tx,h0=hgt[i];if(MBD.size){const P=MBD.get(i);if(P)return mbH(P,x,y)}
 if(hax[i]===2){const t=y/TS-.5-ty,j=t>=0?(ty<NN?i+MW:i):(ty>0?i-MW:i),hn=hax[j]===1||hax[j]===3?h0:hgt[j];return h0+(hn-h0)*Math.min(Math.abs(t),1)}
 const t=x/TS-.5-tx,j=t>=0?(tx<NN?i+1:i):(tx>0?i-1:i),hn=hax[j]===2||hax[j]===3?h0:hgt[j];return h0+(hn-h0)*Math.min(Math.abs(t),1)}
function paintTerrain(){const c=terrC.getContext('2d'),m=miniT.getContext('2d');c.setTransform(1,0,0,1,0,0);
 const base=TH.g,mc=TH.mc,colOf=i=>{const t=terr[i];let b=base[t]||base[0];
  if(WET[t]){const k=clamp(landD[i]/5,0,1),S_=TH.sh,P_=TH.dp;b=[S_[0]+(P_[0]-S_[0])*k,S_[1]+(P_[1]-S_[1])*k,S_[2]+(P_[2]-S_[2])*k]}else if(seaD[i]<=1&&t!==3&&t!==7&&t!==8)b=TH.beach;
  const sf=SURF[i];if(sf&&(t===0||t===1)&&!(seaD[i]<=1)){const q=SURFC[sf];b=[b[0]*.3+q[0]*.7,b[1]*.3+q[1]*.7,b[2]*.3+q[2]*.7]}return b};
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x,t=terr[i],sf=SURF[i],b=colOf(i);
  m.fillStyle=t===5?mc[5]:WET[t]?mc[seaM[i]?4:2]:(seaD[i]<=1&&t<2)?TH.bmc:(sf&&t<2)?`rgb(${b[0]|0},${b[1]|0},${b[2]|0})`:mc[t];m.fillRect(x,y,1,1);if(LV[i]>=1&&t!==9){m.fillStyle='rgba(255,246,220,'+(.13*Math.floor(LV[i]))+')';m.fillRect(x,y,1,1)}}
 /* v9.2: base colour drawn with a ragged natural warp (16a-ground.js), plus the surface-pattern weight maps */
 gdWarp();gdColour(c,colOf,i=>1+.085*Math.floor(LV[i]));gdWeights();c.setTransform(TSC,0,0,TSC,0,0);
 for(let i=0;i<2600;i++){const x=Math.random()*WORLD,y=Math.random()*WORLD;if(WET[terr[tile(y)*MW+tile(x)]])continue;const r=40+Math.random()*110,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,TH.spk[Math.random()<.5?0:1]);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
 paintSurf(c);
 const cuR=MAPS[CFG.map]&&MAPS[CFG.map].custom;
 const TPV=new Set(),TST=new Set();
 for(let i=0;i<NT;i++){if(terr[i]!==8&&!(terr[i]===7&&!hgt[i]))continue;if(terr[i]===7&&cuR)continue;if(terr[i]===7){const tx=i%MW,ty=(i/MW)|0;let town=false;for(let dy=-1;dy<=1&&!town;dy++)for(let dx=-1;dx<=1;dx++){const xx=tx+dx,yy=ty+dy;if(xx>=0&&yy>=0&&xx<MW&&yy<MH&&terr[yy*MW+xx]===8){town=true;break}}if(!town)continue}const x=(i%MW)*TS,y=((i/MW)|0)*TS;if(terr[i]===8&&isCountry(i)){const g=c.createRadialGradient(x+TS/2,y+TS/2,4,x+TS/2,y+TS/2,TS*.78);g.addColorStop(0,'rgba(112,92,64,.7)');g.addColorStop(.7,'rgba(112,92,64,.4)');g.addColorStop(1,'rgba(112,92,64,0)');c.fillStyle=g;c.fillRect(x-10,y-10,TS+20,TS+20);continue}(terr[i]===8?TPV:TST).add(i)}
 /* v9.2: paved town blocks, town streets and editor roads as smooth rounded shapes, not one square per tile */
 gdRoadNet(c,i=>TPV.has(i),[['rgb(96,94,90)',.3,.85]]);gdRoadNet(c,i=>TST.has(i),[['rgb(70,70,68)',.36,.6]]);
 if(cuR)gdRoadNet(c,i=>terr[i]===7&&!hgt[i]);
 paintCliffs(c);
 const chaikin=p=>{let a=p.map(q=>[(q[0]+.5)*TS,(q[1]+.5)*TS]);for(let it=0;it<3;it++){const o=[a[0]];for(let k=0;k<a.length-1;k++){const A=a[k],Bq=a[k+1];o.push([A[0]*.75+Bq[0]*.25,A[1]*.75+Bq[1]*.25],[A[0]*.25+Bq[0]*.75,A[1]*.25+Bq[1]*.75])}o.push(a[a.length-1]);a=o}return a};
 c.lineCap=c.lineJoin='round';
 for(const r of gdJoinRoads(roads.map(r=>r.slice()))){const p=chaikin(r);const line=()=>{c.beginPath();p.forEach((q,k)=>k?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]))};
  line();c.strokeStyle='rgba(120,108,80,.55)';c.lineWidth=34;c.stroke();line();c.strokeStyle='#45464a';c.lineWidth=26;c.stroke();line();c.strokeStyle='rgba(225,200,96,.8)';c.lineWidth=2;c.setLineDash([16,16]);c.stroke();c.setLineDash([])}
 c.setTransform(1,0,0,1,0,0)}
/* Android may discard 2D canvas memory while the game sits paused/backgrounded: detect a wiped terrain and repaint it */
function terrLost(){try{const a=terrC.getContext('2d').getImageData(1024,1024,1,1).data,b=miniT.getContext('2d').getImageData(MW>>1,MH>>1,1,1).data;return a[3]===0||b[3]===0}catch(_){return false}}
function repaintTerrain(force){if(!world||(!force&&!terrLost()))return false;paintTerrain();paintTrench();groundTex.needsUpdate=true;return true}
for(const C_ of[terrC,miniT])C_.addEventListener('contextrestored',()=>repaintTerrain(true));
let terrChk=0;
const BFL=[];
function borderFlash(x,y){const add=(sd,a)=>{a=clamp(a,0,WORLD);const f=BFL.find(q=>q.sd===sd&&Math.abs(q.a-a)<120);if(f){f.t=1.8;f.a=a}else BFL.push({sd,a,t:1.8})};
 if(x<24)add(0,y);if(x>WORLD-24)add(1,y);if(y<24)add(2,x);if(y>WORLD-24)add(3,x)}
function drawBorder(dt){for(let i=BFL.length-1;i>=0;i--){const f=BFL[i];f.t-=dt;if(f.t<=0){BFL.splice(i,1);continue}const A=Math.min(1,(1.8-f.t)/.15)*Math.min(1,f.t/.5),L=200,N=16;
  const P=k=>{const a=f.a+(k/N-.5)*2*L;return f.sd<2?[f.sd?WORLD:0,a]:[a,f.sd===3?WORLD:0]};
  for(let k=0;k<N;k++){const[x0,y0]=P(k),[x1,y1]=P(k+1),S=segS(x0,y0,x1,y1,2);if(!S)continue;const m=1-Math.abs((k+.5)/N-.5)*2;hx.globalAlpha=A*Math.pow(m,.7);
   hx.strokeStyle='rgba(120,210,255,.55)';hx.lineWidth=7;hx.beginPath();hx.moveTo(S[0].x,S[0].y);hx.lineTo(S[1].x,S[1].y);hx.stroke();hx.strokeStyle='#e8f8ff';hx.lineWidth=2;hx.stroke()}
  hx.globalAlpha=1}}
let edgeChk=0;function edgeScan(){for(const u of sel){if(u.dead||u.b||!u.mv)continue;const o=u.ord,tx=o&&o.x!==undefined?o.x:u.x,ty=o&&o.y!==undefined?o.y:u.y;const near=u.x<20||u.y<20||u.x>WORLD-20||u.y>WORLD-20,aim=tx<34||ty<34||tx>WORLD-34||ty>WORLD-34;if(near&&aim&&(u.bfT||0)<time){u.bfT=time+2.5;borderFlash(u.x,u.y)}}}
const labC=new Map();
function getLab(B){let L=labC.get(B);if(L)return L;L=new Int32Array(NT).fill(-1);let n=0;for(let s0=0;s0<NT;s0++){if(B[s0]||L[s0]>=0)continue;const q=[s0];L[s0]=n;while(q.length){const v=q.pop(),x=v%MW,y=(v/MW)|0;for(let k=0;k<8;k++){const d=DIRS[k],nx=x+d[0],ny=y+d[1];if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const j=ny*MW+nx;if(B[j]||L[j]>=0)continue;if(k>3&&(B[y*MW+nx]||B[ny*MW+x]))continue;L[j]=n;q.push(j)}}n++}labC.set(B,L);return L}
function rebuildBlock(){labC.clear();blkMB();blk=new Uint8Array(NT);blkI=new Uint8Array(NT);blkA=new Uint8Array(NT);blkN=new Uint8Array(NT);
 for(let i=0;i<NT;i++){const t=terr[i];blk[i]=PASS_V[t]?0:1;blkI[i]=PASS_I[t]?0:1;blkA[i]=PASS_A[t]?0:1;blkN[i]=navOK[i]?0:1}
 for(const e of ents){if(e.dead)continue;if(e.b){for(let y=0;y<e.d.h;y++)for(let x=0;x<e.d.w;x++){const j=(e.ty+y)*MW+e.tx+x;blk[j]=blkI[j]=blkA[j]=blkN[j]=1}}else if(e.pile){const j=tile(e.y)*MW+tile(e.x);blk[j]=blkI[j]=blkA[j]=1}}
 for(const i of MBT)blkN[i]=1;
 blockDirty=false}
const MBT=new Set(),MBS=[],MB_MAX=8,MB_DG=6/* a diagonal bridge has the same four sections: 6 tiles corner to corner */;function blkMB(){}
const blkOf=u=>u.d.air?null:u.d.nav?blkN:u.d.amph?blkA:u.d.arm==='inf'||u.d.leg?blkI:blk;

