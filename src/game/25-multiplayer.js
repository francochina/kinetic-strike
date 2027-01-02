/* ---------- multiplayer: the NUC runs the battle, phones draw it and send orders ---------- */
let NETS=null,NETC=null,NETAPPLY=false,NETTEAMS=null,NETCFG=null;
const QS_=new URLSearchParams(location.search),SRVMODE=QS_.get('srv')==='1';
function netSer(o){return JSON.parse(JSON.stringify(o,(k,v)=>v instanceof Set?{__set:[...v]}:v))}
function netDes(o){return JSON.parse(JSON.stringify(o),(k,v)=>v&&typeof v==='object'&&Array.isArray(v.__set)?new Set(v.__set):v)}
/* ===== server page (runs headless on the NUC) ===== */
function nsQ(e){const q=frQ(e),u={};
 if(e.b){if(e.queue&&e.queue.length){u.q=e.queue.slice();u.p=Math.round((e.prog||0)*10)/10}if(e.rally)u.r=[Math.round(e.rally.x),Math.round(e.rally.y)];if(e.repairing)u.rp=1;if(e.house!==undefined)u.h=e.house;if(e.cargoU&&e.cargoU.length)u.cu=e.cargoU.map(c=>c.type);if(e.sabT>time)u.sb=1}
 else{if(e.rank)u.k=e.rank;if(e.kc)u.kc=e.kc;if(e.cargo)u.c=Math.round(e.cargo);if(e.cargoU&&e.cargoU.length)u.cu=e.cargoU.map(c=>c.type);if(e.stance==='focus')u.s=1;if(e.hold)u.hd=1;if(e.brg)u.bg=1;if(e.bdep)u.bd=1;if(e.noB)u.nb=1;if(e.dep>0)u.dp=Math.round(e.dep*20)/20;if(e.ga)u.ga=[Math.round(e.ga.x),Math.round(e.ga.y),e.ga.r];if(e.fline)u.fl=1;if(e.camo)u.cm=1;if(e.dn)u.dn=1;if(e.run)u.rn=1;if(e.ramp>.02)u.rm=Math.round(e.ramp*20)/20;if(e.life!==undefined)u.lf=1;if(e.ord&&e.ord.t)u.o=e.ord.t}
 return[q,u]}
function nsSnap(full){const N=NETS,C=[],R=[],sn=new Set(),L=full?new Map():N.last;
 for(const e of ents){if(e.dead||e.pile||e.brg===undefined&&false)continue;if(e.dead)continue;if(e.pile)continue;sn.add(e.id);const[q,u]=nsQ(e),k=q.join(',')+JSON.stringify(u),o=L.get(e.id);if(o===k)continue;C.push(o===undefined?[e.id,...q,u,e.type,e.team]:[e.id,...q,u]);L.set(e.id,k)}
 if(!full)for(const id of [...L.keys()])if(!sn.has(id)){R.push(id);L.delete(id)}
 const P=[];for(const p of projs){if(!p._pid)p._pid=++N.pn;P.push([p._pid,p.k,Math.round(p.x),Math.round(p.y),Math.round(pH(p)),Math.round((p.a||0)*100)/100,p.tr||0])}
 const T=teams.map(t=>[Math.round(t.money),Object.fromEntries(Object.entries(t.pcd).map(([k,v])=>[k,Math.round(v*10)/10])),t.out?1:0]);
 const piles=ents.filter(p=>p.pile&&!p.dead).map(p=>[p.id,Math.round(p.amt)]);
 return{t:'s',tm:Math.round(time*100)/100,C,R,P,T,ev:full?[]:N.ev.splice(0),pl:piles}}
function nsEv(a){if(!NETS)return;const t=Math.round(time*10),k=a[0];let o;
 if(k==='d'){const e=a[1];o=[t,'d',e.id,e.b?1:0,e.team]}
 else if(k==='x'){const s={};for(const q in a[1]){const v=a[1][q];if(typeof v==='number'||typeof v==='string'||typeof v==='boolean')s[q]=frV(v)}o=[t,'x',s]}
 else{o=[t,k];for(let i=1;i<a.length;i++){const v=a[i];o.push(v!==null&&typeof v==='object'?netSer(v):frV(v))}}
 NETS.ev.push(o);if(k==='tc'||k==='hd'||k==='bc'||k==='brp'||k==='mbd'||k==='mbr'||k==='mbx'||k==='pad')NETS.terr.push(o)}
