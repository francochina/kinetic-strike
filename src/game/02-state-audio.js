/* ---------- state ---------- */
let wInst=null,swT=null,sweeps=[],mapRev=false;
let terr,blk,blkI,blkA,blkN,hgt,bridges=[],roads=[],mapPiles=[],vis,expl,ents,byId,projs,fx,scans,strikes,teams,sel,uid,time,over,paused=true,running=false;
let placing=null,targeting=null,amMode=false,uiDirty=true,blockDirty=true,tickT=0,stats,lastAlert=-99,pings;
const cam={x:0,y:0,d:560,sh:0,a:0};/* a = map turned, radians; 0 = north up */const camSide=(x,y)=>(x-cam.x)*Math.cos(cam.a)-(y-cam.y)*Math.sin(cam.a);let W=0,H=0,dpr=1;
const terrC=document.createElement('canvas'),miniT=document.createElement('canvas'),fogC=document.createElement('canvas');
terrC.width=terrC.height=TEXW;miniT.width=MW;miniT.height=MH;fogC.width=MW;fogC.height=MH;
const fogX=fogC.getContext('2d');let fogI=fogX.createImageData(MW,MH);

/* ---------- audio ---------- */
let AC=null,mute=false,nbuf=null;const lastS={};
// Phones only start audio from inside a tap, and iPhones mute web audio on the silent switch unless the page asks for 'playback'.
const SILENT='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';let unlockEl=null;
function audioKick(){try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch(e){}
 if(!AC)initAudio();if(!AC)return;try{if(AC.state!=='running')AC.resume()}catch(e){}
 try{const b=AC.createBuffer(1,1,22050),s=AC.createBufferSource();s.buffer=b;s.connect(AC.destination);s.start(0)}catch(e){}
 try{if(!unlockEl){unlockEl=new Audio(SILENT);unlockEl.setAttribute('playsinline','');unlockEl.loop=false}const pr=unlockEl.play();if(pr&&pr.catch)pr.catch(()=>{})}catch(e){}}
for(const ev of['pointerdown','touchend','click','keydown'])addEventListener(ev,()=>{if(!AC||AC.state!=='running')audioKick()},{capture:true,passive:true});
function initAudio(){if(AC){voLoad();sfxLoad();return}try{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}AC=new (window.AudioContext||window.webkitAudioContext)();AC.onstatechange=()=>{uiDirty=true;sndHint()};AC.master=AC.createGain();AC.master.connect(AC.destination);for(const k of['fx','vo','mus']){AC[k]=AC.createGain();AC[k].connect(AC.master)}applyVol();nbuf=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){AC=null}voLoad();sfxLoad()}
/* ---------- Command voice (CMD-01..52, files in vo/) ---------- */
const VO={b:{},last:{},cur:null,curP:0,end:0,q:null,pr:{},low:undefined,base:0,bt:0,loading:0};
const VOP={22:3,28:3,38:3,25:2,24:2,23:2,30:2,27:2,49:4,50:4,52:3,48:3,1:2,2:2};
const VOCD={3:1,4:2,7:1.2,8:4,9:4,10:4,13:3,5:2,14:25,15:10,20:2,21:2,22:14,23:25,24:12,25:6,26:7,27:5,28:30,29:15,30:10,38:6,12:2,17:3,18:3,46:8};
function voLoad(){if(VO.loading||!AC||location.protocol==='file:')return;VO.loading=1;for(let i=1;i<=52;i++){const id='CMD-'+String(i).padStart(2,'0');
 fetch('vo/'+id+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a)AC.decodeAudioData(a,b=>{VO.b[i]=b},()=>{})}).catch(()=>{})}}
