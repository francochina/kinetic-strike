/* ---------- unit voices over the radio (files in uv/) ----------
 Lines are recorded clean, then tools/voice adds the radio (opening beep 0.20 s, static, closing click). Only listens to the
 game: it never changes it. One unit talks at a time, and the Command announcer always goes first.
 UVT: per unit type, the line numbers for each event. New units: add their files and a row here. */
/* evade: something has been fired at it (frigates, destroyers, attack helos and other submarines can hit a submarine) */
const UVT={ss:{f:'SS-',ready:[1],sel:[2,3,4,5],move:[6,7,8],det:[9,10],detsub:[11],atk:[12,13,14],run:[15],evade:[16],hurt:[17],crit:[18],kill:[19,20]}};
const UVP={sel:1,move:2,kill:2,run:2,atk:3,ready:3,det:4,detsub:4,hurt:5,evade:6,crit:6},
 UVCD={sel:1.2,move:1.5,atk:1.5,run:25,kill:5,hurt:16,evade:12,crit:20,ready:4}/* seconds before the same event speaks again */,
 UVQ={ready:5,det:4,detsub:4,kill:3}/* may wait this long for the announcer to finish */,UVHEAD=.19;
const UV={b:{},ld:{},cur:null,p:0,end:0,lastAt:-99,ev:{},prev:{},q:null,sel:[],mem:null,seen:new Map(),shots:new WeakSet(),pingT:-99,t0:-1,dk:null,log:[]};
function uvLoad(ty){if(UV.ld[ty]||!AC||location.protocol==='file:')return;UV.ld[ty]=1;const T=UVT[ty],L=new Set();for(const k in T)if(k!=='f')for(const n of T[k])L.add(n);
 const get=(k,f)=>fetch('uv/'+f).then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a)AC.decodeAudioData(a,b=>{UV.b[k]=b},()=>{})}).catch(()=>{});
 for(const n of L){const id=T.f+String(n).padStart(2,'0');get(id,id+'.mp3')}if(T.det)get('ping','SONAR.mp3')}
function uvOn(){return running&&!over&&!paused&&!RP&&!XR&&SET.vf==='all'}
function uvHush(){const c=UV.cur;if(!c)return;UV.cur=null;try{c.g.gain.setTargetAtTime(0,AC.currentTime,.03);c.s.stop(AC.currentTime+.15)}catch(e){}}
function uvSay(ty,ev){const T=UVT[ty];if(!T||!T[ev]||!uvOn())return false;const now=time,p=UVP[ev]||1;if(now-(UV.ev[ev]??-99)<(UVCD[ev]||0))return false;
 const busy=!!VO.cur&&AC&&AC.currentTime<VO.end;
 if(busy||(UV.cur&&UV.end>now&&p<=UV.p)){if(UVQ[ev]&&(!UV.q||p>=UVP[UV.q.ev]))UV.q={ty,ev,t:now};return false}
 let L=T[ev];if(ty==='ss'&&ev==='sel'&&sel.some(u=>u.type==='ss'&&u.det&&u.det.some((v,j)=>v&&foe(0,j))))L=L.filter(n=>n!==5)/* no "They don't know we're here" while it is being heard */;let i=Math.floor(Math.random()*L.length);if(L.length>1&&L[i]===UV.prev[ev])i=(i+1)%L.length;const n=UV.prev[ev]=L[i],id=T.f+String(n).padStart(2,'0');
 const ping=ev==='det'||ev==='detsub',lead=ping?1:0,short=!ping&&now-UV.lastAt<6?UVHEAD:0/* spoke a moment ago: skip the opening beep */;
 UV.ev[ev]=now;UV.log.push([+now.toFixed(1),ev,id,short?'short':'']);if(UV.log.length>200)UV.log.shift();
 const b=UV.b[id];UV.p=p;UV.end=now+lead+(b?b.duration-short:1.8);UV.lastAt=UV.end;
 if(mute||!AC||AC.state!=='running'||!b)return true;uvHush();const at=AC.currentTime+.01;
 if(ping&&UV.b.ping){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=UV.b.ping;g.gain.setValueAtTime(1.25,at);g.gain.setValueAtTime(1.25,at+lead-.15);g.gain.linearRampToValueAtTime(.45,at+lead+.05);s.connect(g);g.connect(AC.vo||AC.master);s.start(at)}
 const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=1;s.connect(g);g.connect(AC.vo||AC.master);s.start(at+lead,short);const c=UV.cur={s,g};s.onended=()=>{if(UV.cur===c)UV.cur=null};return true}
