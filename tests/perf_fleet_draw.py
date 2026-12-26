#!/usr/bin/env python3
"""Big fleets: cost of DRAWING (and logic) per frame. Small window so the software renderer's pixel cost stays out of it.
kinds: none, tanks, ships at rest, ships sailing, two fleets fighting. Columns: logic ms/step, draw ms/frame (avg, worst), draw calls, triangles."""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from ks import page, NEW
from playwright.sync_api import sync_playwright
J = """([mode,N])=>{const iv=__iv,s=iv.s,X=iv.X,t0=s.teams[0],t1=s.teams[1],W=X.MW()*32;X.fogOff();const K=['ddg','ffg','pb','ss','cg','pb','ffg','dcs'];
 const wet=(x,y)=>{for(let k=0;k<4000;k++){const a=k*.7,d=k*1.2,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;if(px>80&&py>80&&px<W-80&&py<W-80&&X.water(px,py)&&X.water(px+40,py)&&X.water(px-40,py)&&X.water(px,py+40)&&X.water(px,py-40))return[px,py]}return[x,y]};
 const c=wet(W/2,W/2),U=[],V=[];const add=(L,k,t,i,ox)=>{let q=[c[0]+ox+(i%6)*46,c[1]+Math.floor(i/6)*46-100];if(iv.D[k].nav)q=wet(q[0],q[1]);const u=iv.mk(k,t,q[0],q[1]);u.hp=u.max=1e7;L.push(u)};
 for(let i=0;i<N;i++){if(mode==='none')break;add(U,mode==='tanks'?'mbt':K[i%8],0,i,mode==='battle'?-300:0);if(mode==='battle')add(V,K[i%8],1,i,250)}
 s.cam.x=c[0];s.cam.y=c[1];s.cam.d=900;if(mode==='sail')X.cmdMove(U,c[0]+900,c[1]+300,false);
 for(let i=0;i<30;i++){iv.step(1);X.rend(.05)}let a=0,b=0,mb=0,cl=0,tr=0;const n=80,D=[];for(let i=0;i<n;i++){let t=performance.now();iv.step(1);a+=performance.now()-t;t=performance.now();X.rend(.05);const d=performance.now()-t;D.push(d);b+=d;const q=X.SCN();cl+=q.calls;tr+=q.tris}
 D.sort((x,y)=>x-y);return mode.padEnd(7)+' logic '+(a/n).toFixed(2)+' | draw median '+D[n>>1].toFixed(1)+' worst '+D[n-1].toFixed(0)+' | calls '+Math.round(cl/n)+' tris '+Math.round(tr/n/1000)+'k'}"""
if __name__ == '__main__':
    N = int(sys.argv[1]) if len(sys.argv) > 1 else 40
    with sync_playwright() as p:
        b, pg, errs = page(p, False, (160, 100), 1)
        for md in ('none', 'tanks', 'rest', 'sail', 'battle'):
            pg.evaluate(NEW, [1, 11, [{'d': 0, 'c': 1}], False]); print(pg.evaluate(J, [md, N]), flush=True)
        print('errors', errs[:2])