function say(n,force){if(SET.vf==='off'||(SET.vf==='imp'&&!VO_IMP.has(n)&&n!==8))return;if(n===8&&SET.vf==='imp'&&!force)return;if(!force&&(!running||over||RP))return;if(mute||!AC||AC.state!=='running'){return}const b=VO.b[n];if(!b)return;
 const now=AC.currentTime;if(now-(VO.last[n]??-99)<(VOCD[n]||3))return;const p=VOP[n]||1;
 if(VO.cur&&now<VO.end-.05){if(p>VO.curP){try{VO.cur.stop()}catch(e){}}else{if(!VO.q||p>=VO.q.p)VO.q={n,p,t:now,force};return}}
 uvHush();VO.last[n]=now;const s=AC.createBufferSource(),g=AC.createGain();g.gain.value=1.05;s.buffer=b;s.connect(g);g.connect(AC.vo||AC.master);s.start();VO.cur=s;VO.curP=p;VO.end=now+b.duration;
 s.onended=()=>{if(VO.cur!==s)return;VO.cur=null;const q=VO.q;VO.q=null;if(q&&AC.currentTime-q.t<3)setTimeout(()=>say(q.n,q.force),120)}}
const VOT=[[/^Insufficient funds/,13],[/^Cannot build there/,5],[/^Research Lab online$/,19],[/^Radar online$/,32],[/^Space Command online/,36],[/ online$/,4],[/^Rally point set/,20],[/^Squad \d+ saved/,21],
 [/^Radar: /,30],[/^Enemy (cruise missile|rocket salvo)/,38],[/^Bridge repaired/,42],[/^Bridge section destroyed/,40],[/^A bridge has been destroyed/,41],[/^Forward pad ready/,43],[/^Path cleared/,44],[/^Trench dug/,45],[/ cancelled$/,12],[/^Unit cap reached|^Queue full/,11]];
function voToast(m){for(const[r,n]of VOT)if(r.test(m)){say(n);return}}
function voTick(){if(!running||over)return;const tm=teams[0];if(!tm)return;const lw=!!tm.low;if(lw!==VO.low){if(VO.low!==undefined)say(lw?14:15);VO.low=lw}
 for(const k in POW){const rd=!!tm.has[POW[k].req]&&tm.pcd[k]<=0;if(rd&&VO.pr[k]===false&&(k==='sweep'||k==='scan'))say(k==='sweep'?34:35);VO.pr[k]=rd}
 if(!VO.base&&time>VO.bt){VO.bt=time+1;for(const e of ents)if(e.b&&!e.dead&&!e.d.gar&&e.team>0&&foe(0,e.team)&&vis[tile(e.y)*MW+tile(e.x)]){VO.base=1;say(31);break}}}
