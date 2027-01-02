/* ---------- UI ---------- */
const tray=$('tray'),tabs=$('tabs'),infoEl=$('info'),wheel=$('wheel'),alertB=$('alert'),catsEl=$('cats'),ctxEl=$('ctx');
let cards=[],trayOpen=null,trayKey=0,sellArm=0,wheelOpen=false,alertPos=null,chipSig='',speed=1,wpMode=false,wps=[],plusH=null;/* plusH: the +1 button is being held {id,t,used}; units tapped meanwhile join the selection */
const BASE=['pp','sc','bk','wf','rd','ny','af','tc','sfc','stc'],DEFS=['gt','sam','rdr','cb','rl'],squads=[[],[],[],[],[]];
const buzz=ms=>{if(SET.hap==='0')return;try{navigator.vibrate&&navigator.vibrate(ms)}catch(_){}};
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
const short=n=>n.replace('Drone Airfield','Airfield').replace('Space Command','Space Cmd').replace('AT Missile Team','AT Team').replace('AA Missile Team','AA Team').replace('Rocket Artillery','Rocket Arty').replace('Supply Hauler','Hauler').replace('Main Battle Tank','MBT').replace('Loitering Munition','Loiter Mun.').replace('Amphibious AAV','AAV').replace('Attack Submarine','Submarine').replace('Missile Cruiser','Cruiser').replace('Coastal Battery','Coast Battery');
const selU=()=>sel.filter(u=>!u.b&&!u.dead);
function center(a){let x=0,y=0;for(const u of a){x+=u.x;y+=u.y}camGo(x/a.length,y/a.length)}
// line icons (no emoji)
const SV=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const PATROL_ICO=SV('<path d="M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4"/><path d="M20 12a8 8 0 0 1-14 5.3"/><path d="M6 21v-4h4"/>');
const BR_ICO=SV('<path d="M2 17h20"/><path d="M3 17v-3.5c4-4.5 14-4.5 18 0V17"/><path d="M7.5 12.6V17M12 11.5V17M16.5 12.6V17"/>');
   const IC={
 inf:SV('<path d="M3 16.8C2.4 8 7 2.8 12.8 2.8c5.4 0 8.8 3.6 8.4 8.8H12c-1.6 0-2.8.8-3.6 2.4l-1.6 2.8z"/><path d="M5.6 14l1.4-2.9c.8-1.6 2-2.4 3.6-2.4h8.2"/><rect x="9" y="4.4" width="5.4" height="2.4" rx=".5"/><path d="M10.6 12.6l2.4 7.2c.3.9-.2 1.6-1.1 1.6H9.2"/><path d="M5.4 16.6l3.8 4.8"/>'),
 veh:SV('<rect x="2.5" y="14" width="19" height="5.4" rx="2.7"/><path d="M5.5 14l1.4-3.2h9.6l1.4 3.2"/><path d="M8.5 10.8V8.2h5.6v4.5"/><path d="M14.1 9.2h7.2"/><circle cx="7" cy="16.7" r=".6"/><circle cx="12" cy="16.7" r=".6"/><circle cx="17" cy="16.7" r=".6"/>'),
 air:SV('<path d="M12 2.4l1.4 6.2 7.8 4.4v2.6l-7.8-1.9-.4 4.7 2.7 2v1.5L12 21l-3.7.9v-1.5l2.7-2-.4-4.7-7.8 1.9V13l7.8-4.4z"/>'),
 nav:SV('<path d="M2.4 14.6h19.2l-2.7 4.4H5.1z"/><path d="M6 14.6v-3h8.6v3"/><path d="M8.6 11.6V8.6h4v3"/><path d="M10.6 8.6V5.2"/><path d="M15.4 13.1h3.4"/><path d="M2 21.6c1.7 0 1.7-.9 3.3-.9s1.7.9 3.3.9 1.7-.9 3.4-.9 1.6.9 3.3.9 1.7-.9 3.3-.9 1.7.9 3.4.9"/>'),
 base:SV('<path d="M3 20.5V10.2l5 3.1v-3.1l5 3.1V6.8h4.6v13.7z"/><path d="M2 20.5h20"/><path d="M14.6 9.4h.01M14.6 12.4h.01"/><path d="M17.6 6.8V3.5h2.6"/>'),
 coin:SV('<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v4.6c0 1.7 3.1 3 7 3s7-1.3 7-3V7"/><path d="M5 11.6v4.6c0 1.7 3.1 3 7 3s7-1.3 7-3v-4.6"/>'),
 bolt:SV('<path class="f" d="M13.4 2.2 5.2 13h6.2l-1.2 8.8L18.6 11h-6.3z"/>'),
 gear:SV('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.85 1.85M16.65 16.65l1.85 1.85M5.5 18.5l1.85-1.85M16.65 7.35l1.85-1.85"/><circle cx="12" cy="12" r="6.4"/>'),
 sndOn:SV('<path d="M3.5 9.2h4l5-4v13.6l-5-4h-4z"/><path d="M16 8.6a4.8 4.8 0 0 1 0 6.8"/><path d="M18.6 6a8.6 8.6 0 0 1 0 12"/>'),
 sndOff:SV('<path d="M3.5 9.2h4l5-4v13.6l-5-4h-4z"/><path d="M16.4 9.5l5 5M21.4 9.5l-5 5"/>'),
 ff:SV('<path class="f" d="M3.5 6.2 11 12l-7.5 5.8zM12 6.2 19.5 12 12 17.8z"/>'),
 pause:SV('<path d="M8.5 5.5v13M15.5 5.5v13" style="stroke-width:3"/>'),
 fs:SV('<path d="M4 9.2V4h5.2M14.8 4H20v5.2M20 14.8V20h-5.2M9.2 20H4v-5.2"/>'),
 swords:SV('<path d="M4 4l10.6 10.6M12.6 17l4.4-4.4M14.8 14.8l4.4 4.4M20 4 9.4 14.6M7 12.6l4.4 4.4M9.2 14.8l-4.4 4.4"/>'),
 warn:SV('<path d="M12 3.2 2.2 20.2h19.6z"/><path d="M12 9.4v5.2M12 17.3v.1"/>'),
 x:SV('<path d="M6 6l12 12M18 6 6 18"/>'),ok:SV('<path d="M4.5 12.6l5 5L19.5 7"/>'),
 flag:SV('<path d="M5.5 21V3.8"/><path d="M5.5 4.4h11.2l-2.3 3.7 2.3 3.7H5.5"/>'),
 alert:SV('<path d="M2.4 12s3.6-6.4 9.6-6.4 9.6 6.4 9.6 6.4-3.6 6.4-9.6 6.4S2.4 12 2.4 12z"/><circle cx="12" cy="12" r="2.8"/>'),
 focus:SV('<circle cx="12" cy="12" r="7"/><path d="M12 2.4v5M12 16.6v5M2.4 12h5M16.6 12h5"/><circle class="f" cx="12" cy="12" r="1.3"/>'),
 stop:SV('<rect x="6" y="6" width="12" height="12" rx="1.6"/>'),
 guard:SV('<path d="M12 3 4.6 6v5.4c0 4.6 3.1 8.2 7.4 9.6 4.3-1.4 7.4-5 7.4-9.6V6z"/>'),
 wrench:SV('<path d="M14.6 5.2a4.4 4.4 0 0 0-5.6 5.6L3.6 16.2a2 2 0 0 0 2.8 2.8l5.4-5.4a4.4 4.4 0 0 0 5.6-5.6l-2.7 2.7-2.6-.5-.5-2.6z"/>'),
 unload:SV('<path d="M3.5 16V5.5h11V16"/><path d="M9 11h11.5M17 7.5l3.5 3.5-3.5 3.5"/><path d="M2.5 19.5h19"/>'),
 types:SV('<rect x="4" y="4" width="6.6" height="6.6" rx="1.2"/><rect x="13.4" y="4" width="6.6" height="6.6" rx="1.2"/><rect x="4" y="13.4" width="6.6" height="6.6" rx="1.2"/><rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1.2"/>'),
 undo:SV('<path d="M9 6.5 4.5 11 9 15.5"/><path d="M5 11h9.5a5 5 0 0 1 0 10H12"/>')};
