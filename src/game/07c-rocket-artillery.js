/* ---------- Rocket Artillery (v11.3): stabiliser legs and the guard area ----------
   u.dep: 0 = ready to drive .. 1 = ready to fire. First the four legs slide out and go down, then the boxes rise and turn. It can only fire at 1
   and only drive at 0. Whenever it has to move, everything folds first.
   u.ga = {x,y,r}: guard area. It stays put, legs down, aimed at the circle, and fires only at enemy units inside it. */
const DEP_UP=2.4,DEP_DN=1.7,DEP_KEEP=6,DEP_BOX=.45/* the boxes start to rise here */,GA_R=[75,115,165];
const depAng=(u,a)=>Math.atan2(Math.sin(a-u.tang),Math.cos(a-u.tang));
function depStep(u,want,dt){if(want)u.dpT=time;u.dep=clamp((u.dep||0)+(want?dt/DEP_UP:-dt/DEP_DN),0,1)}
/* boxes turn at a heavy pace, and only once they are off the deck */
function depAim(u,a,dt){const e=depAng(u,a),m=1.5*dt;u.tang+=clamp(e,-m,m);return Math.abs(e)<.12}
function depWant(u,T,inR){const o=u.ord;if(u.bl>0)return true;/* salvo on its way */if(u.ga)return!u.path;if(T&&inR&&!(o&&o.t==='move'))return true;
 return!!(u.dep>0&&!o&&!u.path&&!u.fg&&time-(u.dpT||-99)<DEP_KEEP)}
/* the enemy unit nearest the middle of the circle that it can reach and that is in view */
function gaPick(u){const A=u.ga,d=u.d;let b=null,bd=1e9;for(const e of ents){if(e.dead||e.b||e.pile||!foe(e.team,u.team)||!canHit(d,e)||hidden(e,u.team))continue;const c=hyp(e.x-A.x,e.y-A.y);if(c>A.r||c>=bd)continue;
  if(u.team===0&&!vis[tile(e.y)*MW+tile(e.x)])continue;const s=edge(u,e);if(s>d.range*hgB(u,e)||s<(d.minR||0)||!upOK(u,e))continue;bd=c;b=e}return b}
const gaOK=(u,x,y)=>{const s=hyp(x-u.x,y-u.y);return s<=u.d.range&&s>=(u.d.minR||0)};
/* orders the units that can reach the spot to guard it; returns how many */
function setGuardArea(us,x,y,r){us=us.filter(u=>u.d.gua&&!u.dead&&gaOK(u,x,y));r=GA_R.includes(r)?r:GA_R[1];if(!us.length)return 0;
 if(NETC&&!NETAPPLY)netCmd({c:'ga',ids:us.map(u=>u.id),x:Math.round(x),y:Math.round(y),r});
 for(const u of us){u.rqB=0;u.rqT=undefined;u.rte=null;u.ord=null;u.path=null;u.wq=null;u.tgt=0;u.fg=null;u.hold=true;u.scan=0;u.ga={x,y,r}}return us.length}
/* where the next rocket leaves: the twelve tubes take turns, left and right box. Worked out, not read off the drawing, so it is the same everywhere */
const ML_RING=-11.5,ML_TUBE=[];for(let i=0;i<12;i++)ML_TUBE.push([(i&1?1:-1)*(3.75+((i>>1)&1?1.12:-1.12)),[13.6,11.4,9.2][i>>2]]);
const ML_UP=.9,mlEase=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
/* how far the legs are out, the plates down, the boxes up and turned, for a given u.dep */
const mlPose=d=>({out:mlEase(d/.28),down:mlEase((d-.2)/.27),up:mlEase((d-DEP_BOX)/.5)});
function mlMuzzle(u){const i=u.mi=((u.mi||0)+1)%12,[z,y]=ML_TUBE[i],k=.92*1.2,c=Math.cos(ML_UP),s=Math.sin(ML_UP),L=22.6,h=y-8.6,f=(ML_RING*0-5.1+L*c-h*s)*k,ca=Math.cos(u.ang),sa=Math.sin(u.ang),ct=Math.cos(u.tang),st=Math.sin(u.tang);
 return{x:u.x+ca*ML_RING*k+ct*f-st*z*k,y:u.y+sa*ML_RING*k+st*f+ct*z*k,h:(u.gh||0)+(8.6+L*s+h*c)*k}}
