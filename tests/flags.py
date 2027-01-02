#!/usr/bin/env python3
"""Flag picker and flags in battle at phone size: choosing, saving, search, computer players' flags, cloth flags, cost of a frame."""
import sys, pathlib
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent)); import common, bridges as X; from ks import page, NEW
with common.sync_playwright() as p:
    b,pg,errs=page(p,False,(812,375),2); E=lambda c:pg.evaluate("c=>window.__zz(c)",c)
    bad=[]
    def ok(n,v):
        print('ok  ' if v else 'FAIL',n); bad.extend([] if v else [n])
    E("SET.flag='';saveSet();document.querySelectorAll('.ov').forEach(e=>e.classList.add('hide'));setOpen()"); pg.wait_for_timeout(300)
    pg.locator('#flMine').scroll_into_view_if_needed(); pg.screenshot(path='/tmp/fl_set.png'); pg.locator('#flMine').click(); pg.wait_for_timeout(500); pg.screenshot(path='/tmp/fl_pick.png')
    ok('200 flags + no flag',pg.locator('#flG .flb').count()==201); ok('top 20 first, each once',E("[...document.querySelectorAll('#flG .flb em')].length===20&&FLTOP.every(c=>FLI[c]!==undefined)&&new Set([...document.querySelectorAll('#flG .flb')].map(b=>b.dataset.n)).size===201")); pg.fill('#flQ','tai'); ok('search',E("[...document.querySelectorAll('#flG .flb')].filter(b=>b.style.display!=='none').length")<4); pg.locator('#flG .flb:visible',has_text='Taiwan').click()
    ok('saved',E("SET.flag+JSON.parse(localStorage.ks_set).flag")=='twtw'); ok('closed',E("$('flagS').classList.contains('hide')"))
    g=[]
    for seed in (11,12,13): pg.evaluate(NEW,[3,seed,[{'d':0,'c':1}],False]); g.append(E("teams.map(t=>t.fl>=0?FLAGS.L[t.fl][1]:'-').join(',')"))
    print(g); ok('mine and random ones',all(x.startswith('Taiwan,') for x in g) and len(set(g))>1)
    E("for(let i=0;i<5;i++)__iv.X.rend(.1)"); pg.screenshot(path='/tmp/fl_base.png')
    ok('patches drawn',E("FL.m&&FL.m.count>0")); ok('live change',E("flSetMine('jp');__iv.X.rend(.1);teams[0].fl===FLI.jp")); E("flSetMine('')"); E("__iv.X.rend(.1)"); ok('no flag again',E("teams[0].fl===-1"))
    pg.evaluate(NEW,[3,11,[{'d':0,'c':1}],False]); ok('no flags at all unless chosen',E("teams.every(t=>t.fl<0)"))
    E("flSetMine('ca');running=false;CFG.ai[0].f=undefined;document.querySelectorAll('.ov').forEach(e=>e.classList.add('hide'));$('menu').classList.add('hide');$('setup').classList.remove('hide');SETUP.open()"); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/fl_setup.png')
    pg.locator('.slot .fls').nth(1).click(); pg.fill('#flQ','norway'); pg.locator('#flG .flb:visible').first.click(); ok('computer player flag',E("CFG.ai[0].f==='no'"))
    pg.set_viewport_size({'width':375,'height':740}); pg.locator('.slot .fls').first.click(); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/fl_port.png')
    print('errors',errs[:3]); sys.exit(1 if bad or errs else 0)