const producersT=(T,k)=>ents.filter(e=>!e.dead&&e.team===T&&e.b&&e.done&&e.type===MAKER[k]);
function nsApply(T,c){const tm=teams[T];if(!tm||tm.out)return;const own=id=>{const e=byId.get(id);return e&&!e.dead&&e.team===T?e:null},us=ids=>(ids||[]).map(own).filter(Boolean);NETAPPLY=true;
 try{switch(c.c){
  case'o':{const u=own(c.id);if(u)order(u,netDes(c.o));break}
  case'rt':{const L=us(c.ids);if(L.length)cmdRoute(L,c.pts,!!c.am);break}
  case'gf':{const L=us(c.ids);if(L.length)forceFire(L,c.x,c.y);break}
  case'sr':{const L=us(c.ids);if(L.length)startRoute(L,c.pts,!!c.am,!!c.lp);break}
  case'q':{const k=c.k,d=D[k];if(!d||d.b)break;if(d.req&&!tm.has[d.req])break;if(k==='f47'&&!f47Room(T))break;const ps=producersT(T,k).sort((a,b)=>a.queue.length-b.queue.length),b=ps[0];if(!b||b.queue.length>=6||tm.money<d.cost)break;calcTeams();if(tm.units>=CAP)break;tm.money-=d.cost;b.queue.push(k);break}
  case'cq':{for(const b of producersT(T,c.k).reverse()){const i=b.queue.lastIndexOf(c.k);if(i>=0){b.queue.splice(i,1);if(i===0)b.prog=0;tm.money+=D[c.k].cost;break}}break}
  case'pl':{const d=D[c.type];if(!d||!d.b)break;if(d.req&&!tm.has[d.req])break;if(tm.money<d.cost||!canPlace(T,c.type,c.tx|0,c.ty|0,0))break;tm.money-=d.cost;placeB(T,c.type,c.tx|0,c.ty|0);break}
  case'sell':{const b=own(c.id);if(!b||!b.b)break;tm.money+=Math.round(b.d.cost*.5*b.hp/b.max);for(const k of b.queue)tm.money+=D[k].cost;b.sold=1;kill(b);break}
  case'rep':{const b=own(c.id);if(b&&b.b)b.repairing=!!c.on;break}
  case'ral':{const b=own(c.id);if(b&&b.b){b.rally={x:clamp(c.x,8,WORLD-8),y:clamp(c.y,8,WORLD-8)};b.rallyT=time+3.5}break}
  case'ga':{const L=us(c.ids).filter(u=>u.d.gua);if(L.length)setGuardArea(L,clamp(+c.x||0,8,WORLD-8),clamp(+c.y||0,8,WORLD-8),+c.r);break}
  case'shut':{const u=own(c.id);if(u&&u.d.lift)setShuttle(u,c.k==='a'||c.k==='b'?c.k:'x',clamp(+c.x||0,8,WORLD-8),clamp(+c.y||0,8,WORLD-8));break}
  case'set':{for(const u of us(c.ids)){if(c.k==='stop'||c.k==='guard'){u.sh=null;u.ga=null;u.rqB=0;u.rte=null;u.rqT=undefined;u.ord=null;u.path=null;u.wq=null;u.tgt=0;u.hold=c.k==='guard';u.fg=null}else if(c.k==='stance')u.stance=c.v==='focus'?'focus':'alert';else if(c.k==='fl')u.fline=!!c.v;else if(c.k==='lo'&&u.d.jet)setLoad(u,c.v==='ag'?'ag':'aa')}break}
  case'ul':{const A=own(c.id);if(A&&A.cargoU)unload(A);break}
  case'pw':{const P_=POW[c.k];if(!P_||tm.pcd[c.k]>0)break;if(P_.req&&!tm.has[P_.req])break;usePower(T,c.k,c.x,c.y);nsEv(['pw',T,c.k,c.x,c.y]);break}
  case'rl':{const b=own(c.id);if(b)fireRL(b,c.x,c.y);break}
  case'srep':{const L=us(c.ids);if(L.length)sendRepair(L);break}
  case'cd':{const b=own(c.id);if(b)callDamaged(b);break}
  case'gar':{const H_=HOUSES[c.hi];if(!H_||H_.dead)break;let g=H_.ent&&byId.get(H_.ent);if(g&&!g.dead&&g.team!==T)break;if(!g||g.dead)g=garMake(c.hi,T);const inf=us(c.ids).filter(u=>u.d.arm==='inf');let free=g.d.cap-g.cargoU.length;for(const u of inf){if(free<=0)break;order(u,{t:'load',id:g.id});free--}break}
 }}catch(e){console.log('cmd error',e&&e.message)}NETAPPLY=false}
