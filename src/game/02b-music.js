/* ---------- adaptive music (files in mus/) ----------
 Two recordings that share one key (G minor) and one bar length (about 3.2 s, 75 BPM):
   calm.mp3  a quiet underscore, one 29-bar loop, for building up the base;
   epic.mp3  the main theme. Its quieter sections are the "mobilise" loops, its big sections the "combat" loops,
             and the whole track is the menu music.
 Every loop starts and ends on a bar line, so the engine can change mood on the next bar without breaking the
 rhythm: the new loop starts exactly on the bar and the old one fades out under it.
 In a game the music starts silent and creeps in over the first minute and a half (filtered at first, then opening
 up). Mood follows the player's army:
   calm     base building;
   mobilise several of the player's combat units are well away from home (an attack is forming);
   combat   the player's units or buildings are shooting or being shot at.
 It moves up at the end of the current phrase (four bars out of the calm music, two bars between the theme's sections),
 with the new loop swelling in over a bar or two while the old one fades under it, and only moves down after the action
 has died away for a while. */
const MUSF={calm:'mus/calm.mp3',epic:'mus/epic.mp3'},MUSB={},
 // bar grid measured from the files: first bar line and bar length, in seconds
 MUSG={calm:[.1332,3.19872],epic:[.1042,3.19986]},
 // loops as [file, first bar, end bar, gain]; gains even out the loudness of the sections
 MUSL={calm:[['calm',0,29,.46]],mob:[['epic',6,16,1.7],['epic',26,37,1.45]],war:[['epic',16,26,1],['epic',37,49,.95]],menu:[['epic',0,49,.8]]},
 MUS={mode:null,cur:null,next:null,bus:null,lp:null,tgt:'calm',lvl:0,hold:0,t0:0,fight:0,hits:[],pick:{},load:0};
const MUS_LV={calm:0,mob:1,war:2};
function musLoad(){if(MUS.load||!AC||location.protocol==='file:')return;MUS.load=1;
 for(const k in MUSF)fetch(MUSF[k]).then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a)AC.decodeAudioData(a,b=>{MUSB[k]=b},()=>{})}).catch(()=>{})}
function musBus(){if(MUS.bus||!AC||!AC.mus)return MUS.bus;const g=AC.createGain(),f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=20000;g.gain.value=0;g.connect(f);f.connect(AC.mus);MUS.bus=g;MUS.lp=f;return g}
// start loop L at context time `at`; the previous voice (if any) fades out from `at`
function musPlay(L,at,fade){const[f,b0,b1,gain]=L,buf=MUSB[f];if(!buf)return null;const[g0,B]=MUSG[f],off=g0+b0*B,len=(b1-b0)*B;
 const s=AC.createBufferSource(),g=AC.createGain();s.buffer=buf;s.connect(g);g.connect(MUS.bus);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(gain,at+(fade?(fade===true?.06:fade):.02));
 s.start(at,Math.max(0,off-.0),Math.min(len+3,buf.duration-off));return{L,s,g,at,end:at+len,gain}}
function musStop(v,at,dur){if(!v)return;try{v.g.gain.cancelScheduledValues(at);v.g.gain.setValueAtTime(v.gain,at);v.g.gain.linearRampToValueAtTime(0,at+dur);v.s.stop(at+dur+.05)}catch(e){}}
function musPick(kind){const P=MUSL[kind],i=(MUS.pick[kind]=((MUS.pick[kind]||0)+1)%P.length);return P[i]}
// the game reports shots and hits that involve the player's side
function musHit(){if(MUS.mode==='game')MUS.hits.push(AC?AC.currentTime:0)}
function musMood(){const now=AC.currentTime;MUS.hits=MUS.hits.filter(t=>now-t<8);if(MUS.hits.length>=3)MUS.fight=now;
 if(now-MUS.fight<18)return'war';
 let home=null,far=0,army=0;for(const e of ents)if(e.team===0&&!e.dead){if(e.b){if(!home||e.type==='cc')home=e}}
 if(home)for(const e of ents){if(e.team!==0||e.dead||e.b||!e.d||e.d.truck||e.d.eng||!(e.d.dmg||e.d.wt))continue;army++;if(Math.hypot(e.x-home.x,e.y-home.y)>TS*13)far++}
 return far>=4||(army>=6&&far>=army*.35)?'mob':'calm'}
