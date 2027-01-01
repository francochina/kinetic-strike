/* ---------- full-battle replays: record the whole match, share it, watch it ---------- */
let FR=null,XR=null,XRS=null;
function frStart(seed){const rec=MAPS[CFG.map]||{};FR={seed,cfg:Object.assign(JSON.parse(JSON.stringify(CFG)),{seed}),map:{id:rec.id||null,i:CFG.map,n:rec.n||'',M:rec.custom?rec.M:null},f:[],p:[],ev:[],last:new Map(),lt:-1,lp:-1,pn:0,lo:null}}
const frA=a=>Math.round((((a||0)%TAU)+TAU)%TAU*40.6)&255;
function frQ(e){return[Math.round(e.x),Math.round(e.y),frA(e.ang),frA(e.tang),Math.max(0,Math.round(100*e.hp/(e.max||1))),Math.round(e.d.air?altOf(e):(e.gh||0)),e.b?(e.done?-1:Math.round((e.build||0)*10)):(e.path||e.mv?1:0)]}
function frSnap(){if(!FR)return;const C=[],R=[],sn=new Set(),L=FR.last;
 for(const e of ents){if(e.dead||e.pile)continue;sn.add(e.id);const q=frQ(e),k=q.join(','),o=L.get(e.id);if(o===k)continue;C.push(o===undefined?[e.id,...q,e.type,e.team]:[e.id,...q]);L.set(e.id,k)}
 for(const id of [...L.keys()])if(!sn.has(id)){R.push(id);L.delete(id)}
 FR.f.push([Math.round(time*10),Math.round(teams[0].money||0),Math.round(cam.x),Math.round(cam.y),Math.round(cam.d),C,R])}
function frProj(){if(!FR)return;const P=[];for(const p of projs){if(!p._pid)p._pid=++FR.pn;P.push([p._pid,p.k,Math.round(p.x),Math.round(p.y),Math.round(pH(p)),Math.round((p.a||0)*100)/100,p.tr||0])}
 const l=FR.p[FR.p.length-1];if(P.length||(l&&l[1].length))FR.p.push([Math.round(time*10),P])}
const frV=v=>typeof v==='number'?Math.round(v*10)/10:(v===undefined?null:v);
function frEv(a){if(!FR||XR)return;const t=Math.round(time*10),k=a[0];let o;
 if(k==='d'){const e=a[1];o=[t,'d',e.id,e.b?1:0,e.team]}
 else if(k==='x'){const s={};for(const q in a[1]){const v=a[1][q];if(typeof v==='number'||typeof v==='string'||typeof v==='boolean')s[q]=frV(v)}o=[t,'x',s]}
 else{o=[t,k];for(let i=1;i<a.length;i++){const v=a[i];o.push(v!==null&&typeof v==='object'?null:frV(v))}}
 FR.ev.push(o)}
function frOrd(u,o){if(!FR||XR||over)return;let x=o.x,y=o.y;if(o.t==='atk'){const T=byId.get(o.id);if(!T)return;x=T.x;y=T.y}if(x===undefined)return;const k=o.t+'|'+Math.round(x/8)+'|'+Math.round(y/8);if(FR.lo&&FR.lo.k===k&&time-FR.lo.t<.4)return;FR.lo={k,t:time};FR.ev.push([Math.round(time*10),'o',o.t,Math.round(x),Math.round(y)])}
function frBuild(){if(!FR||!FR.f.length)return null;const I=cardInfo();return{k:'ksr',v:1,ver:VERSION,sz:SZ,seed:FR.seed,cfg:FR.cfg,map:FR.map,dur:Math.round((stats.time||time)*10)/10,
 st:{k:stats.k,l:stats.l,bk:stats.bk,bl:stats.bl,bu:stats.bu,sup:Math.round(stats.sup),win:!!stats.win},info:{win:I.win,dn:I.dn,di:I.di,n:I.n,vs:I.vs,map:I.map,grade:I.grade,brag:brag(I)},f:FR.f,p:FR.p,ev:FR.ev}}
