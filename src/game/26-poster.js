/* ---------- menu poster: composed live from the poster's pieces so it fits any screen shape ---------- */
const POS={img:{},ok:0,want:['emblem','title','heli','jet','tank','dog','mtnL','mtnR','parts','globefg','land']};
POS.want.forEach(k=>{const i=new Image();i.onload=()=>{POS.ok++;if(POS.ok===POS.want.length&&POS.cb)POS.cb()};i.src='art/'+k+'.webp';POS.img[k]=i});
const PPARTS=[[0,0,35,35],[37,0,20,18],[59,0,20,18],[81,0,19,17],[102,0,17,17],[121,0,18,17],[141,0,17,16],[160,0,16,16],[178,0,17,16],[197,0,16,15],[215,0,16,15],[233,0,36,35],[271,0,15,16],[288,0,15,14],[305,0,16,16],[323,0,16,16],[341,0,36,35],[379,0,34,36],[415,0,26,25],[443,0,24,23],[469,0,19,19],[490,0,20,18],[512,0,18,17]];
// positions in the original artwork, relative to the globe's centre (source px)
const PL={title:[-254,-439,506,177],heli:[-391,-261,311,201],jet:[95,-246,282,147],tank:[-428,137,350,212],dog:[135,101,290,297],ER:241,G:386};
// cv: canvas, W/H: css px, A: the area the artwork should fill {x,y,w,h}
function drawPoster(cv,W,H,A,cvF){const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
 const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);const I=POS.img;let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const ar=A.w/A.h,f=Math.max(1,Math.min(1.5,1+(ar-1.05)*.55)),
  s=Math.min(A.w*.97/(880*f),A.h*.95/850,1.25),
  gy=A.y+A.h-Math.max(4,A.h*.02),ex=A.x+A.w/2,ey=gy-PL.G*s,er=PL.ER*s;
 // sky and glow
 c.fillStyle='#0a0607';c.fillRect(0,0,W,H);
 let g=c.createRadialGradient(ex,ey,er*.2,ex,ey,Math.max(W,H)*1.1);
 g.addColorStop(0,'#fff3dc');g.addColorStop(.07,'#ffc477');g.addColorStop(.16,'#e8782c');g.addColorStop(.3,'#8a3212');g.addColorStop(.5,'#341109');g.addColorStop(.75,'#140807');g.addColorStop(1,'#0a0607');c.fillStyle=g;c.fillRect(0,0,W,H);
 const top=c.createLinearGradient(0,0,0,ey);top.addColorStop(0,'rgba(8,5,6,.85)');top.addColorStop(1,'rgba(8,5,6,0)');c.fillStyle=top;c.fillRect(0,0,W,ey);
 // stars
 for(let i=0;i<Math.round(W*H/9000);i++){const x=R()*W,y=R()*gy*.95,r=R()*1.3+.3;c.fillStyle=`rgba(255,${190+R()*60|0},140,${.25+R()*.6})`;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 // light rays from the globe, the same angles as the poster
 c.save();c.globalCompositeOperation='lighter';
 for(const[a,w,al]of[[-.36,.022,.55],[-.58,.016,.4],[-.2,.012,.3],[.32,.02,.35],[.5,.014,.3]]){for(const sd of[-1,1]){const ang=sd<0?Math.PI-a:a,L=Math.hypot(W,H),r0=er*1.15;
  const gr=c.createLinearGradient(ex+Math.cos(ang)*r0,ey+Math.sin(ang)*r0,ex+Math.cos(ang)*L,ey+Math.sin(ang)*L);gr.addColorStop(0,`rgba(255,150,60,${al})`);gr.addColorStop(.55,`rgba(230,90,30,${al*.45})`);gr.addColorStop(1,'rgba(200,60,20,0)');
  c.fillStyle=gr;c.beginPath();c.moveTo(ex+Math.cos(ang-w*.15)*r0,ey+Math.sin(ang-w*.15)*r0);c.lineTo(ex+Math.cos(ang-w)*L,ey+Math.sin(ang-w)*L);c.lineTo(ex+Math.cos(ang+w)*L,ey+Math.sin(ang+w)*L);c.lineTo(ex+Math.cos(ang+w*.15)*r0,ey+Math.sin(ang+w*.15)*r0);c.fill()}}
 c.restore();
 // targeting rings and crosshair lines
 c.strokeStyle='rgba(255,150,80,.35)';c.lineWidth=Math.max(1,1.4*s);for(const k of[1.32,1.6])c.beginPath(),c.arc(ex,ey,er*k,0,7),c.stroke();
 c.strokeStyle='rgba(255,170,100,.55)';c.lineWidth=Math.max(1.5,3*s);c.setLineDash([46*s,22*s]);c.beginPath();c.moveTo(0,ey);c.lineTo(ex-er*1.1,ey);c.moveTo(ex+er*1.1,ey);c.lineTo(W,ey);c.stroke();c.setLineDash([]);
 c.strokeStyle='rgba(255,236,214,.9)';c.lineWidth=Math.max(1.5,5*s);c.beginPath();c.moveTo(ex,ey-er*1.12);c.lineTo(ex,ey-er*.98);c.moveTo(ex,ey+er*.98);c.lineTo(ex,gy-40*s);c.stroke();
 // distant mountains at the screen edges
 const mL=I.mtnL,mR=I.mtnR,ms=Math.max(s,W/2200);c.globalAlpha=.9;c.drawImage(mL,0,gy-mL.height*ms*1.1,mL.width*ms*1.1,mL.height*ms*1.1);c.drawImage(mR,W-mR.width*ms*1.1,gy-mR.height*ms*1.1,mR.width*ms*1.1,mR.height*ms*1.1);c.globalAlpha=1;
 // city skyline across the whole width
 for(const[lay,hm,col,col2]of[[0,1,'#c86a34','#7a2c12'],[1,.55,'#5a200e','#1c0906']]){let x=-10;seed=lay?99:31;
  while(x<W+10){const bw=(10+R()*26)*s*1.4,d=Math.min(1,Math.abs(x-ex)/Math.max(W*.5,1)),bh=(26+R()*R()*260)*s*hm*(1.15-.75*d),y=gy-bh;
   const bg_=c.createLinearGradient(0,y,0,gy);bg_.addColorStop(0,col);bg_.addColorStop(1,col2);c.globalAlpha=lay?1:.85;c.fillStyle=bg_;c.fillRect(x,y,bw,bh+2);
   if(R()<.25){c.fillRect(x+bw*.4,y-bh*.22,bw*.2,bh*.22+1)}
   if(!lay&&R()<.6){c.fillStyle='rgba(255,190,110,.35)';for(let wy=y+6*s;wy<gy-8*s;wy+=9*s*1.4)for(let wx=x+4*s;wx<x+bw-5*s;wx+=8*s*1.4)if(R()<.3)c.fillRect(wx,wy,2.2*s*1.4,3*s*1.4)}
   c.globalAlpha=1;x+=bw+(R()<.3?R()*14*s:0)}}
 // globe emblem
 c.save();c.shadowColor='rgba(255,170,80,.8)';c.shadowBlur=40*s;c.drawImage(I.emblem,ex-250*s,ey-250*s,500*s,500*s);c.restore();
 POS.at={x:ex-250*s,y:ey-250*s,w:500*s};
 // everything after the emblem is drawn twice: onto the poster, and onto a clear layer above the turning globe
 // (#mposF) so the vehicles and aircraft stay in front of it
 const seed0=seed,front=c=>{seed=seed0;
 // ground
 const gg=c.createLinearGradient(0,gy-14*s,0,H);gg.addColorStop(0,'rgba(22,10,8,0)');gg.addColorStop(.12,'#1a0b08');gg.addColorStop(1,'#080405');c.fillStyle=gg;c.fillRect(0,gy-14*s,W,H-gy+14*s);
 // vehicles and aircraft: spread outwards when the screen is wide
 const put=(im,p,fx,yb)=>{const x=ex+(p[0]+p[2]/2)*s*fx-p[2]/2*s,y=yb!==undefined?yb-p[3]*s:ey+p[1]*s;c.drawImage(im,x,y,p[2]*s,p[3]*s)};
 put(I.tank,PL.tank,f,gy+4*s);
 put(I.dog,PL.dog,f,gy+12*s);put(I.heli,PL.heli,f);put(I.jet,PL.jet,f);
 // title: moves up into spare height on tall screens
 const tp=PL.title,ty0=ey+tp[1]*s,ty=A.y+Math.max(A.h*.035,(ty0-A.y)*.5),tw=Math.min(tp[2]*s*(ar<.9?1.45:1.08),A.w*.86),th=tw*tp[3]/tp[2];
 c.drawImage(I.title,ex-tw/2,Math.min(ty,ty0),tw,th);
 // glowing embers
 for(let i=0;i<26;i++){const P=PPARTS[i%PPARTS.length],x=R()*W,y=R()*gy*.92,k=(.5+R()*.8)*Math.max(s,.45);if(Math.hypot(x-ex,y-ey)<er*1.05)continue;c.globalAlpha=.55+R()*.45;c.drawImage(I.parts,P[0],P[1],P[2],P[3],x,y,P[2]*k,P[3]*k)}
 c.globalAlpha=1};
 front(c);if(cvF){cvF.width=cv.width;cvF.height=cv.height;const cf=cvF.getContext('2d');cf.setTransform(dpr,0,0,dpr,0,0);front(cf)}}

