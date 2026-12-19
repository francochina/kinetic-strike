/* ---------- v9.3 hills: RH = smooth relief added to the ground height grid (same 2-per-tile grid as VH) ----------
   Built-in maps: gentle hills from fixed hash noise, identical for every side (averaged over the map's symmetry images,
   so it stays fair) and for every player (seeded by the match seed; no rnd() is used, so the rest of the map is unchanged).
   Custom maps: the heights painted in the Map Editor (M.h, one byte per tile corner, 40 = flat, 0.75 units per step).
   In play: hills count as high ground (lvlOf adds RH/LH, so hgB and upP scale with the real height difference),
   vehicles slow down going uphill (hillF), buildings need gentle ground (canPlace), and tiles too steep to climb are rock. */
let RH=null,RHM=0;
const RH_STEEP=16,RH_K=.75,RH_0=40;/* steep: corner-to-corner rise over one tile; editor byte -> units */
const RHat=(x,y)=>{if(!RHM)return 0;const fx=clamp(x/16,0,NG-.001),fy=clamp(y/16,0,NG-.001),ix=fx|0,iy=fy|0,ax=fx-ix,ay=fy-iy,i=iy*NV+ix;return RH[i]*(1-ax)*(1-ay)+RH[i+1]*ax*(1-ay)+RH[i+NV]*(1-ax)*ay+RH[i+NV+1]*ax*ay};
function rhHash(a,b,s){let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(s|0,-1640531535);h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function rhNoise(x,y,s){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),a=rhHash(ix,iy,s),b=rhHash(ix+1,iy,s),c=rhHash(ix,iy+1,s),d=rhHash(ix+1,iy+1,s);return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy}
/* distance (tiles) from every tile to the nearest tile where hills must stay flat */
function rhFree(){const D=new Float32Array(NT);for(let i=0;i<NT;i++){const t=terr[i];D[i]=WET[t]||t===5||t===8||t===9||hgt[i]||LV[i]!==0?0:99}
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x;if(x)D[i]=Math.min(D[i],D[i-1]+1);if(y)D[i]=Math.min(D[i],D[i-MW]+1);if(x&&y)D[i]=Math.min(D[i],D[i-MW-1]+1.4);if(y&&x<MW-1)D[i]=Math.min(D[i],D[i-MW+1]+1.4)}
 for(let y=MH-1;y>=0;y--)for(let x=MW-1;x>=0;x--){const i=y*MW+x;if(x<MW-1)D[i]=Math.min(D[i],D[i+1]+1);if(y<MH-1)D[i]=Math.min(D[i],D[i+MW]+1);if(x<MW-1&&y<MH-1)D[i]=Math.min(D[i],D[i+MW+1]+1.4);if(y<MH-1&&x)D[i]=Math.min(D[i],D[i+MW-1]+1.4)}
 return D}
const rhTiles=(vx,vy)=>{const xs=vx&1?[vx>>1]:[(vx>>1)-1,vx>>1],ys=vy&1?[vy>>1]:[(vy>>1)-1,vy>>1],o=[];for(const ty of ys)for(const tx of xs)if(tx>=0&&ty>=0&&tx<MW&&ty<MH)o.push(ty*MW+tx);return o};
function hillsBuiltin(rec,BC,seed){const AMP={arctic:1.15,canyon:1.1,jungle:1,temperate:1,marsh:.55,desert:.9,tropical:.8,urban:.45}[rec.th||'temperate'];const amp=(rec.hills===undefined?1:rec.hills)*(AMP===undefined?1:AMP);if(!amp)return;
 const D=rhFree(),s=seed|0;RH=new Float32Array(NV*NV);
 for(let vy=0;vy<NV;vy++)for(let vx=0;vx<NV;vx++){const u=vx/2-.5,v=vy/2-.5;let md=99;for(const i of rhTiles(vx,vy))md=Math.min(md,D[i]);
  const f1=clamp((md-1.5)/5,0,1);if(!f1)continue;let b=1e9;for(const c of BC)b=Math.min(b,hyp(u-c[0],v-c[1]));const f2=clamp((b-13)/7,0,1);if(!f2)continue;
  const f3=clamp(Math.min(u,v,NN-u,NN-v)/4,0,1);if(f3<=0)continue;
  let n=0;for(const im of IMG){const p=im.v(u,v);n+=rhNoise(p[0]/13,p[1]/13,s)*.68+rhNoise(p[0]/5.5+17,p[1]/5.5+5,s+1)*.32}n/=IMG.length;
  let h=clamp((n-.42)/.4,0,1);h=h*h*(3-2*h);RH[vy*NV+vx]=h*f1*f1*(3-2*f1)*f2*f3*40*amp}}
