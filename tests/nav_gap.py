#!/usr/bin/env python3
"""Space between vehicles on the move: drives groups across open ground on several maps and measures the free distance between
their drawn outlines (rectangles from VSZ in 08-unit-systems.js). Prints, per group, how much of the moving time any vehicle
touches another, and the median free gap to the nearest neighbour as a share of a Merkava's length (50)."""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from ks import page, NEW
from playwright.sync_api import sync_playwright
SZ = {'d9':[56,30],'truck':[48,22],'scout':[26,18],'ifv':[38,20],'mbt':[50,26],'shorad':[39,20],'mlrs':[39,21],'apc':[41,21]}
GR = {'6 mbt + 2 ifv': ['mbt']*6+['ifv']*2, '12 mbt': ['mbt']*12, '2 mbt': ['mbt']*2, 'mixed': ['mbt','mbt','mbt','ifv','ifv','ifv','apc','scout','shorad','mlrs','d9']}
RUN = """([L,SZ,fl])=>{const iv=__iv,s=iv.s,X=iv.X,t0=s.teams[0],t1=s.teams[1];const W=X.MW()*32,free=(x,y)=>{const i=Math.floor(y/32)*X.MW()+Math.floor(x/32);return x>60&&y>60&&x<W-60&&y<W-60&&!iv.M.blk[i]&&!X.water(x,y)};
 const near=(x,y)=>{for(let k=0;k<400;k++){const a=k*.7,d=k*3,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;if(free(px,py))return[px,py]}return[x,y]};
 const a=Math.atan2(t1.cy-t0.cy,t1.cx-t0.cx),[gx,gy]=near(t0.cx+Math.cos(a)*330,t0.cy+Math.sin(a)*330);
 const U=L.map((k,i)=>{const[x,y]=near(gx+(i%4)*36-54,gy+Math.floor(i/4)*36-36);const u=iv.mk(k,0,x,y);u.hp=u.max=1e6;if(fl)u.fline=true;return u});
 const[tx,ty]=near(t0.cx+Math.cos(a)*1300,t0.cy+Math.sin(a)*1300);X.cmdMove(U,tx,ty,false);
 const C=u=>{const[l,w]=SZ[u.type],c=Math.cos(u.ang),n=Math.sin(u.ang),o=[];for(const[p,q]of[[1,1],[1,-1],[-1,-1],[-1,1]])o.push([u.x+c*p*l/2-n*q*w/2,u.y+n*p*l/2+c*q*w/2]);return o};
 const pd=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t)};
 const ins=(p,P)=>{let g=0;for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],z=(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);g+=z>0?1:-1}return Math.abs(g)===4};
 const gap=(A,B)=>{let m=1e9;for(const[P,Q]of[[A,B],[B,A]])for(const p of P){if(ins(p,Q))return 0;for(let i=0;i<4;i++)m=Math.min(m,pd(p,Q[i],Q[(i+1)%4]))}return m};
 let n=0,t=0;const G=[];let t90=-1;for(let k=0;k<300;k++){iv.step(6);const mv=U.map(u=>u.mv||u.path);const R=U.map(C);if(k>40)U.forEach((u,i)=>{if(!mv[i])return;let m=1e9;U.forEach((v,j)=>{if(j!==i)m=Math.min(m,gap(R[i],R[j]))});n++;if(m<1)t++;G.push(m)});
  if(t90<0&&k>40&&!mv.some(q=>q)){t90=k;break}}
 const R=U.map(C);let pt=0;U.forEach((u,i)=>{if(U.some((v,j)=>j!==i&&gap(R[i],R[j])<1))pt++});G.sort((a,b)=>a-b);return{touch:n?t/n:0,med:G.length?G[G.length>>1]/50:0,park:pt,done:t90}}"""
if __name__ == '__main__':
    with sync_playwright() as p:
        T = {}
        for m in (0, 1, 3, 4, 5, 8):
            o = []
            for name, L in GR.items():
                for fl in ((False, True) if name == '12 mbt' else (False,)):
                    b, pg, errs = page(p, False, (400, 300)); pg.evaluate(NEW, [m, 11, [{'d': 0, 'c': 1}], False]); r = pg.evaluate(RUN, [L, SZ, fl]); b.close(); nm = name+(' file' if fl else ''); T.setdefault(nm, []).append(r)
                    if errs: print('errors', errs[:2])
        for k, v in T.items(): print(f"{k:16s} touching {100*sum(r['touch'] for r in v)/len(v):4.1f}% of the time | median gap {sum(r['med'] for r in v)/len(v):.2f} tank length | parked touching {sum(r['park'] for r in v)}/{len(v)*(8 if k[0]=='6' else 12 if k[:2]=='12' else 2 if k[0]=='2' else 11)} | steps", [r['done'] for r in v])
