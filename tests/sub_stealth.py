#!/usr/bin/env python3
"""Submarine stealth and sub-against-sub: a still sub is never found, a moving or firing one is, and two subs can fight."""
import ks as K
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b, pg, errs = K.page(p, False); pg.evaluate(K.NEW, [1, 7, [{'d': 0, 'c': 1}], False]); pg.evaluate("()=>__iv.X.noAuto&&__iv.X.noAuto()")
    r = pg.evaluate("""()=>{const iv=__iv,s=iv.s,X=iv.X,T=s.teams,out={};const wet=(x,y)=>iv.M.navOK&&X.water(x,y);
      /* an open stretch of sea */let P=null;for(let y=600;y<5000&&!P;y+=60)for(let x=600;x<5000&&!P;x+=60){let ok=true;for(let a=-400;a<=400&&ok;a+=50)for(let c=-160;c<=160&&ok;c+=40)ok=wet(x+a,y+c)&&!s.ents.some(e=>Math.hypot(e.x-x-a,e.y-y-c)<60);if(ok)P={x,y}}
      if(!P)return'no sea';const clear=()=>{X.HUNT.m.clear();/* or the computer goes on hunting the submarine of the last case */for(const e of s.ents)if(!e.dead&&!e.b&&e.d.nav)X.kill(e);X.run(.5)},seen=(u,t)=>!!u.det[t];
      for(const k of['ddg','ffg','heli']){clear();const a=iv.mk('ss',0,P.x,P.y),e=iv.mk(k,1,P.x+140,P.y);a.stance='focus';e.hold=true;X.run(4);const still=seen(a,1),hp=a.hp;iv.order(a,{t:'move',x:P.x-120,y:P.y});X.run(1.5);const moving=seen(a,1);X.run(8);out[k]={still,hpStill:hp,moving,hurtWhenMoving:a.hp<hp};X.kill(a);X.kill(e);X.run(.3)}
      clear();{const a=iv.mk('ss',0,P.x,P.y),e=iv.mk('ss',1,P.x+200,P.y);X.run(4);out.bothStill={iSee:seen(e,0),heSees:seen(a,1),shots:s.projs.length,hp:[a.hp,e.hp]};iv.order(e,{t:'move',x:P.x+40,y:P.y+60});let t=0,first=null;while(t<40&&!a.dead&&!e.dead){X.run(.25);t+=.25;if(first===null&&e.hp<e.max)first=t}out.duel={firstHit:first,ends:t,ambusher:a.dead?'dead':Math.round(a.hp),mover:e.dead?'dead':Math.round(e.hp)}}
      clear();{const a=iv.mk('ss',0,P.x,P.y),e=iv.mk('pb',1,P.x+180,P.y);a.stance='focus';e.hold=true;X.run(8);out.holdFire={shots:s.projs.length,ship:e.hp};iv.order(a,{t:'atk',id:e.id});let f=null;for(let t=0;t<12&&f===null;t+=.25){X.run(.25);if(s.projs.some(p=>p.src===a.id))f=seen(a,1)||(X.run(.3),seen(a,1))}X.run(12);out.firing={seenAfterShot:f,laterSeen:seen(a,1),target:e.dead?'dead':e.hp}}
      /* guessing: fire at a spot while the submarine lies silent there, a near miss, and a wrong guess */
      out.blind={};for(const k of['ffg','ddg','heli','ss','mbt'])for(const[n,off]of[['on it',0],['near',38],['wrong',110]]){clear();const a=iv.mk('ss',0,P.x,P.y);a.ang=0;a.stance='focus';const e=iv.mk(k,1,P.x+190,P.y);e.stance='focus';X.run(3);const before=seen(a,1);X.forceFire([e],P.x,P.y+off);let hit=null,rev=false;for(let t=0;t<9&&hit===null;t+=.1){X.run(.1);if(a.hp<a.max){hit=Math.round(a.max-a.hp);X.run(.3);rev=seen(a,1)}}out.blind[k+' '+n]=before?'was seen!':hit===null?'miss':hit+(rev?' + revealed':'');X.kill(a);X.kill(e)}
      return out}""")
    import json; print(json.dumps(r, indent=1)); print('errors', errs[:3]); b.close()
