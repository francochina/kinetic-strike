#!/usr/bin/env python3
"""The computer guesses where a silent submarine lies, without cheating.
Proof: in half of the hunts the submarine is secretly moved far away the moment it goes quiet. If the computer only uses what it heard,
its guesses still fall round the old spot and never hit."""
import ks as K, json
from playwright.sync_api import sync_playwright
JS = """([diff,move,type])=>{const iv=__iv,s=iv.s,X=iv.X;X.noAuto();X.DBG.noAI=true;let P=window.P0;if(!P){for(let y=600;y<5000&&!P;y+=60)for(let x=800;x<5000&&!P;x+=60){let ok=true;for(let a=-460;a<=300&&ok;a+=50)for(let c=-240;c<=240&&ok;c+=40)ok=X.water(x+a,y+c)&&!s.ents.some(e=>Math.hypot(e.x-x-a,e.y-y-c)<60);if(ok)P={x,y}}window.P0=P}
  s.teams[1].ai.diff=diff;X.HUNT.log=[];X.HUNT.m.clear();const a=iv.mk('ss',0,P.x-40,P.y);a.ang=0;a.stance='focus';const e=iv.mk(type,1,P.x+190,P.y-40);X.run(1);iv.order(a,{t:'move',x:P.x+40,y:P.y});
  let t=0,heard=null;while(t<12){X.run(.1);t+=.1;a.hp=a.max;if(a.det[1])heard={x:a.x,y:a.y};else if(heard)break}
  s.projs.length=0;a.hp=a.max;/* shots already in the air do not count */if(move){a.x=P.x-400;a.y=P.y-200;a.qx=a.x;a.qy=a.y}
  const t0=X.HUNT.t;let hit=null;for(let q=0;q<16;q+=.1){X.run(.1);if(a.hp<a.max){hit=Math.round(a.max-a.hp);break}}
  const g=X.HUNT.log.map(q=>({t:+(q.t-t0).toFixed(1),off:Math.round(Math.hypot(q.x-heard.x,q.y-heard.y)),real:Math.round(Math.hypot(q.x-a.x,q.y-a.y))}));for(const q of[a,e])if(!q.dead)X.kill(q);s.projs.length=0;X.run(.5);return{g,hit}}"""
with sync_playwright() as p:
    b, pg, errs = K.page(p, False)
    def new(sd): pg.evaluate(K.NEW, [1, sd, [{'d': 0, 'c': 1}], False]); pg.evaluate("()=>{window.P0=null}")
    for d, n in enumerate(['Easy', 'Normal', 'Hard', 'Vicious']):
        for mv in (False, True):
            h = 0; g = []
            for i in range(24):
                if i % 8 == 0: new(20 + i)
                r = pg.evaluate(JS, [d, mv, ['ffg', 'ddg'][i % 2]]); h += r['hit'] is not None; g += r['g']
            k = max(1, len(g)); print(f"{n:8s} {'moved away' if mv else 'really there'}: hit {h:2d} of 24, {len(g)/24:.1f} shots each, first after {min([q['t'] for q in g] or [0])} s, guesses {sum(q['off'] for q in g)/k:.0f} from where it was last heard, {sum(q['real'] for q in g)/k:.0f} from where it really is")
    print('errors', errs[:3]); b.close()