function nsKill(src,e){const A=NETS.st[src.team],B=NETS.st[e.team];if(A){A.k++;if(e.b)A.bk++}if(B){B.l++;if(e.b)B.bl++}
 if(A&&!src.b){const r={kc:src.kc||0,type:src.type,rank:src.rank||0,id:src.id};A.top[src.id]=r;if(!A.mvp||r.kc>A.mvp.kc)A.mvp=r}}
function nsCheckEnd(){const alive=new Set();for(const t of teams){if(!t.out&&!t.blds){t.out=1;nsEv(['out',t.i])}if(!t.out)alive.add(t.al)}if(alive.size<=1&&!NETS.ended){NETS.ended=1;NETS.send({t:'end',al:[...alive][0]??-1,tm:time,st:NETS.st,nm:teams.map(t=>[t.name,t.al,t.ai?t.ai.diff:-1])})}}
window.__ksSrv={start(cfg){NETCFG=cfg;NETTEAMS=cfg.teams;CFG.map=cfg.mapI;CFG.seed=cfg.seed||((Date.now()&0xfffffff)|1);if(cfg.M&&!MAPS.some(m=>m.id==='c_'+cfg.M.id)){MAPS.push(custRecOf(cfg.M));CFG.map=MAPS.length-1}else if(cfg.M)CFG.map=MAPS.findIndex(m=>m.id==='c_'+cfg.M.id);
  NETS={cfg,st:null,ev:[],terr:[],last:new Map(),pn:0,ended:0,send:m=>{try{window.__ksOut(JSON.stringify(m))}catch(e){}}};newGame();NETS.st=teams.map(()=>({k:0,l:0,bk:0,bl:0,bu:0,sup:0,top:{},mvp:null}));over=false;paused=false;running=true;
  let snapT=0,lt=performance.now();NETS.iv=setInterval(()=>{const n=performance.now();let dt=Math.min(.25,(n-lt)/1000);lt=n;while(dt>0){const s=Math.min(.05,dt);dt-=s;update(s)}
   if(time-snapT>=.15){snapT=time;NETS.send(nsSnap(false))}},50);return{seed:CFG.seed,mapI:CFG.map}},
 cmds(list){for(const[T,c]of list)nsApply(T,c)},
 key(){const s=nsSnap(true);s.t='k';s.terr=NETS.terr;return JSON.stringify(s)},
 toAI(T,d){const t=teams[T];if(!t||t.out)return;const A=mkAI(T,d);A.next=A.first=time+20;A.nnext=time+30;t.ai=A},
 forfeit(T){const t=teams[T];if(!t||t.out)return;for(const e of ents.slice())if(!e.dead&&e.team===T&&!e.pile)kill(e);t.out=1;nsEv(['out',T])},
 stop(){if(NETS&&NETS.iv)clearInterval(NETS.iv);NETS=null;running=false}};
/* ===== client ===== */
const netRT=st=>NETC?((st-NETC.p)%NETC.n+NETC.n)%NETC.n:st;
function netCmd(c){if(!NETC)return;mpSend({t:'cmd',c})}
function netApplyRec(e,r){const u=r.u||{};if(e.b){e.queue=u.q?u.q.slice():[];e.prog=u.p||0;e.rally=u.r?{x:u.r[0],y:u.r[1]}:null;e.repairing=!!u.rp;if(u.h!==undefined){e.house=u.h;const H_=HOUSES[u.h];if(H_)H_.ent=e.id}if(e.d.cap)e.cargoU=(u.cu||[]).map(k=>({type:k,d:D[k],hp:1,max:1,team:e.team}));e.sabT=u.sb?time+1:0}
 else{e.rank=u.k||0;e.kc=u.kc||0;if(e.d.truck)e.cargo=u.c||0;if(e.d.cap)e.cargoU=(u.cu||[]).map(k=>({type:k,d:D[k],hp:1,max:1,team:e.team}));e.stance=u.s?'focus':'alert';e.hold=!!u.hd;e.brg=u.bg?(e.brg||{st:'up'}):null;e.bdep=u.bd?(e.bdep||{st:'dep'}):null;e.noB=u.nb?1:0;e.dep=u.dp||0;e.ga=u.ga?{x:u.ga[0],y:u.ga[1],r:u.ga[2]}:null;e.fline=!!u.fl;e.ramp=u.rm||0;e.camo=!!u.cm;e.dn=!!u.dn;e.run=!!u.rn;e.ord=u.o?{t:u.o}:null}}