$('moneyI').innerHTML=IC.coin;$('pwrI').innerHTML=IC.bolt;$('fsb').innerHTML=IC.fs;alertB.innerHTML=IC.warn+'<span>JUMP</span>';
const MAKER={};for(const k in D)if(D[k].makes)for(const u of D[k].makes)MAKER[u]=k;
const AREA_ICO=SV('<circle cx="12" cy="12" r="9" stroke-dasharray="4 2.5"/><path d="M12 7.2 8 8.8v2.9c0 2.5 1.7 4.4 4 5.1 2.3-.7 4-2.6 4-5.1V8.800z"/>'),gaSz=r=>['S','M','L'][GA_R.indexOf(r)]||'M',gaNext=r=>GA_R[(GA_R.indexOf(r)+1)%GA_R.length];
const CATS=[{k:'inf',n:'Infantry',items:['rifle','atgm','stinger','fpv','mor','snp','sf','med','cyb','eng']},{k:'veh',n:'Vehicles',items:['truck','scout','apc','ifv','mbt','rdog','shorad','mlrs','d9','mbr']},{k:'air',n:'Aircraft',items:['sdr','loiter','ucav','f47','heli','tlt']},{k:'nav',n:'Naval',items:['pb','aav','lhd','ffg','ddg','dcs','ss','cg']},{k:'base',n:'Base',items:[...BASE]},{k:'def',n:'Defense',items:[...DEFS]}];
const CATOF={};for(const c of CATS)for(const k of c.items)CATOF[k]=c.k;
const producers=k=>ents.filter(e=>!e.dead&&e.team===0&&e.b&&e.done&&e.type===MAKER[k]);
const lockWhy=k=>{const d=D[k],tm=teams[0];if(!HAS_SEA&&(k==='ny'||d.nav))return 'No open water on this map';if(!d.b&&!tm.has[MAKER[k]])return 'Requires '+D[MAKER[k]].n;if(d.req&&!tm.has[d.req])return 'Requires '+D[d.req].n;if(k==='f47'&&!f47Room(0))return 'Each Airfield holds '+F47N+' Stealth Fighters';return ''};
function cancelOne(k){if(NETC){if(producers(k).some(b=>b.queue.includes(k))){netCmd({c:'cq',k});toast(short(D[k].n)+' cancelled');buzz(20)}else toast('Nothing queued — hold a card to cancel');return}for(const b of producers(k).reverse()){const i=b.queue.lastIndexOf(k);if(i>=0){b.queue.splice(i,1);if(i===0)b.prog=0;teams[0].money+=D[k].cost;toast(short(D[k].n)+' cancelled');buzz(20);refreshBar();return}}toast('Nothing queued — hold a card to cancel')}
function card(k){if(cards.some(o=>o.k===k))return;const d=D[k],build=!!d.b,c=el('button','gl card');c.style.backgroundImage=`url(${icon(k)})`;c.appendChild(el('b','',short(d.n)));const pr=el('span','','$'+d.cost);c.appendChild(pr);const q=el('em');c.appendChild(q);const pg=el('u');c.appendChild(pg);
 let ht=0,held=false;c.onpointerdown=()=>{held=false;clearTimeout(ht);if(!build)ht=setTimeout(()=>{held=true;cancelOne(k)},450)};c.onpointerup=c.onpointerleave=c.onpointercancel=()=>clearTimeout(ht);
 c.onclick=()=>{if(held)return;const tm=teams[0],why=lockWhy(k);if(why){toast(why);sfx('bad');return}if(tm.money<d.cost){toast('Insufficient funds');sfx('bad');return}
  if(build){sel=[];targeting=null;trayOpen=null;const g0=s2w(W/2,H*.45)||cam;placing={type:k,tx:clamp(tile(g0.x)-(d.w>>1),0,MW-d.w),ty:clamp(tile(g0.y)-(d.h>>1),0,MH-d.h)};placing.ok=canPlace(0,k,placing.tx,placing.ty,0);if(!placing.ok&&(d.coastal||d.shore))snapPlace(placing.tx,placing.ty);uiDirty=true;sfx('ui');buzz(10)}
  else{const ps=producers(k).sort((a,b)=>a.queue.length-b.queue.length),b=ps[0];if(b.queue.length>=6){toast('Queue full');return}if(tm.units>=CAP){toast('Unit cap reached');return}if(NETC)netCmd({c:'q',k});else{tm.money-=d.cost;b.queue.push(k);tm.units++}sfx('ui');say(7);buzz(8);refreshBar()}};
 tray.appendChild(c);cards.push({c,k,build,q,pg,pr})}