function menuPoster(){const m=$('menu'),cv=$('mpos');if(!cv||m.classList.contains('hide')||POS.ok<POS.want.length)return;const W=m.clientWidth,H=m.clientHeight;if(!W||!H)return;
 const b=m.querySelector('.box').getBoundingClientRect(),mr=m.getBoundingClientRect();let A;
 if(W>=H)A={x:0,y:0,w:Math.max(W*.45,b.left-mr.left-12),h:H};else A={x:0,y:0,w:W,h:Math.max(H*.42,b.top-mr.top-6)};
 globePrep();drawPoster(cv,W,H,A,$('mposF'));cv.classList.add('on');globeStart();for(const id of['mglobe','mposF'])if($(id))$(id).classList.add('on');
 clearTimeout(menuPoster.t);menuPoster.t=setTimeout(()=>{try{cv.toBlob(bl=>{if(!bl)return;if(menuPoster.u)URL.revokeObjectURL(menuPoster.u);menuPoster.u=URL.createObjectURL(bl);$('loadS').style.setProperty('background-image','url('+menuPoster.u+')','important')},'image/jpeg',.85)}catch(e){}},400)}
/* the emblem's globe turns: a canvas laid exactly over the emblem draws the globe (orthographic view of a land map,
   tilted towards the north and turning west to east) and then the emblem's own rings, crosshair, city and tank on top
   (art/globefg.webp, the emblem with the globe cut out). The poster underneath keeps the still emblem, so the
   loading screen's snapshot and reduced-motion users see the original. */