function netMsg(m){const X=NETC&&NETC.X;if(!X)return;
 if(m.t==='s'||m.t==='k'){const fr=[Math.round(m.tm*10),0,0,0,0,[],m.R||[]];X.T=m.T;for(const c of m.C){const nw=c.length>=11;fr[5].push(nw?[c[0],...c.slice(1,8),c[8],c[9],netRT(c[10])]:[c[0],...c.slice(1,8),c[8]])}
  if(m.t==='k'){X.f.length=0;X.SA=new Map();X.SB=new Map();X.p.length=0;X.ev.length=0;X.ei=0;X.fi=-1;X.t=m.tm-.3;for(const v of m.terr||[])netEv(v,false)}
  X.f.push(fr);if(m.P)X.p.push([Math.round(m.tm*10),m.P]);for(const v of m.ev||[])X.ev.push(v);X.latest=m.tm;if(m.pl)X.pl=m.pl;
  if(X.f.length>400&&X.fi>150){const cut=Math.min(X.fi-50,X.f.length-300);if(cut>0){X.f.splice(0,cut);X.fi-=cut}}
  if(X.p.length>200)X.p.splice(0,X.p.length-150);if(!X.started){X.started=1;X.t=m.tm-.3}}
 else if(m.t==='end'){const myAl=teams[0]&&teams[0].al;NETC.ended=1;const my=m.st&&m.st[NETC.p];if(my&&stats){Object.assign(stats,{k:my.k,l:my.l,bk:my.bk,bl:my.bl,bu:my.bu,sup:my.sup,mvp:my.mvp,top:my.top})}NETC.nm=m.nm;setTimeout(()=>{if(!NETC)return;stats.time=time;endGame(m.al===myAl)},600)}
 else if(m.t==='chat')toast(m.from+': '+m.msg)
 else if(m.t==='left')toast(m.back?m.name+' lost connection · 90 s to come back':m.name+' left the battle')
 else if(m.t==='back')toast(m.name+' is back')
 else if(m.t==='dropped')toast(m.how==='ai'?m.name+' left · an AI commander takes over their base':m.name+' left · their side surrenders')}
function xrApplyRec(S,fr){for(const c of fr[5]){if(c.length>=11)S.set(c[0],{q:c.slice(1,8),ty:c[9],tm:c[10],u:c[8]});else{const o=S.get(c[0]);if(o)S.set(c[0],{q:c.slice(1,8),ty:o.ty,tm:o.tm,u:c[8]})}}for(const id of fr[6])S.delete(id);return S}
function netEv(v,fx_){const k=v[1];try{
 if(k==='tc'){clearTile(v[2]);return}if(k==='hd'){houseDestroy({house:v[2]});return}
 if(k==='bc'){const B=bridges[v[2]];if(B&&B.secs[v[3]]&&secAlive(B.secs[v[3]]))secCollapse(B,B.secs[v[3]]);return}if(k==='brp'){const B=bridges[v[2]];if(B)brgRepair(B);return}
 if(k==='mbd'){const P=netDes(v[2]);if(MBS.some(Q=>Q.tiles.join()===P.tiles.join()))return;P.own=v[3];mbBuild(P);P.t=fx_?0:P.dur;P.st=fx_?'dep':'dep';P.own=v[3];MBS.push(P);mbPose(P);return}
 if(k==='mbr'){const rv=v[2].split(',').reverse().join(),P=MBS.find(Q=>{const j=Q.tiles.join();return j===v[2]||j===rv});if(P&&P.st==='up'){if(P.tiles.join()!==v[2]){const V=mbOther(P);if(V)mbFlip(P,V)}mbTiles(P,false);P.st='ret'}return}
 if(k==='mbx'){const P=MBS.find(Q=>{const j=Q.tiles.join();return Q.st!=='fall'&&(j===v[2]||j===v[2].split(',').reverse().join())});if(P){if(fx_)mbFall(P);else{if(P.old)mbTiles(P,false);mbGone(P);SC.remove(P.g);MBS.splice(MBS.indexOf(P),1)}}return}
 if(!fx_)return;
 if(k==='pw'){if(netRT(v[2])===0){NETAPPLY=true;try{const tm=teams[0];const keep=tm.pcd[v[3]];usePower(0,v[3],v[4],v[5]);tm.pcd[v[3]]=keep}finally{NETAPPLY=false}}else if(v[3]==='strike'&&foe(0,netRT(v[2]))){toast('Enemy cruise missile inbound',1);sfx('bad');alertAt(v[4],v[5])}return}
 if(k==='out'){const t=teams[netRT(v[2])];if(t&&t!==teams[0]){t.out=1;toast(t.name+' has been eliminated')}return}
 if(k==='d'){const e=XR.em.get(v[2]);if(e){if(e.team===0&&!e.b&&!e.d.truck){}fxDeath(e)}return}
 xrEv(v,true)}catch(e){}}
