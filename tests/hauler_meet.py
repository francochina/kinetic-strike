#!/usr/bin/env python3
"""Haulers meeting head-on: python3 tests/hauler_meet.py. 'open': 12 against 12 on open ground (move orders); 'gap2' / 'gap1': 4 against 4 through a
passage 2 / 1 squares wide; 'pile': 40 haulers all sent to one pile by tapping it. Prints full circles turned, how many arrived and the time."""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common; common.HOOK += "window.__zz=c=>eval(c);\n"
from ks import page, NEW
J = """([kind])=>window.__zz(`(()=>{const kind='${kind}';DBG.noAI=true;for(const e of ents)if(!e.b&&!e.pile&&(e.team===1||e.d.truck))e.dead=true;const t0=teams[0];let q=null;
 for(let r=300;r<2200&&!q;r+=50)for(let a=0;a<6.28&&!q;a+=.2){const x=t0.cx+Math.cos(a)*r,y=t0.cy+Math.sin(a)*r;let ok=1;for(let i=-12;i<=12&&ok;i++)for(let j=-4;j<=4;j++){const X=x+i*32,Y=y+j*32;if(X<60||Y<60||X>WORLD-60||Y>WORLD-60||blk[tile(Y)*MW+tile(X)]||onWater(X,Y)){ok=0;break}}if(ok)q=[(tile(x)+.5)*TS,(tile(y)+.5)*TS]}
 if(!q)return 'no room';const U=[],G=[];const add=(x,y,gx,gy,a)=>{const u=dbgSpawn('truck',0,x,y);if(!u)return;u.ang=a;u.ord=null;U.push(u);G.push([gx,gy]);return u};
 if(kind==='pile'){const p=ents.filter(e=>e.pile&&!e.dead).sort((a,b)=>Math.hypot(a.x-t0.cx,a.y-t0.cy)-Math.hypot(b.x-t0.cx,b.y-t0.cy))[0];p.amt=60000;for(let i=0;i<40;i++){const u=add(q[0]-190+(i%10)*42,q[1]-60+Math.floor(i/10)*40,0,0,0);order(u,{t:'harv',pile:p.id,pin:1})}}
 else{const n=kind==='open'?12:4;if(kind!=='open'){const w=kind==='gap2'?[-1,2]:[-1,1];for(let i=-4;i<=4;i++)for(let j=-11;j<=11;j++)if(j<=w[0]||j>=w[1]){const k=(tile(q[1])+j)*MW+tile(q[0])+i;if(k>=0&&k<blk.length)blk[k]=1}if(window.labV===undefined);try{labDirty&&labDirty()}catch(e){}try{for(const k in LABC)delete LABC[k]}catch(e){}}
  for(let i=0;i<n;i++){const dy=((i%4)-1.5)*(kind==='open'?34:30),dx=300+Math.floor(i/4)*46-(kind==='open'?0:0);const a=add(q[0]-dx,q[1]+dy,q[0]+dx,q[1]+dy,0),b=add(q[0]+dx,q[1]-dy,q[0]-dx,q[1]-dy,Math.PI);order(a,{t:'move',x:q[0]+dx,y:q[1]+dy});order(b,{t:'move',x:q[0]-dx,y:q[1]-dy})}}
 const H=U.map(u=>({a:u.ang,L:[]}));let circ=0,worst=0,done=-1;const S=U.map(()=>0);const sec=kind==='pile'?120:60;let sup0=stats?stats.sup:0;
 for(let k=0;k<sec*10;k++){__iv.step(2);U.forEach((u,i)=>{const h=H[i];h.L.push(Math.atan2(Math.sin(u.ang-h.a),Math.cos(u.ang-h.a)));h.a=u.ang;if(h.L.length===40){const z=Math.abs(h.L.reduce((a,b)=>a+b,0));if(z>5.5){circ++;S[i]++}h.L=[]}});if(kind!=='pile'&&done<0&&U.every((u,i)=>Math.hypot(u.x-G[i][0],u.y-G[i][1])<60))done=k/10}
 return kind+': '+U.length+' haulers, full circles '+circ+' (most by one: '+Math.max(...S)+'), '+(kind==='pile'?'supplies '+Math.round(stats.sup-sup0)+', without work '+U.filter(u=>!u.ord).length:'arrived '+U.filter((u,i)=>Math.hypot(u.x-G[i][0],u.y-G[i][1])<60).length+(done>=0?' after '+done+' s':''))})()`)"""
if __name__ == '__main__':
    with common.sync_playwright() as p:
        b, pg, errs = page(p, False, (400, 300))
        for k in ('open', 'gap2', 'gap1', 'pile'):
            for m in (3, 0):
                pg.evaluate(NEW, [m, 11, [{'d': 0, 'c': 1}], False]); print('map', m, pg.evaluate(J, [k]), flush=True)
        print('errors', errs[:3])