function tbtn(t,fn,cls){const b=el('button','gl tb '+(cls||''));b.innerHTML=t;b.onclick=fn;tabs.appendChild(b);return b}
const catBtn={};
const DEF_ICO=SV('<path d="M3 20.6h18"/><path d="M5.4 20.6l1.4-4.4h10.4l1.4 4.4"/><path d="M7.6 16.2v-2.6a4.4 4.2 0 0 1 8.8 0v2.6z"/><path d="M14.6 11.4l6.6-2.6"/><path d="M14.4 13.2l6.4-1.6"/><circle cx="10.4" cy="13.4" r=".7"/>');
function buildCats(){catsEl.innerHTML='';for(const c of CATS){const b=el('button','gl cat');b.innerHTML=(IC[c.k]||DEF_ICO)+'<span>'+c.n+'</span><em></em><u></u>';b.onclick=()=>{trayOpen=trayOpen===c.k?null:c.k;if(trayOpen&&(placing||targeting)){placing=targeting=null}uiDirty=true;sfx('ui');buzz(6)};catsEl.appendChild(b);catBtn[c.k]=b}}
function posTray(){if(!trayOpen)return;const ch=Math.round(catBtn.inf.getBoundingClientRect().height);tray.style.setProperty('--ch',ch+'px');
 const grid=trayOpen!=='types';tray.classList.toggle('grid',grid);
 if(grid){// build menu: a grid three cards wide beside its tab, kept clear of the minimap and the selection bar
  const n=tray.children.length,rows=Math.max(1,Math.ceil(n/3)),gp=5,H=rows*ch+(rows-1)*gp+gp*2;tray.style.height=H+'px';tray.style.maxWidth='none';tray.style.right='auto';
  let bot=innerHeight-8;if(ctxEl.classList.contains('show'))bot=Math.min(bot,ctxEl.getBoundingClientRect().top-6);
  const ct=$('chips').getBoundingClientRect(),minT=Math.max(ct.bottom,$('top').getBoundingClientRect().bottom)+4;
  let top=catBtn[trayOpen].getBoundingClientRect().top-gp;if(top+H>bot)top=bot-H;tray.style.top=Math.max(minT,top)+'px';return}
 tray.style.height=ch+'px';
 let top;if(trayOpen==='types')top=ctxEl.getBoundingClientRect().top-ch-6;else{top=catBtn[trayOpen].getBoundingClientRect().top;if(ctxEl.classList.contains('show')){const c=ctxEl.getBoundingClientRect();if(top+ch>c.top-4)top=c.top-ch-6}}
 tray.style.top=top+'px';let lim=W-8;for(const id of['pows','mm','alert']){const r=$(id).getBoundingClientRect();if(!r.width||r.bottom<top-2||r.top>top+ch+2)continue;lim=Math.min(lim,r.left-6)}tray.style.right='auto';const L0=tray.getBoundingClientRect().left;tray.style.maxWidth=Math.max(60,lim-L0)+'px'}
let moreOpen=false;const MORE_ICO='<svg viewBox="0 0 24 24"><circle class="f" cx="5" cy="12" r="2"/><circle class="f" cx="12" cy="12" r="2"/><circle class="f" cx="19" cy="12" r="2"/></svg>';
const typesN=()=>new Set(selU().map(u=>u.type)).size;
function typesTog(){if(trayOpen!=='types'&&typesN()<2)return;trayOpen=trayOpen==='types'?null:'types';uiDirty=true;sfx('ui')}
function cbtn(ic,label,fn,cls){return tbtn(ic+'<span>'+label+'</span>',fn,'cb '+(cls||''))}
// per-unit route programs for routes with attack / follow stops
function startRoute(us,pts,am,loop){if(NETC&&!NETAPPLY){netCmd({c:'sr',ids:us.map(u=>u.id),pts:pts.map(p=>({x:Math.round(p.x),y:Math.round(p.y)})),am:!!am,lp:!!loop});return}us.forEach((u,j)=>{const off=us.length>1?{x:Math.cos(j*2.4)*Math.min(70,18+j*9),y:Math.sin(j*2.4)*Math.min(70,18+j*9)}:{x:0,y:0};u.rte={pts,i:0,am,off,loop:!!loop};rteIssue(u)})}
function goPatrol(){const us=selU();if(!wps.length||!us.length)return;if(wps.some(w=>w.k==='fol')){toast('FOLLOW cannot be part of a patrol',1);return}let cx=0,cy=0;for(const u of us){cx+=u.x;cy+=u.y}cx/=us.length;cy/=us.length;const P=wps.slice(),L=P[P.length-1];if(P.length===1||hyp(L.x-cx,L.y-cy)>60)P.push({k:'pt',x:cx,y:cy});startRoute(us,P,true,true);addFx({k:'ring',x:P[0].x,y:P[0].y,t:0,life:.5,c:'#78c8ff'});toast('Patrolling '+P.length+' points · any new order ends it');wpMode=false;wps=[];amMode=false;uiDirty=true;sfx('ui');buzz(15)}
function rteIssue(u){const R_=u.rte;let guard=0;while(R_&&guard++<R_.pts.length*2+2){if(R_.i>=R_.pts.length){if(!R_.loop)break;R_.i=0}const w=R_.pts[R_.i],T=w.id?byId.get(w.id):null;
  if(w.k==='atk'){if(!T||T.dead||!foe(u.team,T.team)){R_.i++;continue}const ok=canHit(u.d,T)&&(u.d.range>0||u.d.kami);
   if(u.d.eng&&T.b&&!(u.sabCD>time))order(u,{t:'sab',id:T.id,rte:1});else if(ok)order(u,{t:'atk',id:T.id,rte:1});else order(u,{t:'move',x:T.x+R_.off.x,y:T.y+R_.off.y,rte:1});return}
  if(w.k==='fol'){if(!T||T.dead){R_.i++;continue}order(u,{t:'fol',id:T.id,rte:1});return}
  order(u,{t:(R_.am||R_.loop)&&!u.d.truck&&!u.d.eng&&!u.d.dozer?'amove':'move',x:w.x+R_.off.x,y:w.y+R_.off.y,rte:1});return}
 u.rte=null}
