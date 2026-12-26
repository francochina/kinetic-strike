#!/usr/bin/env python3
"""Do units obey a group move? Mixed groups, column mode on/off, with re-orders on the way. Reports units that stand still for
8 s or more while far from their goal, with what they were doing."""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from ks import page, NEW
from nav_loops import RUN
from playwright.sync_api import sync_playwright
HEAD = RUN[:RUN.index(' const E=[]')]
HEAD = HEAD.replace("const MIX={", "const MIX={tk:['mbt','mbt','mbt','mbt','rifle','rifle','rifle','atgm','atgm','ifv','ifv','stinger','mlrs','shorad','apc'],all:['mbt','mbt','d9','eng','med','mbr','apc','ifv','rifle','rifle','cyb','sf','snp','mor','mlrs','shorad','scout','rdog','fpv','aav','truck','atgm','stinger'],").replace("L.forEach((k,i)=>", "if(R()<2)L.sort(()=>R()-.5);L.forEach((k,i)=>")
J = HEAD + """ const col=mode!=='rows';for(const u of U)u.fline=col;const H=U.map(()=>({x:0,y:0,t:0}));let fz=0;const why={};
 const goal=n=>{const a=n*2.1+seed,x=(t0.cx+t1.cx)/2+Math.cos(a)*500,y=(t0.cy+t1.cy)/2+Math.sin(a)*500;return near(x,y)};let G=goal(0),n=0;X.cmdMove(U,G[0],G[1],mode==='colA');
 const every=mode==='colR'?60:300;
 for(let k=0;k<secs*4;k++){iv.step(5);if(k&&k%every===0){G=goal(++n);X.cmdMove(U,G[0],G[1],mode==='colA');H.forEach(h=>h.t=0)}
  U.forEach((u,i)=>{if(u.dead)return;const h=H[i];if(Math.hypot(u.x-h.x,u.y-h.y)>6){h.x=u.x;h.y=u.y;h.t=0}else h.t+=.25;
   if(h.t>=8&&Math.hypot(u.x-G[0],u.y-G[1])>420){fz+=.25;const g=u.fg&&u.fg.g,L=g&&g.lead;const w=[u.type,u.ord?u.ord.t:'noOrd',u.fg?(u.fg.lead?'LEAD':'mem'):'nofg',u.path?'path':'nopath',L&&L!==u?'lead:'+L.type+(L.mv?' mv':' still')+(L.path?' path':' nopath')+(L.ord?' '+L.ord.t:' noOrd'):''].join(' ');why[w]=(why[w]||0)+.25}})}
 return{fz,why}}"""
if __name__ == '__main__':
    W = {}; tot = 0
    with sync_playwright() as p:
        b, pg, errs = page(p, False, (600, 400), 1)
        for m in (0, 1, 3, 4, 5, 7, 8, 9):
            row = []
            for i, kd in enumerate(['tk:col', 'tk:colR', 'tk:colA', 'tk:rows', 'all:col', 'all:colR']):
                pg.evaluate(NEW, [m, 11 + i, [{'d': 0, 'c': 1}], False]); r = pg.evaluate(J, [kd, m * 10 + i, 75]); tot += r['fz']; row.append(f"{kd} {r['fz']:.0f}")
                for k, v in r['why'].items(): W[k] = W.get(k, 0) + v
            print('map', m, ' | '.join(row), flush=True)
        print('TOTAL frozen unit-seconds', tot)
        for k, v in sorted(W.items(), key=lambda q: -q[1])[:24]: print('  %6.0f  %s' % (v, k))
        print('errors', errs[:3])