async function gzEnc(str){if(!window.CompressionStream)return new TextEncoder().encode(str);return new Uint8Array(await new Response(new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer())}
async function gzDec(buf){const u=new Uint8Array(buf);if(u[0]===0x1f&&u[1]===0x8b){if(!window.DecompressionStream)throw new Error('This browser cannot open replays. Update it and try again.');return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text()}return new TextDecoder().decode(u)}
function kvDB(){return new Promise((res,rej)=>{const r=indexedDB.open('ks',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function kvSet(k,v){const db=await kvDB();return new Promise((res,rej)=>{const tx=db.transaction('kv','readwrite');tx.objectStore('kv').put(v,k);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error)})}
async function kvGet(k,del){const db=await kvDB();return new Promise((res,rej)=>{const tx=db.transaction('kv','readwrite'),st=tx.objectStore('kv'),r=st.get(k);r.onsuccess=()=>{if(del)st.delete(k);res(r.result)};r.onerror=()=>rej(r.error)})}
/* sharing */
const repName=R=>`Kinetic Strike - ${R.st.win?'Victory':'Defeat'} ${fmt(R.dur).replace(':','-')}.ksreplay`;
async function shareReplay(){const R=frBuild();if(!R){toast('There is no recording of this battle');return}
 const b=$('eRep');b.disabled=true;b.textContent='PREPARING…';
 try{const gz=await gzEnc(JSON.stringify(R));XRS={R,file:new File([gz],repName(R),{type:'application/octet-stream'}),url:null};
  if(onWeb()&&gz.length<5.6e6){try{await mkShort();const sid=(REC.short||'').match(/\/s\/([a-f0-9]{12})/),u=new URL(location.origin+'/api/replay');u.searchParams.set('sz',SZ);if(sid)u.searchParams.set('s',sid[1]);
    u.searchParams.set('t',`Watch my battle · ${R.info.brag} · Kinetic Strike`);u.searchParams.set('d',`${R.st.win?'Victory':'Defeat'} on ${R.info.map} in ${fmt(R.dur)}: ${R.st.k} enemy losses. See how it was won, start to finish.`);
    const ac=new AbortController();setTimeout(()=>ac.abort(),25000);const r=await fetch(u,{method:'POST',headers:{'content-type':'application/octet-stream'},body:gz,signal:ac.signal});if(r.ok){const j=await r.json();if(j&&j.url)XRS.url=j.url}}catch(e){}}
  repPanel()}catch(e){toast('The replay could not be prepared')}finally{b.disabled=false;b.textContent='SHARE REPLAY'}}
function repPanel(){const p=$('repP'),u=XRS.url;$('repW').textContent=u?'Your friend taps the link and the whole battle plays in their browser. The link works for 90 days.':(onWeb()?'Links are not available right now, so send the replay file. Your friend opens the game, taps WATCH REPLAY and picks the file.':'Send the replay file. Your friend opens the game, taps WATCH REPLAY and picks the file.');
 $('repL').textContent=u||'';$('repL').style.display=u?'':'none';$('repLink').style.display=u?'':'none';$('repCopy').style.display=u?'':'none';$('repFile').textContent=canFiles([XRS.file])?'SEND FILE':'SAVE FILE';p.classList.remove('hide')}
function repText(){const R=XRS.R;return `Watch my battle in Kinetic Strike: ${R.info.brag} on ${R.info.map} in ${fmt(R.dur)}.`}
/* opening */
function xrLoadBuf(buf){return gzDec(buf).then(t=>{const R=JSON.parse(t);xrOpen(R)}).catch(e=>{$('loadS')&&$('loadS').classList.add('hide');toast(e&&e.message&&/browser/.test(e.message)?e.message:'That file is not a Kinetic Strike replay')})}
function custRecOf(M){return{id:'c_'+M.id,n:String(M.n||'Custom map').slice(0,28),d:String(M.d||'').trim()||'A map made in the Map Editor.',th:THEMES[M.th]?M.th:'temperate',sz:+M.sz,custom:1,cs:M.sym===4?4:2,plat:0,M,auto:(M.auto&&typeof M.auto==='object')?M.auto:{},
 pc:(M.ore||[]).filter(o=>Array.isArray(o)).map(o=>[o[0]|0,o[1]|0,+o[2]||20000]),gen(c){custGen(c,M)}}}
function xrOpen(R){if(!R||R.k!=='ksr'||!Array.isArray(R.f)){toast('That file is not a Kinetic Strike replay');return}
 if(R.sz!==SZ){kvSet('xr',R).then(()=>{location.href=location.pathname+'?sz='+R.sz+'#xr=local'}).catch(()=>toast('The replay could not be opened'));return}
 let mi=-1;if(R.map.M){const id='c_'+R.map.M.id;mi=MAPS.findIndex(m=>m.id===id);if(mi<0){MAPS.push(custRecOf(R.map.M));mi=MAPS.length-1}}else{mi=MAPS.findIndex(m=>m.id===R.map.id);if(mi<0)mi=MAPS.findIndex(m=>m.n===R.map.n)}
 if(mi<0){toast('This replay needs a map that this version does not have');return}
 if(RP)RP=null;XR={R,cfg0:JSON.stringify(CFG),t:0,spd:1,play:true,mode:'follow',em:new Map(),SA:new Map(),SB:new Map(),fi:-1,ei:0,pm:new Map(),ords:[],vt:0,dur:R.dur||((R.f[R.f.length-1][0])/10)};
 Object.assign(CFG,JSON.parse(JSON.stringify(R.cfg)),{map:mi});for(const id of['menu','setup','endS','pmenu','loadS'])$(id)&&$(id).classList.add('hide');
 try{initAudio()}catch(e){}newGame()}
function xrBegin(){over=true;paused=false;FR=null;document.body.classList.add('xr');const R=XR.R;
 {const v=parseFloat(String(R.ver||'').replace(/^v/,''));if(v&&v<9.3)setTimeout(()=>toast('This replay was recorded before hills were added (v9.3), so it may not play back exactly.'),1500)}
 $('xrTi').innerHTML=`<b class="${R.st.win?'w':'l'}">${R.st.win?'VICTORY':'DEFEAT'}</b> ${R.info.brag} · ${R.info.map}`;
 const mk=$('xrMk');mk.innerHTML='';const D_=XR.dur||1;for(const v of R.ev)if(v[1]==='d'&&v[3]===1){const i=document.createElement('i');i.className=v[4]===0?'l':'w';i.style.left=(100*v[0]/10/D_).toFixed(2)+'%';mk.appendChild(i)}
 $('xrO').classList.remove('hide');xrMode('follow');xrSeek(0);xrUI(true)}
function xrApply(S,fr){if(!fr)return S;for(const c of fr[5]){if(c.length>=10)S.set(c[0],{q:c.slice(1,8),ty:c[8],tm:c[9]});else{const o=S.get(c[0]);if(o)S.set(c[0],{q:c.slice(1,8),ty:o.ty,tm:o.tm})}}for(const id of fr[6])S.delete(id);return S}
function xrSeek(t){const F=XR.R.f,E=XR.R.ev;t=clamp(t,0,XR.dur);const fwd=t>=XR.t;let S=new Map(),i=-1;while(i+1<F.length&&F[i+1][0]/10<=t){i++;xrApply(S,F[i])}if(i<0){i=0;xrApply(S,F[0])}
 XR.fi=i;XR.SA=S;XR.SB=i+1<F.length?xrApply(new Map(S),F[i+1]):S;
 let j=0;while(j<E.length&&E[j][0]/10<=t)j++;if(fwd)for(let q=XR.ei;q<j;q++){const k=E[q][1];if(k==='tc'||k==='hd')xrEv(E[q],false)}XR.ei=j;
 XR.t=t;fx.length=0;projs=[];XR.pm.clear();XR.ords=[];XR.pi=0;xrMat();if(XR.mode==='follow')xrCam(1);XR.vt=-1}
function xrMk(r){const d=D[r.ty];if(!d)return null;let e;if(d.b)e=mk(r.ty,r.tm,Math.round(r.q[0]/TS-d.w/2),Math.round(r.q[1]/TS-d.h/2),{done:true});else e=mk(r.ty,r.tm,r.q[0],r.q[1]);if(d.sub&&XR.mode==='free')e.det=[1,1,1,1];return e}
function xrMat(){const F=XR.R.f,A=F[XR.fi],B=F[Math.min(XR.fi+1,F.length-1)],k=B&&A&&B[0]>A[0]?clamp((XR.t*10-A[0])/(B[0]-A[0]),0,1):0;
 const L=[],bm=new Map();for(const e of ents)if(e.pile){L.push(e);bm.set(e.id,e)}
 for(const[id,r]of XR.SA){let e=XR.em.get(id);if(e&&e.type!==r.ty)e=null;if(!e){e=xrMk(r);if(!e)continue;XR.em.set(id,e)}const n=XR.SB.get(id),q=n&&n.ty===r.ty?n.q:r.q,a=r.q;
  e.dead=false;e.x=a[0]+(q[0]-a[0])*k;e.y=a[1]+(q[1]-a[1])*k;e.ang=lerpH(a[2]/40.6,q[2]/40.6,k);e.tang=lerpH(a[3]/40.6,q[3]/40.6,k);e.hp=Math.max(1,a[4]/100*e.max);
  if(e.d.air)e.xa=a[5]+(q[5]-a[5])*k;else e.gh=a[5]+(q[5]-a[5])*k;if(e.b){e.done=a[6]<0;if(!e.done)e.build=a[6]/10}else{e.mv=!!a[6];e.path=null}
  L.push(e);bm.set(e.id,e)}
 for(const[id,e]of [...XR.em])if(!XR.SA.has(id)){e.dead=true;XR.em.delete(id)}ents=L;byId=bm;if(A)teams[0].money=A[1]}
function xrCam(snap){const F=XR.R.f,A=F[XR.fi],B=F[Math.min(XR.fi+1,F.length-1)];if(!A)return;const k=B[0]>A[0]?clamp((XR.t*10-A[0])/(B[0]-A[0]),0,1):0,tx=A[2]+(B[2]-A[2])*k,ty=A[3]+(B[3]-A[3])*k,td=A[4]+(B[4]-A[4])*k,f=snap?1:.25;cam.x+=(tx-cam.x)*f;cam.y+=(ty-cam.y)*f;cam.d+=(td-cam.d)*f;clampCam()}
function xrEv(v,on){const k=v[1];try{if(k==='tc'){clearTile(v[2]);return}if(k==='hd'){houseDestroy({house:v[2]});return}if(!on)return;
 if(k==='b')fxBoom(v[2],v[3],v[4],v[5],v[6]);else if(k==='f')fxFlash(v[2],v[3],v[4],v[5],v[6],v[7]);else if(k==='x'){const o=Object.assign({},v[2]);o.t=0;if(o.k==='tr')fxSpark(o.x2,o.y2,o.h2||6);fx.push(o)}
 else if(k==='d'){const e=XR.em.get(v[2]);if(e){fxDeath(e);if(e.b&&visAt(e.x,e.y))cam.sh=Math.max(cam.sh,3)}}else if(k==='s'){if(XR.spd<=2)sfx(v[2],v[3],v[4])}else if(k==='o')XR.ords.push({x:v[3],y:v[4],a:v[2]==='move'?0:1,t:performance.now()})}catch(_){}}
function xrProj(){const P=XR.R.p,tt=XR.t*10;if(!P.length){projs=[];return}while(XR.pi<P.length-1&&P[XR.pi+1][0]<=tt)XR.pi++;if(XR.pi>0&&P[XR.pi][0]>tt)XR.pi=0;
 const A=P[XR.pi],B=P[Math.min(XR.pi+1,P.length-1)];if(!A||A[0]>tt||tt-A[0]>4){projs=[];return}const k=B[0]>A[0]?clamp((tt-A[0])/(B[0]-A[0]),0,1):0,nb=new Map();for(const r of B[1])nb.set(r[0],r);const out=[],keep=new Set();
 for(const r of A[1]){const q=nb.get(r[0])||r;let o=XR.pm.get(r[0]);if(!o){o={k:r[1],tr:r[6]||undefined,x:0,y:0,a:0,hz:0};XR.pm.set(r[0],o)}o.x=r[2]+(q[2]-r[2])*k;o.y=r[3]+(q[3]-r[3])*k;o.hz=r[4]+(q[4]-r[4])*k;o.a=r[5];out.push(o);keep.add(r[0])}
 for(const id of [...XR.pm.keys()])if(!keep.has(id))XR.pm.delete(id);projs=out}
function xrStep(dt){const F=XR.R.f,E=XR.R.ev;if(XR.seekTo!==undefined){const s=XR.seekTo;XR.seekTo=undefined;xrSeek(s)}
 if(XR.play){XR.t=Math.min(XR.dur,XR.t+dt*XR.spd);if(XR.t>=XR.dur){XR.play=false;xrUI(true)}}
 while(XR.fi+1<F.length&&F[XR.fi+1][0]/10<=XR.t){XR.fi++;XR.SA=XR.SB;XR.SB=XR.fi+1<F.length?xrApply(new Map(XR.SA),F[XR.fi+1]):XR.SA}
 while(XR.ei<E.length&&E[XR.ei][0]/10<=XR.t)xrEv(E[XR.ei++],true);
 xrMat();xrProj();time=XR.t;for(let i=fx.length-1;i>=0;i--){fx[i].t+=dt*(XR.play?XR.spd:0);if(fx[i].t>=fx[i].life)fx.splice(i,1)}
 if(XR.mode==='follow'){xrCam(0);if(XR.t-XR.vt>.2||XR.vt<0){XR.vt=XR.t;calcVis();for(let i=0;i<NT;i++)if(vis[i])expl[i]=1}}
 else{const ks=cam.d*1.1*dt*SET.cs/100;let mv=false;if(keys.arrowleft){camPan(-ks,0);mv=true}if(keys.arrowright){camPan(ks,0);mv=true}if(keys.arrowup){camPan(0,ks);mv=true}if(keys.arrowdown){camPan(0,-ks);mv=true}if(mv)camHalt();if(mv)clampCam()}
 xrUI()}
function xrHud(){const now=performance.now();XR.ords=XR.ords.filter(o=>now-o.t<1100);if(!XR.ords.length)return;hx.save();hx.setTransform(dpr,0,0,dpr,0,0);
 for(const o of XR.ords){const a=(now-o.t)/1100,p=w2s(o.x,o.y);hx.globalAlpha=1-a;hx.strokeStyle=o.a?'#ff6a5a':'#7cf08a';hx.lineWidth=2.5;hx.beginPath();hx.ellipse(p.x,p.y,8+22*(1-a),(8+22*(1-a))*.55,0,0,TAU);hx.stroke();hx.beginPath();hx.ellipse(p.x,p.y,4,2.4,0,0,TAU);hx.fillStyle=hx.strokeStyle;hx.fill()}hx.restore()}
function xrUI(force){const n=performance.now();if(!force&&n-(xrUI.l||0)<120)return;xrUI.l=n;try{calcTeams();refreshBar()}catch(e){}$('xrTm').textContent=fmt(XR.t)+' / '+fmt(XR.dur);if(!XR.drag)$('xrR').value=Math.round(1000*XR.t/(XR.dur||1));$('xrPl').textContent=XR.play?'❚❚':'▶';$('xrSp').textContent=(XR.spd===.5?'½':XR.spd)+'×'}
function xrMode(m){XR.mode=m;$('xrF').classList.toggle('on',m==='follow');$('xrFr').classList.toggle('on',m==='free');
 if(m==='free'){updFog.off=1;vis.fill(1);expl.fill(1);for(const e of ents)if(e.d.sub)e.det=[1,1,1,1]}else{updFog.off=0;expl.fill(0);XR.vt=-1;for(const e of ents)if(e.d.sub&&e.team!==0)e.det=[0,0,0,0];xrCam(1)}updFog.f=1}
function xrExit(){if(!XR)return;const c=XR.cfg0;XR=null;updFog.off=0;try{Object.assign(CFG,JSON.parse(c))}catch(e){}document.body.classList.remove('xr');$('xrO').classList.add('hide');running=false;over=true;projs=[];fx.length=0;$('menu').classList.remove('hide')}