function rteStep(u){const R_=u.rte;if(!R_)return;if(u.ord&&u.ord.rte){if(u.ord.t==='move'||u.ord.t==='amove'){}return}R_.i++;rteIssue(u)}
function goWaypoints(){const us=selU();if(!wps.length||!us.length)return;if(wps.some(w=>w.k&&w.k!=='pt'))startRoute(us,wps.slice(),amMode);else cmdRoute(us,wps.slice(),amMode);const l=wps[wps.length-1];addFx({k:'ring',x:l.x,y:l.y,t:0,life:.5,c:'#ffd24a'});wpMode=false;wps=[];amMode=false;uiDirty=true;sfx('ui');buzz(15)}
function rebuildBar(){uiDirty=false;tabs.innerHTML='';tray.innerHTML='';cards=[];tray.scrollLeft=0;const s0=sel[0];
 if(placing||targeting)trayOpen=null;
 else if(s0&&s0.b){if(trayKey!==s0.id){trayKey=s0.id;sellArm=0;if(s0.done&&s0.d.makes)trayOpen=CATOF[s0.d.makes[0]];else if(trayOpen==='types')trayOpen=null}}
 else trayKey=0;
 if(trayOpen==='types'&&!(sel.length&&!sel[0].b&&typesN()>1))trayOpen=null;if(!sel.length||sel[0].b)moreOpen=false;
 if(wpMode&&!selU().length){wpMode=false;wps=[]}
 if(exMode&&!exMode.us.some(u=>!u.dead&&sel.includes(u)))exMode=null;
    if(brMode&&(brMode.u.dead||!sel.includes(brMode.u)))brMode=null;
    if(padMode&&(padMode.u.dead||!sel.includes(padMode.u)))padMode=null;
    if(gaMode&&!(gaMode.us=gaMode.us.filter(u=>!u.dead&&sel.includes(u))).length)gaMode=null;
    if(lzMode&&(lzMode.u.dead||!sel.includes(lzMode.u)))lzMode=null;
 if(placing){tbtn(IC.ok+'<span>BUILD</span>',confirmPlace,'ok');tbtn(IC.x,()=>{placing=null;uiDirty=true},'bad ico')}
 else if(targeting)tbtn(IC.x+'<span>CANCEL</span>',()=>{targeting=null;uiDirty=true},'bad');
 else if(brMode){const ok_=brMode.P&&!brMode.P.err;tbtn(IC.ok+'<span>DEPLOY</span>',brDeploy,'ok'+(ok_?'':' off'));tbtn(IC.x,()=>{brMode=null;uiDirty=true},'bad ico')}
 else if(padMode){tbtn(IC.x+'<span>CANCEL PAD</span>',()=>{padMode=null;uiDirty=true},'bad')}
 else if(gaMode){tbtn(AREA_ICO+'<span>SIZE '+gaSz(gaR)+'</span>',()=>{gaR=gaNext(gaR);sfx('ui');uiDirty=true});tbtn(IC.x+'<span>CANCEL</span>',()=>{gaMode=null;uiDirty=true},'bad')}
 else if(lzMode){tbtn(IC.x+'<span>CANCEL '+(lzMode.k==='a'?'PZ':'LZ')+'</span>',()=>{lzMode=null;uiDirty=true},'bad')}
    else if(exMode){const n=exMode.tiles.length;tbtn(IC.ok+'<span>'+(exMode.dig?'DIG '+n+'/'+TR_MAX:'EXCAVATE '+n+'/'+CLR_MAX)+'</span>',exGo,'ok'+(n?'':' off'));tbtn(IC.undo+'<span>UNDO</span>',()=>{exMode.tiles.pop();uiDirty=true},n?'':'off');tbtn(IC.x,()=>{exMode=null;uiDirty=true},'bad ico')}
 else if(wpMode){tbtn(IC.ok+'<span>GO</span>',goWaypoints,'ok'+(wps.length?'':' off'));tbtn(PATROL_ICO+'<span>PATROL</span>',goPatrol,wps.length?'':'off');tbtn(IC.undo+'<span>UNDO</span>',()=>{wps.pop();uiDirty=true},wps.length?'':'off');tbtn(IC.x,()=>{wpMode=false;wps=[];uiDirty=true},'bad ico')}
 else if(s0&&s0.b&&s0.d.gar){if(s0.team===0&&s0.cargoU.length)cbtn(IC.unload,'EXIT '+s0.cargoU.length,()=>{unload(s0);uiDirty=true;sfx('ui')})}
 else if(s0&&s0.b){if(s0.done&&s0.type==='rd')cbtn(IC.wrench,'CALL DAMAGED '+(s0.rq?s0.rq.length:0)+'/6',()=>callDamaged(s0),s0.rq&&s0.rq.length>=6?'off':'');if(s0.done&&s0.hp<s0.max)cbtn(IC.wrench,s0.repairing?'REPAIRING':'REPAIR',()=>{s0.repairing=!s0.repairing;if(NETC)netCmd({c:'rep',id:s0.id,on:s0.repairing});if(s0.repairing)say(17);sfx('ui');uiDirty=true},s0.repairing?'on':'');
  tbtn(sellArm?'CONFIRM?':'SELL',()=>{if(s0.dead)return;if(!sellArm){sellArm=time+3;uiDirty=true;return}if(NETC){netCmd({c:'sell',id:s0.id});say(16)}else{teams[0].money+=Math.round(s0.d.cost*.5*s0.hp/s0.max);for(const k of s0.queue)teams[0].money+=D[k].cost;s0.sold=1;say(16);kill(s0)}sel=[];sellArm=0;uiDirty=true},'bad')}
 else if(sel.length){const us=selU(),foc=us.filter(u=>u.stance==='focus').length,st=foc===0?'alert':foc===us.length?'focus':'mixed';
  cbtn(IC.flag,'WAYPOINT',()=>{wpMode=true;wps=[];trayOpen=null;uiDirty=true;sfx('ui');toast('Tap the map to add waypoints, then GO')});
  cbtn(st==='focus'?IC.focus:IC.alert,st==='focus'?'FOCUS':st==='alert'?'ALERT':'MIXED',()=>{const v=st==='alert'?'focus':'alert';for(const u of us)u.stance=v;if(NETC)netCmd({c:'set',ids:us.map(u=>u.id),k:'stance',v});toast(v==='alert'?'Alert: units shoot at enemies while they move':'Focus: hold fire except at the target you order');sfx('ui');uiDirty=true},st==='focus'?'foc':'alr');
  if(us.some(u=>u.d.truck)){const idle=us.some(u=>u.d.truck&&!(u.ord&&u.ord.t==='harv'));cbtn(IC.coin,'HARVEST',()=>haulCmd(us),idle?'on':'')}
  {const js=us.filter(u=>u.d.jet);if(js.length){const ag=js.filter(u=>(u.loN||u.lo)==='ag').length,v=ag*2>=js.length?'aa':'ag';cbtn(SV(ag*2>=js.length?'<path d="M4 14h12l4-2-4-2H4z"/><path d="M7 10V7M7 14v3"/>':'<path d="M3 8h13M3 12h13M3 16h13"/><path d="M16 6l4 2-4 2M16 10l4 2-4 2M16 14l4 2-4 2"/>'),ag*2>=js.length?'ROCKETS':'MISSILES',()=>{for(const u of js)setLoad(u,v);if(NETC)netCmd({c:'set',ids:js.map(u=>u.id),k:'lo',v});toast(v==='ag'?'Air-to-ground rockets: one 8-rocket salvo per sortie from long range, good against vehicles and buildings (fitted on the stand)':'Air-to-air missiles: 4 per sortie, scramble at enemy aircraft near the airfield (fitted on the stand)');sfx('ui');uiDirty=true},'on')}}
  {const L=us.filter(u=>u.d.lift);if(L.length===1){const u=L[0],S=u.sh||{};cbtn(ZONE_ICO+'',S.ax!==undefined?'MOVE PZ':'PICKUP ZONE',()=>{lzMode={u,k:'a'};toast('Tap the map or the minimap to place the Pickup Zone (PZ): units standing in it are flown out in the order they arrive');sfx('ui');uiDirty=true},lzMode&&lzMode.k==='a'?'on':'');
   cbtn(ZONE_ICO+'',S.bx!==undefined?'MOVE LZ':'LANDING ZONE',()=>{lzMode={u,k:'b'};toast('Tap the map or the minimap to place the Landing Zone (LZ): where the lifter sets them down');sfx('ui');uiDirty=true},lzMode&&lzMode.k==='b'?'on':'');
   if(u.sh)cbtn(IC.x,'END RUNS',()=>{setShuttle(u,'x');lzMode=null;toast('Shuttle runs ended');sfx('ui');uiDirty=true})}}
  {const L=us.filter(u=>u.d.gua);if(L.length){const G_=L.filter(u=>u.ga);cbtn(AREA_ICO,G_.length?'MOVE AREA':'GUARD AREA',()=>{gaMode={us:L.slice()};if(G_.length)gaR=G_[0].ga.r;toast('Tap the map inside the big circle: it will fire at enemy units that enter that area');sfx('ui');uiDirty=true},G_.length?'on':'');
   if(G_.length)cbtn(AREA_ICO,'SIZE '+gaSz(G_[0].ga.r),()=>{const r=gaR=gaNext(G_[0].ga.r);for(const u of G_)setGuardArea([u],u.ga.x,u.ga.y,r);sfx('ui');uiDirty=true})}}
  cbtn(IC.stop,'STOP',()=>{if(NETC)netCmd({c:'set',ids:us.map(u=>u.id),k:'stop'});for(const u of us){u.rqB=0;u.rte=null;u.rqT=undefined;u.ord=null;u.path=null;u.wq=null;u.tgt=0;u.hold=false;u.fg=null;u.sh=null;u.ga=null}sfx('ui');uiDirty=true});
  cbtn(IC.guard,'GUARD',()=>{if(NETC)netCmd({c:'set',ids:us.map(u=>u.id),k:'guard'});for(const u of us){u.rqB=0;u.rte=null;u.rqT=undefined;u.ord=null;u.path=null;u.wq=null;u.hold=true;u.fg=null;u.ga=null}toast('Guarding · left out of select-all');sfx('ui')});
  if(us.some(u=>u.d.dozer)){cbtn(DOZ_ICO(),'CLEAR PATH',exStart,'on');cbtn(SV('<path d="M4 9h16v10H4z"/><path d="M9.3 9v10M14.7 9v10M4 12.4h16M4 15.7h16"/><path d="M12 2.5v4.5M9.5 4.5 12 2.5l2.5 2"/>'),'BUILD PAD',padStart,'on');cbtn(SV('<path d="M2 9h20"/><path d="M4 9l2 7h12l2-7"/><path d="M8 12.5h8"/>'),'TRENCH',()=>exStart(true),'on')}
    {const bl=us.filter(u=>u.d.brl&&!u.bdep);const dep=bl.find(u=>u.brg),idle=bl.find(u=>!u.brg&&!u.noB),lost=bl.find(u=>u.noB&&!(u.ord&&u.ord.t==='newb'));if(idle)cbtn(BR_ICO,'BRIDGE',()=>brStart(idle),'on');if(lost)cbtn(BR_ICO,'NEW BRIDGE $'+MB_NEW,()=>{for(const u of bl)if(u.noB)order(u,{t:'newb'});toast('Driving to the War Factory for a new bridge ($'+MB_NEW+')');uiDirty=true;sfx('ui')},'on');if(dep)cbtn(BR_ICO,'RETRACT',()=>{order(dep,{t:'brr'});uiDirty=true;sfx('ui')})}
  if(us.some(u=>u.hp<u.max&&u.d.arm!=='inf'))cbtn(IC.wrench,'REPAIR',()=>sendRepair(us));
  
  const apcs=us.filter(u=>u.cargoU&&u.cargoU.length);if(apcs.length)cbtn(IC.unload,'UNLOAD '+apcs.reduce((a,u)=>a+u.cargoU.length,0),()=>{for(const a of apcs)unload(a)});
  /* MORE keeps the bar short: columns / single file and types sit behind it. A group already set to single file shows that
     button all the time, so the setting is never hidden */
  {const gnd=us.filter(u=>!u.d.air&&!u.d.nav&&!u.b),two=gnd.length>=2,ln=two&&gnd.every(u=>u.fline),ty=typesN()>1;
   const file=()=>cbtn(ln?SV('<circle cx="12" cy="4" r="1.8"/><circle cx="12" cy="10" r="1.8"/><circle cx="12" cy="16" r="1.8"/><path d="M12 19v3M9.5 20l2.5 2 2.5-2"/>'):SV('<circle cx="6" cy="6" r="1.6"/><circle cx="12" cy="6" r="1.6"/><circle cx="18" cy="6" r="1.6"/><circle cx="6" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18" cy="12" r="1.6"/><path d="M12 16v6M9.5 20l2.5 2 2.5-2"/>'),ln?'SINGLE FILE':'COLUMNS',()=>{for(const u of gnd)u.fline=!ln;if(NETC)netCmd({c:'set',ids:gnd.map(u=>u.id),k:'fl',v:!ln});moreOpen=false;uiDirty=true;sfx('ui');toast(!ln?'Single file: the group follows one line, good for bridges and narrow passes':'Columns: the group moves three abreast')},ln?'on':'');
   if(ln)file();if((two&&!ln)||ty){cbtn(MORE_ICO,'MORE',()=>{moreOpen=!moreOpen;if(!moreOpen&&trayOpen==='types')trayOpen=null;uiDirty=true;sfx('ui')},moreOpen?'on':'');
    if(moreOpen){if(two&&!ln)file();if(ty)cbtn(IC.types,'TYPES',typesTog,trayOpen==='types'?'on':'')}}else moreOpen=false}}
 ctxEl.classList.toggle('show',!!(placing||targeting||wpMode||exMode||brMode||padMode||lzMode||gaMode||sel.length));
 if(trayOpen==='types'){const by={};for(const u of sel)by[u.type]=(by[u.type]||0)+1;for(const k in by){const c=el('button','gl card');c.style.backgroundImage=`url(${icon(k)})`;c.appendChild(el('b','',short(D[k].n)));c.appendChild(el('span','','×'+by[k]));c.onclick=()=>{sel=sel.filter(u=>u.type===k);uiDirty=true};tray.appendChild(c)}}
 else if(trayOpen){for(const k of CATS.find(c=>c.k===trayOpen).items)card(k)}
 tray.classList.toggle('open',!!trayOpen);catsEl.classList.toggle('names',newbie()||!!catBtn[trayOpen]);for(const k in catBtn)catBtn[k].classList.toggle('on',trayOpen===k);posTray();buildChips();refreshBar();if(moreOpen)tabs.scrollLeft=9999}
