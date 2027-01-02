/* ---------- game setup ---------- */
function newGame(){TRN.clear();coachReset();applyCB();rs=CFG.seed||((Date.now()&0xfffffff)|1);const seed0_=rs;FR=null;ents=[];byId=new Map();projs=[];fx=[];scans=[];FLS.length=0;strikes=[];pings=[];sel=[];uid=0;FG=[];wpMode=false;wps=[];time=0;over=false;placing=targeting=null;amMode=false;lastAlert=-99;stats={k:0,l:0,bk:0,bl:0,bu:0,sup:0,mvp:null,top:{}};recReset();RP=null;document.body.classList.remove('hl');$('endS').classList.add('hide');$('hlO').classList.add('hide');waveT=-99;wrecksClear();for(const r of RUB){r.t=99;r.g.visible=false}fallsClear();crashes.length=0;delayed.length=0;for(const P of MBS)if(P.g)SC.remove(P.g);MBS.length=0;MBT.clear();MBE.clear();MBD.clear();mbNo=0;brMode=null;padMode=null;for(const q of PADT.values())if(q.m&&q.m.parent)q.m.parent.remove(q.m);PADT.clear();for(const P of pads)if(P.m&&P.m.parent)P.m.parent.remove(P.m);pads.length=0;for(const c of CHK)c.on=false;swT=new Float32Array(NT);sweeps=[];mapRev=false;
 vis=new Uint8Array(NT);expl=new Uint8Array(NT);
 const MD=NETCFG?{sym:NETCFG.sym,cn:[],al:[]}:MODES[CFG.mode],rec=MAPS[CFG.map];genMap(rec,MD.sym===4?4:(rec.sym2||2));
 const mkTeam=(i,corner,al,col,d)=>{const im=IMG[corner],c=im.f(BASEC[0],BASEC[1]),dx=Math.sign(NN/2-c[0])||1,dy=Math.sign(NN/2-c[1])||1;
  return{i,corner,al,col,name:CNAME[col],mm:MMC[col],im,cx:(c[0]+.5)*TS,cy:(c[1]+.5)*TS,dx,dy,ang:Math.atan2(dy,dx),money:d===null?5000:[3500,5000,5000,5000][d],inc:d===null?1:[.85,1,1,1][d],pcd:{sweep:0,scan:0,strike:d===null?0:90,swarm:0},
   ai:d===null?null:mkAI(i,d)}};
 teams=[mkTeam(0,0,0,CFG.pc,null)];MD.cn.forEach((cn,k)=>{const sl=CFG.ai[k];teams.push(mkTeam(k+1,cn,MD.al[k],sl.c,sl.d))});if(NETTEAMS)teams=NETTEAMS.map((t,i)=>{const o=mkTeam(i,t.corner,t.al,t.col,t.ai===null||t.ai===undefined?null:t.ai);if(t.name)o.name=t.name;o.human=t.ai===null||t.ai===undefined;return o});flTeams(seed0_);AIF.length=0;for(const t of teams)AIF[t.i]=!!(t.ai&&t.ai.diff>1);
 paintTerrain();buildWorld();if(HMAX&&!VIEW_)setTimeout(()=>{if(running)toast(RHM?'Hills and high ground: units higher up shoot further and are harder to hit. Vehicles slow down going uphill.':'High ground: units up on plateaus shoot further and see further. Climb via the ramps.')},3500);
 for(const[x,y,a]of mapPiles)mkPile(x,y,a);
 const SU=[['truck',2,4],['truck',4,4],['rifle',-1,-3],['rifle',0,-3],['rifle',1,-3]].map(([t,x,y])=>[t,BASEC[0]+x,BASEC[1]+y]);
 if(!VIEW_&&!XR&&!NETC)for(const tm of teams){const im=tm.im,T=tm.i;mk('cc',T,...imgB(P_CC[0],P_CC[1],3,3,im));mk('sc',T,...imgB(P_SC[0],P_SC[1],3,2,im));if(tm.ai)mk('pp',T,...imgB(P_PP[0],P_PP[1],2,2,im))}
 rebuildBlock();
 if(!VIEW_&&!XR&&!NETC)for(const tm of teams){const im=tm.im;for(const[t,x,y]of SU){const p=im.f(x,y);const u=mk(t,tm.i,(p[0]+.5)*TS,(p[1]+.5)*TS);if(t==='truck'){const pl=haulPile(u);if(pl)order(u,{t:'harv',pile:pl.id})}}
  if(tm.ai){const p=im.f(BASEC[0]-2,BASEC[1]-5);mk('atgm',tm.i,(p[0]+.5)*TS,(p[1]+.5)*TS)}}
 calcTeams();calcVis();camStop();cam.a=0;cam.d=W>H?560:860;cam.sh=0;cam.x=(BASEC[0]+1)*TS;cam.y=(BASEC[1]-1)*TS;clampCam();closeWheel();alertB.style.display='none';trayOpen=null;trayKey=0;uiDirty=true;buildStrip();running=true;paused=false;armBack();VO.pr={};VO.low=undefined;VO.base=0;VO.bt=0;VO.last={};VO.q=null;if(VIEW_)mapView();else if(NETC)netBegin();else if(NETS){}else if(XR)xrBegin();else{frStart(seed0_);setTimeout(()=>say(Math.random()<.6?1:2),1400)}}

