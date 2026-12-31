# Shared helpers for the browser tests: open public/index.html in headless Chrome with a test hook (window.__mk)
# injected, and the game's animation loop held so the tests drive time themselves.
# Needs: pip install playwright; Google Chrome (CHROME env var, default /usr/bin/google-chrome).
import os, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = ROOT / 'public' / 'index.html'
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
ANCHOR = "cv.addEventListener('webglcontextrestored',()=>{groundTex.needsUpdate=true;repaintTerrain()});\n"
HOOK = ("window.__mk={makeModel,get T3(){return T3},D,GH,groundH,surfH,altOf,onWater,get terr(){return terr},get LV(){return LV},"
        "MW,TS,get HMAX(){return HMAX},get MAPS(){return MAPS},get WORLD(){return WORLD},PASS_V,w2sA,frame};window.__cl=()=>clampCam();\n")

def open_game(p, viewport=(915, 412), scale=1, query=''):
    html = PAGE.read_text()
    assert html.count(ANCHOR) == 1, 'test hook anchor not found in public/index.html'
    html = html.replace(ANCHOR, ANCHOR + HOOK)
    b = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-background-networking', '--disable-component-update', '--no-first-run'])
    pg = b.new_context(viewport={'width': viewport[0], 'height': viewport[1]}, device_scale_factor=scale).new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    url = (ROOT / 'public' / 'index.html').as_uri()
    pg.route(url + '*', lambda r: r.fulfill(body=html, content_type='text/html'))
    pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    pg.add_init_script("window.requestAnimationFrame=cb=>{window.__raf=cb;return 1}")
    pg.goto(url + query); pg.wait_for_function("()=>window.__iv"); pg.wait_for_timeout(600)
    return b, pg, errs