/* custom maps: corner heights from the editor, base circles levelled at the height the base sits on, steep tiles -> rock */
function hillsCustom(M,BC){if(typeof M.h!=='string'||!M.h)return;const C=MW+1,H=custDec(M.h,C*C);let any=false;for(let i=0;i<H.length;i++){if(!H[i])H[i]=RH_0;if(H[i]!==RH_0)any=true}if(!any)return;
 const ch=(x,y)=>(H[clamp(y,0,MH)*C+clamp(x,0,MW)]-RH_0)*RH_K;RH=new Float32Array(NV*NV);
 for(let vy=0;vy<NV;vy++)for(let vx=0;vx<NV;vx++){const x0=vx>>1,y0=vy>>1,x1=x0+(vx&1),y1=y0+(vy&1);RH[vy*NV+vx]=(ch(x0,y0)+ch(x1,y0)+ch(x0,y1)+ch(x1,y1))/4}
 for(const c of BC){const hb=ch(c[0],c[1]);for(let vy=0;vy<NV;vy++)for(let vx=0;vx<NV;vx++){const d=hyp(vx/2-.5-c[0],vy/2-.5-c[1]);if(d>=14)continue;const k=clamp((d-11.5)/2.5,0,1),j=vy*NV+vx;RH[j]=hb+(RH[j]-hb)*k}}
 for(let i=0;i<NT;i++){const t=terr[i];if(!(t===0||t===1||t===7))continue;const x=i%MW,y=(i/MW)|0;if(BC.some(c=>hyp(x-c[0],y-c[1])<12))continue;
  let lo=1e9,hi=-1e9;for(let vy=2*y;vy<=2*y+2;vy++)for(let vx=2*x;vx<=2*x+2;vx++){const h=RH[vy*NV+vx];if(h<lo)lo=h;if(h>hi)hi=h}if(hi-lo>RH_STEEP){terr[i]=3;SURF[i]=0}}}
function rhFinish(){RHM=0;if(!RH)return;for(let i=0;i<RH.length;i++){const a=Math.abs(RH[i]);if(a>RHM)RHM=a}if(RHM<.05){RH=null;RHM=0}}
/* speed factor for a ground unit moving along (dx,dy): slower uphill (vehicles much more than infantry), a little faster downhill */
const hillF=(u,dx,dy,ds)=>{if(!RHM||u.d.air||u.d.nav||ds<1)return 1;const k=10/ds,s=(RHat(u.x+dx*k,u.y+dy*k)-RHat(u.x,u.y))/10,inf=u.d.arm==='inf';
 if(s>0)return Math.max(inf?.6:.4,1-(inf?.9:1.8)*s);return Math.min(1.12,1-.35*s)};
/* buildings need gentle ground: the relief under the footprint may vary by 10 units at most */
function rhFlatOK(tx,ty,w,h){if(!RHM)return true;let lo=1e9,hi=-1e9;for(let vy=2*ty;vy<=2*(ty+h);vy++)for(let vx=2*tx;vx<=2*(tx+w);vx++){if(vx<0||vy<0||vx>=NV||vy>=NV)continue;const v=RH[vy*NV+vx];if(v<lo)lo=v;if(v>hi)hi=v}return hi-lo<=10}