function netStep(dt){const X=XR;if(!X||!X.live)return;const F=X.f,E=X.ev;
 const target=(X.latest||0)-.3;if(X.t<target-2)X.t=target;X.t+=dt*(1+clamp((target-X.t)*.8,-.5,.5));if(X.t>X.latest)X.t=X.latest;
 let adv=false;while(X.fi+1<F.length&&F[X.fi+1][0]/10<=X.t){X.fi++;X.SA=xrApplyRec(new Map(X.SA),F[X.fi]);adv=true}
 if(adv||X.SBi!==X.fi+1){X.SBi=X.fi+1;X.SB=X.fi+1<F.length?xrApplyRec(new Map(X.SA),F[X.fi+1]):X.SA}
 while(X.ei<E.length&&E[X.ei][0]/10<=X.t)netEv(E[X.ei++],true);if(X.ei>600){E.splice(0,X.ei);X.ei=0}
 xrMat();for(const[id,r]of X.SA){const e=X.em.get(id);if(e)netApplyRec(e,r)}if(X.pl)for(const[id,a]of X.pl){const p=byId.get(id);if(p)p.amt=a}
 xrProj();time=X.t;
 if(X.T){X.T.forEach((v,si)=>{const t=teams[netRT(si)];if(!t)return;t.money=v[0];t.pcd=Object.assign(t.pcd,v[1]);if(v[2])t.out=1})}}
function netUpdate(dt){netStep(dt);if(blockDirty)rebuildBlock();updMB(dt);
 for(let i=fx.length-1;i>=0;i--){fx[i].t+=dt;if(fx[i].t>=fx[i].life)fx.splice(i,1)}
 for(let i=scans.length-1;i>=0;i--)if((scans[i].t-=dt)<=0){scans.splice(i,1);tickT=0}for(let i=FLS.length-1;i>=0;i--)if((FLS[i].t-=dt)<=0)FLS.splice(i,1);
 for(let i=pings.length-1;i>=0;i--)if((pings[i].t-=dt)<=0)pings.splice(i,1);updSweeps(dt);
 tickT-=dt;if(tickT<=0){tickT=.25;const keepM=teams.map(t=>t.money);calcTeams();teams.forEach((t,i)=>t.money=keepM[i]);calcDet();calcVis();updSpot();if(!uiDirty)refreshBar();drawMini();if(placing)placing.ok=canPlace(0,placing.type,placing.tx,placing.ty,0)}
 updRadar(dt)}