const GLB={cv:null,land:null,lut:null,n:0,raf:0,t0:0,last:0};
function globeLand(){if(GLB.land)return GLB.land;const im=POS.img.land,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);
 const d=x.getImageData(0,0,c.width,c.height).data,L=new Uint8Array(c.width*c.height);for(let i=0;i<L.length;i++)L[i]=d[i*4];return GLB.land={a:L,w:c.width,h:c.height}}
// per pixel of the globe: map row, longitude before turning, shading and colours (rebuilt when the size changes)
function globeLut(n){const T=globeLand(),R=n*196/500,RD=n*206/500,tilt=.38,ct=Math.cos(tilt),st=Math.sin(tilt),px=[],row=[],lon=[],oc=[],ln=[];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=x+.5-n*249.5/500,dy=y+.5-n*248.5/500,r=Math.hypot(dx,dy);if(r>RD)continue;px.push(y*n+x);
  const u=dx/R,v=-dy/R,q=u*u+v*v;if(q>=1){row.push(-1);lon.push(0);oc.push(0xff0a0608);ln.push(0);continue}const z=Math.sqrt(1-q),Y=v*ct+z*st,Z=-v*st+z*ct;
  row.push(Math.min(T.h-1,Math.max(0,((.5-Math.asin(Y)/PI)*T.h)|0)));lon.push((Math.atan2(u,Z)/TAU+.5)*T.w);
  const k=.72+.28*z,gl=Math.max(0,1-Math.hypot(u,v+.75)/1.1),o=[18+70*gl,9+26*gl,10+8*gl].map(a=>a*k),w=Math.max(0,Math.min(1,(-v+.35)/1.3)),l=[255-6*w,246-58*w,232-104*w].map(a=>a*k);
  oc.push(0xff000000|(o[2]<<16)|(o[1]<<8)|o[0]);ln.push(0xff000000|(l[2]<<16)|(l[1]<<8)|l[0])}
 return{n,px:Int32Array.from(px),row:Int16Array.from(row),lon:Float32Array.from(lon),oc:Uint32Array.from(oc),ln:Uint32Array.from(ln)}}
