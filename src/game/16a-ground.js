/* ---------- ground detail (v9.2): sharp surface patterns per ground type, ragged natural edges between types ----------
   Looks only, never read by the simulation (Math.random is fine here).
   - GDA / GDB: two 256px seamless RGBA textures, each channel a grey surface pattern:
       GDA = grass, soil, sand, rock    GDB = gravel, snow, mud, (a) large-scale variation noise
   - GWA / GWB: weight maps (3 texels per tile) saying how much of each pattern shows where. They are built with the
     same warp as the colour pass in paintTerrain, so colour edges and pattern edges line up and are ragged, not tiled.
   The map layout stays mirrored for fairness; the warp and variation noise are not, so the sides no longer look like
   kaleidoscope copies. */
const GD_S=256;
function gdNoise(S,per,oct){/* tileable value noise, S px, per cells per side, oct octaves -> Float32Array 0..1 */
 const out=new Float32Array(S*S);let amp=1,tot=0;
 for(let o=0;o<oct;o++){const P=per<<o,g=new Float32Array(P*P);for(let i=0;i<g.length;i++)g[i]=Math.random();
  for(let y=0;y<S;y++){const fy=y/S*P,iy=fy|0,ty=fy-iy,sy=ty*ty*(3-2*ty),y0=iy%P,y1=(iy+1)%P;
   for(let x=0;x<S;x++){const fx=x/S*P,ix=fx|0,tx=fx-ix,sx=tx*tx*(3-2*tx),x0=ix%P,x1=(ix+1)%P;
    const a=g[y0*P+x0]+(g[y0*P+x1]-g[y0*P+x0])*sx,b=g[y1*P+x0]+(g[y1*P+x1]-g[y1*P+x0])*sx;out[y*S+x]+=(a+(b-a)*sy)*amp}}
  tot+=amp;amp*=.5}
 for(let i=0;i<out.length;i++)out[i]/=tot;return out}
function gdCanvas(S,draw){/* draw marks with wrap-around so the result tiles; returns grey Float32Array 0..1.
   draw(ctx, put) calls put(x,y,f): f is drawn at (x,y), and again across the edge when it is near one */
 const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.fillStyle='rgb(128,128,128)';x.fillRect(0,0,S,S);
 const put=(px,py,f)=>{const E=10,ox=px<E?[0,S]:px>S-E?[0,-S]:[0],oy=py<E?[0,S]:py>S-E?[0,-S]:[0];for(const a of ox)for(const b of oy)f(x,px+a,py+b)};draw(x,put);
 const d=x.getImageData(0,0,S,S).data,o=new Float32Array(S*S);for(let i=0;i<o.length;i++)o[i]=d[i*4]/255;return o}
function gdWorley(S,n){/* tileable cell pattern on an n x n jittered grid: distance to the cell border (0 at cracks) */
 const P=new Float32Array(n*n*2),cs=S/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){P[(j*n+i)*2]=(i+.15+Math.random()*.7)*cs;P[(j*n+i)*2+1]=(j+.15+Math.random()*.7)*cs}
 const o=new Float32Array(S*S);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const ci=Math.floor(x/cs),cj=Math.floor(y/cs);let d1=1e9,d2=1e9;
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){let ii=ci+a,jj=cj+b,ox=0,oy=0;if(ii<0){ii+=n;ox=-S}else if(ii>=n){ii-=n;ox=S}if(jj<0){jj+=n;oy=-S}else if(jj>=n){jj-=n;oy=S}
   const k=(jj*n+ii)*2,dx=P[k]+ox-x,dy=P[k+1]+oy-y,d=dx*dx+dy*dy;if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}
  o[y*S+x]=Math.sqrt(d2)-Math.sqrt(d1)}
 return o}
