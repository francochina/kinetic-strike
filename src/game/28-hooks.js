function ksLogo(){if(!ksLogoP)ksLogoP=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=KS_LOGO});return ksLogoP}
async function shareCard(){const W_=1200,H_=630,c=document.createElement('canvas');c.width=W_;c.height=H_;const x=c.getContext('2d'),F_="'Chakra Petch',system-ui,sans-serif",I=cardInfo(),win=I.win;
 try{await Promise.race([Promise.all(['800 40px','700 20px','600 20px'].map(f=>document.fonts.load(f+" 'Chakra Petch'"))),new Promise(r=>setTimeout(r,1500))])}catch(e){}
 const pics=unitPics(I.top),rr=(X,Y,w,h,r_)=>{x.beginPath();x.roundRect?x.roundRect(X,Y,w,h,r_):x.rect(X,Y,w,h)},sp=v=>{try{x.letterSpacing=v}catch(e){}};
 x.fillStyle='#0b1216';x.fillRect(0,0,W_,H_);if(SNAP.c)x.drawImage(SNAP.c,0,0);
 let g=x.createLinearGradient(0,0,W_,0);g.addColorStop(0,'rgba(5,9,12,.93)');g.addColorStop(.5,'rgba(5,9,12,.74)');g.addColorStop(.62,'rgba(5,9,12,.32)');g.addColorStop(1,'rgba(5,9,12,'+(I.top.length?.45:.1)+')');x.fillStyle=g;x.fillRect(0,0,W_,H_);
 g=x.createLinearGradient(0,H_-170,0,H_);g.addColorStop(0,'rgba(5,9,12,0)');g.addColorStop(1,'rgba(5,9,12,.92)');x.fillStyle=g;x.fillRect(0,H_-170,W_,170);
 const acc=win?'#7cf08a':'#ff6a5a',glw=win?'rgba(124,240,138,':'rgba(255,106,90,';g=x.createRadialGradient(250,150,10,250,150,330);g.addColorStop(0,glw+'.16)');g.addColorStop(1,glw+'0)');x.fillStyle=g;x.fillRect(0,0,700,420);
 x.fillStyle=acc;x.fillRect(0,0,10,H_);
 x.textAlign='left';x.textBaseline='alphabetic';const lg=await ksLogo();if(lg){const lh=56,lw=lh*lg.width/lg.height;x.shadowColor='rgba(255,140,50,.55)';x.shadowBlur=22;x.drawImage(lg,62,18,lw,lh);x.shadowBlur=0}else{x.fillStyle='#f2b33d';x.font=`700 26px ${F_}`;sp('6px');x.fillText('KINETIC STRIKE',64,74);sp('0px')}
 x.shadowColor=glw+'.6)';x.shadowBlur=30;x.fillStyle=acc;x.font=`800 112px ${F_}`;const ttl=win?'VICTORY':'DEFEAT';x.fillText(ttl,58,186);x.shadowBlur=0;const tw=x.measureText(ttl).width;
 if(I.grade){const gx=58+tw+66,gy=136,GC={S:'#f6c945',A:'#7cf08a',B:'#6ec3ff',C:'#c9d6dc'}[I.grade];x.fillStyle='rgba(8,14,18,.8)';x.beginPath();x.arc(gx,gy,50,0,7);x.fill();x.strokeStyle=GC;x.lineWidth=3;x.stroke();
  x.textAlign='center';x.fillStyle='#8fa4ad';x.font=`700 12px ${F_}`;sp('3px');x.fillText('RANK',gx+2,gy-22);sp('0px');x.shadowColor=GC;x.shadowBlur=18;x.fillStyle=GC;x.font=`800 58px ${F_}`;x.fillText(I.grade,gx,gy+28);x.shadowBlur=0;x.textAlign='left'}
 // brag line with the difficulty in its colour
 const pre=(win?'Defeated ':'Fell to ')+(I.n===1?'a ':I.n+' '),post=' AI'+(I.n>1?'s':''),DC=DIFF_C[I.di];x.font=`700 30px ${F_}`;x.fillStyle='#eef3f5';x.fillText(pre,64,236);let bx_=64+x.measureText(pre).width;
 x.font=`800 30px ${F_}`;x.fillStyle=DC;x.shadowColor=DC;x.shadowBlur=12;sp('2px');x.fillText(I.dn.toUpperCase(),bx_,236);bx_+=x.measureText(I.dn.toUpperCase()).width;sp('0px');x.shadowBlur=0;x.font=`700 30px ${F_}`;x.fillStyle='#eef3f5';x.fillText(post,bx_,236);
 x.fillStyle='#9fb2ba';x.font=`600 20px ${F_}`;x.fillText(`${I.map}   ·   ${I.vs}   ·   ${fmt(stats.time)}   ·   $${Math.round(stats.sup).toLocaleString()} supply`,64,270);
 const chips=[['ENEMY LOSSES',stats.k],['YOUR LOSSES',stats.l],['BUILDINGS DESTROYED',stats.bk],['UNITS BUILT',stats.bu]].filter(c_=>c_[1]>0||c_[0]==='ENEMY LOSSES');let cx=64;
 for(const[lab,v]of chips){x.font=`800 46px ${F_}`;const vw=x.measureText(String(v)).width;x.font=`600 13px ${F_}`;sp('1px');const lw=x.measureText(lab).width;sp('0px');const w=Math.max(vw,lw)+34;if(cx+w>(I.top.length?712:1100))break;
  x.fillStyle='rgba(255,255,255,.07)';x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=1.5;rr(cx,296,w,100,14);x.fill();x.stroke();
  x.fillStyle='#fff';x.font=`800 46px ${F_}`;x.fillText(String(v),cx+17,353);x.fillStyle='#8fa4ad';x.font=`600 13px ${F_}`;sp('1px');x.fillText(lab,cx+17,380);sp('0px');cx+=w+12}
 // kill/loss ratio and earned badges
 let px_=64;const pill=(t,fg,bg,bo)=>{x.font=`800 15px ${F_}`;sp('2px');const w=x.measureText(t).width+28;x.fillStyle=bg;x.strokeStyle=bo;x.lineWidth=1.5;rr(px_,418,w,34,17);x.fill();x.stroke();x.fillStyle=fg;x.fillText(t,px_+14,441);sp('0px');px_+=w+10};
 const good=stats.k>=stats.l;pill('K/L '+I.kd.toFixed(1),good?'#7cf08a':'#ffb36a',good?'rgba(124,240,138,.12)':'rgba(255,179,106,.12)',good?'rgba(124,240,138,.6)':'rgba(255,179,106,.6)');
 for(const b of I.badges)pill('★ '+b,'#f6c945','rgba(246,201,69,.12)','rgba(246,201,69,.6)');
 // top units
 if(I.top.length){const X0=744,CW=W_-X0-48;x.fillStyle='#f2b33d';x.font=`700 17px ${F_}`;sp('4px');x.fillText('TOP UNITS',X0,66);sp('0px');
  const MED=[['#f6c945','#8a6410'],['#d9e1e6','#6b7880'],['#d9915a','#6e3f1c']],RK=['','VETERAN','ELITE','HEROIC'];
  I.top.forEach((u,i)=>{const Y=84+i*124,H=112;x.fillStyle='rgba(8,14,18,.74)';x.strokeStyle=i?'rgba(255,255,255,.14)':'rgba(246,201,69,.6)';x.lineWidth=i?1.5:2;rr(X0,Y,CW,H,16);x.fill();x.stroke();
   x.save();rr(X0,Y,CW,H,16);x.clip();const s_=x.createRadialGradient(X0+80,Y+H*.62,4,X0+80,Y+H*.62,110);s_.addColorStop(0,i===0?'rgba(246,201,69,.32)':'rgba(140,190,210,.2)');s_.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=s_;x.fillRect(X0,Y,190,H);
   if(pics[i])x.drawImage(pics[i],X0-8,Y-14,175,140);x.restore();
   const mx=X0+20,my=Y+22;x.fillStyle=MED[i][0];x.beginPath();x.arc(mx,my,15,0,7);x.fill();x.strokeStyle=MED[i][1];x.lineWidth=2;x.stroke();x.fillStyle=MED[i][1];x.font=`800 17px ${F_}`;x.textAlign='center';x.fillText(String(i+1),mx,my+6);x.textAlign='left';
   const tx=X0+172;let nm=D[u.type].n;x.font=`700 23px ${F_}`;while(x.measureText(nm).width>CW-182&&nm.length>4)nm=nm.slice(0,-2)+'…';x.fillStyle='#eef3f5';x.fillText(nm,tx,Y+38);
   x.fillStyle='#fff';x.font=`800 34px ${F_}`;x.fillText(String(u.kc),tx,Y+80);const kw=x.measureText(String(u.kc)).width;x.fillStyle='#8fa4ad';x.font=`600 17px ${F_}`;x.fillText(u.kc===1?'kill':'kills',tx+kw+8,Y+80);
   if(u.rank){x.fillStyle='#f2b33d';x.font=`700 14px ${F_}`;sp('2px');x.fillText('★'.repeat(u.rank)+'  '+RK[u.rank],tx,Y+101);sp('0px')}})}
 // challenge and call to action
 const host=gameURL().replace(/^https?:\/\//,'').replace(/\/$/,'');
 x.fillStyle='#fff';x.font=`700 33px ${F_}`;const ch=win?`Can you beat ${fmt(stats.time)} on `:'Think you can beat ';x.fillText(ch,64,H_-66);let chx=64+x.measureText(ch).width;x.fillStyle=DC;x.font=`800 33px ${F_}`;x.fillText(I.dn+'?',chx,H_-66);
 x.fillStyle='#9fb2ba';x.font=`600 18px ${F_}`;x.fillText('Free in your browser · no download · phone or PC',64,H_-34);
 x.font=`700 22px ${F_}`;const bt='PLAY FREE  ▶',bw=x.measureText(bt).width+44,bxx=W_-bw-56,by=H_-100;x.shadowColor='rgba(242,179,61,.55)';x.shadowBlur=22;x.fillStyle='#f2b33d';rr(bxx,by,bw,54,27);x.fill();x.shadowBlur=0;x.fillStyle='#1a1205';x.textAlign='center';x.fillText(bt,bxx+bw/2,by+35);
 x.textAlign='center';x.fillStyle='rgba(232,238,240,.8)';x.font=`600 16px ${F_}`;x.fillText(host,bxx+bw/2,by+80);x.textAlign='left';
 return new Promise(res=>c.toBlob(b=>res(b),'image/jpeg',.9))}
const SITE_URL='https://kinetic-strike.netlify.app/';
const onWeb=()=>/^https?:$/.test(location.protocol)&&!/claudeusercontent\.com$|claude\.ai$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
const gameURL=()=>onWeb()?location.origin+location.pathname.replace(/index\.html$/,''):SITE_URL;
// upload the result card once; the server returns a short link whose preview shows this match
function mkShort(){if(REC.short||REC.shortP||!onWeb()||!REC.cardB)return REC.shortP;const I_=cardInfo(),t=`${stats.win?'Victory':'Defeat'} · ${brag(I_)} · Kinetic Strike`,d=`${I_.map}, ${fmt(stats.time)}: ${stats.k} enemy losses${I_.grade?', rank '+I_.grade:''}. ${I_.win?`Can you beat ${fmt(stats.time)} on ${I_.dn}?`:`Think you can beat ${I_.dn}?`}`;
 const ac=new AbortController();setTimeout(()=>ac.abort(),8000);
 REC.shortP=fetch(location.origin+'/api/share?t='+encodeURIComponent(t)+'&d='+encodeURIComponent(d),{method:'POST',headers:{'content-type':'image/jpeg'},body:REC.cardB,signal:ac.signal}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.url)REC.short=j.url;return REC.short}).catch(()=>null).finally(()=>{REC.shortP=null});return REC.shortP}