function globeFrame(ts){GLB.raf=0;const m=$('menu');if(!GLB.cv||m.classList.contains('hide')||!POS.at)return;GLB.raf=requestAnimationFrame(globeFrame);if(ts-GLB.last<33)return;GLB.last=ts;
 const cv=GLB.cv,L=GLB.lut,T=globeLand(),n=L.n,g=cv.getContext('2d');if(!GLB.id||GLB.id.width!==n){GLB.id=g.createImageData(n,n);GLB.u32=new Uint32Array(GLB.id.data.buffer);GLB.off=document.createElement('canvas');GLB.off.width=GLB.off.height=n}
 const off=(ts-GLB.t0)/1000*T.w/60,U=GLB.u32,a=T.a,w=T.w;U.fill(0);
 for(let i=0;i<L.px.length;i++){const r=L.row[i];if(r<0){U[L.px[i]]=L.oc[i];continue}let c=(L.lon[i]+off)%w|0;const k=a[r*w+c];
  if(k<10)U[L.px[i]]=L.oc[i];else if(k>245)U[L.px[i]]=L.ln[i];else{const o=L.oc[i],l=L.ln[i],f=k/255,mix=s_=>((o>>s_&255)*(1-f)+(l>>s_&255)*f)&255;U[L.px[i]]=0xff000000|(mix(16)<<16)|(mix(8)<<8)|mix(0)}}
 GLB.off.getContext('2d').putImageData(GLB.id,0,0);g.clearRect(0,0,n,n);g.drawImage(GLB.off,0,0);
 g.strokeStyle='rgba(255,238,214,.92)';g.lineWidth=n*5/500;g.beginPath();g.arc(n*249.5/500,n*248.5/500,n*109/500,0,TAU);g.stroke();g.drawImage(POS.img.globefg,0,0,n,n)}