/* an order given by the player to selected units (called by order() and cmdRoute()) */
function uvOrder(us,ev){if(!sel.length||!uvOn())return;const ty=uvLead(us.filter(u=>u.team===0&&sel.includes(u)));if(ty)uvSay(ty,ev)}
/* who answers for a group: the most common unit type, if it has a voice */
function uvLead(us){const n={};let best=null;for(const u of us)if(!u.dead&&!u.b){n[u.type]=(n[u.type]||0)+1;if(!best||n[u.type]>n[best])best=u.type}return best&&UVT[best]?best:null}
function uvKill(e,src){if(src&&src.team===0&&!src.dead&&UVT[src.type]&&!e.pile&&e.d.nav&&foe(0,e.team))uvSay(src.type,'kill')}
function uvDuck(){if(!AC||!AC.mus)return;if(!UV.dk){UV.dk=AC.createGain();try{AC.mus.disconnect();AC.mus.connect(UV.dk);UV.dk.connect(AC.master)}catch(e){}}
 const w=(UV.cur||(VO.cur&&AC.currentTime<VO.end))?.5:1;if(w!==UV.dkw){UV.dkw=w;UV.dk.gain.setTargetAtTime(w,AC.currentTime,w<1?.08:.5)}}
function uvTick(){uvDuck();if(!running||over||RP||XR)return;
 if(UV.mem===null||time<UV.t0){/* a new battle */UV.mem=new Map();UV.seen.clear();UV.sel=[];UV.q=null;UV.ev={};UV.end=0;UV.lastAt=-99;UV.pingT=-99;for(const e of ents)if(e.team===0&&UVT[e.type])UV.mem.set(e.id,e.hp)}
 UV.t0=time;const own=[];for(const e of ents){if(e.dead||e.team!==0)continue;if(e.type==='ny'&&!UV.ld.ss)uvLoad('ss');if(!UVT[e.type])continue;own.push(e);uvLoad(e.type);
  const h=UV.mem.get(e.id);if(h===undefined)uvSay(e.type,'ready');else if(e.hp<h-1){if(e.hp<e.max*.3&&h>=e.max*.3)uvSay(e.type,'crit');else uvSay(e.type,'hurt')}UV.mem.set(e.id,e.hp)}
 const S=sel.map(u=>u.id),add=sel.filter(u=>!UV.sel.includes(u.id)&&u.team===0);if(add.length){const ty=uvLead(sel);if(ty)uvSay(ty,'sel')}UV.sel=S;
 if(own.length){for(const p of projs){if(p.team===undefined||UV.shots.has(p))continue;UV.shots.add(p);const T=byId.get(p.id),s=byId.get(p.src);if(T&&T.team===0&&UVT[T.type])uvSay(T.type,'evade');else if(p.k==='torp'&&s&&s.team===0&&UVT[s.type])uvSay(s.type,'run')}
  let nw=null,sb=false;for(const e of ents){if(e.dead||e.b||!e.d.nav||!foe(0,e.team)||hidden(e,0)||!(updFog.off||vis[tile(e.y)*MW+tile(e.x)]))continue;
   const u=own.find(o=>o.d.nav&&hyp(o.x-e.x,o.y-e.y)<(o.d.sight+3)*TS);if(!u)continue;if(time-(UV.seen.get(e.id)??-99)>40){if(!nw||e.d.sub)nw=u;sb=sb||!!e.d.sub}UV.seen.set(e.id,time)}
  if(nw&&time-UV.pingT>15){UV.pingT=time;uvSay(nw.type,sb?'detsub':'det')}}
 if(UV.q){const q=UV.q;if(time-q.t>UVQ[q.ev])UV.q=null;else if(!(VO.cur&&AC&&AC.currentTime<VO.end)&&UV.end<=time){UV.q=null;uvSay(q.ty,q.ev)}}}
setInterval(()=>{try{uvTick()}catch(e){}},70);