function gdPatterns(){const S=GD_S,R=Math.random,n1=gdNoise(S,8,4),n2=gdNoise(S,16,3),n3=gdNoise(S,4,3),n4=gdNoise(S,32,2);
 const grass=gdCanvas(S,(c,put)=>{for(let i=0;i<2600;i++){const k=3+R()*5|0,dk=R()<.55,col=dk?`rgba(0,0,0,${.18+R()*.22})`:`rgba(255,255,255,${.14+R()*.2})`,lw=.8+R()*.7,L=[];
  for(let j=0;j<k;j++){const a=-PI/2+(R()-.5)*2.2,l=2+R()*4.5;L.push(Math.cos(a)*l,Math.sin(a)*l)}
  put(R()*S,R()*S,(c,px,py)=>{c.strokeStyle=col;c.lineWidth=lw;c.beginPath();for(let j=0;j<L.length;j+=2){c.moveTo(px,py);c.lineTo(px+L[j],py+L[j+1])}c.stroke()})}});
 const soil=gdCanvas(S,(c,put)=>{for(let i=0;i<520;i++){const r=1.2+R()*R()*5,a=R()*PI,a1=.16+R()*.2,a2=.12+R()*.18;
  put(R()*S,R()*S,(c,px,py)=>{c.fillStyle=`rgba(0,0,0,${a1})`;c.beginPath();c.ellipse(px,py+.6,r,r*.7,a,0,TAU);c.fill();c.fillStyle=`rgba(255,255,255,${a2})`;c.beginPath();c.ellipse(px-.4,py-.5,r*.75,r*.5,a,0,TAU);c.fill()})}
  for(let i=0;i<160;i++){const L=[];let qx=0,qy=0;for(let j=0;j<3;j++){qx+=(R()-.5)*12;qy+=(R()-.5)*12;L.push(qx,qy)}
   put(R()*S,R()*S,(c,px,py)=>{c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=.8;c.beginPath();c.moveTo(px,py);for(let j=0;j<L.length;j+=2)c.lineTo(px+L[j],py+L[j+1]);c.stroke()})}});
 const gravel=gdCanvas(S,(c,put)=>{for(let i=0;i<2400;i++){const r=.9+R()*2.1,a=R()*PI,a1=.22+R()*.2,v=R()<.5?255:200,a2=.2+R()*.25;
  put(R()*S,R()*S,(c,px,py)=>{c.fillStyle=`rgba(0,0,0,${a1})`;c.beginPath();c.ellipse(px+.5,py+.6,r,r*.8,a,0,TAU);c.fill();c.fillStyle=`rgba(${v},${v},${v},${a2})`;c.beginPath();c.ellipse(px,py,r*.85,r*.65,a,0,TAU);c.fill()})}});
 const W_=gdWorley(S,5),A=new Uint8Array(S*S*4),B=new Uint8Array(S*S*4),cl=v=>v<0?0:v>255?255:v|0;
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,j=i*4;
  const sand=.5+.22*Math.sin((y/S*20+n1[i]*2.4+n3[i]*1.5)*TAU)+.16*(n4[i]-.5)+.1*(R()-.5);
  const rock=.62*Math.min(1,W_[i]/5)+.38*n2[i]+.12*(n4[i]-.5)-.08;
  const snow=.5+.3*(n1[i]-.5)+.12*(n2[i]-.5)+(R()<.004?.35:0);
  const mud=.5+.4*(n1[i]-.5)-(n2[i]>.62?.18:0)+.1*(n4[i]-.5);
  A[j]=cl(128+(grass[i]-.5)*255*1.25+(n2[i]-.5)*60);A[j+1]=cl(128+(soil[i]-.5)*255+(n1[i]-.5)*90);A[j+2]=cl(sand*255);A[j+3]=cl(rock*255);
  B[j]=cl(128+(gravel[i]-.5)*255*1.1);B[j+1]=cl(snow*255);B[j+2]=cl(mud*255);B[j+3]=cl(n3[i]*255)}
 const mk=d=>{const t=new T3.DataTexture(d,S,S,T3.RGBAFormat);t.wrapS=t.wrapT=T3.RepeatWrapping;t.magFilter=T3.LinearFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(8,REN.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t};
 return[mk(A),mk(B)]}