const shareLink=()=>REC.short||gameURL();
const canFiles=f=>{try{return!!(navigator.share&&navigator.canShare&&navigator.canShare({files:f}))}catch(e){return false}};
function doShare(){const txt=shareTxt(),url=shareLink();
 const tryFiles=[REC.cardF?[REC.cardF]:null,REC.file?[REC.file]:null].find(f=>f&&canFiles(f));
 let p=null;
 try{if(tryFiles)p=navigator.share({files:tryFiles,title:'Kinetic Strike',text:txt+(url?' '+url:'')});else if(navigator.share)p=navigator.share({title:'Kinetic Strike',text:txt,url:url||undefined})}catch(e){p=Promise.reject(e)}
 if(!p){openShareP('');return}
 p.then(()=>toast('Shared')).catch(e=>{if(e&&e.name==='AbortError')return;openShareP(e&&e.name==='NotAllowedError'?'Your browser blocked the share sheet here.':'The share sheet could not open.')})}
function openShareP(why){const txt=shareTxt(),url=shareLink(),T=encodeURIComponent(txt),U=encodeURIComponent(url),TU=encodeURIComponent(txt+(url?' '+url:''));
 $('shareW').textContent=(why?why+' ':'')+(REC.vid?'To post the video, save it first, then attach it in the app.':'Share your result:');
 const L=[['WhatsApp','https://wa.me/?text='+TU],['X','https://twitter.com/intent/tweet?text='+T+(url?'&url='+U:'')],['Facebook','https://www.facebook.com/sharer/sharer.php?'+(url?'u='+U+'&':'')+'quote='+T],['Telegram','https://t.me/share/url?url='+(U||T)+'&text='+T]];
 $('shareL').innerHTML=L.map(([n,h])=>`<a class="big" href="${h}" target="_blank" rel="noopener">${n}</a>`).join('');$('shareP').classList.remove('hide')}