function refreshBar(){const tm=teams[0];
 for(const o of cards){const d=D[o.k],why=lockWhy(o.k);o.c.classList.toggle('lock',!!why);o.c.classList.toggle('poor',!why&&tm.money<d.cost);o.pr.textContent=why?'LOCKED':'$'+d.cost;
  if(!o.build){let n=0,pg=0;for(const b of producers(o.k)){for(const q of b.queue)if(q===o.k)n++;if(b.queue[0]===o.k)pg=Math.max(pg,b.prog/d.bt)}o.q.textContent=n||'';o.pg.style.width=pg*100+'%'}}
 /* a tab lights up only when at least one of its cards can be built now */const cq={},cp={},ca={base:1};for(const c of CATS)if(c.k!=='base')ca[c.k]=c.items.some(k=>!lockWhy(k))?1:0;for(const b of ents){if(b.dead||b.team!==0||!b.b||!b.done||!b.d.makes)continue;/* count each queued unit under its own tab (a Logistics Hub builds both trucks and supply drones) */for(const q of b.queue){const c=CATOF[q];cq[c]=(cq[c]||0)+1}if(b.queue.length){const c=CATOF[b.queue[0]];cp[c]=Math.max(cp[c]||0,b.prog/D[b.queue[0]].bt)}}
 for(const c of CATS){const b=catBtn[c.k];if(!b)continue;b.classList.toggle('dim',!ca[c.k]);b.children[2].textContent=cq[c.k]||'';b.children[3].style.width=(cp[c.k]||0)*100+'%'}
 if(sellArm&&time>=sellArm){sellArm=0;uiDirty=true}
 let h='';if(placing)h='<b>'+D[placing.type].n+'</b> · '+(D[placing.type].hint||'drag to position');else if(targeting)h='<b>'+POW[targeting].n+'</b> · tap a target';
 else if(sel.length&&sel[0].b){const s=sel[0];h='<b>'+s.d.n+'</b> '+(s.done?Math.ceil(s.hp)+'/'+s.max:'building '+Math.floor(s.build/s.d.bt*100)+'%')+(s.done&&s.d.makes?' · tap map = rally':'')+(s.done&&s.type==='rd'?' · repair queue '+(s.rq?s.rq.filter(id=>byId.has(id)).length:0)+'/6':'')+(s.d.aim&&s.done?(s.rcd>0||s.salvoQ?' · reloading '+Math.ceil(s.rcd)+'s':' · <b style="color:#ff9a3a">READY</b> — tap a target'):'')}
 else if(brMode)h=brMode.P&&brMode.P.err?'<b>Bridge layer</b> · '+brMode.P.err:'<b>Bridge layer</b> · drag to aim · '+(brMode.P?brMode.P.tiles.length:0)+' tile'+(brMode.P&&brMode.P.tiles.length===1?'':'s')+(brMode.P&&brMode.P.part?' (water continues)':brMode.P&&brMode.P.far?' to the far bank':'')+', then DEPLOY';
    else if(wpMode)h='<b>Waypoints '+wps.length+'</b> · tap the map, then GO or PATROL';
 else if(sel.length)h=(newbie()?'<b>'+sel.length+'</b> selected':'')+(sel.length===1&&sel[0].cargoU&&sel[0].cargoU.length?' · '+apcLoad(sel[0]):'')+(sel.length===1&&sel[0].bay?' · drones '+sel[0].bay.filter(b=>b.st==='rdy').length+'/2 on deck':'')+(exMode?' · tap trees or rocks in the grid':sel.length===1&&sel[0].d.dozer?' · CLEAR PATH to pick tiles':'')+(sel.length===1&&sel[0].d.eng?(sel[0].sabCD>time?' · sabotage ready in '+Math.ceil(sel[0].sabCD-time)+'s':' · tap an enemy building to sabotage it'):'')+(sel.length===1&&sel[0].cargoU?' · '+(sel[0].d.lhd?lhdTxt(sel[0])+(sel[0].ramp>=.95?' · ramp down':''):sel[0].cargoU.length+'/'+sel[0].d.cap+' aboard'):'')+(sel.length===1&&sel[0].rank?' · '+['','Veteran','Elite','Heroic'][sel[0].rank]:'')+(amMode?' · <b style="color:#ff9a3a">ATTACK-MOVE</b>: tap target':newbie()?' · hold = commands':'');
 if(h.startsWith(' · '))h=h.slice(3);
 if(infoEl._h!==h){infoEl._h=h;infoEl.innerHTML=h}
 $('money').textContent=Math.floor(tm.money);const p=$('pwrW'),pt=tm.low?'<b><span class="lw">LOW </span>POWER</b> '+tm.use+'/'+tm.mk+'<i> — production slowed</i>':'PWR '+tm.use+'/'+tm.mk;if(p._h!==pt){p._h=pt;$('pwr').innerHTML=pt;p.className=tm.low?'low':''}$('clock').textContent=fmt(time);
 for(const k in POW){const b=pbtn[k];if(!b)continue;const lock=!tm.has[POW[k].req];if(b.b.hidden!==lock){b.b.hidden=lock;if(!lock&&time>2)b.b.classList.add('fresh');else b.b.classList.remove('fresh')}b.b.classList.toggle('lock',lock);b.b.classList.toggle('arm',targeting===k);b.i.style.width=lock?'0%':(tm.pcd[k]/POW[k].cd*100)+'%';b.s.textContent=!lock&&tm.pcd[k]>0?Math.ceil(tm.pcd[k])+'s':POW[k].n}
 const sig=squads.map(s=>s.filter(id=>byId.has(id)).length).join();if(sig!==chipSig){chipSig=sig;uiDirty=true}}