const[GDA,GDB]=gdPatterns();
/* weight maps: 3 texels per tile */
const GWR=MW*3,GWAd=new Uint8Array(GWR*GWR*4),GWBd=new Uint8Array(GWR*GWR*4);
const gwTex=d=>{const t=new T3.DataTexture(d,GWR,GWR,T3.RGBAFormat);t.magFilter=t.minFilter=T3.LinearFilter;t.wrapS=t.wrapT=T3.ClampToEdgeWrapping;t.needsUpdate=true;return t};
const GWA=gwTex(GWAd),GWB=gwTex(GWBd);
/* warp field shared by the colour pass and the weight maps: smooth noise, 2 samples per tile, offsets in tiles */
let GWX=null,GWY=null;const GWN=2*MW+2;
function gdWarp(){const S=GWN,a=gdField(S,11,2),b=gdField(S,11,2),c=gdField(S,3,2),d=gdField(S,3,2);GWX=new Float32Array(S*S);GWY=new Float32Array(S*S);for(let i=0;i<S*S;i++){GWX[i]=(a[i]-.5)*2.1+(c[i]-.5)*.7;GWY[i]=(b[i]-.5)*2.1+(d[i]-.5)*.7}}
function gdField(S,cell,oct){/* non-tiling value noise over an S x S grid (cell = grid points per noise cell) */
 const o=new Float32Array(S*S);let amp=1,tot=0,c=cell;
 for(let k=0;k<oct;k++){const P=Math.ceil(S/c)+2,g=new Float32Array(P*P);for(let i=0;i<g.length;i++)g[i]=Math.random();
  for(let y=0;y<S;y++){const fy=y/c,iy=fy|0,ty=fy-iy,sy=ty*ty*(3-2*ty);for(let x=0;x<S;x++){const fx=x/c,ix=fx|0,tx=fx-ix,sx=tx*tx*(3-2*tx),p=iy*P+ix;
   const u=g[p]+(g[p+1]-g[p])*sx,v=g[p+P]+(g[p+P+1]-g[p+P])*sx;o[y*S+x]+=(u+(v-u)*sy)*amp}}
  tot+=amp;amp*=.5;c=Math.max(1,c/2.2)}
 for(let i=0;i<o.length;i++)o[i]/=tot;
 let lo=1,hi=0;for(const v of o){if(v<lo)lo=v;if(v>hi)hi=v}const r=hi-lo||1;for(let i=0;i<o.length;i++)o[i]=(o[i]-lo)/r;return o}
let gWX=0,gWY=0;const gdW=(fx,fy)=>{/* fx,fy in tiles -> warp offset in gWX,gWY */const gx=clamp(fx*2,0,GWN-1.001),gy=clamp(fy*2,0,GWN-1.001),ix=gx|0,iy=gy|0,ax=gx-ix,ay=gy-iy,i=iy*GWN+ix,a=(1-ax)*(1-ay),b=ax*(1-ay),c=(1-ax)*ay,d=ax*ay;
 gWX=GWX[i]*a+GWX[i+1]*b+GWX[i+GWN]*c+GWX[i+GWN+1]*d;gWY=GWY[i]*a+GWY[i+1]*b+GWY[i+GWN]*c+GWY[i+GWN+1]*d};