function copyTxt(t){const ok=()=>toast('Copied to clipboard');try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(ok,()=>legacy());return}}catch(e){}legacy();
 function legacy(){const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy');ok()}catch(e){toast('Could not copy',1)}a.remove()}}
$('shareCopy').onclick=()=>copyTxt(shareTxt()+(gameURL()?' '+gameURL():''));
$('shareVid').onclick=()=>{if(REC.vid){dl(REC.vid,'kinetic_strike_highlight.'+REC.ext);toast('Saving video…')}else toast('No video was recorded on this device',1)};
$('shareImg').onclick=()=>{if(REC.cardB){dl(REC.cardB,'kinetic_strike_result.png');toast('Saving picture…')}};
$('shareX').onclick=()=>$('shareP').classList.add('hide');
$('eShare').onclick=()=>{doShare();sfx('ui')};
$('eSave').onclick=()=>{if(REC.vid){dl(REC.vid,'kinetic_strike_highlight.'+REC.ext);toast('Highlight video saved')}};
$('eAgain').onclick=()=>{$('endS').classList.add('hide');hlStart(!REC.vid)};
$('eMenu').onclick=()=>{$('endS').classList.add('hide');const v=$('eVid');try{v.pause()}catch(e){}if(NETC)netQuit(true);running=false;$('menu').classList.remove('hide')};

$('xrOpenB').onclick=()=>{sfx('ui');$('xrFile').value='';$('xrFile').click()};
$('xrFile').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;if(f.size>40e6){toast('That file is too big to be a replay');return}$('loadS')&&$('loadS').classList.remove('hide');f.arrayBuffer().then(xrLoadBuf)};
$('eFull').onclick=()=>{const R=frBuild();if(!R){toast('There is no recording of this battle');return}$('endS').classList.add('hide');try{$('eVid').pause()}catch(e){}xrOpen(JSON.parse(JSON.stringify(R)))};
$('eRep').onclick=()=>{sfx('ui');shareReplay()};
$('repX').onclick=()=>$('repP').classList.add('hide');
$('repLink').onclick=()=>{if(!XRS||!XRS.url)return;const t=repText();if(navigator.share)navigator.share({title:'Kinetic Strike replay',text:t,url:XRS.url}).catch(e=>{if(!(e&&e.name==='AbortError'))navigator.clipboard&&navigator.clipboard.writeText(t+' '+XRS.url).then(()=>toast('Link copied'))});else navigator.clipboard&&navigator.clipboard.writeText(t+' '+XRS.url).then(()=>toast('Link copied'))};
$('repCopy').onclick=()=>{if(XRS&&XRS.url&&navigator.clipboard)navigator.clipboard.writeText(repText()+' '+XRS.url).then(()=>toast('Link copied')).catch(()=>toast('Copy the link above'))};
$('repFile').onclick=()=>{if(!XRS)return;const f=XRS.file;if(canFiles([f]))navigator.share({files:[f],title:'Kinetic Strike replay',text:repText()}).catch(e=>{if(!(e&&e.name==='AbortError')){dl(f,f.name);toast('Replay file saved')}});else{dl(f,f.name);toast('Replay file saved')}};
$('xrX').onclick=()=>xrExit();
$('xrPl').onclick=()=>{if(!XR)return;if(XR.t>=XR.dur){XR.seekTo=0}XR.play=!XR.play;xrUI(true)};
$('xrSp').onclick=()=>{if(!XR)return;const S=[.5,1,2,4,8];XR.spd=S[(S.indexOf(XR.spd)+1)%S.length];xrUI(true)};
$('xrR').oninput=e=>{if(!XR)return;XR.drag=1;const t=+e.target.value/1000*XR.dur;$('xrTm').textContent=fmt(t)+' / '+fmt(XR.dur);clearTimeout(XR.dt_);XR.dt_=setTimeout(()=>{if(XR)XR.seekTo=t},140)};
$('xrR').onchange=e=>{if(!XR)return;XR.drag=0;XR.seekTo=+e.target.value/1000*XR.dur};
$('xrF').onclick=()=>XR&&xrMode('follow');$('xrFr').onclick=()=>XR&&xrMode('free');
{const q=new URLSearchParams(location.search),rp=q.get('rp');
 if(rp&&/^[a-f0-9]{10,16}$/.test(rp)){const ls=$('loadS');ls&&ls.classList.remove('hide');$('menu').classList.add('hide');try{history.replaceState(null,'',location.pathname+(SZ!==128?'?sz='+SZ:''))}catch(e){}
  fetch('/api/replay/'+rp).then(r=>{if(!r.ok)throw new Error(r.status===404?'This replay has expired or the link is wrong.':'The replay could not be loaded.');return r.arrayBuffer()}).then(xrLoadBuf).catch(e=>{ls&&ls.classList.add('hide');$('menu').classList.remove('hide');toast(e.message||'The replay could not be loaded.')})}
 else if(location.hash==='#xr=local'){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}kvGet('xr',true).then(R=>{if(R)setTimeout(()=>xrOpen(R),60)}).catch(()=>{})}}

