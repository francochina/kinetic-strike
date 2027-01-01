/* ---------- menus ---------- */
/* ---------- end-of-battle highlight, stats and sharing ---------- */
const REC={fr:[],ev:[],lt:0,W:24};let RP=null;
function recReset(){REC.fr=[];REC.ev=[];REC.lt=-1;REC.vid=null;REC.pm=new Map()}
function recEv(a){if(NETS&&!over){nsEv(a);return}if(!RP&&stats&&!over){REC.ev.push([time,...a]);if(FR&&!XR)frEv(a)}}
function recSnap(){if(over)return;const F={t:time,e:[],p:[]};
 for(const e of ents){if(e.dead||e.pile)continue;F.e.push([e,e.x,e.y,e.ang||0,e.tang||0,e.hp,e.gh||0,e.b?(e.done?-1:e.build):(e.path||e.mv?1:0)])}
 for(const q of projs)F.p.push([q,q.x,q.y]);
 REC.fr.push(F);while(REC.fr.length&&time-REC.fr[0].t>REC.W)REC.fr.shift();while(REC.ev.length&&time-REC.ev[0][0]>REC.W)REC.ev.shift()}
const lerpH=(a,b,k)=>{let d=b-a;while(d>PI)d-=TAU;while(d<-PI)d+=TAU;return a+d*k};
function hlWeight(v){const k=v[1];return k==='d'?(v[2].b?9:v[2].d&&v[2].d.air?3:2.2):k==='b'?Math.min(2.5,(v[4]||4)/9)+.2:k==='x'?.18:k==='f'?.12:0}
function hlXY(v){return v[1]==='d'||v[1]==='x'?[v[2].x,v[2].y]:v[1]==='s'?[v[3],v[4]]:[v[2],v[3]]}
function hlFocus(t,cx,cy){let sx=0,sy=0,sw=0;for(const v of REC.ev){const d_=v[0]-t;if(d_<-1.5||d_>3)continue;let w=hlWeight(v);if(!w)continue;const p=hlXY(v);if(p[0]===undefined)continue;if(cx!==undefined){const ds=hyp(p[0]-cx,p[1]-cy)/700;w/=1+ds*ds}sx+=p[0]*w;sy+=p[1]*w;sw+=w}return sw>.3?[sx/sw,sy/sw]:null}
function hlHot(t0,t1){const B=new Map(),G=TS*20;let best=null,bw=0;for(const v of REC.ev){if(v[0]<t0||v[0]>t1)continue;const w=hlWeight(v)*(1+(v[0]-t0)/(t1-t0+.01));if(!w)continue;const p=hlXY(v);if(p[0]===undefined)continue;const k=Math.floor(p[0]/G)+','+Math.floor(p[1]/G),o=B.get(k)||{x:0,y:0,w:0};o.x+=p[0]*w;o.y+=p[1]*w;o.w+=w;B.set(k,o);if(o.w>bw){bw=o.w;best=o}}return best?[best.x/best.w,best.y/best.w]:[cam.x,cam.y]}
function hlStart(rec){const F=REC.fr;if(F.length<2){showEnd();return}say(52,1);
 const t1=F[F.length-1].t,t0=Math.max(F[0].t,t1-20);let fi=0;while(fi<F.length-1&&F[fi+1].t<=t0)fi++;
 RP={t:t0,t0,t1,end:t1+2.2,fi,ei:0,rec:rec&&!!window.MediaRecorder};while(RP.ei<REC.ev.length&&REC.ev[RP.ei][0]<t0)RP.ei++;
 wrecksClear();for(const r of RUB)if(r.t<REC.W+3){r.t=99;r.g.visible=false}fallsClear();crashes.length=0;delayed.length=0;fx.length=0;
 vis.fill(1);expl.fill(1);sel=[];pings=[];scans=[];const h=hlHot(t0,t1);cam.x=h[0];cam.y=h[1];cam.d=Math.min(620,Math.max(430,cam.d));RP.d0=cam.d;clampCam();
 paused=true;document.body.classList.add('hl');$('pmenu').classList.add('hide');$('endS').classList.add('hide');$('hlO').classList.remove('hide');$('hlW').textContent=stats.win?'VICTORY':'DEFEAT';$('hlRec').style.display=RP.rec?'':'none';
 if(RP.rec)hlRecStart()}