/* ---------- recorded sound effects (files in sfx/) ---------- */
const SFXM={"AA":["SFX-AA-a.mp3","SFX-AA-b.mp3","SFX-AA-c.mp3"],"AC":["SFX-AC-a.mp3","SFX-AC-b.mp3","SFX-AC-c.mp3","SFX-AC-d.mp3"],"AIRMSL":["SFX-AIRMSL-a.mp3","SFX-AIRMSL-b.mp3","SFX-AIRMSL-c.mp3"],"ATGM":["SFX-ATGM-a.mp3","SFX-ATGM-b.mp3","SFX-ATGM-c.mp3"],"COLLAPSE":["SFX-COLLAPSE-a.mp3","SFX-COLLAPSE-b.mp3"],"CRUISE":["SFX-CRUISE-a.mp3","SFX-CRUISE-b.mp3"],"EXP-AIR":["SFX-EXP-AIR-a.mp3","SFX-EXP-AIR-b.mp3","SFX-EXP-AIR-c.mp3"],"EXP-L":["SFX-EXP-L-a.mp3","SFX-EXP-L-b.mp3"],"EXP-M":["SFX-EXP-M-a.mp3","SFX-EXP-M-b.mp3","SFX-EXP-M-c.mp3"],"EXP-S":["SFX-EXP-S-a.mp3","SFX-EXP-S-b.mp3","SFX-EXP-S-c.mp3","SFX-EXP-S-d.mp3"],"FLY-FPV":["SFX-FLY-FPV-loop.wav"],"FLY-MSL":["SFX-FLY-MSL-loop.wav"],"FLY-RKT":["SFX-FLY-RKT-a.mp3","SFX-FLY-RKT-b.mp3"],"FPV":["SFX-FPV-a.mp3","SFX-FPV-b.mp3"],"HIT-AC":["SFX-HIT-AC-b.mp3"],"HIT-ARM":["SFX-HIT-ARM-a.mp3","SFX-HIT-ARM-b.mp3","SFX-HIT-ARM-c.mp3"],"HIT-BUL":["SFX-HIT-BUL-a.mp3","SFX-HIT-BUL-b.mp3"],"LASER":["SFX-LASER-a.mp3","SFX-LASER-b.mp3","SFX-LASER-c.mp3"],"MG":["SFX-MG-a.mp3","SFX-MG-b.mp3","SFX-MG-c.mp3","SFX-MG-d.mp3"],"MLRS":["SFX-MLRS-a.mp3","SFX-MLRS-b.mp3","SFX-MLRS-c.mp3"],"NAVGUN":["SFX-NAVGUN-a.mp3","SFX-NAVGUN-b.mp3","SFX-NAVGUN-c.mp3"],"RIFLE":["SFX-RIFLE-a.mp3","SFX-RIFLE-c.mp3"],"SPLASH":["SFX-SPLASH-a.mp3","SFX-SPLASH-b.mp3","SFX-SPLASH-c.mp3"],"TANK":["SFX-TANK-a.mp3","SFX-TANK-b.mp3","SFX-TANK-c.mp3"],"TORP":["SFX-TORP-a.mp3","SFX-TORP-b.mp3"],"VLS":["SFX-VLS-a.mp3","SFX-VLS-b.mp3","SFX-VLS-c.mp3"]};
const SFXV={RIFLE:.42,MG:.5,AC:.62,TANK:1,NAVGUN:1,ATGM:.7,AA:.68,VLS:.85,CRUISE:.85,MLRS:.85,LASER:.55,FPV:.45,TORP:.7,AIRMSL:.65,'HIT-BUL':.3,'HIT-AC':.42,'HIT-ARM':.62,'EXP-S':.7,'EXP-M':.88,'EXP-L':1,'EXP-AIR':.78,SPLASH:.62,COLLAPSE:.85,'FLY-RKT':.5,'FLY-MSL':.32,'FLY-FPV':.28};
const SFXI={RIFLE:.05,MG:.06,AC:.07,'HIT-BUL':.06,'HIT-AC':.06,'HIT-ARM':.05,MLRS:1.1,CRUISE:.45,VLS:.25,'FLY-RKT':.3,'EXP-S':.04,COLLAPSE:.6};
const SFXA={'RIFLE-S':['RIFLE',{lp:1500,v:.6,rate:.9}]},SFXF={RIFLE:'gun',MG:'gun',AC:'gun','HIT-BUL':'gun','HIT-AC':'gun','HIT-ARM':'boom',TANK:'boom',NAVGUN:'boom','EXP-S':'boom','EXP-M':'boom',SPLASH:'boom',TORP:'boom','EXP-L':'big',COLLAPSE:'big','EXP-AIR':'big',LASER:'lz'};
const SB={},SBL={l:0},sact={n:0,k:{}},slast={},sprev={};
const LOUD=new Set(['TANK','NAVGUN','CRUISE','VLS','MLRS','EXP-M','EXP-L','EXP-AIR','COLLAPSE']);
function sfxLoad(){if(SBL.l||!AC||location.protocol==='file:')return;SBL.l=1;for(const k in SFXM)SFXM[k].forEach((f,i)=>fetch('sfx/'+f).then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a)AC.decodeAudioData(a,b=>{(SB[k]=SB[k]||[])[i]=b},()=>{})}).catch(()=>{}))}
function smp(k,x,y,o){const L=SB[k];if(!L||!L.length)return false;const now=AC.currentTime;if(now-(slast[k]??-9)<(SFXI[k]||.03))return true;
 let v=SFXV[k]||.7,pan=0,lp=o&&o.lp||0;const r=cam.d;
 if(x!==undefined){const d=hyp(x-cam.x,y-cam.y),f=d<r*.55?1:Math.max(0,1-(d-r*.55)/(r*(LOUD.has(k)?2.4:1.3)));if(f<.04)return true;v*=f*f*.85+.15*f;pan=clamp(camSide(x,y)/(r*1.1),-1,1)*.65;
  if(d>r*.7){const c=Math.max(700,16000*Math.pow(.5,(d-r*.7)/(r*.35)));lp=lp?Math.min(lp,c):c}}
 v*=clamp(760/r,.55,1.15);if(sact.n>=28||(sact.k[k]||0)>=(/^HIT|RIFLE|MG/.test(k)?4:6))return true;
 slast[k]=now;let i=Math.floor(Math.random()*L.length);if(L.length>1&&i===sprev[k])i=(i+1)%L.length;sprev[k]=i;const b=L[i]||L.find(Boolean);if(!b)return false;
 const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=(o&&o.rate||1)*(1+(Math.random()*2-1)*.045);let n=s;
 if(lp){const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=lp;n.connect(fl);n=fl}const g=AC.createGain();g.gain.value=v*(o&&o.v||1);n.connect(g);let out=g;
 if(pan&&AC.createStereoPanner){const pn=AC.createStereoPanner();pn.pan.value=pan;g.connect(pn);out=pn}out.connect(AC.fx||AC.master);s.start();sact.n++;sact.k[k]=(sact.k[k]||0)+1;s.onended=()=>{sact.n--;sact.k[k]--};return true}
