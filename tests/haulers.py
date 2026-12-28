#!/usr/bin/env python3
"""Supply Haulers: python3 tests/haulers.py
work  : 10 haulers and one Logistics Hub, 4 minutes per map: supplies brought in, share of driving time in which two haulers touch,
        and how many of them drive within half a length of another
react : a hauler shot at by riflemen (should run them over), by a tank, and by a tank while friends stand near (should get away)"""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from ks import page, NEW
import common
WORK = """([n,Z])=>{const iv=__iv,s=iv.s,X=iv.X,t0=s.teams[0];const H=()=>s.ents.filter(e=>!e.dead&&e.type==='truck'&&e.team===0);
 const F=(x,y)=>{for(let k=0;k<600;k++){const a=k*.7,d=60+k*2,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d,i=Math.floor(py/32)*X.MW()+Math.floor(px/32);if(px>40&&py>40&&px<X.MW()*32-40&&!iv.M.blk[i]&&!X.water(px,py))return[px,py]}return[x,y]};
 while(H().length<n){const[x,y]=F(t0.cx+H().length*9,t0.cy);const u=iv.mk('truck',0,x,y);const p=s.ents.filter(e=>e.pile&&!e.dead).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];iv.order(u,{t:'harv',pile:p.id})}
 for(const e of s.ents)if(e.team===1&&!e.b&&!e.d.truck)e.dead=true;
 const m0=t0.money;let sup=0,last=null,tch=0,cl=0,nn=0;const C=u=>{const c=Math.cos(u.ang),q=Math.sin(u.ang),o=[];for(const[a,b]of[[1,1],[1,-1],[-1,-1],[-1,1]])o.push([u.x+c*a*Z[0]/2-q*b*Z[1]/2,u.y+q*a*Z[0]/2+c*b*Z[1]/2]);return o};
 const pd=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t)};
 const ins=(p,P)=>{let g=0;for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4];g+=((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))>0?1:-1}return Math.abs(g)===4};
 const gap=(A,B)=>{let m=1e9;for(const[P,Q]of[[A,B],[B,A]])for(const p of P){if(ins(p,Q))return 0;for(let i=0;i<4;i++)m=Math.min(m,pd(p,Q[i],Q[(i+1)%4]))}return m};
 const cg=H().map(u=>u.cargo);let trips=0;const U=H();for(let k=0;k<960;k++){iv.step(5);U.forEach((u,i)=>{if(u.cargo<cg[i])sup+=cg[i]-u.cargo;cg[i]=u.cargo});if(k%4)continue;const R=U.map(C);U.forEach((u,i)=>{if(u.dead||!u.path)return;let m=1e9;U.forEach((v,j)=>{if(i!==j&&!v.dead)m=Math.min(m,gap(R[i],R[j]))});nn++;if(m<1)tch++;if(m<Z[0]/2)cl++})}
 return{sup:Math.round(sup),touch:tch/nn,close:cl/nn,alive:U.filter(u=>!u.dead).length}}"""
REACT = """([kind,friend])=>{const iv=__iv,s=iv.s,X=iv.X,t0=s.teams[0],W=X.MW()*32;const free=(x,y)=>{const i=Math.floor(y/32)*X.MW()+Math.floor(x/32);return x>80&&y>80&&x<W-80&&y<W-80&&!iv.M.blk[i]&&!X.water(x,y)};
 let q=null;for(let r=500;r<1400&&!q;r+=50)for(let a=0;a<6.28;a+=.3){const x=t0.cx+Math.cos(a)*r,y=t0.cy+Math.sin(a)*r;let ok=1;for(let i=-6;i<=6&&ok;i++)for(let j=-3;j<=3;j++)if(!free(x+i*32,y+j*32)){ok=0;break}if(ok){q=[x,y];break}}
 const u=iv.mk('truck',0,q[0]-90,q[1]);const p=s.ents.filter(e=>e.pile&&!e.dead).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];iv.order(u,{t:'harv',pile:p.id});
 const F=[];for(let i=0;i<(kind==='mbt'?1:3);i++){const f=iv.mk(kind,1,q[0]+30,q[1]-30+i*30);F.push(f)}if(friend)for(let i=0;i<2;i++)iv.mk('mbt',0,q[0]-280,q[1]-30+i*60);
 const log=[];for(let k=0;k<100;k++){iv.step(5);if(k%8===0)log.push((k*.25).toFixed(0)+'s '+(u.dead?'DEAD':(u.rx?u.rx.m:u.st)+' hp'+Math.round(u.hp)+' d'+Math.round(Math.min(...F.filter(f=>!f.dead).map(f=>Math.hypot(f.x-u.x,f.y-u.y)),9999))))}
 return{alive:!u.dead,hp:Math.round(u.hp),killed:F.filter(f=>f.dead).length+'/'+F.length,log:log.join(' | ')}}"""
if __name__ == '__main__':
    Z = [48, 22] if '--old' in sys.argv else [38, 18]
    with common.sync_playwright() as p:
        b, pg, errs = page(p, False, (400, 300))
        for m in (0, 1, 3, 4, 5, 8):
            pg.evaluate(NEW, [m, 11, [{'d': 0, 'c': 1}], False]); r = pg.evaluate(WORK, [10, Z]); print(f"work map {m}: supplies {r['sup']}, touching {r['touch']:.0%}, closer than half a length {r['close']:.0%}, alive {r['alive']}/10", flush=True)
        if '--old' not in sys.argv or 1:
            for k, f in (('rifle', 0), ('atgm', 0), ('cyb', 0), ('mbt', 0), ('mbt', 1)):
                for m in (3, 0):
                    pg.evaluate(NEW, [m, 11, [{'d': 0, 'c': 1}], False]); r = pg.evaluate(REACT, [k, f]); print('react', k, 'with friends' if f else '', 'map', m, 'alive', r['alive'], 'hp', r['hp'], 'attackers down', r['killed'], '\n    ', r['log'][:420], flush=True)
        print('errors', errs[:4])