function hlStep(dt){const F=REC.fr;RP.t+=dt;const t=Math.min(RP.t,RP.t1);if(!RP.sn&&F.length&&t>=F[0].t+(RP.t1-F[0].t)*.72){RP.sn=1;SNAP.want=1}
 while(RP.fi<F.length-2&&F[RP.fi+1].t<=t)RP.fi++;const A=F[RP.fi],B=F[Math.min(RP.fi+1,F.length-1)],k=B.t>A.t?clamp((t-A.t)/(B.t-A.t),0,1):0;
 const nb=new Map();for(const r of B.e)nb.set(r[0],r);const L=[],bm=new Map();
 for(const r of A.e){const e=r[0],q=nb.get(e)||r;e.dead=false;e.x=r[1]+(q[1]-r[1])*k;e.y=r[2]+(q[2]-r[2])*k;e.ang=lerpH(r[3],q[3],k);e.tang=lerpH(r[4],q[4],k);e.hp=r[5];e.gh=r[6]+(q[6]-r[6])*k;
  if(e.b){e.done=r[7]<0;if(!e.done)e.build=r[7]}else{e.mv=!!r[7];if(!r[7])e.path=null}
  if(e.m&&!e.m.parent){entRoot.add(e.m);live.set(e.id,e.m)}L.push(e);bm.set(e.id,e)}
 ents=L;byId=bm;
 const pp=[];const nbp=new Map();for(const r of B.p)nbp.set(r[0],r);for(const r of A.p){let x=REC.pm.get(r[0]);if(!x){x=Object.assign({},r[0],{lx:undefined,q0:undefined,sv:undefined,_rs:undefined,pt:undefined,bt:undefined});REC.pm.set(r[0],x)}const q=nbp.get(r[0])||r;x.x=r[1]+(q[1]-r[1])*k;x.y=r[2]+(q[2]-r[2])*k;pp.push(x)}projs=pp;
 const E=REC.ev;while(RP.ei<E.length&&E[RP.ei][0]<=t){const v=E[RP.ei++];try{if(v[1]==='b')fxBoom(v[2],v[3],v[4],v[5],v[6]);else if(v[1]==='f')fxFlash(v[2],v[3],v[4],v[5],v[6],v[7]);else if(v[1]==='x'){const o=Object.assign({},v[2]);o.t=0;if(o.k==='tr')fxSpark(o.x2,o.y2,o.h2||6);fx.push(o)}else if(v[1]==='d'){fxDeath(v[2]);if(v[2].b)cam.sh=Math.max(cam.sh,5)}else if(v[1]==='s')sfx(v[2],v[3],v[4])}catch(_){}}
 for(let i=fx.length-1;i>=0;i--){fx[i].t+=dt;if(fx[i].t>=fx[i].life)fx.splice(i,1)}
 time=t;const f=hlFocus(t,cam.x,cam.y);if(f){const a=Math.min(1,dt*1.3);cam.x+=(f[0]-cam.x)*a;cam.y+=(f[1]-cam.y)*a}
 cam.d=RP.d0*(1-.18*clamp((RP.t-RP.t0)/(RP.end-RP.t0),0,1));clampCam();
 $('hlP').style.width=(100*clamp((RP.t-RP.t0)/(RP.end-RP.t0),0,1)).toFixed(1)+'%';
 if(RP.t>=RP.end)hlEnd()}
function hlRecStart(){try{const c=document.createElement('canvas'),rw=Math.min(1280,cv.width)&~1,rh=Math.round(rw*cv.height/cv.width)&~1;c.width=rw;c.height=rh;RP.rc=c;RP.rx=c.getContext('2d');
  const st=c.captureStream(30);if(AC&&AC.master&&AC.createMediaStreamDestination){RP.md=AC.createMediaStreamDestination();AC.master.connect(RP.md);for(const tr of RP.md.stream.getAudioTracks())st.addTrack(tr)}
  const mt=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(m=>{try{return MediaRecorder.isTypeSupported(m)}catch(e){return false}})||'';
  const mr=new MediaRecorder(st,mt?{mimeType:mt,videoBitsPerSecond:4e6}:{videoBitsPerSecond:4e6}),ch=[];mr.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};
  mr.onstop=()=>{const ty=(mr.mimeType||mt||'video/webm').split(';')[0];if(ch.length){REC.vid=new Blob(ch,{type:ty});REC.ext=ty.includes('mp4')?'mp4':'webm'}showEnd()};
  mr.start(500);RP.mr=mr}catch(e){RP.mr=null;RP.rec=false}}