// the globe layer and the clear layer above it are made before the poster is drawn, unless motion is reduced
function globePrep(){if(GLB.cv||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;
 GLB.cv=document.createElement('canvas');GLB.cv.id='mglobe';GLB.cv.setAttribute('aria-hidden','true');$('mpos').after(GLB.cv);
 const F=document.createElement('canvas');F.id='mposF';F.setAttribute('aria-hidden','true');GLB.cv.after(F);GLB.t0=performance.now()}
function globeStart(){if(!POS.at||!GLB.cv)return;const m=$('menu');
 const A=POS.at,dpr=Math.min(2,window.devicePixelRatio||1),n=Math.max(64,Math.min(420,Math.round(A.w*dpr)));Object.assign(GLB.cv.style,{left:A.x+'px',top:A.y+'px',width:A.w+'px',height:A.w+'px'});
 if(GLB.cv.width!==n){try{GLB.lut=globeLut(n)}catch(e){GLB.cv.remove();GLB.cv=null;$('mposF').remove();return}GLB.cv.width=GLB.cv.height=n}if(!GLB.raf&&!m.classList.contains('hide'))GLB.raf=requestAnimationFrame(globeFrame)}
POS.cb=menuPoster;addEventListener('resize',()=>{clearTimeout(menuPoster.r);menuPoster.r=setTimeout(menuPoster,120)});
new MutationObserver(()=>{if(!$('menu').classList.contains('hide'))requestAnimationFrame(menuPoster)}).observe($('menu'),{attributes:true,attributeFilter:['class']});
const DIFF_C=['#7cf08a','#6ec3ff','#ffb34a','#ff5a4a'];
function cardInfo(){const en=teams.filter((t,i)=>i&&foe(0,i)),al=teams.filter((t,i)=>i&&!foe(0,i)),di=en.length?Math.max(...en.map(t=>t.ai?t.ai.diff:1)):1,dn=DIFF_N[di],rec=MAPS[CFG.map]||{},n=Math.max(1,en.length),win=!!stats.win,kd=stats.k/Math.max(1,stats.l),T=stats.time||0;
 const top=Object.values(stats.top||{}).filter(u=>u.kc>0).sort((a,b)=>b.kc-a.kc||b.rank-a.rank).slice(0,3).map(u=>{const e=ents.find(q=>q.id===u.id);return Object.assign({},u,{rank:Math.max(u.rank||0,e&&e.rank||0)})});
 let grade=null;if(win){const p=40+di*12+(n-1)*8+clamp(Math.log2(Math.max(kd,.05))*8,-10,20)+(stats.bl===0?8:0)+(T<600?6:T<1200?3:0);grade=p>=90?'S':p>=75?'A':p>=60?'B':'C'}
 const bd=[];if(win&&stats.bl===0)bd.push('FLAWLESS');if(win&&di===3)bd.push('VICIOUS SLAYER');if(win&&n>=2&&!al.length)bd.push('OUTNUMBERED');if(win&&T<600)bd.push('BLITZ');if(kd>=5&&stats.k>=20)bd.push('DOMINATION');if(top.some(u=>u.rank>=3))bd.push('HEROIC ACE');if(!win&&T>=900)bd.push('LAST STAND');if(!win&&stats.k>stats.l)bd.push('WENT DOWN FIGHTING');
 return{win,di,dn,n,al:al.length,vs:(al.length?(al.length+1)+' vs '+n:'1 vs '+n),map:rec.n||'Custom map',kd,top,grade,badges:bd.slice(0,3),T}}
function brag(I){return(I.win?'Defeated ':'Fell to ')+(I.n===1?'a ':I.n+' ')+I.dn+' AI'+(I.n>1?'s':'')}
const shareTxt=()=>{const I=cardInfo();return `${I.win?'Victory':'Defeat'} in Kinetic Strike! ${brag(I)} on ${I.map} in ${fmt(stats.time)}: ${stats.k} enemy losses${stats.l?', '+stats.l+' lost':''}${I.grade?', rank '+I.grade:''}. ${I.win?`Can you beat ${fmt(stats.time)} on ${I.dn}?`:`Think you can beat ${I.dn}?`}`};
function unitPics(list){const out=[];if(!list.length)return out;try{const PW=300,PH=240,pc=document.createElement('canvas');pc.width=PW;pc.height=PH;const r=new T3.WebGLRenderer({canvas:pc,alpha:true,antialias:true,preserveDrawingBuffer:true});r.outputColorSpace=T3.SRGBColorSpace;r.toneMapping=T3.ACESFilmicToneMapping;r.toneMappingExposure=1.3;
 const sc=new T3.Scene();sc.add(new T3.HemisphereLight(0xe2eeff,0x5a4a36,.8*PI));const l1=new T3.DirectionalLight(0xfff2d8,1.3*PI);l1.position.set(-2,4,3);sc.add(l1);const l2=new T3.DirectionalLight(0x9fd0ff,.9*PI);l2.position.set(3,2,-4);sc.add(l2);const cm=new T3.PerspectiveCamera(24,PW/PH,1,4000);
 for(const u of list){const d=D[u.type];ICN=d.arm==='inf'?1:0;const m=makeModel({type:u.type,team:0,b:false,d});ICN=0;m.rotation.y=.62;if(m.userData.cargoS)m.userData.cargoS.forEach(t=>t.visible=false);sc.add(m);const bb=new T3.Box3().setFromObject(m),sz=bb.getSize(new T3.Vector3()),ct=bb.getCenter(new T3.Vector3()),R=Math.max(sz.x,sz.z,sz.y*1.3)*.86*(d.arm==='inf'?1.3:1);
  cm.position.set(ct.x+R*1.25,ct.y+R*.95,ct.z+R*2.1);cm.lookAt(ct.x,ct.y-R*.05,ct.z);r.render(sc,cm);const im=document.createElement('canvas');im.width=PW;im.height=PH;im.getContext('2d').drawImage(pc,0,0);out.push(im);sc.remove(m)}
 r.dispose();try{r.forceContextLoss()}catch(_){}}catch(e){ICN=0}return out}
