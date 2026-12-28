"""v10.7 HUD: hidden powers, MORE button, selection text only in the first three battles. Pictures: tests/out/v107_*.png"""
from common import *
from ks import NEW
OUT=ROOT/'tests'/'out';OUT.mkdir(exist_ok=True)
R="()=>{const q=[];window.requestAnimationFrame=c=>{if(c!==__mk.frame)q.push(c);return 1};for(let i=0;i<10;i++){window.__t=(window.__t||performance.now())+40;__mk.frame(window.__t)}q.forEach(c=>c(window.__t))}"
BAR="()=>[...document.querySelectorAll('#tabs button')].map(b=>b.textContent.trim())"
PW="()=>[...document.querySelectorAll('#pows button')].filter(b=>b.offsetWidth).map(b=>b.textContent)"
MM="()=>document.getElementById('mm').getBoundingClientRect().width"
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,x)
with sync_playwright() as p:
    for vp in [(883,412),(780,360),(412,883),(1366,768)]:
        print(vp);b,pg,errs=open_game(p,vp);pg.evaluate(NEW,[0,3,[{'d':1,'c':1}],False]);pg.evaluate(R)
        pg.evaluate("()=>{const s=__iv.s,c=s.cam;window.U=['mbt','mbt','apc'].map((k,i)=>__iv.mk(k,0,c.x-60+i*40,c.y+70))}");pg.evaluate(R)
        ok('only usable powers',pg.evaluate(PW)==['SAT SCAN'],pg.evaluate(PW));m0=pg.evaluate(MM)
        pg.keyboard.press('q');pg.evaluate(R);bar=pg.evaluate(BAR);ok('short bar',bar[-1]=='MORE' and 'TYPES' not in bar and 'COLUMNS' not in bar,bar)
        ok('text shown in battle 1','selected' in pg.inner_text('#info') or vp[0]<520)
        pg.screenshot(path=str(OUT/f'v107_{vp[0]}.png'))
        more="()=>[...document.querySelectorAll('#tabs button')].find(b=>b.textContent.trim()==='MORE').click()"
        pg.evaluate(more);pg.evaluate(R);bar=pg.evaluate(BAR);ok('MORE opens',bar[-2:]==['COLUMNS','TYPES'],bar);pg.wait_for_timeout(400)
        pg.screenshot(path=str(OUT/f'v107_{vp[0]}m.png'))
        pg.evaluate("()=>[...document.querySelectorAll('#tabs button')].find(b=>b.textContent.trim()==='COLUMNS').click()");pg.evaluate(R);bar=pg.evaluate(BAR)
        ok('single file stays visible, MORE closed','SINGLE FILE' in bar and 'TYPES' not in bar,bar)
        pg.keyboard.press('t');pg.evaluate(R);ok('T key opens types',pg.evaluate("()=>document.querySelectorAll('#tray.open .card').length")>1)
        pg.evaluate("()=>document.querySelector('#tray .card').click()");pg.evaluate(R);ok('pick one type, menu closes',not pg.evaluate("()=>document.getElementById('tray').classList.contains('open')"),pg.evaluate(BAR))
        pg.evaluate("()=>{const s=__iv.s,c=s.cam;for(const k of['tc','stc']){const e=__iv.mk?0:0}s.teams[0]}")
        pg.evaluate("""()=>{const s=__iv.s,t=s.teams[0];Object.defineProperty(t.has,'tc',{value:1,configurable:true})}""")
        pg.evaluate("()=>{const t=__iv.s.teams[0];const h=new Proxy({},{get:(o,k)=>1});Object.defineProperty(t,'has',{get:()=>h,set(){},configurable:true})}");pg.evaluate(R)
        ok('unlocked powers appear',len(pg.evaluate(PW))==4);ok('minimap size unchanged',pg.evaluate(MM)==m0,m0)
        pg.screenshot(path=str(OUT/f'v107_{vp[0]}p.png'))
        for _ in range(3): pg.evaluate(NEW,[0,3,[{'d':1,'c':1}],False]);pg.evaluate(R)
        pg.evaluate("()=>{const c=__iv.s.cam;for(let i=0;i<2;i++)__iv.mk('mbt',0,c.x+i*40,c.y+70)}");pg.evaluate(R)
        pg.keyboard.press('q');pg.evaluate(R);ok('text gone in battle 4',pg.inner_text('#info')=='',pg.inner_text('#info'))
        ok('no page errors',not errs,errs);b.close()