/* three salvos of four with a short pause, then the long reload (12 rockets in 21 s, the same as 4 every 7 s) */
function salvoCd(u){const d=u.d,k=u.cd/d.rof;u.mi=(u.sn||0)*d.burst;u.sn=((u.sn||0)+1)%d.sal;u.cd=(u.sn?d.salp:d.rel)*k}
/* ---- placing the circle ---- */
let gaMode=null,gaR=GA_R[1];
function gaTap(x,y){if(!gaMode)return;const us=gaMode.us.filter(u=>!u.dead);const n=setGuardArea(us,x,y,gaR);
 if(!n){const near=us.some(u=>hyp(x-u.x,y-u.y)<(u.d.minR||0));toast(near?'Too close: pick a spot outside the small red circle':'Out of range: pick a spot inside the big circle',1);sfx('bad');return}
 gaMode=null;addFx({k:'ring',x,y,t:0,life:.6,c:'#ffd24a'});toast((n<us.length?n+' of '+us.length+' can reach it. ':'')+'Guarding this area: fires at enemy units that enter it, as long as one of your units can see them');sfx('ok');buzz(15);uiDirty=true}
/* which smoke a missile leaves (TRK in 18e) */
function trkOf(u,d,prof){return prof==='vlsaa'?'vls':prof==='cruise'?'cruise':prof==='skim'?'skim':prof==='top'?'top':prof==='aa'?(u.b?'sam':u.d.air?'aam':'pad'):prof==='air'?(d.pj==='rocket'?'hyd':'agm'):undefined}
const TRK0={aa:'sam',missile:'agm',rocket:'cruise',brk:'bal'};
/* ---- flight: leaves the tube at the angle of the box, the motor pushes it faster and faster, it climbs, tips over and dives onto the spot ---- */
const MRK_BURN=1.0;
function mrkLaunch(P,u,T){const S=Math.max(40,P.d0);P.T=1.15+S/235;P.t=0;
 /* aims ahead of a target that is driving */if(T.path&&T.mv&&!T.b&&!T.gt){const v=(T.d.spd||0)*P.T*.75;P.tx=clamp(P.tx+Math.cos(T.ang)*v,4,WORLD-4);P.ty=clamp(P.ty+Math.sin(T.ang)*v,4,WORLD-4)}
 P.x0=P.x;P.y0=P.y;P.d0=hyp(P.tx-P.x,P.ty-P.y)||1;P.h1=Math.max(groundH(P.tx,P.ty),0)+(T.b?(T.d.ht||20)*.45:3);P.A=(Math.tan(ML_UP)*P.d0+P.h0-P.h1)/4;P.hz=P.h0;P.bow=(rnd()-.5)*.16*P.d0;P.seg=Math.max(8,Math.hypot(P.d0,P.A*1.9)/30)}
/* height worked out from the place alone: highlights only keep x and y */
function mrkH(p){const s=clamp(1-hyp(p.tx-p.x,p.ty-p.y)/p.d0,0,1);return p.h0+(p.h1-p.h0)*s+p.A*4*s*(1-s)}
/* true when it has arrived */
function mrkStep(p,dt){p.t+=dt;const q=Math.min(1,p.t/p.T),s=Math.pow(q,1.5);p.a=Math.atan2(p.ty-p.y0,p.tx-p.x0);p.x=p.x0+(p.tx-p.x0)*s;p.y=p.y0+(p.ty-p.y0)*s;{const w=p.bow*Math.sin(PI*s)*s;/* each one drifts a little to its own side */p.x-=Math.sin(p.a)*w;p.y+=Math.cos(p.a)*w}p.hz=p.h0+(p.h1-p.h0)*s+p.A*4*s*(1-s);return q>=1}