function musTick(){if(!AC||!AC.mus||AC.state!=='running'||mute){return}musLoad();if(!MUSB.calm||!MUSB.epic||!musBus())return;
 const now=AC.currentTime,inGame=running&&!over,inMenu=!running&&!$('menu').classList.contains('hide'),want=inGame?'game':inMenu?'menu':null;
 // switching between menu, game and nothing
 if(want!==MUS.mode){MUS.mode=want;musStop(MUS.cur,now,want?1.2:2.5);musStop(MUS.next,now,.3);MUS.cur=MUS.next=null;
  const G=MUS.bus.gain;G.cancelScheduledValues(now);
  if(want==='game'){MUS.t0=now;MUS.tgt='calm';MUS.lvl=0;MUS.fight=-99;MUS.hits=[];G.setValueAtTime(0,now);MUS.lp.frequency.setValueAtTime(600,now);
   // creep in: silent for a few seconds, then a slow swell over about 90 s while the filter opens
   G.setValueAtTime(0,now+6);G.linearRampToValueAtTime(.35,now+40);G.linearRampToValueAtTime(.62,now+95);MUS.lp.frequency.setValueAtTime(600,now+6);MUS.lp.frequency.exponentialRampToValueAtTime(20000,now+90)}
  else if(want==='menu'){G.setValueAtTime(G.value,now);G.linearRampToValueAtTime(.55,now+2);MUS.lp.frequency.setValueAtTime(20000,now)}
  if(!want)return;MUS.cur=musPlay(MUSL[want==='game'?'calm':'menu'][0],now+.1,true);if(MUS.cur)MUS.cur.kind=want==='game'?'calm':'menu';return}
 if(!want)return;
 // duck while paused
 if(inGame){const pv=paused?.3:1;if(MUS.pv!==pv){MUS.pv=pv;AC.mus.gain.setTargetAtTime((Math.pow(VOL.mu/100,1.6)*1.25)*pv,now,.4)}}
 let kind=MUS.mode==='menu'?'menu':MUS.tgt;
 if(MUS.mode==='game'){const m=musMood(),lv=MUS_LV[m];if(lv>MUS.lvl||(lv<MUS.lvl&&now>MUS.hold)){if(lv!==MUS.lvl)MUS.hold=now+(lv>MUS.lvl?20:0);MUS.lvl=lv;MUS.tgt=m}else if(lv===MUS.lvl)MUS.hold=Math.max(MUS.hold,now+12);kind=MUS.tgt}
 const c=MUS.cur;if(!c)return;
 // a mood change upward: wait for the end of the phrase, then swell the new loop in
 const curKind=c.kind||(MUS.mode==='menu'?'menu':'calm');
 if(MUS.mode==='game'&&!MUS.next&&MUS_LV[kind]>MUS_LV[curKind]){const B=MUSG[c.L[0]][1],soft=curKind==='calm',P=B*(soft?4:2),k=Math.ceil((now+.25-c.at)/P),at=c.at+k*P;
  if(at<c.end-.05){const L=musPick(kind),v=musPlay(L,at,soft?B*2:B*.5);if(v){v.kind=kind;musStop(c,at,Math.min(soft?B*3:1.6,c.end+2.5-at));MUS.next=v}}}
 // loop end: chain the next loop of the wanted mood right on the bar
 if(!MUS.next&&c.end-now<.6){const L=MUS.mode==='menu'?MUSL.menu[0]:musPick(kind),ch=curKind!==kind,v=musPlay(L,c.end,ch?(MUS_LV[kind]>MUS_LV[curKind]?MUSG[L[0]][1]*.75:true):0);if(v){v.kind=MUS.mode==='menu'?'menu':kind;musStop(c,c.end,ch?1.6:.08);MUS.next=v}}
 if(MUS.next&&now>=MUS.next.at){MUS.cur=MUS.next;MUS.next=null}}
setInterval(()=>{try{musTick()}catch(e){}},200);
// settings TEST button outside a game: a few bars of the theme at the chosen volume
function musTest(){musLoad();if(MUS.mode||!MUSB.epic||!musBus()){if(!MUSB.epic)toast('Music is still loading');return}const now=AC.currentTime,G=MUS.bus.gain;G.cancelScheduledValues(now);G.setValueAtTime(.55,now);MUS.lp.frequency.setValueAtTime(20000,now);
 if(MUS.tv)musStop(MUS.tv,now,.2);const v=MUS.tv=musPlay(['epic',16,19,1],now+.05,.3);if(v)musStop(v,now+7,1.5)}
