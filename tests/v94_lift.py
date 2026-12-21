#!/usr/bin/env python3
"""v9.4 scenario: heavy lifter picks up a tank (slower), sets it down, then takes 6 riflemen through the ramp; pictures."""
import sys, io, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from ks import page, NEW, OUT
from design import SPOT
from playwright.sync_api import sync_playwright
from PIL import Image
CAM = """([x,y,d])=>{const s=__iv.s;s.cam.x=x;s.cam.y=y;s.cam.d=d;for(let i=0;i<40;i++)__iv.X.rend(.05)}"""
ST = """()=>{const t=__t,A=t.A;return [A.cargoU.map(c=>c.type).join(','),Math.round(A.x),Math.round(A.y),Math.round(A.hov||0),A.lk,A.ramp,t.V.dead?'veh-aboard':'veh-'+Math.round(t.V.x)+','+Math.round(t.V.y)].join(' ')}"""
def shot(pg, n):
    Image.open(io.BytesIO(pg.screenshot(timeout=120000))).convert('RGB').save(OUT / n, quality=88)
with sync_playwright() as p:
    b, pg, errs = page(p, False, (900, 560), 1.3)
    pg.add_style_tag(content='#coach,#toast,.toast,#tips,#top,#bar,#cats,#mm,#pows,#ctx,#hud,.gl,#sel,#lbl{display:none!important}')
    pg.evaluate(NEW, [3, 11, [{'d': 0, 'c': 1}], False]); pg.evaluate("()=>__iv.X.fogOff()")
    P = pg.evaluate(SPOT)
    pg.evaluate("""(P)=>{const iv=__iv;const A=iv.mk('tlt',0,P[0],P[1]);const V=iv.mk('mbt',0,P[0]+120,P[1]);const D9=iv.mk('d9',0,P[0]+120,P[1]+60);
      const R=[];for(let i=0;i<6;i++)R.push(iv.mk('rifle',0,P[0]-140+i*12,P[1]+40));window.__t={A,V,D9,R};
      return 0}""", P)
    print('d9 ok?', pg.evaluate("()=>__iv.X.roomFor?1:0"))
    pg.evaluate("()=>{const t=__t;__iv.order(t.V,{t:'load',id:t.A.id})}")
    for k in range(8):
        pg.evaluate("()=>__iv.X.run(.5)"); print(k*.5, pg.evaluate(ST))
    pg.evaluate(CAM, [P[0]+20, P[1]-120, 420]); shot(pg, 'lift_1_tank.jpg')
    pg.evaluate("()=>{const t=__t;__iv.order(t.A,{t:'move',x:t.A.x+600,y:t.A.y})}")
    for k in range(6):
        pg.evaluate("()=>__iv.X.run(1)"); print('fly', pg.evaluate(ST))
    j = pg.evaluate("()=>[__t.A.x,__t.A.y]"); pg.evaluate(CAM, [j[0], j[1]-140, 460]); shot(pg, 'lift_2_flying.jpg')
    pg.evaluate("()=>{__iv.X.unload(__t.A)}"); pg.evaluate("()=>__iv.X.run(2)"); print('unloaded', pg.evaluate(ST))
    pg.evaluate("()=>{const t=__t;__iv.order(t.A,{t:'move',x:t.R[0].x+40,y:t.R[0].y});}")
    for k in range(10): pg.evaluate("()=>__iv.X.run(1)")
    pg.evaluate("()=>{const t=__t;for(const r of t.R)__iv.order(r,{t:'load',id:t.A.id})}")
    for k in range(6):
        pg.evaluate("()=>__iv.X.run(.5)"); print('inf', pg.evaluate(ST))
        if k == 1:
            j = pg.evaluate("()=>[__t.A.x,__t.A.y]"); pg.evaluate(CAM, [j[0], j[1]-90, 380]); shot(pg, 'lift_3_ramp.jpg')
    print('errors', errs[:3])
