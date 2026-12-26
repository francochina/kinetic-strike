#!/usr/bin/env python3
"""Debug build-out army ordered about from inside the base (rows and column mode). Lists units that stand still 4 s+ under a
move order while far from their goal (frozen), and units that dropped the order far away."""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from ks import page, NEW
from playwright.sync_api import sync_playwright
J = """([col,seed])=>{const iv=__iv,s=iv.s,X=iv.X,t0=s.teams[0],t1=s.teams[1];const U=s.ents.filter(u=>!u.dead&&u.team===0&&!u.b&&!u.pile&&!u.d.air&&!u.d.nav&&!u.d.truck);for(const u of U){u.fline=col;u.hp=u.max=1e6}
 const H=U.map(()=>({x:0,y:0,t:0,m:0}));let fz=0,wm=0;const why={};const W=X.MW()*32;const L0=[];
 const N=[[.3,700],[1.4,500],[.6,1100],[-.5,400]];let G=null;
 for(let q=0;q<N.length;q++){const a=Math.atan2(t1.cy-t0.cy,t1.cx-t0.cx)+N[q][0]-.5,d=N[q][1];G=[Math.max(60,Math.min(W-60,t0.cx+Math.cos(a)*d)),Math.max(60,Math.min(W-60,t0.cy+Math.sin(a)*d))];X.cmdMove(U.filter(u=>!u.dead),G[0],G[1],false);H.forEach(h=>h.t=0);
  for(let k=0;k<(q===3?200:60);k++){iv.step(5);U.forEach((u,i)=>{if(u.dead)return;const h=H[i];if(Math.hypot(u.x-h.x,u.y-h.y)>8){h.x=u.x;h.y=u.y;h.t=0}else h.t+=.25;
   const far=Math.hypot(u.x-G[0],u.y-G[1])>500;if(h.t>=4&&far){fz+=.25;const g=u.fg&&u.fg.g,L=g&&g.lead;const w=[u.type,u.ord?u.ord.t:'noOrd',u.fg?(u.fg.lead?'LEAD':'mem'):'nofg',u.path?'path':'nopath',L&&L!==u?'lead:'+L.type+(L.mv?' mv':' still')+(L.path?' path':' nopath')+(L.ord?' '+L.ord.t:' noOrd'):''].join(' ');why[w]=(why[w]||0)+.25}wm=Math.max(wm,far?h.t:0)})}}
 return{n:U.length,fz,longest:wm,why}}"""
if __name__ == '__main__':
    W = {}; tot = 0
    with sync_playwright() as p:
        b, pg, errs = page(p, False, (1058, 626), 1)
        for m in (0, 3, 4, 5, 7, 8):
            row = []
            for col in (True, False):
                pg.evaluate(NEW, [m, 11, [{'d': 0, 'c': 1}], False]); pg.evaluate("()=>{__iv.X.run(.5);const v=document.querySelector('.vtag');if(!document.getElementById('dbg'))for(let i=0;i<7;i++)v.click();document.querySelector('#dbg button[data-a=full]').click();const x=document.getElementById('dbgX');x&&x.click();__iv.X.run(1)}")
                r = pg.evaluate(J, [col, m]); tot += r['fz']; row.append(f"{'column' if col else 'rows'}: {r['n']} units frozen {r['fz']:.0f} longest {r['longest']:.0f}s")
                for k, v in r['why'].items(): W[k] = W.get(k, 0) + v
            print('map', m, ' | '.join(row), flush=True)
        print('TOTAL frozen unit-seconds', tot)
        for k, v in sorted(W.items(), key=lambda q: -q[1])[:26]: print('  %6.0f  %s' % (v, k))
        print('errors', errs[:3])