function hlCap(){if(!RP||!RP.rx)return;const x=RP.rx,w=RP.rc.width,h=RP.rc.height;x.drawImage(cv,0,0,w,h);try{x.drawImage(hudC,0,0,w,h)}catch(e){}
 const bh=Math.round(h*.08);x.fillStyle='#000';x.fillRect(0,0,w,bh);x.fillRect(0,h-bh,w,bh);x.textBaseline='middle';x.font=`700 ${bh*.42|0}px system-ui`;x.fillStyle='#ffb35a';x.textAlign='left';x.fillText('KINETIC STRIKE',bh*.5,bh/2);
 x.fillStyle=stats.win?'#7cf08a':'#ff6a5a';x.textAlign='right';x.fillText((stats.win?'VICTORY':'DEFEAT')+' · '+fmt(stats.time),w-bh*.5,bh/2);x.font=`600 ${bh*.34|0}px system-ui`;x.fillStyle='#cfd8dc';x.textAlign='center';
 x.fillText(`Enemy losses ${stats.k}  ·  Your losses ${stats.l}  ·  Buildings destroyed ${stats.bk}`,w/2,h-bh/2)}
function hlEnd(){const r=RP;RP=null;time=stats.time;$('hlO').classList.add('hide');document.body.classList.remove('hl');
 if(r&&r.md){try{AC.master.disconnect(r.md)}catch(e){}}if(r&&r.mr&&r.mr.state!=='inactive'){r.mr.stop();return}showEnd()}
function endStats(){const S=stats,mv=S.mvp?`${short(D[S.mvp.type].n)} · ${S.mvp.kc} kills${S.mvp.rank?' · '+['','Veteran','Elite','Heroic'][S.mvp.rank]:''}`:'—';
 const MD_=MODES[CFG.mode]||MODES[0],en=teams.filter((t,i)=>i&&foe(0,i)),al=teams.filter((t,i)=>i&&!foe(0,i)),dl=a=>[...new Set(a.map(t=>DIFF_N[t.ai?t.ai.diff:1]))].join(' / ');
 if(NETC){const nm=NETC.nm||[],who=i=>{const q=nm[(i+NETC.p)%NETC.n];return q?(q[0]||'AI '+(DIFF_N[q[2]]||'')):'?'},foes=[],mates=[];teams.forEach((t,i)=>{if(i)(foe(0,i)?foes:mates).push(who(i))});
  return[['Battle','Online · '+(mates.length+1)+' v '+foes.length],['Opponents',foes.join(', ')||'—'],...(mates.length?[['Teammates',mates.join(', ')]]:[]),['Battle time',fmt(S.time)],['Enemy losses',S.k],['Your losses',S.l],['Buildings destroyed',S.bk],['Buildings lost',S.bl],['Units built',S.bu],['Supply collected','$'+Math.round(S.sup).toLocaleString()],['Top unit',mv]]}
 return[['Battle',MD_.n+' · '+en.length+' '+(en.length===1?'enemy':'enemies')+(al.length?' · '+al.length+' ally':'')],['Difficulty',dl(en)+(al.length?' (ally '+dl(al)+')':'')],['Battle time',fmt(S.time)],['Enemy losses',S.k],['Your losses',S.l],['Buildings destroyed',S.bk],['Buildings lost',S.bl],['Units built',S.bu],['Supply collected','$'+Math.round(S.sup).toLocaleString()],['Top unit',mv]]}
function showEnd(){paused=true;$('eTitle').textContent=stats.win?'VICTORY':'DEFEAT';$('eTitle').className=stats.win?'win':'loss';
 $('eStats').innerHTML=endStats().map(r=>`<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');
 const v=$('eVid');if(REC.vid){if(v.src)try{URL.revokeObjectURL(v.src)}catch(e){}v.src=URL.createObjectURL(REC.vid);v.style.display='';v.play().catch(()=>{})}else{v.removeAttribute('src');v.style.display='none'}
 $('eSave').style.display=REC.vid?'':'none';$('shareP').classList.add('hide');$('repP').classList.add('hide');XRS=null;$('endS').classList.remove('hide');
 REC.file=REC.vid?new File([REC.vid],'kinetic_strike_highlight.'+REC.ext,{type:REC.vid.type}):null;REC.cardF=null;REC.short=null;const mk=()=>shareCard().then(b=>{if(b){REC.cardB=b;REC.cardF=new File([b],'kinetic_strike_result.jpg',{type:'image/jpeg'});mkShort()}}).catch(()=>{});if(!SNAP.c){SNAP.want=1;setTimeout(mk,120)}else mk()}
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}