$('mpB').onclick=()=>{sfx('ui');mpOpen()};$('mpBack').onclick=()=>{$('mpS').classList.add('hide');$('menu').classList.remove('hide')};
$('mpCreate').onclick=()=>mpConnect(()=>mpSend({t:'create'}));$('mpJoin').onclick=()=>{const c=$('mpJoinCode').value.trim().toUpperCase();if(c.length<4){$('mpMsg').textContent='Type the room code';return}mpConnect(()=>mpSend({t:'join',code:c}))};
$('mpLeave').onclick=()=>{mpSend({t:'leave'});MP.room=null;mpRender()};$('mpMap').onchange=e=>{const i=+e.target.value,m=MAPS[i];mpSend({t:'map',i,sz:m.sz||128,M:m.custom?m.M:null,n:m.n})};
$('mpStart').onclick=()=>mpSend({t:'start'});$('netQ').onclick=()=>{if(confirm('Leave this battle? If a teammate is still playing, an AI takes over your base. Otherwise your side surrenders.'))netQuit()};
if(location.hash==='#mp'){try{const r=JSON.parse(sessionStorage.getItem('ks_mprej')||'null');sessionStorage.removeItem('ks_mprej');history.replaceState(null,'',location.pathname+location.search);if(r&&r.code){mpOpen();$('mpUrl').value=r.url;mpConnect(()=>mpSend({t:'join',code:r.code,rejoin:1}))}}catch(e){}}
$('hlSkip').onclick=()=>{if(RP){RP.t=RP.end;hlStep(0)}};