function mapView(){vis.fill(1);expl.fill(1);document.body.classList.add('mview');{const d=fogI.data;for(let i=0;i<NT;i++)d[i*4+3]=0;fogX.putImageData(fogI,0,0)}camStop();cam.x=cam.y=WORLD/2;cam.d=dMax();cam.sh=0;clampCam();try{drawMini()}catch(e){}
 const rec=MAPS[CFG.map];let b=document.getElementById('mvBar');if(!b){b=document.createElement('div');b.id='mvBar';document.body.appendChild(b)}
 b.innerHTML='<span><b>MAP VIEW</b> <i></i></span><button id="mvEd">◀ Back to editor</button>'+(CM_?'<button id="mvPlay">▶ Play this map</button>':'');b.querySelector('i').textContent=rec.n;
 b.querySelector('#mvEd').onclick=()=>{leaving=true;location.href='editor.html'};
 mvGridBtn();if(WIRE_ON)buildWire();
 const pb=b.querySelector('#mvPlay');if(pb)pb.onclick=()=>{leaving=true;location.href=location.pathname+'?sz='+SZ+'#cfg='+encodeURIComponent(JSON.stringify({cm:CM_,mode:CFG.mode,go:1}))};
 toast('Drag to look around · pinch or scroll to zoom')}
const SNAP={want:0,c:null};
function snapNow(){try{const c=document.createElement('canvas');c.width=1200;c.height=630;const x=c.getContext('2d'),sw=cv.width,sh=cv.height,k=Math.max(1200/sw,630/sh),w=1200/k,h=630/k;x.drawImage(cv,(sw-w)/2,(sh-h)/2,w,h,0,0,1200,630);SNAP.c=c}catch(e){}}
function endGame(win){if(FR&&!XR)frSnap();over=true;paused=true;SNAP.c=null;SNAP.want=1;REC.short=null;setTimeout(()=>say(win?49:50,1),250);stats.win=win;stats.time=time;placing=targeting=null;sel=[];uiDirty=true;if(REC.fr.length>=30)setTimeout(()=>hlStart(true),900);else showEnd()}
const DIFF_N=['Easy','Normal','Hard','Vicious'];
const MODES=[{n:'1 v 1',sub:'You against one AI',cn:[1],al:[1],sym:2},{n:'1 v 2',sub:'You against two allied AIs',cn:[1,2],al:[1,1],sym:4},{n:'2 v 2',sub:'You and an AI partner against two AIs',cn:[3,1,2],al:[0,1,1],sym:4},{n:'Free for all',sub:'Four sides, every one for itself',cn:[1,2,3],al:[1,2,3],sym:4}];
let CFG={map:0,mode:0,pc:0,seed:0,ai:[{d:1,c:1},{d:1,c:3},{d:1,c:4}]};
try{const h=decodeURIComponent(location.hash.slice(1));if(h.startsWith('cfg='))Object.assign(CFG,JSON.parse(h.slice(4)))}catch(e){}
const CM_=CFG.cm;if(CFG.cm){const k=MAPS.findIndex(m=>m.id==='c_'+CFG.cm);if(k>=0)CFG.map=k;delete CFG.cm}
if(MAPS[CFG.map]&&MAPS[CFG.map].custom&&MAPS[CFG.map].cs===2&&MODES[CFG.mode]&&MODES[CFG.mode].sym===4)CFG.mode=0;
if(!MAPS[CFG.map]||(MAPS[CFG.map].sz||128)!==SZ)CFG.map=Math.max(0,MAPS.findIndex(m=>(m.sz||128)===SZ));
const SZN=z=>z>200?'XL':z>128?'L':'M';
const GO_=!!CFG.go;delete CFG.go;const VIEW_=!!CFG.view;delete CFG.view;
if(GO_){const ls=document.getElementById('loadS');if(ls)ls.classList.remove('hide');document.getElementById('menu').classList.add('hide');
 setTimeout(()=>{try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}newGame();if(ls)ls.classList.add('hide');
  const fs=CFG.fs;delete CFG.fs;const g=()=>{removeEventListener('pointerup',g,true);try{initAudio();AC&&AC.resume()}catch(e){}if(fs&&!document.fullscreenElement&&!IPHONE)try{goFS()}catch(e){}};addEventListener('pointerup',g,true)},80)}
else if(location.hash.startsWith('#cfg='))setTimeout(()=>{const b=document.getElementById('start');if(b)b.click()},60);
function mkPV(rec,sy){genMap(rec,sy);const r=[];let pv=-1,n=0;for(let i=0;i<NT;i++){const t=terr[i],k=t===5?11:WET[t]?(seaM[i]?12:13):(seaD[i]<=1&&t<2)?14:t;if(k===pv&&n<255)n++;else{if(n)r.push(pv,n);pv=k;n=1}}r.push(pv,n);
 return{mw:MW,rle:btoa(String.fromCharCode(...r)),piles:mapPiles.map(p=>[p[0],p[1]]),bases:[0,1,2,3].map(cn=>IMG[cn]?IMG[cn].f(BASEC[0],BASEC[1]).map(Math.round):null)}}
function pvImg(P,rec,cb){const T_=THEMES[rec.th]||THEMES.temperate,h2=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mc=T_.mc.map(h=>h?h2(h):[62,57,50]),C=k=>k===11?[226,226,222]:k===12?mc[4]:k===13?mc[2]:k===14?h2(T_.bmc):mc[k]||[90,90,90],hm=P.mw>>1;
 const bin=Uint8Array.from(atob(P.z),c=>c.charCodeAt(0));
 new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(ab=>{const a=new Uint8Array(ab),o=document.createElement('canvas');o.width=o.height=hm;const ox=o.getContext('2d'),im=ox.createImageData(hm,hm);
  for(let j=0;j<hm*hm;j++){const c=C(a[j]),v=.94+((j*2654435761>>>0)%13)/100;im.data[j*4]=c[0]*v;im.data[j*4+1]=c[1]*v;im.data[j*4+2]=c[2]*v;im.data[j*4+3]=255}ox.putImageData(im,0,0);cb(o)}).catch(()=>cb(null))}
