#!/usr/bin/env python3
"""Design review renders: small staged scenes of units (several per picture), for showing Isaac new models.

  python3 tests/design.py SCENES.json OUTNAME

SCENES.json: [{"title": "...", "d": camera distance, "cx": dx, "cy": dy, "items": [{"k": type, "x": dx, "y": dy,
               "a": heading, "alt": altitude or null, "pose": optional userData pose}]}]
Each scene is placed on open land away from the bases. Writes tests/out/<OUTNAME>.jpg (a sheet) and one jpg per scene.
"""
import sys, io, json, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from ks import page, NEW, OUT
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont

SPOT = """()=>{const iv=__iv,s=iv.s,W=iv.X.water,tm=s.teams[0],en=s.teams[1];for(let r=520;r<3000;r+=40)for(let a=0;a<6.28;a+=.2){
 const x=tm.cx+Math.cos(a)*r,y=tm.cy+Math.sin(a)*r,Wd=iv.M.blk?Math.sqrt(iv.M.terr.length)*32:4096;if(x<260||y<260||x>Wd-260||y>Wd-260)continue;if(Math.hypot(x-en.cx,y-en.cy)<700)continue;let ok=1;
 const G=iv.X.GH,h0=G(x,y);for(let dx=-200;dx<=200;dx+=40)for(let dy=-160;dy<=160;dy+=40)if(W(x+dx,y+dy)||Math.abs(G(x+dx,y+dy)-h0)>3)ok=0;if(ok)return[x,y]}return null}"""
SCENE = """([sc,P])=>{const iv=__iv,s=iv.s;for(const e of s.ents)if(e.__ds)e.dead=true;iv.X.run(.05);const L=[];let LB=null;
 for(const it of sc.items){let e;if(it.onB&&LB){it.x=LB.x-P[0]+(it.bx||0);it.y=LB.y-P[1]+(it.by||0)}if(iv.D[it.k].b){const tx=Math.floor((P[0]+(it.x||0))/32),ty=Math.floor((P[1]+(it.y||0))/32);e=iv.placeB(it.tm||0,it.k,tx,ty);if(e){e.build=iv.D[it.k].bt;e.done=true;e.hp=e.max;e.__ds=1;LB=e}continue}e=iv.mk(it.k,it.tm||0,P[0]+(it.x||0),P[1]+(it.y||0));if(!e)continue;e.__ds=1;L.push([e,it])}
 iv.X.run(.05);const fix=()=>{for(const[e,it]of L){e.ord=null;e.path=null;e.mv=0;e.x=P[0]+(it.x||0);e.y=P[1]+(it.y||0);e.ang=e.tang=it.a||0;if(e.ta!==undefined)e.ta=it.ta??0;
  if(it.alt!==undefined&&it.alt!==null)e.xa=iv.X.GH(e.x,e.y)+it.alt;if(it.pose)e.dpose=it.pose;if(it.set)Object.assign(e,it.set)}};
 const C0=sc.camB&&LB?[LB.x,LB.y]:P;s.cam.x=C0[0]+(sc.cx||0);s.cam.y=C0[1]+(sc.cy||0);s.cam.d=sc.d||120;for(let i=0;i<14;i++){fix();iv.X.rend(.05)}return L.length}"""

def main(spec, name):
    scenes = json.loads(pathlib.Path(spec).read_text())
    try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
    except OSError: font = ImageFont.load_default()
    OUT.mkdir(exist_ok=True); ims = []
    with sync_playwright() as p:
        b, pg, errs = page(p, False, (900, 560), 1.3)
        pg.add_style_tag(content='#coach,#toast,.toast,#tips,#top,#bar,#cats,#mm,#pows,#ctx,#hud,.gl,#sel,#lbl{display:none!important}')
        pg.evaluate(NEW, [int(scenes[0].get('map', 3)) if scenes else 3, 11, [{'d': 0, 'c': 1}], False]); pg.evaluate("()=>__iv.X.fogOff()")
        P = pg.evaluate(SPOT)
        for i, sc in enumerate(scenes):
            n = pg.evaluate(SCENE, [sc, P])
            im = Image.open(io.BytesIO(pg.screenshot(timeout=120000))).convert('RGB')
            t = sc.get('title', '')
            dr = ImageDraw.Draw(im); dr.rectangle((0, 0, len(t) * 16 + 24, 40), fill=(10, 14, 18)); dr.text((12, 7), t, font=font, fill=(255, 200, 120))
            f = OUT / f'{name}_{i + 1}.jpg'; im.save(f, quality=88); ims.append(im); print('saved', f, n, 'units')
        if errs: print('page errors:', *errs[:5], sep='\n  ')
        b.close()
    if len(ims) > 1:
        w, h = ims[0].size; c = 2; rows = (len(ims) + c - 1) // c
        S = Image.new('RGB', (w * c, h * rows), (10, 14, 18))
        for i, im in enumerate(ims): S.paste(im, ((i % c) * w, (i // c) * h))
        S = S.resize((1600, S.height * 1600 // S.width)); S.save(OUT / f'{name}.jpg', quality=86); print('sheet', OUT / f'{name}.jpg')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