const WSND={cyb:'MG',rifle:'RIFLE',sf:'RIFLE-S',scout:'MG',apc:'MG',rdog:'MG',ifv:'AC',aav:'AC',pb:'AC',heli:'AC',gt:'AC',mbt:'TANK',ddg:'NAVGUN',atgm:'ATGM',stinger:'AA',sam:'AA',shorad:'LASER',mlrs:'MLRS',fpv:'FPV',ss:'TORP',ucav:'AIRMSL',cdr:'AIRMSL',cg:'CRUISE',cb:'CRUISE',ffg:'VLS',dcs:'VLS'};
const wsnd=(u,d)=>d!==u.d&&u.d.nav?'VLS':WSND[u.type]||(d.pj?'ATGM':'MG');
function impSnd(p,T){const x=p.tx,y=p.ty,alive=T&&!T.dead;if(p.air){sfx('EXP-AIR',x,y);return}
 if(onWater(x,y)&&!(alive&&!T.d.nav)){sfx('SPLASH',x,y);if(p.k==='torp'&&alive)sfx('EXP-M',x,y);return}
 if(p.k==='shell'){sfx(alive&&!T.b&&T.d.arm!=='inf'?'HIT-ARM':'EXP-S',x,y);return}
 if(p.k==='brk'){sfx('EXP-L',x,y);return}
 if(alive&&!T.b&&T.d.arm!=='inf'&&p.k==='missile')sfx('HIT-ARM',x,y);sfx(p.spl>45?'EXP-M':'EXP-S',x,y)}
const SL={};
function sfxLoops(){if(!AC||!SB['FLY-MSL'])return;const r=cam.d,on=running&&!paused&&!mute&&AC.state==='running';
 for(const[k,ok]of[['FLY-MSL',p=>p.k==='missile'||p.k==='aa'||(p.k==='rocket'&&p.prof)],['FLY-FPV',p=>p.k==='fpv']]){if(!SB[k])continue;let best=null,bd=1e9;
  if(on)for(const p of projs){if(!ok(p)||(p.vt>0))continue;const d=hyp(p.x-cam.x,p.y-cam.y);if(d<bd){bd=d;best=p}}
  const want=!!best&&bd<r*.9;let L=SL[k];
  if(want&&!L){const s=AC.createBufferSource();s.buffer=SB[k][0];s.loop=true;const g=AC.createGain();g.gain.value=0;s.connect(g);let o=g,pn=null;if(AC.createStereoPanner){pn=AC.createStereoPanner();g.connect(pn);o=pn}o.connect(AC.fx||AC.master);s.start();L=SL[k]={s,g,pn,off:0}}
  if(!L)continue;const t=AC.currentTime;L.g.gain.setTargetAtTime(want?(SFXV[k]||.3)*Math.max(0,1-bd/(r*.9))*clamp(760/r,.55,1.15):0,t,.08);
  if(want&&L.pn)L.pn.pan.setTargetAtTime(clamp(camSide(best.x,best.y)/(r*1.1),-1,1)*.6,t,.08);
  if(want)L.off=0;else if(++L.off>45){try{L.s.stop()}catch(e){}delete SL[k]}}
 if(on)for(const p of projs)if(!p.wh&&(p.k==='brk'||(p.k==='rocket'&&!p.prof)||p.k==='mrk'&&p.T>0)&&(p.k==='mrk'?p.T-p.t:hyp(p.tx-p.x,p.ty-p.y)/p.spd)<1.05){p.wh=1;sfx('FLY-RKT',p.tx,p.ty)}}
