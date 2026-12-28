"""HUD checks: hold +1 (real two-finger touch), Ctrl+click, settings row, one-row layout. Pictures in tests/out/hud_*.png"""
import sys
from common import *
OUT=ROOT/'tests'/'out';OUT.mkdir(exist_ok=True)
from ks import NEW
SEL="()=>__iv.s.sel.map(u=>u.id)"
R="()=>{const q=[];window.requestAnimationFrame=c=>{if(c!==__mk.frame)q.push(c);return 1};for(let i=0;i<2;i++){window.__t=(window.__t||performance.now())+40;__mk.frame(window.__t)}q.forEach(c=>c(window.__t))}"
with sync_playwright() as p:
    for vp in ([tuple(map(int,sys.argv[1].split("x")))] if len(sys.argv)>1 else [(883,412),(838,412),(780,360),(412,883),(1366,768)]):
        b,pg,errs=open_game(p,vp); pg.evaluate(NEW,[0,3,[{'d':1,'c':1}],False])
        ids=pg.evaluate("""()=>{const s=__iv.s;s.teams[0].money=13399;const c=s.cam,L=[];for(const[i,k]of['mbt','mbt','ifv','apc','rifle'].entries()){const u=__iv.mk(k,0,c.x-60+i*32,c.y+70);L.push(u.id)}
          __iv.X.run(1);for(let i=0;i<4;i++)__iv.X.rend(.05);return L}""")
        pg.evaluate(R);pg.evaluate(R)
        lay=pg.evaluate("""()=>['chips','moneyW','pwrW','clock','setB','fsb','spd','cats','pows','mm'].map(k=>{const r=document.getElementById(k).getBoundingClientRect();return [k,Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]})""")
        print(vp,lay)
        pos=lambda i:pg.evaluate("i=>{const u=__iv.s.ents.find(e=>e.id===i),q=__mk.w2sA(u.x,u.y,__mk.altOf(u));return[q.x,q.y]}",i)
        try: P=[pos(i) for i in ids]
        except Exception as e: P=None; print('pick not reachable',str(e)[:100])
        print('unit positions',P)
        if P and all(P):
            cdp=pg.context.new_cdp_session(pg)
            T=lambda t,pts:cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for x,y,i in pts]})
            def tap(x,y,hold=None):
                h=[(hold[0],hold[1],0)] if hold else []
                T('touchStart',h+[(x,y,1)]);pg.wait_for_timeout(40);T('touchEnd',[(x,y,1)] if h else []);pg.evaluate(R);pg.wait_for_timeout(40)
            tap(*P[0]);print('tap one',pg.evaluate(SEL)==[ids[0]])
            r=pg.evaluate("()=>{const r=document.querySelector('.chip.plus').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}")
            T('touchStart',[(r[0],r[1],0)]);pg.wait_for_timeout(450);print('held',pg.evaluate("()=>document.querySelector('.chip.plus').className"))
            tap(*P[2],hold=r);tap(*P[3],hold=r);print('hold +1, add two',pg.evaluate(SEL),ids,pg.evaluate(SEL)==[ids[0],ids[2],ids[3]],pg.evaluate("()=>document.querySelector('.chip.plus').className"))
            print('row with X',pg.evaluate("()=>['chips','moneyW','spd'].map(k=>{const r=document.getElementById(k).getBoundingClientRect(),c=document.getElementById('chips').lastChild.getBoundingClientRect();return[k,r.left|0,r.right|0,c.right|0]})"),vp[0])
            tap(P[0][0],P[0][1]-90,hold=r);print('ground ignored',pg.evaluate(SEL)==[ids[0],ids[2],ids[3]],pg.evaluate("i=>!__iv.s.ents.find(e=>e.id===i).ord",ids[0]))
            tap(*P[2],hold=r);print('tap again removes',pg.evaluate(SEL)==[ids[0],ids[3]])
            pg.screenshot(path=str(OUT/f'hud_{vp[0]}.png'))
            T('touchEnd',[]);pg.evaluate(R);print('release adds nothing',pg.evaluate(SEL)==[ids[0],ids[3]])
            tap(*P[0]);tap(*r);n1=len(pg.evaluate(SEL));tap(*r);print('two quick +1 taps: ',n1,len(pg.evaluate(SEL)),'(expect 2 then no third tank)')
            pg.keyboard.down('Control');pg.mouse.click(*P[4]);pg.keyboard.up('Control');pg.evaluate(R);print('ctrl+click adds',ids[4] in pg.evaluate(SEL) and len(pg.evaluate(SEL))>1)
        pg.evaluate("()=>document.querySelectorAll('.cat')[4].click()");pg.evaluate(R);pg.wait_for_timeout(1500)
        pg.screenshot(path=str(OUT/f'hud_{vp[0]}b.png'))
        pg.click('#setB');pg.wait_for_timeout(200);pg.screenshot(path=str(OUT/f'hud_{vp[0]}s.png'))
        pg.click('#sMute');print('mute',pg.inner_text('#sMute'));pg.click('#sRes');print('closed',pg.evaluate("()=>document.getElementById('smenu').classList.contains('hide')"))
        pg.click('#setB');pg.click('#sQuit');print(pg.inner_text('#sQuit'));pg.click('#sQuit');print('menu',pg.evaluate("()=>!document.getElementById('menu').classList.contains('hide')"),'errors',errs)
        b.close()