/* which surface patterns show on a tile: [grass,soil,sand,rock, gravel,snow,mud]; the rest of 1 = no pattern */
function gdMix(i){const t=terr[i],sf=SURF[i],th=SCEN_TH,arc=th==='arctic',dry=th==='desert'||th==='canyon';
 if(WET[t])return[0,0,t===4?.6:.2,0,0,0,t===4?0:.5];
 if(t===3||t===9)return arc?[0,0,0,.7,0,.25,0]:[0,0,0,.95,0,0,0];
 if(t===7||t===8)return[0,0,0,0,.35,arc?.2:0,0];
 if(t===10)return[0,.6,0,0,0,0,.3];
 if(seaD&&seaD[i]<=1&&t!==3&&t!==7&&t!==8)return arc?[0,0,.3,0,.2,.4,0]:[0,0,.9,0,.1,0,0];
 if(sf&&(t===0||t===1)){const S_=[null,[0,.9,0,0,.1,0,0],[0,.1,.9,0,0,0,0],[0,.2,0,0,0,0,.8],[0,0,0,0,1,0,0],[.55,.45,0,0,0,0,0],[.9,.1,0,0,0,0,0],[.6,.4,0,0,0,0,0],[.5,.5,0,0,0,0,0],[0,.9,0,0,0,0,.1]][sf];if(S_)return arc?S_.map((v,k)=>k===5?v+.5:v*.5):S_}
 if(arc)return t===1?[.15,.1,0,0,0,.75,0]:[0,.1,0,0,.05,.85,0];
 if(dry)return t===1?[.3,.3,.4,0,0,0,0]:[0,.25,.75,0,0,0,0];
 if(t===6)return[.6,.4,0,0,0,0,0];
 if(t===1)return[.7,.3,0,0,0,0,0];
 return th==='urban'?[.25,.55,0,0,.2,0,0]:th==='jungle'||th==='tropical'||th==='marsh'?[.55,.45,0,0,0,0,0]:[.35,.65,0,0,0,0,0]}
/* natural region edges: every pixel looks at the 4x4 tiles around its (warped) position with smooth B-spline weights,
   adds them up per ground kind and takes the strongest kind. Corners come out rounded and edges follow the warp,
   instead of tile squares or blurry octagons. KIND[i] = ground kind of tile i, cb(win,taps,tw) gets the winner tile
   (any tile of the winning kind) plus the 16 taps and weights for a soft mix. */
const gdB3=(t,o)=>{const u=1-t,t2=t*t,t3=t2*t;o[0]=u*u*u/6;o[1]=(3*t3-6*t2+4)/6;o[2]=(-3*t3+3*t2+3*t+1)/6;o[3]=t3/6},GBX=new Float32Array(4),GBY=new Float32Array(4);
const GT=new Int32Array(16),GWt=new Float32Array(16),GK=new Int32Array(16),GS=new Float32Array(16);
function gdTap(KIND,fx,fy){/* fills GT/GWt, returns tile index of the winning kind */
 const gx=fx-.5,gy=fy-.5,ix=Math.floor(gx),iy=Math.floor(gy),wx=GBX,wy=GBY;gdB3(gx-ix,wx);gdB3(gy-iy,wy);let n=0,k0=-1,same=true;
 for(let b=0;b<4;b++){const y=clamp(iy-1+b,0,MH-1);for(let a=0;a<4;a++){const x=clamp(ix-1+a,0,MW-1),t=y*MW+x;GT[n]=t;GWt[n]=wx[a]*wy[b];const k=KIND[t];if(k0<0)k0=k;else if(k!==k0)same=false;n++}}
 if(same)return GT[5];
 let m=0;for(let q=0;q<16;q++){const k=KIND[GT[q]];let j=0;while(j<m&&GK[j]!==k)j++;if(j===m){GK[m]=k;GS[m]=0;m++}GS[j]+=GWt[q]}
 let bj=0;for(let j=1;j<m;j++)if(GS[j]>GS[bj])bj=j;const kb=GK[bj];let bt=GT[5],bw=-1;for(let q=0;q<16;q++)if(KIND[GT[q]]===kb&&GWt[q]>bw){bw=GWt[q];bt=GT[q]}return bt}
