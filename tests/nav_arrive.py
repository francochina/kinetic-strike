#!/usr/bin/env python3
"""Do groups still get there? 33 mixed units: (move) share arrived near the goal and time to 90%; (amove) share of armed
units that ever fired, and mean damage dealt, on each map."""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from ks import page, NEW
from nav_loops import RUN
from playwright.sync_api import sync_playwright
HEAD = RUN[:RUN.index(' const give=()=>')]
J = HEAD + """ const T=s.ents.find(e=>!e.dead&&e.b&&e.team===1&&e.type==='cc');
 if(mode==='move'){const [x,y]=near(t0.cx+(t1.cx-t0.cx)*.45,t0.cy+(t1.cy-t0.cy)*.45);X.cmdMove(U,x,y,false);let t90=-1,sh=0;
  for(let k=0;k<secs*2;k++){iv.step(10);sh=U.filter(u=>Math.hypot(u.x-x,u.y-y)<330).length/U.length;if(sh>=.9&&t90<0)t90=k/2}return 'arrived '+Math.round(sh*100)+'% t90 '+t90+' idle '+U.filter(u=>!u.ord).length}
 const h0=s.ents.filter(e=>e.team===1&&!e.dead).reduce((a,e)=>a+e.hp,0);X.cmdMove(U,T.x,T.y,true);const F=new Set();for(let k=0;k<secs*4;k++){iv.step(5);for(const u of U)if(u.lfT)F.add(u.id)}
 const arm=U.filter(u=>u.d.range>0);const h1=s.ents.filter(e=>e.team===1&&!e.dead).reduce((a,e)=>a+e.hp,0);return 'fired '+arm.filter(u=>F.has(u.id)).length+'/'+arm.length+' dmg '+Math.round((h0-h1)/1000)+'k'}"""
if __name__ == '__main__':
    with sync_playwright() as p:
        b, pg, errs = page(p, False, (600, 400), 1)
        for m in range(10):
            r = []
            for i, kd in enumerate(['army:move', 'army:amove']):
                pg.evaluate(NEW, [m, 11 + i, [{'d': 0, 'c': 1}], False]); r.append(pg.evaluate(J, [kd, m * 10 + i, 90 if i == 0 else 60]))
            print('map', m, ' | '.join(r), flush=True)
        print('errors', errs[:3])
