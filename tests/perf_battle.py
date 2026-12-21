#!/usr/bin/env python3
"""Big infantry-heavy battle: render cost (draw calls, triangles, ms per frame) for comparing builds. Saves a picture."""
import sys, io, time, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from ks import page, NEW, OUT
from playwright.sync_api import sync_playwright
from PIL import Image
ARMY = """()=>{const iv=__iv,s=iv.s,a=s.teams[0],b=s.teams[1];const mx=(a.cx+b.cx)/2,my=(a.cy+b.cy)/2,L=['rifle','rifle','rifle','atgm','stinger','rifle','mbt','ifv','rifle','atgm','heli','ucav'];
 let n=0;for(let r=0;r<3;r++)L.forEach((k,i)=>{for(const[t,o]of[[0,-160],[1,160]]){const u=iv.mk(k,t,mx+o+(i%4)*20*(t?1:-1)+r*14*(t?1:-1),my-60+(i>>2)*40+r*10);if(u){n++;iv.order(u,{t:'amove',x:mx-o*.2,y:my})}}});s.cam.x=mx;s.cam.y=my+40;s.cam.d=260;return n}"""
with sync_playwright() as p:
    b, pg, errs = page(p, False, (915, 412), 2)
    pg.evaluate(NEW, [0, 11, [{'d': 0, 'c': 1}], False]); pg.evaluate("()=>__iv.X.fogOff()")
    print('units', pg.evaluate(ARMY))
    pg.evaluate("()=>{for(let i=0;i<40;i++){__iv.X.run(.1);__iv.X.rend(.1)}}")
    Image.open(io.BytesIO(pg.screenshot(timeout=120000))).convert('RGB').save(OUT / ('perf_' + (sys.argv[1] if len(sys.argv) > 1 else 'x') + '.jpg'), quality=85)
    t0 = time.time(); pg.evaluate("()=>{for(let i=0;i<30;i++)__iv.X.rend(.033)}"); ms = (time.time() - t0) / 30 * 1000
    print('scn', pg.evaluate("()=>{const q=__iv.X.SCN();return [q.calls,q.tris]}"), 'ms/frame %.1f' % ms, 'errors', errs[:2])