function gdKinds(){const K=new Int32Array(NT);for(let i=0;i<NT;i++){const t=terr[i];K[i]=WET[t]?1000+(landD[i]<=1?1:2):(seaD[i]<=1&&t!==3&&t!==7&&t!==8?999:t*16+SURF[i]+256*Math.floor(LV[i]))}return K}
function gdInterior(K){/* 1 = every tile within 4 is the same kind, so no edge can reach pixels of this tile */
 const I=new Uint8Array(NT),H=new Uint8Array(NT);for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x,k=K[i];let ok=1;for(let d=-4;d<=4&&ok;d++){const xx=clamp(x+d,0,MW-1);if(K[y*MW+xx]!==k)ok=0}H[i]=ok}
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){let ok=1;for(let d=-4;d<=4&&ok;d++){const yy=clamp(y+d,0,MH-1);if(!H[yy*MW+x])ok=0}I[y*MW+x]=ok}return I}
function gdWeights(){const T=new Float32Array(NT*7);for(let i=0;i<NT;i++){const m=gdMix(i);for(let k=0;k<7;k++)T[i*7+k]=m[k]}
 const K=gdKinds(),IN=gdInterior(K),R=GWR,sc=MW/R,o=new Float32Array(7);
 for(let y=0;y<R;y++)for(let x=0;x<R;x++){const fx=(x+.5)*sc,fy=(y+.5)*sc,ti=Math.min(MH-1,fy|0)*MW+Math.min(MW-1,fx|0),p=(y*R+x)*4;
  if(IN[ti]){const b=ti*7;for(let k=0;k<4;k++)GWAd[p+k]=T[b+k]*255;for(let k=0;k<3;k++)GWBd[p+k]=T[b+4+k]*255;GWBd[p+3]=255;continue}
  gdW(fx,fy);const wt=gdTap(K,fx+gWX,fy+gWY);
  o.fill(0);for(let q=0;q<16;q++){const a=GT[q]*7,ww=GWt[q];for(let k=0;k<7;k++)o[k]+=T[a+k]*ww}
  const b=wt*7;for(let k=0;k<4;k++)GWAd[p+k]=(o[k]*.3+T[b+k]*.7)*255;for(let k=0;k<3;k++)GWBd[p+k]=(o[4+k]*.3+T[b+4+k]*.7)*255;GWBd[p+3]=255}
 GWA.needsUpdate=GWB.needsUpdate=true}
/* the base colour of the map, drawn at half the texture size (replaces the old 1-pixel-per-tile picture that was blown
   up into blurry octagons). Water keeps a plain smooth blend so the depth gradient stays even. */