/* iPhone browsers have no fullscreen for web pages (only for videos). Added to the Home Screen the game opens with no
   browser bars, so on an iPhone the fullscreen buttons explain how to do that, and in the Home Screen app they are hidden. */
const IPHONE=/iPhone|iPod/.test(navigator.userAgent),STANDALONE=navigator.standalone===true||matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
function iosGuide(){$('iosG').classList.remove('hide')}
$('iosOk').onclick=()=>{$('iosG').classList.add('hide');try{localStorage.setItem('ks_iosg','1')}catch(e){}const t=$('iosTip');if(t)t.remove()};
if(STANDALONE)for(const id of['fs','fs2','fsb'])$(id).style.display='none';
else if(IPHONE){let seen=null;try{seen=localStorage.getItem('ks_iosg')}catch(e){}if(!seen){const b=document.createElement('button');b.id='iosTip';b.className='gl';b.textContent='PLAY FULL SCREEN: ADD TO HOME SCREEN';b.onclick=iosGuide;$('menu').appendChild(b)}}
function goFS(){const d=document.documentElement;if(IPHONE&&!(d.requestFullscreen||d.webkitRequestFullscreen)){iosGuide();return}try{if(document.fullscreenElement||document.webkitFullscreenElement){const x=document.exitFullscreen||document.webkitExitFullscreen;if(x)x.call(document);return}
 const f=d.requestFullscreen||d.webkitRequestFullscreen;if(!f){toast('This browser cannot switch to fullscreen',1);return}
 const p=f.call(d,{navigationUI:'hide'});if(p&&p.catch)p.catch(e=>toast('The browser refused fullscreen ('+((e&&e.message)||'no reason given')+')',1))}catch(e){toast('The browser refused fullscreen ('+e.message+')',1)}}
