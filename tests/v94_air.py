#!/usr/bin/env python3
"""v9.4 scenario: F-47s on an airfield take off, attack, fly home, land and rearm. Logs states; saves pictures."""
import sys, io, json, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from ks import page, NEW, OUT
from design import SPOT
from playwright.sync_api import sync_playwright
from PIL import Image

SETUP = """(P)=>{const iv=__iv,s=iv.s;const tx=Math.floor(P[0]/32),ty=Math.floor(P[1]/32);const af=iv.placeB(0,'af',tx,ty);af.build=iv.D.af.bt;af.done=true;af.hp=af.max;
 iv.X.calcTeams();const J=[iv.X.spawn(af,'f47'),iv.X.spawn(af,'f47')];const room=iv.X.f47Room(0);
 const T=iv.mk('mbt',1,P[0]+700,P[1]+60);T.hp=T.max*3;const B=iv.placeB(1,'pp',Math.floor((P[0]+760)/32),Math.floor((P[1]-200)/32));B.build=iv.D.pp.bt;B.done=true;B.hp=B.max;
 window.__t={af,J,T,B};return{room,pads:J.map(j=>[j.js,Math.round(j.x),Math.round(j.y),j.home===af.id,j.slot]),af:[af.x,af.y,af.rot||0]}}"""
LOG = """()=>{const t=__t;return t.J.map(j=>[j.js,j.am,Math.round(j.x),Math.round(j.y),Math.round(j.cdA||-1),j.dead?'DEAD':''].join(' '))+' | tank '+Math.round(t.T.hp)+' bld '+Math.round(t.B.hp)}"""
CAM = """([x,y,d])=>{const s=__iv.s;s.cam.x=x;s.cam.y=y;s.cam.d=d;for(let i=0;i<3;i++)__iv.X.rend(.05)}"""

def shot(pg, name):
    im = Image.open(io.BytesIO(pg.screenshot(timeout=120000))).convert('RGB'); im.save(OUT / name, quality=88); return im

with sync_playwright() as p:
    b, pg, errs = page(p, False, (900, 560), 1.3)
    pg.add_style_tag(content='#coach,#toast,.toast,#tips,#top,#bar,#cats,#mm,#pows,#ctx,#hud,.gl,#sel,#lbl{display:none!important}')
    pg.evaluate(NEW, [3, 11, [{'d': 0, 'c': 1}], False]); pg.evaluate("()=>__iv.X.fogOff()")
    P = pg.evaluate(SPOT)
    print(pg.evaluate(SETUP, P))
    pg.evaluate("()=>{for(const e of __iv.s.ents)if(e.team===1&&!e.b&&e.type!=='mbt'||e.team===1&&e.type==='cc')e.hp=1e6}")
    pg.evaluate(CAM, [P[0], P[1] + 40, 170]); shot(pg, 'air_1_parked.jpg')
    pg.evaluate("()=>{const t=__t;__iv.X.setLoad(t.J[0],'ag');__iv.X.setLoad(t.J[1],'ag')}")
    for i in range(10): pg.evaluate("()=>__iv.X.run(1)")
    print('rearmed ag', pg.evaluate(LOG))
    pg.evaluate("()=>{const t=__t;__iv.order(t.J[0],{t:'atk',id:t.T.id});__iv.order(t.J[1],{t:'atk',id:t.B.id})}")
    for k in range(40):
        pg.evaluate("()=>__iv.X.run(.5)")
        if k in (2, 9):
            j = pg.evaluate("()=>[__t.J[0].x,__t.J[0].y]"); pg.evaluate(CAM, [j[0], j[1], 220]); shot(pg, f'air_2_fly{k}.jpg')
        if k % 4 == 0: print(k * .5, pg.evaluate(LOG))
    pg.evaluate(CAM, [P[0], P[1] + 40, 170]); shot(pg, 'air_3_back.jpg')
    print('errors', errs[:3])
