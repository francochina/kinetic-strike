/* ---------- pathfinding ---------- */
const gS=new Float32Array(NT),fS=new Float32Array(NT),came=new Int32Array(NT),stamp=new Uint32Array(NT),closed=new Uint32Array(NT);let gen=0;
const DIRS=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
function astar(sx,sy,tx,ty,B){B=B||blk;gen++;const heap=[],s=sy*MW+sx,t=ty*MW+tx;
 const hf=(x,y)=>{const dx=Math.abs(x-tx),dy=Math.abs(y-ty);return dx+dy-.586*Math.min(dx,dy)};
 const push=n=>{let i=heap.length;heap.push(n);while(i>0){const p=(i-1)>>1;if(fS[heap[p]]<=fS[n])break;heap[i]=heap[p];i=p}heap[i]=n};
 const pop=()=>{const top=heap[0],n=heap.pop();if(heap.length){let i=0;const L=heap.length;for(;;){let c=i*2+1;if(c>=L)break;if(c+1<L&&fS[heap[c+1]]<fS[heap[c]])c++;if(fS[heap[c]]>=fS[n])break;heap[i]=heap[c];i=c}heap[i]=n}return top};
 gS[s]=0;fS[s]=hf(sx,sy);stamp[s]=gen;came[s]=-1;push(s);let best=s,bh=fS[s];
 while(heap.length){const c=pop();if(c===t){best=c;break}if(closed[c]===gen)continue;closed[c]=gen;const cx=c%MW,cy=(c/MW)|0;
  for(let i=0;i<8;i++){const d=DIRS[i],nx=cx+d[0],ny=cy+d[1];if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const n=ny*MW+nx;if(B[n]||closed[n]===gen||(MBE.size&&B!==blkN&&MBE.has(n)))continue;
   if(i>3&&(B[cy*MW+nx]||B[ny*MW+cx]))continue;const ng=gS[c]+d[2];
   if(stamp[n]!==gen||ng<gS[n]){stamp[n]=gen;gS[n]=ng;const h=hf(nx,ny);fS[n]=ng+h;came[n]=c;push(n);if(h<bh){bh=h;best=n}}}}
 const out=[];let c=best;while(c!==s&&c>=0){out.push(c);c=came[c]}out.reverse();return{p:out,ok:best===t}}
function nearFree(tx,ty,fx_,fy_,B){B=B||blk;for(let r=1;r<40;r++){let b=null,bd=1e9;for(let dy=-r;dy<=r;dy++)for(let dx=-r,sx_=dy===r||dy===-r?1:2*r;dx<=r;dx+=sx_){const x=tx+dx,y=ty+dy;if(x<0||y<0||x>=MW||y>=MH||B[y*MW+x])continue;const d=hyp((x+.5)*TS-fx_,(y+.5)*TS-fy_);if(d<bd){bd=d;b=[x,y]}}if(b)return b}return null}
function los(ax,ay,bx,by,B){const dx=bx-ax,dy=by-ay,d=hyp(dx,dy);if(d<1)return true;const n=Math.ceil(d/10),px=-dy/d*8,py=dx/d*8;
 for(let i=1;i<=n;i++){const x=ax+dx*i/n,y=ay+dy*i/n;if(B[tile(y)*MW+tile(x)]||B[tile(y+py)*MW+tile(x+px)]||B[tile(y-py)*MW+tile(x-px)])return false;if(MBE.size&&B!==blkN)for(const k of[0,1,-1]){const P=mbeAt(x+px*k,y+py*k);if(P&&Math.abs(mbOff(P,x+px*k,y+py*k))>9)return false}}return true}
function setPath(u,wx,wy){wx=clamp(wx,8,WORLD-8);wy=clamp(wy,8,WORLD-8);u.pi=0;
 if(u.d.air){u.path=[{x:wx,y:wy}];return}
 {const P=u.d.nav?0:mbeAt(wx,wy);if(P){/* beside a diagonal deck: aim for the deck */let b=P.tiles[0],bd=1e9;for(const i of P.tiles){const d=hyp((i%MW+.5)*TS-wx,(((i/MW)|0)+.5)*TS-wy);if(d<bd){bd=d;b=i}}wx=(b%MW+.5)*TS;wy=(((b/MW)|0)+.5)*TS}}
 let tx=tile(wx),ty=tile(wy),exact=true;
 const B=blkOf(u);
 if(B[ty*MW+tx]){const f=nearFree(tx,ty,u.x,u.y,B);if(!f){u.path=null;return}tx=f[0];ty=f[1];exact=false}
 {const L=getLab(B),c0=L[tile(u.y)*MW+tile(u.x)];if(c0>=0&&L[ty*MW+tx]!==c0){let f=null;for(let r=1;r<70&&!f;r++){let bd=1e9;for(let dy=-r;dy<=r;dy++)for(let dx=-r,sx_=dy===r||dy===-r?1:2*r;dx<=r;dx+=sx_){const x=tx+dx,y=ty+dy;if(x<0||y<0||x>=MW||y>=MH||L[y*MW+x]!==c0)continue;const d=dx*dx+dy*dy;if(d<bd){bd=d;f=[x,y]}}}if(f){tx=f[0];ty=f[1];exact=false}}}
 if(exact&&los(u.x,u.y,wx,wy,B)){u.path=[{x:wx,y:wy}];return}/* open ground or water: straight there */
 const r=astar(tile(u.x),tile(u.y),tx,ty,B),pts=r.p.map(i=>({x:(i%MW+.5)*TS,y:((i/MW|0)+.5)*TS}));
 if(exact&&r.ok){if(pts.length)pts[pts.length-1]={x:wx,y:wy};else pts.push({x:wx,y:wy})}
 const out=[];let cx=u.x,cy=u.y,i=0;
 while(i<pts.length){let j=Math.min(pts.length-1,i+22);while(j>i&&!los(cx,cy,pts[j].x,pts[j].y,B))j--;out.push(pts[j]);cx=pts[j].x;cy=pts[j].y;i=j+1}
 u.path=out.length?out:null}