$('start').onclick=()=>{initAudio();try{AC&&AC.resume()}catch(e){}$('menu').classList.add('hide');$('setup').classList.remove('hide');SETUP.open()};
$('howB').onclick=()=>{initAudio();TUT.open()};TUT.init();SETUP.init();
$('fs').onclick=goFS;$('fs2').onclick=goFS;
$('pause').onclick=()=>{if(!running||over)return;if(!document.hidden)say(51);paused=true;$('ptitle').textContent='PAUSED';$('ptext').textContent='';$('resume').style.display='';$('pmenu').classList.remove('hide')};
$('resume').onclick=()=>{paused=false;$('pmenu').classList.add('hide')};
$('restart').onclick=()=>{$('pmenu').classList.add('hide');running=false;$('menu').classList.remove('hide')};
$('snd').onclick=()=>setMute(!mute);
$('setB').innerHTML=IC.gear;$('setB').onclick=setOpen;$('set2').onclick=setOpen;$('sDone').onclick=setClose;
$('sRes').onclick=()=>{$('pmenu').classList.add('hide');setClose();paused=false};
/* leaving the battle asks for a second tap */
function sQuitArm(on){sQuitArm.on=on;$('sQuit').textContent=on?'TAP AGAIN TO LEAVE':'MAIN MENU'}
$('sQuit').onclick=()=>{if(!sQuitArm.on){sQuitArm(true);return}sQuitArm(false);setClose();$('restart').onclick()};
$('smenu').addEventListener('pointerdown',e=>{if(e.target===$('smenu'))setClose()});
for(const[id,k]of[['sVo','vo'],['sFx','fx'],['sMu','mu']]){const r=$(id);r.addEventListener('input',()=>{VOL[k]=+r.value;setFill(r,k);applyVol();try{localStorage.setItem('ks_vol',JSON.stringify(VOL))}catch(e){}});
 r.addEventListener('change',()=>{if(k==='vo')testVo();else if(k==='fx')sfx('ok');else if(k==='mu'&&!MUS.mode)musTest()})}