function gdColour(c,colOf,lvOf){const CR=Math.min(terrC.width>>1,MW*6),img=new ImageData(CR,CR),D=img.data,sc=MW/CR,C=new Float32Array(NT*3),wet=new Uint8Array(NT),K=gdKinds(),IN=gdInterior(K);
 for(let i=0;i<NT;i++){const b=colOf(i),v=lvOf(i);C[i*3]=b[0]*v;C[i*3+1]=b[1]*v;C[i*3+2]=b[2]*v;wet[i]=WET[terr[i]]?1:0}
 const bw=TH.beach.map(v=>v*.72);for(let i=0;i<NT;i++)if(wet[i]&&landD[i]<=1&&terr[i]!==5){C[i*3]=bw[0];C[i*3+1]=bw[1];C[i*3+2]=bw[2]}
 const vN=gdField(GWN,3,3);
 /* v9.3 hillshade: slopes facing the sun (from the west) lighter, the far sides darker, so hills read from above */
 let SH=null;if(RHM){SH=new Float32Array(NV*NV);for(let vy=0;vy<NV;vy++)for(let vx=0;vx<NV;vx++){const a=RH[vy*NV+Math.max(0,vx-1)],b=RH[vy*NV+Math.min(NV-1,vx+1)],c=RH[Math.max(0,vy-1)*NV+vx],d=RH[Math.min(NV-1,vy+1)*NV+vx],gx=(b-a)/32,gy=(d-c)/32;SH[vy*NV+vx]=clamp(1+1.15*(.8*gx-.28*gy),.72,1.3)}}
 const shAt=(fx,fy)=>{if(!SH)return 1;const gx=clamp(fx*2,0,NV-1.001),gy=clamp(fy*2,0,NV-1.001),ix=gx|0,iy=gy|0,ax=gx-ix,ay=gy-iy,i=iy*NV+ix;return SH[i]*(1-ax)*(1-ay)+SH[i+1]*ax*(1-ay)+SH[i+NV]*(1-ax)*ay+SH[i+NV+1]*ax*ay};
 for(let y=0;y<CR;y++)for(let x=0;x<CR;x++){const fx=(x+.5)*sc,fy=(y+.5)*sc,ti=Math.min(MH-1,fy|0)*MW+Math.min(MW-1,fx|0),p=(y*CR+x)*4;
  const nx=clamp(fx*2,0,GWN-1.001),ny=clamp(fy*2,0,GWN-1.001),vb=(.93+.14*vN[(ny|0)*GWN+(nx|0)])*shAt(fx,fy);
  if(IN[ti]&&!wet[ti]){const b=ti*3;D[p]=C[b]*vb;D[p+1]=C[b+1]*vb;D[p+2]=C[b+2]*vb}
  else if(wet[ti]&&landD[ti]>1){const gx=clamp(fx-.5,0,MW-1.001),gy=clamp(fy-.5,0,MH-1.001),ix=gx|0,iy=gy|0,ax=gx-ix,ay=gy-iy,a=(iy*MW+ix)*3,b=a+3,cc=a+MW*3,d=cc+3;
   for(let k=0;k<3;k++)D[p+k]=((C[a+k]*(1-ax)+C[b+k]*ax)*(1-ay)+(C[cc+k]*(1-ax)+C[d+k]*ax)*ay)*vb}
  else{gdW(fx,fy);const wt=gdTap(K,fx+gWX,fy+gWY),b=wt*3;let r=0,g=0,bl=0;for(let q=0;q<16;q++){const a=GT[q]*3,ww=GWt[q];r+=C[a]*ww;g+=C[a+1]*ww;bl+=C[a+2]*ww}
   D[p]=(C[b]*.72+r*.28)*vb;D[p+1]=(C[b+1]*.72+g*.28)*vb;D[p+2]=(C[b+2]*.72+bl*.28)*vb}
  D[p+3]=255}
 const t=document.createElement('canvas');t.width=t.height=CR;t.getContext('2d').putImageData(img,0,0);c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(t,0,0,terrC.width,terrC.height);c.restore()}
/* roads painted in the editor, town streets and paved town blocks: the tiles are joined into a network of strokes,
   softened and cut at a threshold, so outlines come out smooth and rounded instead of one square per tile.
   P = list of [colour, threshold] from the outside in (lower threshold = wider). */
