/* ---------- the computer hunts a hidden submarine by guessing (Isaac: yes, but without cheating) ----------
 HUNT keeps what each alliance honestly heard: the last spot, heading and speed while the submarine was found. Once it goes quiet nothing here
 reads the submarine any more: guesses are made only from that note plus chance. Player teams are left alone (no orders are given for them).
 Frigates, destroyers and attack helos that are free and in range fire a few shots round the spot, each guess wider than the last. */
const HUNT={m:new Map(),t:-1,g:[]},HUNT_N=[2,3,4,5]/* shots per lost contact: Easy, Normal, Hard, Vicious */,HUNT_R=[200,150,118,98]/* how far off the guesses are */,HUNT_LIFE=14;
function huntNote(s){for(let j=0;j<teams.length;j++){if(!s.det[j]||!foe(j,s.team))continue;const k=teams[j].al+':'+s.id,c=HUNT.m.get(k);
  const v=c&&time-c.t<.6?hyp(s.x-c.x,s.y-c.y)/Math.max(.05,time-c.t):0;if(c&&c.t===time)continue;HUNT.m.set(k,{al:teams[j].al,x:s.x,y:s.y,a:s.ang,v:Math.min(v,120),t:time,n:0})}}
function huntGuess(c,diff){const A=time-c.t,go=c.v>8?c.v*Math.min(A,2.5)*rnd():0/* it was under way: it may have gone on a little */,R=HUNT_R[diff]*(1+.3*c.n)*Math.sqrt(rnd()),b=rnd()*TAU;
 return{x:clamp(c.x+Math.cos(c.a)*go+Math.cos(b)*R,8,WORLD-8),y:clamp(c.y+Math.sin(c.a)*go+Math.sin(b)*R,8,WORLD-8)}}
function huntStep(){if(NETC||RP||XR)return;if(time<HUNT.t){HUNT.m.clear();HUNT.g.length=0}HUNT.t=time;
 while(HUNT.g.length&&time-HUNT.g[0].t>12)byId.delete(HUNT.g.shift().id);
 for(const u of ents){const h=u.hg;if(!h)continue;if(u.dead||!u.ord||u.ord.id!==h.id){u.hg=null;continue}/* has other orders by now */
  if(time>=h.e){u.hg=null;u.ord=h.back;u.tgt=0;u.path=null}}
 for(const[k,c]of HUNT.m){const A=time-c.t;if(A>HUNT_LIFE){HUNT.m.delete(k);continue}if(A<.8)continue;/* still heard, or only just lost */
  for(const u of ents){if(u.dead||u.b||u.hg||!u.d.asw||u.d.sub/* firing would give it away */||u.hold||u.tgt||u.cd>0)continue;const tm=teams[u.team];if(!tm||!tm.ai||tm.al!==c.al)continue;
   const diff=clamp(tm.ai.diff|0,0,3);if(c.n>=HUNT_N[diff])break;const o=u.ord;if(o&&o.t!=='amove')continue;
   if(hyp(c.x-u.x,c.y-u.y)>u.d.range*.95)continue;const p=huntGuess(c,diff);if(!onWater(p.x,p.y)||mbAt(p.x,p.y)||brgAt(p.x,p.y)||hyp(p.x-u.x,p.y-u.y)>u.d.range)continue;
   if(!forceFire([u],p.x,p.y))continue;c.n++;HUNT.g.push({id:u.ord.id,t:time});u.hg={id:u.ord.id,back:o||null,e:time+(u.d.rof<1?2:1)};if(HUNT.log)HUNT.log.push({t:+time.toFixed(2),by:u.type,x:Math.round(p.x),y:Math.round(p.y)})}}}
function huntTick(){if(NETC||RP||XR)return;for(const s of ents)if(s.d.sub&&!s.dead&&s.det)huntNote(s);huntStep()}