const pbtn={};
/* the "2 selected, hold = commands" line is only for the first three battles on a device, and never with hints off */
let batN=0;try{batN=+localStorage.getItem('ks_bat')||0}catch(e){}const newbie=()=>batN<=3&&SET.hint!=='0';
function buildStrip(){const p=$('pows');p.innerHTML='';/* in the order they are usually unlocked, so the ones on screen don't move when a new one appears */for(const k of['scan','strike','swarm','sweep']){const b=el('button','gl pw'),i=el('i'),s=el('span','',POW[k].n);b.appendChild(i);b.appendChild(s);b.onclick=()=>{const tm=teams[0];if(!tm.has[POW[k].req]){toast('Requires '+D[POW[k].req].n);sfx('bad');return}if(tm.pcd[k]>0){toast(POW[k].n+' recharging');return}if(k==='sweep'){targeting=null;usePower(0,'sweep');uiDirty=true;return}placing=null;targeting=targeting===k?null:k;uiDirty=true;sfx('ui')};p.appendChild(b);pbtn[k]={b,i,s}}
 for(let i=0;i<5;i++)squads[i]=[];chipSig='';moreOpen=false;if(!XR&&!RP){batN++;try{localStorage.setItem('ks_bat',batN)}catch(e){}}buildCats();setSpeed(1);requestAnimationFrame(layoutHud)}
const armyF=e=>!e.dead&&e.team===0&&!e.b&&!e.d.truck&&!e.d.nosel&&!e.d.dozer&&e.life===undefined;
function plusOne(){const us=selU();if(!us.length){toast('Select a unit first');return}const types=new Set(us.map(u=>u.type));let cx=0,cy=0;for(const u of us){cx+=u.x;cy+=u.y}cx/=us.length;cy/=us.length;
 let best=null,bd=1e9;for(const e of ents){if(e.dead||e.team!==0||e.b||!types.has(e.type)||sel.includes(e)||e.life!==undefined)continue;const d=hyp(e.x-cx,e.y-cy);if(d<bd){bd=d;best=e}}
 if(best){sel.push(best);uiDirty=true;buzz(10);sfx('ui')}else toast('No more units of that type')}
