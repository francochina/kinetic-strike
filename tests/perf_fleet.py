#!/usr/bin/env python3
"""Big fleets: cost of the simulation per second of play and of a frame, by order type (idle, move, attack ships, attack inland)."""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from ks import page, NEW
from playwright.sync_api import sync_playwright
J = """([mode,N])=>{const iv=__iv,s=iv.s,X=iv.X,t0=s.teams[0],t1=s.teams[1],W=X.MW()*32;X.fogOff();const K=['ddg','ffg','pb','ss','cg','pb','ffg','dcs'].filter(k=>iv.D[k]);
 const wet=(x,y)=>{for(let k=0;k<4000;k++){const a=k*.7,d=k*1.2,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;if(px>80&&py>80&&px<W-80&&py<W-80&&X.water(px,py)&&X.water(px+40,py)&&X.water(px-40,py)&&X.water(px,py+40)&&X.water(px,py-40))return[px,py]}return null};
 const c=wet(t0.cx,t0.cy);if(!c)return'no water';const U=[];for(let i=0;i<N;i++){const q=wet(c[0]+(i%6)*46,c[1]+Math.floor(i/6)*46);const u=iv.mk(K[i%K.length],0,q[0],q[1]);u.hp=u.max=1e7;U.push(u)}
 const e=wet(t1.cx,t1.cy),E=iv.mk('ddg',1,e[0],e[1]);E.hp=E.max=1e8;const hq=s.ents.find(x=>x.team===1&&x.type==='cc');hq.hp=hq.max=1e8;for(let i=0;i<20;i++)iv.step(1);
 let t=performance.now();if(mode==='move')X.cmdMove(U,e[0],e[1],false);if(mode==='amove')X.cmdMove(U,t1.cx,t1.cy,true);if(mode==='ship')for(const u of U)iv.order(u,{t:'atk',id:E.id});if(mode==='inland')for(const u of U)iv.order(u,{t:'atk',id:hq.id});const cmd=performance.now()-t;
 let mx=0,sum=0;const n=400;for(let i=0;i<n;i++){t=performance.now();iv.step(1);const d=performance.now()-t;sum+=d;mx=Math.max(mx,d)}
 return mode+': order '+cmd.toFixed(0)+'ms, step avg '+(sum/n).toFixed(1)+' worst '+mx.toFixed(0)+'ms'}"""
if __name__ == '__main__':
    N = int(sys.argv[1]) if len(sys.argv) > 1 else 40
    with sync_playwright() as p:
        b, pg, errs = page(p, False, (600, 400), 1)
        for m in (1, 9):
            for md in ('idle', 'move', 'amove', 'ship', 'inland'):
                pg.evaluate(NEW, [m, 11, [{'d': 0, 'c': 1}], False]); print('map', m, pg.evaluate(J, [md, N]), flush=True)
        print('errors', errs[:2])
