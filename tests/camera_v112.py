"""v11.2 camera and screen: low view close up, turning, glide, slides, map corners at every angle, minimap size, icon column. Pictures: tests/out/cam_*.png"""
import math
import sys
from common import *
from ks import NEW
OUT=ROOT/'tests'/'out';OUT.mkdir(exist_ok=True)
R="(n)=>{const q=[];window.requestAnimationFrame=c=>{if(c!==__mk.frame)q.push(c);return 1};for(let i=0;i<(n||10);i++){window.__t=(window.__t||performance.now())+16;__mk.frame(window.__t)}q.forEach(c=>c(window.__t))}"
CAM="()=>{const c=__iv.s.cam;return{x:c.x,y:c.y,d:c.d,a:c.a}}"
bad=0
def ok(n,c,x=''):
    global bad;bad+=not c;print('ok  ' if c else 'FAIL',n,x)
with sync_playwright() as p:
    for vp in ([tuple(map(int,sys.argv[1].split("x")))] if len(sys.argv)>1 else [(883,412),(412,883),(1366,768)]):
        print(vp);b,pg,errs=open_game(p,vp);cdp=pg.context.new_cdp_session(pg)
        pg.evaluate("()=>localStorage.setItem('ks_bat','9')");pg.reload();pg.wait_for_function("()=>window.__iv");pg.wait_for_timeout(500)
        pg.evaluate(NEW,[0,3,[{'d':1,'c':1}],False]);pg.evaluate(R)
        cam=lambda:pg.evaluate(CAM)
        def touch(k,pts): cdp.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pts)]})
        cx,cy=vp[0]*.5,vp[1]*.5
        def two(r0,r1,t0,t1,n=20):
            P=lambda k:[(cx+s*(r0+(r1-r0)*k)*math.cos(math.radians(t0+(t1-t0)*k)),cy+s*(r0+(r1-r0)*k)*math.sin(math.radians(t0+(t1-t0)*k))) for s in(-1,1)]
            touch('touchStart',P(0)[:1]);touch('touchStart',P(0))
            for i in range(1,n+1): touch('touchMove',P(i/n))
            touch('touchEnd',[]);pg.wait_for_timeout(90)
        g="(q)=>{const v=__mk.w2sA(q[0],q[1],0);return[v.x,v.y]}"
        # middle of the map so that the edges don't interfere
        pg.evaluate("()=>{const c=__iv.s.cam;c.x=c.y=__mk.WORLD/2;c.d=560;}");pg.evaluate(R)
        two(60,110,0,12);c=cam();ok('pinch with a little twist: zooms, no turn',c['a']==0 and c['d']<400,c)
        pg.evaluate("()=>{const c=__iv.s.cam;c.d=560}");two(90,90,0,60);pg.evaluate(R);c=cam();ok('twist clockwise turns the map clockwise',.6<c['a']<.95,round(math.degrees(c['a'])))
        s0=pg.evaluate(g,[c['x'],c['y']-50]);ok('north points right of up on screen',s0[0]>cx+5,s0)
        ok('compass shown',pg.evaluate("()=>document.getElementById('cmp').offsetWidth>0"))
        c0=cam();touch('touchStart',[(cx,cy)]);
        a0=pg.evaluate("([x,y])=>__iv.s.cam.x",[0,0])
        for i in range(1,11): touch('touchMove',[(cx+i*8,cy)])
        pg.evaluate(R,2);s=pg.evaluate(g,[c0['x'],c0['y']]);ok('drag right moves the ground right (turned map)',s[0]-cx>55 and abs(s[1]-cy)<14,[round(s[0]-cx),round(s[1]-cy)])
        touch('touchEnd',[]);e0=cam();pg.evaluate(R,60);e1=cam();mv=math.hypot(e1['x']-e0['x'],e1['y']-e0['y']);ok('glides after letting go, then stops',mv>3,round(mv))
        pg.evaluate(R,120);e1=cam();pg.evaluate(R,5);ok('stopped',e1==cam())
        pg.screenshot(path=str(OUT/f'cam_{vp[0]}_turn.png'))
        pg.click('#cmp');pg.evaluate(R,90);ok('compass faces north and hides',cam()['a']==0 and not pg.evaluate("()=>document.getElementById('cmp').offsetWidth"),cam()['a'])
        two(90,90,0,22);pg.evaluate(R,90);ok('tiny turn settles back on north',cam()['a']==0,cam()['a'])
        # corners: at every angle and zoom each map corner can be brought clear of the edge of the screen
        res=pg.evaluate("""()=>{const W=innerWidth,H=innerHeight,M=__mk.WORLD,c=__iv.s.cam,out=[];for(const d of[230,560,1200])for(let k=0;k<24;k++)for(const[x,y]of[[0,0],[M,0],[M,M],[0,M]]){c.a=k*Math.PI/12;if(c.a>Math.PI)c.a-=2*Math.PI;c.d=d;
          /* go beyond the corner, then let the game limit the view through a zero wheel step */c.x=x;c.y=y;__cl();const v=__mk.w2sA(x,y,0);if(v.x<0||v.x>W||v.y<28||v.y>H)out.push([d,k*15,x?1:0,y?1:0,v.x|0,v.y|0])}c.a=0;return out}""") if pg.evaluate("()=>typeof __cl==='function'") else 'no hook'
        ok('all four corners reachable at 24 angles, 3 zooms',res==[],res[:6])
        pg.evaluate("()=>{const c=__iv.s.cam;c.a=0;c.d=560;c.x=c.y=__mk.WORLD/2}");pg.mouse.move(cx,cy);pg.mouse.wheel(0,-100);pg.wait_for_timeout(60);d0=cam()['d'];pg.evaluate(R,2);d1=cam()['d'];pg.evaluate(R,60);d2=cam()['d'];ok('wheel zoom is smooth',d0>d1>d2 and abs(d2-500)<4,[d0,d1,d2])
        pg.keyboard.down(']');pg.evaluate(R,20);pg.keyboard.up(']');ok('] turns on PC',cam()['a']>.2,cam()['a'])
        pg.keyboard.press('h');pg.evaluate(R,3);h1=cam();pg.evaluate(R,60);h2=cam();ok('H slides to the base',h1['x']!=h2['x'])
        pg.evaluate("()=>{__iv.s.cam.a=0}")
        sz=[]
        for v in 'slm':
            pg.evaluate("v=>document.querySelector('.sseg[data-k=mms] [data-v='+v+']').click()",v);sz.append(pg.evaluate("()=>document.getElementById('mm').offsetWidth"))
        ok('minimap small < medium < large',sz[0]<sz[2]<sz[1],sz)
        nm="()=>document.querySelector('#cats .cat span').offsetWidth"
        a=pg.evaluate(nm);pg.click('#cats .cat:nth-child(5)');pg.evaluate(R);bb=pg.evaluate(nm);ok('names only while a menu is open',a==0 and bb>0,[a,bb])
        pg.wait_for_timeout(300);pg.screenshot(path=str(OUT/f'cam_{vp[0]}_menu.png'));pg.click('#cats .cat:nth-child(5)');pg.evaluate(R)
        pg.evaluate("()=>{const s=__iv.s,c=s.cam;['mbt','mbt','apc','ifv','rifle','inf','snp','truck'].forEach((k,i)=>{try{__iv.mk(k,0,c.x-90+(i%4)*55,c.y+50+(i>>2)*45)}catch(e){}});c.d=230;c.y+=50}");pg.keyboard.press('q');pg.evaluate(R,15);pg.wait_for_timeout(2500);pg.evaluate(R,3);pg.screenshot(path=str(OUT/f'cam_{vp[0]}_low.png'))
        ok('no page errors',not errs,errs);b.close()
print('FAILED' if bad else 'ALL OK',bad)