/* lobby */
const MP={ws:null,room:null,me:null,url:''};
// the NUC game server's public address (Tailscale Funnel). Pages served by the server itself always use their own address.
const KS_SERVER='';
function mpDefaultURL(){const own=(location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws';if(/\.ts\.net$/.test(location.hostname)||location.port==='8790')return own;try{const s=localStorage.getItem('ks_mpurl');if(s&&!/spingrind/.test(s))return s}catch(e){}return KS_SERVER?KS_SERVER.replace(/^http/,'ws').replace(/\/?$/,'/ws'):''}
function mpOpen(){$('menu').classList.add('hide');$('mpS').classList.remove('hide');$('mpName').value=(()=>{try{return localStorage.getItem('ks_mpname')||''}catch(e){return''}})();$('mpUrl').value=mpDefaultURL();mpRender()}
function mpConnect(then){let url=$('mpUrl').value.trim();if(!url){toast('Enter the game server address (ask the host)',1);return}if(!/^wss?:\/\//.test(url)){url=url.replace(/^http/,'ws');if(!/^wss?:\/\//.test(url))url='wss://'+url;if(!/\/ws$/.test(url))url=url.replace(/\/?$/,'/ws');$('mpUrl').value=url}const name=$('mpName').value.trim().slice(0,16)||'Player';try{localStorage.setItem('ks_mpname',name);localStorage.setItem('ks_mpurl',url)}catch(e){}
 if(MP.ws&&MP.ws.readyState===1){then&&then();return}$('mpMsg').textContent='Connecting to the server…';let ws;try{ws=new WebSocket(url)}catch(e){$('mpMsg').textContent='That server address is not valid';return}MP.ws=ws;MP.url=url;
 ws.onopen=()=>{ws.send(JSON.stringify({t:'hello',name,v:VERSION}));$('mpMsg').textContent='Connected';then&&then()};
 ws.onclose=()=>{if(MP.ws!==ws)return;MP.ws=null;if(NETC&&!NETC.ended){mpRetry();return}$('mpMsg').textContent='Disconnected from the server';MP.room=null;mpRender()};
 ws.onerror=()=>{$('mpMsg').textContent='Could not reach the server. Check the address, or that the NUC is on.'};
 ws.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}if(NETC&&(m.t==='s'||m.t==='k'||m.t==='end'||m.t==='chat'||m.t==='left'||m.t==='back'||m.t==='dropped')){netMsg(m);return}
  if(m.t==='hi'){MP.me=m.id}else if(m.t==='room'){MP.room=m.room;mpRender()}else if(m.t==='err'){$('mpMsg').textContent=m.msg;sfx('bad')}else if(m.t==='start')netStart(m)}}
// phone locked or network blip mid-battle: keep the battle on screen and rejoin the same match (server holds the seat for 90 s)
function mpRetry(){const code=NETC&&NETC.code;if(!code){toast('Lost connection to the server',1);netQuit(true);return}
 const t0=performance.now();toast('Connection lost · reconnecting…',1);
 const go=()=>{if(!NETC||NETC.ended)return;if(performance.now()-t0>85000){toast('Could not reconnect to the server',1);netQuit(true);return}
  mpConnect(()=>mpSend({t:'join',code,rejoin:1}));setTimeout(()=>{if(NETC&&!NETC.ended&&!(MP.ws&&MP.ws.readyState===1))go()},4000)};
 setTimeout(go,1500)}
function mpSend(m){if(MP.ws&&MP.ws.readyState===1)MP.ws.send(JSON.stringify(m))}
const MP_DIFF=['EASY','NORMAL','HARD','VICIOUS'],MP_SIDES='ABCD';
function mpRender(){const R=MP.room,host=R&&R.host===MP.me;$('mpLobby').classList.toggle('hide',!R);$('mpEntry').classList.toggle('hide',!!R);if(!R)return;
 $('mpCode').textContent=R.code;{const i=R.slots.findIndex(s=>s.id===MP.me),k=R.code+i+SET.flag;if(i>=0&&MP.flK!==k){MP.flK=k;if((R.slots[i].fl||'')!==SET.flag)mpSend({t:'slot',i,fl:SET.flag})}}
 const sel=$('mpMap');sel.innerHTML=MAPS.map((m,i)=>`<option value="${i}" ${i===R.map?'selected':''}>${m.n}${m.sz&&m.sz!==128?' · large':''}</option>`).join('');sel.disabled=!host;
 const L=$('mpSlots');L.innerHTML='';R.slots.forEach((s,i)=>{const row=document.createElement('div');row.className='mpSlot';
  const kind=s.k==='h'?(s.name||'Waiting…'):s.k==='ai'?'AI · '+MP_DIFF[s.d]:s.k==='open'?'Open':'Closed';
  row.innerHTML=`<i style="background:${['#3a7bd5','#d64545','#3fae5a','#d6a23a','#8e5bd6','#2fb3b3','#e0703a','#cfd6da'][s.col]||'#888'}"></i>${s.k==='h'&&(s.fl||s.id===MP.me)?`<i class="fls" style="${flCss(FLI[s.fl],32)}"></i>`:''}<b>${kind}</b><span class="mpSide">TEAM ${MP_SIDES[s.side]}</span>`;
  if(host&&s.k!=='h'){const b=document.createElement('button');b.className='gl';b.textContent='CHANGE';b.onclick=()=>{const order_=['open','ai0','ai1','ai2','ai3','closed'],cur=s.k==='ai'?'ai'+s.d:s.k,nx=order_[(order_.indexOf(cur)+1)%order_.length];mpSend({t:'slot',i,k:nx.startsWith('ai')?'ai':nx,d:nx.startsWith('ai')?+nx[2]:0})};row.appendChild(b)}
  if(host||s.id===MP.me){const t=document.createElement('button');t.className='gl';t.textContent='TEAM';t.onclick=()=>mpSend({t:'slot',i,side:(s.side+1)%4});row.appendChild(t);const c=document.createElement('button');c.className='gl';c.textContent='COLOUR';c.onclick=()=>mpSend({t:'slot',i,col:(s.col+1)%8});row.appendChild(c)}
  const fb=s.id===MP.me&&row.querySelector('.fls');if(fb)fb.onclick=()=>flOpen('YOUR FLAG',SET.flag,false,c=>{flSetMine(c);mpRender()});L.appendChild(row)});
 $('mpStart').classList.toggle('hide',!host);$('mpWait').classList.toggle('hide',!!host);$('mpWait').textContent='Waiting for '+(R.hostName||'the host')+' to start';}
function netStart(m){// m: {cfg, you, teams}
 const cfg=m.cfg;if(cfg.sz&&cfg.sz!==SZ){try{sessionStorage.setItem('ks_mprej',JSON.stringify({url:MP.url,code:MP.room&&MP.room.code}))}catch(e){}location.href=location.pathname+'?sz='+cfg.sz+'#mp';return}
 const n=cfg.teams.length,p=m.you;NETC={p,n,ws:MP.ws,cfg,code:m.code||(MP.room&&MP.room.code)};
 NETTEAMS=[];for(let i=0;i<n;i++){const t=cfg.teams[(i+p)%n];NETTEAMS.push({corner:t.corner,al:t.al,col:t.col,ai:null,name:t.name,fl:t.fl})}NETCFG=cfg;
 let mi=cfg.mapI;if(cfg.M){const id='c_'+cfg.M.id;mi=MAPS.findIndex(q=>q.id===id);if(mi<0){MAPS.push(custRecOf(cfg.M));mi=MAPS.length-1}}CFG.map=mi;CFG.seed=cfg.seed;
 XR={R:{f:[],p:[],ev:[],dur:1e9},live:1,t:0,spd:1,play:true,mode:'free',em:new Map(),SA:new Map(),SB:new Map(),fi:-1,ei:0,pm:new Map(),ords:[],vt:0,dur:1e9};
 const X=XR;NETC.X=X;X.f=X.R.f;X.p=X.R.p;X.ev=X.R.ev;
 for(const id of['menu','setup','endS','pmenu','loadS','mpS'])$(id)&&$(id).classList.add('hide');try{initAudio()}catch(e){}
 newGame()}
function netBegin(){mpSend({t:'ready'});over=false;paused=false;running=true;document.body.classList.add('net');updFog.off=0;XR.mode='free';sel=[];uiDirty=true;toast('Battle started · good luck')}
function netQuit(silent){if(MP.ws&&!silent)mpSend({t:'leave',forfeit:1});NETC=null;NETTEAMS=null;NETCFG=null;XR=null;document.body.classList.remove('net');running=false;over=true;projs=[];fx.length=0;$('menu').classList.remove('hide')}

function mkAI(i,d){return{T:i,diff:d,t:rnd(),next:[480,270,200,160][d],first:[480,270,200,160][d],gap:[210,130,95,75][d],size:[4,5,7,8][d],cap:[20,32,48,62][d],waves:0,alert:null,skip:{},known:new Map(),nnext:[540,330,240,200][d],nsize:2+d,airT:0,nwaves:0}}
