#!/usr/bin/env python3
"""Kinetic Strike test and render tool: one command for every routine check.

  python3 tests/ks.py smoke [--dist]          load the page, start skirmishes on several maps, run them; fail on any error
  python3 tests/ks.py golden check|record     replay fixed battles and compare a hash of the game state with tests/golden.json
  python3 tests/ks.py shot TYPE [TYPE ...]    close-up pictures of units/buildings/ships -> tests/out/<name>.jpg + sheet.jpg
        [--map N] [--angle A] [--name NAME]   (TYPE is a key from 01-unit-types.js, e.g. mbt cc ddg; 'ships', 'buildings'
                                               and 'units' expand to every type of that kind)
  python3 tests/ks.py all [--dist]            smoke + golden check (what to run before every release)

Runs against public/index.html (run `node tools/assemble.mjs` first) or, with --dist, the release build in dist/
(`node tools/build.mjs`), served on localhost. Needs Python Playwright and Chrome (CHROME env var).
Golden: a change that is meant to alter the simulation (movement, combat, economy, AI) changes the hashes; confirm the
change is intended, then `golden record` and commit tests/golden.json with it. Visual-only changes must keep them.
"""
import sys, os, json, io, threading, http.server, functools, socket, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from common import ROOT, CHROME, open_game
from playwright.sync_api import sync_playwright

OUT = ROOT / 'tests' / 'out'
GOLD = ROOT / 'tests' / 'golden.json'
ARGS = ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-background-networking', '--disable-component-update', '--no-first-run']

def serve(d):
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Q, directory=str(d))
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{port}/index.html'

def page(p, dist, vp=(915, 412), scale=1):
    if not dist:
        return open_game(p, vp, scale)
    b = p.chromium.launch(executable_path=CHROME, args=ARGS)
    pg = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, device_scale_factor=scale).new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    pg.add_init_script("window.requestAnimationFrame=cb=>{window.__raf=cb;return 1}")
    pg.goto(serve(ROOT / 'dist')); pg.wait_for_function("()=>window.__iv"); pg.wait_for_timeout(600)
    return b, pg, errs

NEW = """([m,seed,ai,auto])=>{const iv=__iv,C=iv.s.CFG;C.mode=0;C.map=m;C.seed=seed;C.ai=ai;document.getElementById('menu').classList.add('hide');
 iv.newGame();if(!auto)iv.X.noAuto();return iv.s.ents.length}"""
HASH = """()=>{const s=__iv.s;let h=2166136261>>>0;const f=v=>{h=Math.imul(h^(v|0),16777619)>>>0};
 for(const e of s.ents.slice().sort((a,b)=>a.id-b.id)){if(e.dead)continue;f(e.id);for(const c of e.type)f(c.charCodeAt(0));f(e.team);f(Math.round(e.x*4));f(Math.round(e.y*4));f(Math.round(e.hp))}
 for(const t of s.teams)f(Math.round(t.money||0));return [h.toString(16),s.ents.filter(e=>!e.dead).length]}"""
# fixed battles: [name, map, seed, AI opponents, seconds per checkpoint, checkpoints]
BATTLES = [['plains-2ai', 0, 11, [{'d': 1, 'c': 1}, {'d': 2, 'c': 2}], 60, 4],
           ['islands-navy', 1, 7, [{'d': 2, 'c': 1}], 60, 4],
           ['desert-hard', 3, 5, [{'d': 2, 'c': 1}], 60, 3]]
ARMY = """()=>{const iv=__iv,s=iv.s,a=s.teams[0],b=s.teams[1];const mx=(a.cx+b.cx)/2,my=(a.cy+b.cy)/2,L=['mbt','ifv','rifle','atgm','apc','mlrs','shorad','scout'];
 L.forEach((k,i)=>{for(const[t,o]of[[0,-140],[1,140]]){const u=iv.mk(k,t,mx+o+(i%4)*18*(t?1:-1),my-40+(i>>2)*40);if(u)iv.order(u,{t:'amove',x:mx-o*.2,y:my})}});return 1}"""

def smoke(dist):
    bad = 0
    with sync_playwright() as p:
        b, pg, errs = page(p, dist)
        for m in (0, 1, 3, 7):
            n = pg.evaluate(NEW, [m, 3, [{'d': 1, 'c': 1}], True])
            pg.evaluate("()=>{__iv.X.run(90);for(let i=0;i<5;i++)__iv.X.rend(.05)}")
            alive = pg.evaluate("()=>__iv.s.ents.filter(e=>!e.dead).length")
            ok = n > 0 and alive > 0 and not errs
            print(f"map {m}: {n} entities at start, {alive} after 90 s {'ok' if ok else 'FAIL'}")
            bad += not ok
        if errs: print('page errors:', *errs[:5], sep='\n  ')
        b.close()
    return bad == 0

def golden(mode, dist):
    res = {}
    with sync_playwright() as p:
        b, pg, errs = page(p, dist)
        for name, m, seed, ai, step, n in BATTLES:
            pg.evaluate(NEW, [m, seed, ai, True]); pg.evaluate("()=>__iv.X.fogOff()"); pg.evaluate(ARMY)
            res[name] = [pg.evaluate(f"()=>{{__iv.X.run({step});return 0}}") or pg.evaluate(HASH) for _ in range(n)]
        b.close()
    if errs: print('page errors:', *errs[:5], sep='\n  '); return False
    if mode == 'record':
        GOLD.write_text(json.dumps(res, indent=1)); print('recorded', GOLD); return True
    ref = json.loads(GOLD.read_text()) if GOLD.exists() else {}
    ok = True
    for name, cps in res.items():
        r = ref.get(name)
        if r == cps: print(f'{name}: MATCH'); continue
        ok = False
        i = next((k for k in range(len(cps)) if not r or k >= len(r) or r[k] != cps[k]), 0)
        print(f'{name}: DIFFERS from checkpoint {i + 1} ({(i + 1) * [x for x in BATTLES if x[0] == name][0][4]} s): {cps[i]} vs {r[i] if r and i < len(r) else None}')
    return ok