function sfx(k,x,y){if(k!=='ui'&&k!=='ok'&&k!=='bad')recEv(['s',k,x,y]);if(!AC||mute||AC.state!=='running')return;
 if(SFXA[k]||SFXM[k]){const al=SFXA[k];if(smp(al?al[0]:k,x,y,al&&al[1]))return;k=SFXF[al?al[0]:k]||'msl'}
 if(x!==undefined&&hyp(x-cam.x,y-cam.y)>cam.d*1.25)return;
 const now=AC.currentTime;if(lastS[k]&&now-lastS[k]<(k==='gun'?.07:.12))return;lastS[k]=now;
 try{const g=AC.createGain();g.connect(AC.fx||AC.master||AC.destination);
 if(k==='gun'||k==='boom'||k==='big'){const s=AC.createBufferSource();s.buffer=nbuf;const f=AC.createBiquadFilter();const L=k==='gun'?.06:k==='boom'?.35:.5;
  f.type=k==='gun'?'highpass':'lowpass';f.frequency.setValueAtTime(k==='gun'?1800:k==='boom'?900:500,now);if(k!=='gun')f.frequency.exponentialRampToValueAtTime(60,now+L);
  g.gain.setValueAtTime(k==='gun'?.05:k==='boom'?.22:.4,now);g.gain.exponentialRampToValueAtTime(.001,now+L);s.connect(f);f.connect(g);s.start(now);s.stop(now+L)}
 else if(k==='ui'){const s=AC.createBufferSource();s.buffer=nbuf;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(3400,now);f.Q.value=1.6;g.gain.setValueAtTime(.12,now);g.gain.exponentialRampToValueAtTime(.001,now+.03);s.connect(f);f.connect(g);s.start(now,Math.random()*.3);s.stop(now+.035);
  const o=AC.createOscillator(),g2=AC.createGain();o.type='sine';o.frequency.setValueAtTime(2300,now);o.frequency.exponentialRampToValueAtTime(1400,now+.025);g2.gain.setValueAtTime(.02,now);g2.gain.exponentialRampToValueAtTime(.001,now+.03);o.connect(g2);g2.connect(AC.fx||AC.master||AC.destination);o.start(now);o.stop(now+.035)}
 else if(k==='ok'||k==='bad'){(k==='ok'?[1180,1770]:[420,300]).forEach((f0,i)=>{const o=AC.createOscillator(),g2=AC.createGain(),t0=now+i*.055;o.type='sine';o.frequency.setValueAtTime(f0,t0);g2.gain.setValueAtTime(.0001,t0);g2.gain.exponentialRampToValueAtTime(k==='ok'?.035:.05,t0+.006);g2.gain.exponentialRampToValueAtTime(.001,t0+.07);o.connect(g2);g2.connect(AC.fx||AC.master||AC.destination);o.start(t0);o.stop(t0+.08)})}
 else if(k==='lz'){const o=AC.createOscillator(),L=.22;o.type='sine';o.frequency.setValueAtTime(2400,now);o.frequency.exponentialRampToValueAtTime(700,now+L);g.gain.setValueAtTime(.05,now);g.gain.exponentialRampToValueAtTime(.001,now+L);o.connect(g);o.start(now);o.stop(now+L)}
 else{const o=AC.createOscillator(),L=.25;o.type='sawtooth';o.frequency.setValueAtTime(520,now);o.frequency.exponentialRampToValueAtTime(140,now+L);g.gain.setValueAtTime(.04,now);g.gain.exponentialRampToValueAtTime(.001,now+L);o.connect(g);o.start(now);o.stop(now+L)}}catch(e){}}