function gdRoadNet(c,isR,P){const K=8,segs=[];
 for(let i=0;i<NT;i++){if(!isR(i))continue;const x=i%MW,y=(i/MW)|0,r=(xx,yy)=>xx>=0&&yy>=0&&xx<MW&&yy<MH&&isR(yy*MW+xx);let n=0;
  for(const[dx,dy]of[[1,0],[0,1],[1,1],[-1,1]]){if(!r(x+dx,y+dy))continue;if(dx&&dy&&(r(x+dx,y)||r(x,y+dy)))continue;segs.push([x,y,x+dx,y+dy])}
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]])if(r(x+dx,y+dy))n++;if(!n)segs.push([x,y,x+.01,y])}
 if(!segs.length)return;
 /* work only inside the box around the network (towns are small) */
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of segs){x0=Math.min(x0,q[0],q[2]);y0=Math.min(y0,q[1],q[3]);x1=Math.max(x1,q[0],q[2]);y1=Math.max(y1,q[1],q[3])}
 x0=Math.max(0,Math.floor(x0)-2);y0=Math.max(0,Math.floor(y0)-2);x1=Math.min(MW,Math.ceil(x1)+3);y1=Math.min(MH,Math.ceil(y1)+3);
 const SW=(x1-x0)*K,SH=(y1-y0)*K;
 const M=document.createElement('canvas');M.width=SW;M.height=SH;const m=M.getContext('2d');m.fillStyle='#000';m.fillRect(0,0,SW,SH);m.strokeStyle='#fff';m.lineCap=m.lineJoin='round';m.lineWidth=K*.92;m.beginPath();
 for(const q of segs){m.moveTo((q[0]-x0+.5)*K,(q[1]-y0+.5)*K);m.lineTo((q[2]-x0+.5)*K,(q[3]-y0+.5)*K)}m.stroke();
 /* soften with a blur of about half a tile (two box passes each way) so the 1-tile steps of diagonal edges melt into
    smooth curves; plain JS, works on every browser */
 const src=m.getImageData(0,0,SW,SH),d=src.data,N=SW*SH,f=new Float32Array(N),t=new Float32Array(N),R=4,DV=1/(2*R+1);for(let p=0;p<N;p++)f[p]=d[p*4]/255;
 const boxH=(A,B)=>{for(let y=0;y<SH;y++){const o=y*SW;let acc=A[o]*(R+1);for(let k=1;k<=R;k++)acc+=A[o+Math.min(k,SW-1)];
   for(let k=0;k<SW;k++){B[o+k]=acc*DV;acc+=A[o+Math.min(k+R+1,SW-1)]-A[o+Math.max(k-R,0)]}}};
 const boxV=(A,B)=>{for(let x=0;x<SW;x++){let acc=A[x]*(R+1);for(let k=1;k<=R;k++)acc+=A[Math.min(k,SH-1)*SW+x];
   for(let k=0;k<SH;k++){B[k*SW+x]=acc*DV;acc+=A[Math.min(k+R+1,SH-1)*SW+x]-A[Math.max(k-R,0)*SW+x]}}};
 for(let it=0;it<2;it++){boxH(f,t);boxV(t,f)}
 const out=new ImageData(SW,SH),o=out.data,L=(P||[['rgb(120,108,80)',.2,.5],['rgb(69,70,74)',.42,1]]).map(q=>{const v=q[0].match(/\d+/g).map(Number);return[v[0],v[1],v[2],q[1],q[2]]});
 for(let p=0;p<N;p++){const v=f[p];if(v<.05)continue;let R_=0,G=0,B=0,A=0;
  for(const q of L){let a=clamp((v-q[3])/.1+.5,0,1);a=a*a*(3-2*a)*q[4];R_=R_*(1-a)+q[0]*a;G=G*(1-a)+q[1]*a;B=B*(1-a)+q[2]*a;A=A+(1-A)*a}
  if(A>0){o[p*4]=R_/A;o[p*4+1]=G/A;o[p*4+2]=B/A;o[p*4+3]=A*255}}
 m.putImageData(out,0,0);c.save();c.imageSmoothingEnabled=true;c.drawImage(M,0,0,SW,SH,x0*TS,y0*TS,(x1-x0)*TS,(y1-y0)*TS);c.restore()}
/* join road ends that stop a few tiles short of another road (the two mirrored halves of a road met with a gap) */
function gdJoinRoads(R){const E=[];R.forEach((r,k)=>{if(r.length>1){E.push([k,0]);E.push([k,r.length-1])}});const used=new Set();
 for(const a of E){if(used.has(a+''))continue;const pa=R[a[0]][a[1]];let best=null,bd=6.5;
  for(const b of E){if(b[0]===a[0]||used.has(b+''))continue;const pb=R[b[0]][b[1]],d=Math.hypot(pa[0]-pb[0],pa[1]-pb[1]);if(d<bd&&d>.01){bd=d;best=b}}
  if(best){const pb=R[best[0]][best[1]];if(a[1]===0)R[a[0]].unshift([pb[0],pb[1]]);else R[a[0]].push([pb[0],pb[1]]);used.add(a+'');used.add(best+'')}}
 return R}