const litSq=new Set();
const sqLive=i=>squads[i].map(id=>byId.get(id)).filter(u=>u&&!u.dead);
const sqUnion=S=>{const m=new Map();for(const i of S)for(const u of sqLive(i))m.set(u.id,u);return[...m.values()]};
const sameIds=(a,b)=>{if(a.length!==b.length)return false;const S=new Set(a.map(u=>u.id));return b.every(u=>S.has(u.id))};
function sqTap(i){const l=sqLive(i);if(!l.length){toast('Hold to save the selection as squad '+(i+1));return}
 const valid=litSq.size&&sameIds(sel.filter(u=>!u.dead),sqUnion(litSq));if(!valid)litSq.clear();
 if(litSq.size&&!litSq.has(i)){litSq.add(i);sel=sqUnion(litSq);placing=targeting=null;amMode=false;uiDirty=true;buzz(10);sfx('ui');toast('Squads '+[...litSq].sort().map(k=>k+1).join(' + ')+' · '+sel.length+' units');return}
 if(litSq.has(i)&&litSq.size>1){litSq.delete(i);sel=sqUnion(litSq);uiDirty=true;buzz(8);sfx('ui');return}
 if(litSq.has(i)){center(l);return}
 litSq.clear();litSq.add(i);if(sameIds(sel,l))center(l);else{sel=l;placing=targeting=null;amMode=false;uiDirty=true;buzz(10);sfx('ui')}}
/* +1: a quick tap adds the nearest unit of the same type; held down it works like Ctrl on a keyboard (see addTap in 21-input.js).
   The button is kept between rebuilds of the row, otherwise the finger holding it would be lost */
const plusB=el('button','gl chip plus','+1');
plusB.addEventListener('pointerdown',e=>{if(e.button>0||plusH)return;plusH={id:e.pointerId,used:false,long:false};try{plusB.setPointerCapture(e.pointerId)}catch(_){}plusB.classList.add('held');
 plusH.tm=setTimeout(()=>{if(plusH&&!plusH.used){plusH.long=true;buzz(20);toast('Tap units to add them · tap one again to remove it')}},350)});
function plusEnd(ok){if(!plusH)return;const h=plusH;plusH=null;clearTimeout(h.tm);plusB.classList.remove('held');if(ok&&!h.used&&!h.long)plusOne()}
addEventListener('pointerup',e=>{if(plusH&&e.pointerId===plusH.id)plusEnd(true)},true);addEventListener('pointercancel',e=>{if(plusH&&e.pointerId===plusH.id)plusEnd(false)},true);
addEventListener('blur',()=>plusEnd(false));document.addEventListener('visibilitychange',()=>{if(document.hidden)plusEnd(false)});
function buildChips(){const c=$('chips');for(const n of[...c.children])if(n!==plusB)n.remove();if(litSq.size&&!sameIds(sel.filter(u=>!u.dead),sqUnion(litSq)))litSq.clear();const add=(t,cls)=>{const b=el('button','gl chip '+(cls||''));b.innerHTML=t;c.appendChild(b);return b};
 add(IC.swords,'ico').onclick=()=>{const now=performance.now(),all=ents.filter(armyF);if(!all.length){toast('No combat units');selAllT.n=0;return}const free=all.filter(e=>!(e.hold&&!e.ord)),gN=all.length-free.length;let lv=now-selAllT.t<3000?selAllT.n+1:1;if(lv>3)lv=1;
  const setS=a=>{sel=a;placing=targeting=null;amMode=false;uiDirty=true;buzz(10);sfx('ui')};
  if(lv===1){const a=free.filter(onScr);if(a.length&&a.length<free.length){setS(a);selAllT={n:1,t:now};toast(a.length+' on screen · tap again for the whole map');return}lv=2}
  if(lv===2){if(free.length){setS(free);selAllT={n:2,t:now};toast('All units selected'+(gN?' · '+gN+' on guard left out (tap again to add them)':''));return}if(!gN)return;lv=3}
  for(const e of all)if(e.hold&&!e.ord)e.hold=false;setS(all);selAllT={n:3,t:now};toast(gN?'All units selected · '+gN+' taken off guard':'All units selected')};
 if(!plusB.parentNode)c.appendChild(plusB);c.insertBefore(c.lastChild,plusB);
 squads.forEach((sq,i)=>{const lv=()=>sqLive(i),n=lv().length,b=add('<i class="sqn">'+(i+1)+'</i>','sq'+(n?' has':'')+(litSq.has(i)?' lit':''));if(n){const c={};for(const u of lv())c[u.type]=(c[u.type]||0)+1;const ks=Object.keys(c).sort((a,b2)=>c[b2]-c[a]).slice(0,3),rw=el('span','rows');for(const k of ks){const r_=el('span','rw'),im=document.createElement('img');im.src=sil(k);im.alt=short(D[k].n);r_.appendChild(im);r_.appendChild(el('b','',String(c[k])));rw.appendChild(r_)}b.appendChild(rw)}let tm=0,held=false;
  b.onpointerdown=()=>{held=false;clearTimeout(tm);tm=setTimeout(()=>{held=true;const us=selU();if(!us.length){toast('Select units, then hold to save a squad');return}squads[i]=us.map(u=>u.id);litSq.clear();litSq.add(i);buzz(30);toast('Squad '+(i+1)+' saved');uiDirty=true},450)};
  b.onpointerup=()=>{clearTimeout(tm);if(held)return;sqTap(i)};b.onpointerleave=()=>clearTimeout(tm)});
 if(sel.length)add(IC.x,'x ico').onclick=()=>{sel=[];amMode=false;uiDirty=true}}
function confirmPlace(){if(!placing)return;const d=D[placing.type],tm=teams[0];placing.ok=canPlace(0,placing.type,placing.tx,placing.ty,0);if(!placing.ok){toast(d.hint?d.n+' '+d.hint+', on clear ground near your base':'Cannot build there — needs clear ground near your base');sfx('bad');buzz(40);return}if(tm.money<d.cost){toast('Insufficient funds');return}if(NETC)netCmd({c:'pl',type:placing.type,tx:placing.tx,ty:placing.ty});else{tm.money-=d.cost;placeB(0,placing.type,placing.tx,placing.ty)}sfx('ok');say(3);buzz(25);placing=null;uiDirty=true}
function updSpot(){for(const u of ents){if(u.dead||u.team!==0||u.type!=='scout')continue;const R=sightOf(u)*TS,S=u.spot||(u.spot=new Set()),now=new Set();let nx=0,ny=0,n=0;
  for(const e of ents){if(e.dead||e.pile||!foe(e.team,0)||hidden(e,0))continue;const dx=e.x-u.x,dy=e.y-u.y;if(dx*dx+dy*dy>R*R)continue;now.add(e.id);if(!S.has(e.id)){nx+=e.x;ny+=e.y;n++}}
  u.spot=now;if(n&&time-(u.spT||-99)>3){u.spT=time;const x=nx/n,y=ny/n;if(!pings.some(p=>p.k==='spot'&&hyp(p.x-x,p.y-y)<TS*6&&p.t>1.5)){pings.push({x,y,t:3.5,k:'spot'});sfx('ui');say(29)}}}}