KINDS = """(w)=>{const D=__iv.D;return Object.keys(D).filter(k=>{const d=D[k];if(!d||!d.n)return false;
 return w==='ships'?d.nav&&!d.b:w==='buildings'?!!d.b:w==='units'?!d.b&&!d.nav:false})}"""
SHOT = """([k,ang])=>{const iv=__iv,s=iv.s,d=iv.D[k],tm=s.teams[0],TS=32;for(const e of s.ents)if(e.__shot)e.dead=true;iv.X.run(.05);let e=null;
 if(d.b){const cx=Math.floor(tm.cx/TS),cy=Math.floor(tm.cy/TS);for(let r=4;r<30&&!e;r++)for(let y=cy-r;y<=cy+r&&!e;y++)for(let x=cx-r;x<=cx+r&&!e;x++)
   if(iv.canPlace(0,k,x,y,0)){e=iv.placeB(0,k,x,y);e.build=d.bt;e.done=true;e.hp=e.max}}
 else{let p=null;const W=iv.X.water;for(let r=80;r<3000&&!p;r+=40)for(let a=0;a<6.28&&!p;a+=.25){const x=tm.cx+Math.cos(a)*r,y=tm.cy+Math.sin(a)*r;let ok=1;
   for(let dx=-120;dx<=120;dx+=40)for(let dy=-80;dy<=80;dy+=40)if(!!W(x+dx,y+dy)!==!!d.nav)ok=0;if(ok)p=[x,y]}
  if(p){e=iv.mk(k,0,p[0],p[1]);iv.X.run(.1);e.ord=null;e.path=null;e.x=p[0];e.y=p[1]}}
 if(!e)return null;e.__shot=1;if(!d.b){e.ang=e.tang=ang}const r=Math.max(e.r||10,d.b?(d.w||3)*16:0);s.cam.x=e.x;s.cam.y=e.y+r*.15;s.cam.d=Math.max(70,r*(d.b?4.2:d.nav?4.5:7));
 for(let i=0;i<12;i++){if(!d.b){e.ang=e.tang=ang;e.x=e.x}iv.X.rend(.05)}return [d.n,e.x,e.y]}"""

def shot(types, m, ang, name):
    from PIL import Image, ImageDraw, ImageFont
    OUT.mkdir(exist_ok=True); ims = []
    try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
    except OSError: font = ImageFont.load_default()
    with sync_playwright() as p:
        b, pg, errs = page(p, False, (900, 560), 1.3)
        pg.add_style_tag(content='#coach,#toast,.toast,#tips,#top,#bar,#cats,#mm,#pows,#ctx,#hud,.gl{display:none!important}')
        pg.evaluate(NEW, [m, 11, [{'d': 0, 'c': 1}], False]); pg.evaluate("()=>__iv.X.fogOff()")
        exp = []
        for t in types: exp += pg.evaluate(KINDS, t) if t in ('ships', 'buildings', 'units') else [t]
        for k in exp:
            r = pg.evaluate(SHOT, [k, ang])
            if not r: print(k, ': no room for it on this map (try --map)'); continue
            im = Image.open(io.BytesIO(pg.screenshot(timeout=120000))).convert('RGB')
            dr = ImageDraw.Draw(im); dr.rectangle((0, 0, len(r[0]) * 17 + 24, 40), fill=(10, 14, 18)); dr.text((12, 7), r[0], font=font, fill=(255, 200, 120))
            im.save(OUT / f'{k}.jpg', quality=88); ims.append(im); print('saved', OUT / f'{k}.jpg')
        if errs: print('page errors:', *errs[:5], sep='\n  ')
        b.close()
    if len(ims) > 1:
        w, h = ims[0].size; c = 2 if len(ims) <= 8 else 3; rows = (len(ims) + c - 1) // c
        S = Image.new('RGB', (w * c, h * rows), (10, 14, 18))
        for i, im in enumerate(ims): S.paste(im, ((i % c) * w, (i // c) * h))
        S = S.resize((S.width * 1200 // S.width, S.height * 1200 // S.width)); S.save(OUT / f'{name}.jpg', quality=86); print('sheet', OUT / f'{name}.jpg')

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: print(__doc__); sys.exit(2)
    dist = '--dist' in a; a = [x for x in a if x != '--dist']
    opt = lambda k, d: (a[a.index(k) + 1] if k in a else d)
    if a[0] == 'smoke': sys.exit(0 if smoke(dist) else 1)
    if a[0] == 'golden': sys.exit(0 if golden(a[1] if len(a) > 1 else 'check', dist) else 1)
    if a[0] == 'all': sys.exit(0 if (smoke(dist) & golden('check', dist)) else 1)
    if a[0] == 'shot':
        rest, skip = [], set()
        for i, x in enumerate(a[1:], 1):
            if x.startswith('--'): skip |= {i, i + 1}
            elif i not in skip: rest.append(x)
        shot(rest, int(opt('--map', 1)), float(opt('--angle', -0.42)), opt('--name', 'sheet')); sys.exit(0)
    print(__doc__); sys.exit(2)