function testVo(){if(mute)setMute(false);audioKick();VO.last[8]=-99;if(VO.cur){try{VO.cur.stop()}catch(e){}VO.cur=null}say(8,1)}
$('tVo').onclick=testVo;$('tMu').onclick=()=>{if(mute)setMute(false);audioKick();musTest()};
setTimeout(()=>{try{applyQuality()}catch(e){}},0);
for(const[id,k]of[['sCs','cs'],['sZs','zs']]){const r=$(id);r.addEventListener('input',()=>{SET[k]=+r.value;r.style.setProperty('--p',((r.value-50)/150*100)+'%');$(id+'V').textContent=r.value+'%';saveSet()})}
function segSync(){document.querySelectorAll('#smenu .sseg').forEach(g=>{const k=g.dataset.k;g.querySelectorAll('button').forEach(b=>b.classList.toggle('on',String(SET[k])===b.dataset.v))});
 for(const[id,k]of[['sCs','cs'],['sZs','zs']]){const r=$(id);r.value=SET[k];r.style.setProperty('--p',((SET[k]-50)/150*100)+'%');$(id+'V').textContent=SET[k]+'%'}
 $('cbNote').classList.toggle('show',running&&!over&&SET.cb!==(setOpen.cb0||SET.cb))}
document.querySelectorAll('#smenu .sseg').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=g.dataset.k;SET[k]=b.dataset.v;saveSet();segSync();sfx('ui');
 if(k==='q')applyQuality();if(k==='hap'&&SET.hap==='1')buzz(25);if(k==='hint'){kbTips();uiDirty=true}if(k==='mms'){layoutHud();if(running)clampCam()}if(k==='rot'&&SET.rot==='0'){cam.a=0;if(running)clampCam()}if(k==='cb'&&!running)applyCB();if(k==='vf'&&SET.vf!=='off')testVo()}));$('tFx').onclick=()=>{if(mute)setMute(false);audioKick();sfx('ok');setTimeout(()=>sfx('TANK'),250);setTimeout(()=>sfx('EXP-M'),900)};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running&&!over&&!paused)$('pause').onclick();if(!document.hidden){setTimeout(()=>repaintTerrain(),250);setTimeout(()=>repaintTerrain(),1500)}});