function alertAt(x,y){pings.push({x,y,t:4});alertPos={x,y};alertB.style.display='flex';clearTimeout(alertAt.h);alertAt.h=setTimeout(()=>alertB.style.display='none',7000);buzz(40)}
alertB.onclick=()=>{if(alertPos)camGo(alertPos.x,alertPos.y);alertB.style.display='none'};
const SET=(()=>{const d={vf:'all',q:'auto',fps:'60',cs:100,zs:100,hap:'1',hb:'dmg',hint:'1',cb:'0',mms:'m',rot:'1',flag:''};try{const v=JSON.parse(localStorage.getItem('ks_set')||'null');if(v)for(const k in d)if(v[k]!==undefined&&typeof v[k]===typeof d[k])d[k]=v[k]}catch(e){}return d})();
const saveSet=()=>{try{localStorage.setItem('ks_set',JSON.stringify(SET))}catch(e){}};
const VO_IMP=new Set([1,2,4,13,14,19,22,23,24,25,27,28,30,31,38,40,41,43,48,49,50,52]);
function applyQuality(){const q=SET.q;autoG=q==='auto';QPR=q==='med'?1.25:2;setGfx(q==='low'?0:1)}
const VOL=(()=>{const d={vo:80,fx:80,mu:60};try{const v=JSON.parse(localStorage.getItem('ks_vol')||'null');if(v)for(const k in d)if(typeof v[k]==='number')d[k]=Math.max(0,Math.min(100,v[k]))}catch(e){}return d})();
function applyVol(){if(!AC||!AC.fx)return;const c=x=>Math.pow(x/100,1.6)*1.25,t=AC.currentTime;AC.vo.gain.setTargetAtTime(c(VOL.vo),t,.02);AC.fx.gain.setTargetAtTime(c(VOL.fx),t,.02);AC.mus.gain.setTargetAtTime(c(VOL.mu)*(MUS.pv||1),t,.02)}
let setPaused=false;
function setOpen(){sQuitArm(false);$('smenu').classList.toggle('bat',running&&!over);$('sNote').textContent=running&&!over&&!NETC?'Battle paused.':'Saved on this device.';setOpen.cb0=setOpen.cb0||SET.cb;initAudio();setTimeout(segSync,0);if(running&&!over&&!paused){paused=true;setPaused=true}
 for(const[id,k]of[['sVo','vo'],['sFx','fx'],['sMu','mu']]){const r=$(id);r.value=VOL[k];setFill(r,k)}$('smenu').classList.remove('hide')}
function setFill(r,k){r.style.setProperty('--p',r.value+'%');$(r.id+'V').textContent=r.value+'%'}
function setClose(){setOpen.cb0=null;$('smenu').classList.add('hide');if(setPaused&&$('pmenu').classList.contains('hide'))paused=false;setPaused=false}
function sndHint(){const b=$('setB');const blocked=!mute&&AC&&AC.state!=='running';b.classList.toggle('blk',!!blocked);b.title=blocked?'Sound is blocked: tap here to turn it on':'Settings, pause and sound'}
function setMute(m){mute=m;if(!m)audioKick();setTimeout(sndHint,300);if(m&&VO.cur){try{VO.cur.stop()}catch(e){}VO.cur=null}$('sMute').textContent=$('snd').textContent='SOUND: '+(mute?'OFF':'ON')}
function setSpeed(v){speed=v;$('spd').innerHTML=IC.ff+'<span>'+v+'x</span>';$('spd').classList.toggle('on',v>1)}
$('sMute').onclick=()=>{initAudio();if(!mute&&AC&&AC.state!=='running'){audioKick();setTimeout(()=>{sndHint();if(AC.state!=='running')toast('This app is blocking sound. Try the game in your phone browser',1)},400);return}setMute(!mute)};$('spd').onclick=()=>{setSpeed(speed===1?2:1);sfx('ui')};$('fsb').onclick=()=>goFS();setMute(false);
const WCMDS=[['ATTACK\nMOVE',-90,()=>{amMode=true;uiDirty=true}],['GUARD',0,()=>{for(const u of selU()){u.rqB=0;u.rte=null;u.rqT=undefined;u.ord=null;u.path=null;u.wq=null;u.hold=true;u.fg=null;u.ga=null}toast('Guarding · left out of select-all')}],['SCATTER',90,()=>{for(const u of selU()){const a=Math.random()*TAU,r=45+Math.random()*45;order(u,{t:'move',x:u.x+Math.cos(a)*r,y:u.y+Math.sin(a)*r})}}],['STOP',180,()=>{for(const u of selU()){u.rte=null;u.ord=null;u.path=null;u.wq=null;u.tgt=0;u.hold=false;u.ga=null}}]];
let wheelW=null;
const WFIRE=['ATTACK\nHERE',null,()=>{if(!wheelW)return;const us=selU(),n=forceFire(us,wheelW.x,wheelW.y);addFx({k:'ring',x:wheelW.x,y:wheelW.y,t:0,life:.6,c:'#ff5a4a'});sfx('ui');toast(NETC?'Firing on that spot':n?n+' unit'+(n>1?'s':'')+' firing on that spot':'None of these units can fire there')}];
const wcmds=()=>(selU().some(u=>u.d.dozer)?WCMDS.concat([['CLEAR\nPATH',135,()=>exStart()]]):WCMDS).concat(selU().some(u=>u.d.truck)?[['HARVEST',45,()=>haulCmd(selU())]]:[]).concat(selU().some(u=>u.d.range>0)?[WFIRE]:[]);
function openWheel(x,y){wheelW=s2wT(x,y);const cx=clamp(x,104,W-104),cy=clamp(y,108,Math.max(108,H-160));wheel.innerHTML='';const hub=el('div','whub');hub.style.left=cx+'px';hub.style.top=cy+'px';wheel.appendChild(hub);wheel.wb=[];
 for(const[t,ang,fn]of wcmds()){const b=el('button','gl wb'+(ang===null?' wfire':''),t);b.style.left=cx+'px';b.style.top=cy+'px';const a=(ang||0)*PI/180,R_=ang===null?0:74,o={b,x:cx+R_*Math.cos(a),y:cy+R_*Math.sin(a),fn,c:ang===null};if(ang===null)hub.style.display='none';b.onclick=()=>{fn();closeWheel();buzz(15)};wheel.appendChild(b);wheel.wb.push(o)}
 wheel.classList.add('open');wheelOpen=true;requestAnimationFrame(()=>requestAnimationFrame(()=>{for(const o of wheel.wb){o.b.style.left=o.x+'px';o.b.style.top=o.y+'px';o.b.style.transform='scale(1)';o.b.style.opacity='1'}}));buzz(20)}
function closeWheel(){wheel.classList.remove('open');wheelOpen=false}
function wheelHit(x,y,noC){for(const o of wheel.wb||[])if(!(noC&&o.c)&&hyp(x-o.x,y-o.y)<(o.c?30:38)){o.fn();closeWheel();buzz(15);return true}return false}

