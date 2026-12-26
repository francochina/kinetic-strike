#!/usr/bin/env python3
"""Selected fleet, fog on, live enemy with its own fleet: frame CPU cost over a whole attack, plus the costliest functions."""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from ks import page, NEW
from playwright.sync_api import sync_playwright
SET = """([N])=>{const iv=__iv,s=iv.s,X=iv.X,t0=s.teams[0],t1=s.teams[1],W=X.MW()*32,K=['ddg','ffg','pb','ss','cg','pb','ffg','dcs'];
 const wet=(x,y)=>{for(let k=0;k<4000;k++){const a=k*.7,d=k*1.2,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;if(px>80&&py>80&&px<W-80&&py<W-80&&X.water(px,py)&&X.water(px+40,py)&&X.water(px-40,py)&&X.water(px,py+40)&&X.water(px,py-40))return[px,py]}return[x,y]};
 const c=wet(t0.cx,t0.cy),e=wet(t1.cx,t1.cy),U=[];for(let i=0;i<N;i++){const q=wet(c[0]+(i%6)*46,c[1]+Math.floor(i/6)*46),u=iv.mk(K[i%8],0,q[0],q[1]);u.hp=u.max=1e6;U.push(u)}
 for(let i=0;i<N/2;i++){const q=wet(e[0]+(i%6)*46,e[1]+Math.floor(i/6)*46),u=iv.mk(K[i%8],1,q[0],q[1]);u.hp=u.max=2e4}
 s.sel.length=0;for(const u of U)s.sel.push(u);X.refreshBar&&X.refreshBar();window.__U=U;window.__E=e;s.cam.d=700}"""
RUN = """([ord])=>{const iv=__iv,s=iv.s,X=iv.X,U=__U,L=[],P=[];let o=0;const t0=performance.now();if(ord)X.cmdMove(U,__E[0],__E[1],true);else for(const u of U)iv.order(u,{t:'atk',id:s.ents.find(x=>x.team===1&&x.type==='cc').id});o=performance.now()-t0;
 for(let k=0;k<900;k++){let x=0,y=0;for(const u of U){x+=u.x;y+=u.y}s.cam.x=x/U.length;s.cam.y=y/U.length;let t=performance.now();iv.step(1);const a=performance.now()-t;t=performance.now();X.rend(.05);L.push(a);P.push(performance.now()-t)}
 const f=(A,q)=>{A=A.slice().sort((x,y)=>x-y);return A[Math.floor(A.length*q)].toFixed(1)},T=L.map((v,i)=>v+P[i]);return `order ${o.toFixed(0)}ms | logic median ${f(L,.5)} p99 ${f(L,.99)} max ${f(L,.9999)} | draw median ${f(P,.5)} p99 ${f(P,.99)} | frame median ${f(T,.5)} p99 ${f(T,.99)}`}"""
def prof(pg, fn):
    c = pg.context.new_cdp_session(pg); c.send('Profiler.enable'); c.send('Profiler.setSamplingInterval', {'interval': 500}); c.send('Profiler.start'); r = fn(); p = c.send('Profiler.stop')['profile']
    n = {x['id']: x for x in p['nodes']}; S = {}
    for i, d in zip(p['samples'], p['timeDeltas']): k = n[i]['callFrame']['functionName'] or '(anon)'; S[k] = S.get(k, 0) + d / 1000
    return r, sorted(S.items(), key=lambda q: -q[1])[:12]
if __name__ == '__main__':
    N = int(sys.argv[1]) if len(sys.argv) > 1 else 40
    with sync_playwright() as p:
        b, pg, errs = page(p, False, (160, 100), 1)
        for ord_ in (1, 0):
            pg.evaluate(NEW, [1, 11, [{'d': 1, 'c': 1}], False]); pg.evaluate(SET, [N]); r, S = prof(pg, lambda: pg.evaluate(RUN, [ord_]))
            print('attack-move' if ord_ else 'attack HQ  ', r); print('   ', ', '.join(f'{k} {v:.0f}' for k, v in S), flush=True)
        print('errors', errs[:2])
