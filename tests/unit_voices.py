#!/usr/bin/env python3
"""Plays a small submarine battle on a built test page and lists which voice line each event triggered. Usage: unit_voices.py DIR"""
import sys, pathlib, json
import ks as K
from playwright.sync_api import sync_playwright
d = pathlib.Path(sys.argv[1]).resolve()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=K.CHROME, args=K.ARGS + ['--autoplay-policy=no-user-gesture-required'])
    pg = b.new_context(viewport={'width': 915, 'height': 412}, has_touch=True).new_page(); errs = []; bad = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('response', lambda r: bad.append(r.url) if r.status >= 400 else None)
    pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    pg.add_init_script("window.requestAnimationFrame=cb=>{window.__raf=cb;return 1}")
    pg.goto(K.serve(d)); pg.wait_for_function("()=>window.__iv"); pg.wait_for_timeout(500)
    pg.screenshot(path='/tmp/vt_menu.png')
    pg.click('#vtB'); pg.wait_for_timeout(2500)
    S = "const iv=__iv,s=iv.s,X=iv.X,my=()=>s.ents.filter(e=>e.type==='ss'&&e.team===0&&!e.dead);"
    def step(js, secs=4, name=''):
        n = pg.evaluate("()=>__iv.X.UV.log.length"); pg.evaluate("()=>{" + S + js + "}")
        for _ in range(int(secs * 5)): pg.evaluate("()=>{__iv.X.run(.2);__iv.X.uvTick()}"); pg.wait_for_timeout(15)
        print(f'{name:26s}', json.dumps(pg.evaluate("n=>__iv.X.UV.log.slice(n)", n)))
    print('loaded', pg.evaluate("()=>[Object.keys(__iv.X.UV.b).length,__iv.X.AC().state,document.getElementById('menu').className]"))
    pg.wait_for_timeout(5000)  # the announcer's opening line plays in real time
    step("__vt.sel([my()[0]])", 3, 'select')
    step("const u=my()[0];__vt.cmdMove([u],u.x+90,u.y+20)", 5, 'move')
    step("document.querySelectorAll('#vtP button')[0].click()", 5, 'new sub')
    step("__vt.vtFoe('pb')", 8, 'enemy ship appears')
    step("const e=s.ents.find(q=>q.type==='pb'&&q.team===1&&!q.dead);__vt.sel(my());my().forEach(u=>iv.order(u,{t:'atk',id:e.id}))", 25, 'attack order, fight')
    step("__vt.vtFoe('ss')", 16, 'enemy sub comes')
    step("my().forEach(u=>u.stance='alert');__vt.vtFoe('ffg')", 20, 'frigate comes')
    step("document.querySelectorAll('#vtP button')[4].click()", 18, 'hit')
    step("for(let i=0;i<4;i++)document.querySelectorAll('#vtP button')[4].click()", 6, 'badly damaged')
    pg.evaluate("()=>{__iv.X.rend(.05);__iv.X.rend(.05)}"); pg.screenshot(path='/tmp/vt_game.png')
    print('page errors', errs[:4], 'missing files', bad[:6]); b.close()