addEventListener('pageshow',()=>setTimeout(()=>repaintTerrain(),250));addEventListener('focus',()=>setTimeout(()=>repaintTerrain(),250));
cv.addEventListener('webglcontextrestored',()=>{groundTex.needsUpdate=true;repaintTerrain()});
window.__mp={vis:()=>{calcVis()},canPlace:(...a)=>canPlace(...a),send:m=>mpSend(m),cmd:c=>netCmd(c),route:(a,b,c)=>cmdRoute(a,b,c),NETC:()=>NETC,XR:()=>XR,MP};window.__iv={TUT,SETUP,get s(){return{placing,ents,teams,time,sel,cam,AI:teams&&teams.map(t=>t.ai),over,fx,projs,CFG}},D,tap,order,mk,usePower,placeB,canPlace,VERSION,get E(){return expl},get X(){return{coach:dt=>coachTick(dt),SB,sfx:(k,x,y)=>sfx(k,x,y),endGame:w=>endGame(w),showEnd:()=>showEnd(),REC:()=>REC,stats:()=>stats,SNAP,shareCard:()=>shareCard(),gameURL:()=>gameURL(),VO,UV,uvTick,say,initAudio,AC:()=>AC,bridges:()=>bridges,brgDmg,pads:()=>pads,padTap,padCheck,setPad:v=>{padMode=v},aiThink:a=>aiThink(a),cards:()=>cards,terr:()=>terr,blk:()=>blk,hgt:()=>hgt,altOf:e=>altOf(e),xr:{open:R=>xrOpen(R),build:()=>frBuild(),X:()=>XR,FR:()=>FR,step:d=>xrStep(d),seek:t=>{XR.seekTo=t},mode:m=>xrMode(m),exit:()=>xrExit(),gz:s=>gzEnc(s),load:b=>xrLoadBuf(b),hud:()=>xrHud()},hl:{start:r=>hlStart(r),step:d=>hlStep(d),rp:()=>RP,rec:()=>REC,end:()=>showEnd(),stats:()=>stats,spot:()=>pings},rend:(d)=>render(d||.05),live:()=>live,planBridge,run:(sec)=>{for(let t=0;t<sec;t+=.05)update(.05)},kill:e=>kill(e),HOUSES:()=>HOUSES,fogOff:()=>{updFog.off=1},PARTS:(t,tm)=>PARTS(t,tm),spawn:(b,k)=>spawn(b,k),padSpot,f47Room,setLoad,F47AM,cats:()=>CATS,tgtOf:u=>{const o=u.ord;return (o&&o.t==='atk'?byId.get(o.id):u.tgt?byId.get(u.tgt):null)||null},why:(u,T)=>{const ds=edge(u,T),R=u.d.range*hgB(u,T);return (ds<=R?(upOK(u,T)?(u.d.minR&&ds<u.d.minR?'tooClose':'inR'):'inR-butUphillBlind'):'far')+(u.path?' path':' nopath')},setShuttle:(u,k,x,y)=>setShuttle(u,k,x,y),sightOf:e=>sightOf(e),fogAlign:v=>{fogAlign.off=!v},ringPts:(x,y,r)=>{const o=[];for(let i=0;i<=48;i++){const a=i/48*2*PI,px=clamp(x+Math.cos(a)*r,0,WORLD-1),py=clamp(y+Math.sin(a)*r,0,WORLD-1),q=w2sA(px,py,GH(px,py));o.push([q.x,q.y])}return o},visA:()=>vis,MW:()=>MW,capOf:e=>capOf(e),lockWhy:k=>lockWhy(k),refreshBar:()=>refreshBar(),icons:()=>icons,roomFor:(A,u)=>roomFor(A,u),build:l=>build(l),SCN:()=>({BOATS,SURF,CTRY,FIELDS,VILLS,DECO,TURB:TURB.length,boat:!!boatG,calls:REN.info.render.calls,tris:REN.info.render.triangles}),HOUSE_AT:()=>HOUSE_AT,TRN:()=>TRN,digTrench,w2s:(x,y,h)=>w2s(x,y,h||0),toastTxt:()=>document.getElementById('toast').textContent,GH:(x,y)=>GH(x,y),TER:i=>terr[i],fxBoom,setGfx,XL:()=>XL,decals:()=>decals,noAuto:()=>{autoG=false},borderFlash,BFL:()=>BFL,repaintTerrain,terrLost,wipeTest:()=>{terrC.width=terrC.width;miniT.width=miniT.width;groundTex.needsUpdate=true},sqTap,litSq:()=>[...litSq],squads:()=>squads,goPatrol,segS,mmTest:{down:e=>mm.dispatchEvent(new PointerEvent('pointerdown',e)),move:e=>mm.dispatchEvent(new PointerEvent('pointermove',e)),up:e=>mm.dispatchEvent(new PointerEvent('pointerup',e)),big:()=>!!(mmH&&mmH.big),rect:()=>mmH&&mmH.big},vis:()=>vis,calcVis,LV:()=>LV,HMAX:()=>HMAX,s2wT,upOK,hgB,upP,lvlOf,calcTeams,MBS:()=>MBS,MBT:()=>MBT,brTap,setBr:u=>{brMode={u}},CHK:()=>CHK,addChunks,orbit,WIND:()=>WIND,RUB:()=>RUB,startRoute,goWaypoints,wpl:()=>wps,sils:()=>sils,fxDeath,water:(x,y)=>onWater(x,y),MUS:()=>MUS,WRK:()=>WK,FLY:()=>FLY,crashes:()=>crashes,falls:()=>falls,psN:()=>[psF.n,psS.n],sabotage,updCargoW,apcHealR,edgeScroll,lastG:()=>lastG,exStart,exTap,exGo,cmdMove,exM:()=>exMode,planClear,clearTile,launchDrones,usePower,sweeps:()=>sweeps,swT:()=>swT,armyF,callDamaged,snapPlace,FG,fireRL,unload,cmdRoute,sendRepair,wps,wpMode,forceFire,HUNT,aiKnownEnts,DBG,tick:()=>{calcDet();calcVis()}}},s2w,w2s,setGfx,REN,SC,sun,T3,CAMR,clampCam,step(n){for(let i=0;i<n;i++)update(.05)},get M(){return{mkPV,terr,hgt,hax,bridges,roads,mapPiles,seaM,seaD,navOK,blk,blkN,astar,P_CC,mir,IMG,MAPS,MODES,genMap,HAS_SEA,TH}},newGame,groundH};
})();
