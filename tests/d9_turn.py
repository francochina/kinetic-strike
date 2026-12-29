#!/usr/bin/env python3
"""The D9 turns slowly (d.trn): python3 tests/d9_turn.py. Seconds to turn round on the spot, fastest turn seen, trench and clearing times,
and whether D9s reach their goal alone and in a column with tanks."""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common; common.HOOK += "window.__zz=c=>eval(c);\n"
from ks import page, NEW
J = """(()=>{DBG.noAI=true;const tm=teams[0],out=[];let m=null;for(let r=300;r<1800&&!m;r+=60)for(let a=0;a<6.28;a+=.35){const x=tm.cx+Math.cos(a)*r,y=tm.cy+Math.sin(a)*r;let ok=1;for(let dx=-300;dx<=300&&ok;dx+=32)for(let dy=-200;dy<=200&&ok;dy+=32){const X=tile(x+dx),Y=tile(y+dy);if(X<2||Y<2||X>=MW-2||Y>=MH-2||blk[Y*MW+X]||onWater(x+dx,y+dy))ok=0}if(ok){m={x,y};break}}if(!m)return 'no room';
 const D=a=>Math.atan2(Math.sin(a),Math.cos(a));let mx=0;const run=(U,f,lim)=>{let t=0;while(t<lim&&!f()){const p=U.map(u=>u.ang);__iv.step(1);t+=.05;U.forEach((u,i)=>mx=Math.max(mx,Math.abs(D(u.ang-p[i]))/.05))}return t.toFixed(1)+(f()?'':' NOT DONE')};
 const u=dbgSpawn('d9',0,m.x,m.y);u.ang=0;order(u,{t:'move',x:m.x-200,y:m.y});out.push('turn round '+run([u],()=>Math.abs(D(u.ang-Math.PI))<.1,20)+' s, moved meanwhile '+Math.hypot(u.x-m.x,u.y-m.y).toFixed(0)+', arrives after '+run([u],()=>!u.ord,40)+' s');
 const x0=tile(u.x)+2,y0=tile(u.y)+2,q=[0,1,2,3].map(i=>(y0*MW+x0+i));if(q.every(digOK)){order(u,{t:'clear',q,dig:true});out.push('trench of 4: '+run([u],()=>!u.ord,90)+' s')}
 u.dead=true;const G=['d9','mbt','d9','ifv','mbt'].map((t,i)=>{const e=dbgSpawn(t,0,m.x-150+i*70,m.y-60);e.ang=Math.PI/2;return e});sel=G;cmdMove(G,m.x+100,m.y+130,false);const R=run(G,()=>G.every(e=>!e.path&&!e.ord),90);out.push('column: '+R+' s, D9 ends '+G.filter(e=>e.d.trn).map(e=>Math.hypot(e.x-m.x-100,e.y-m.y-130).toFixed(0))+' from the goal');
 out.push('fastest turn of any D9 '+(()=>{let k=0;const w=dbgSpawn('d9',0,m.x,m.y-150);w.ang=0;for(let j=0;j<6;j++){order(w,{t:'move',x:m.x+Math.cos(j*2.4)*150,y:m.y+Math.sin(j*2.4)*120});for(let i=0;i<80;i++){const a=w.ang;__iv.step(1);k=Math.max(k,Math.abs(D(w.ang-a))/.05)}}return (k*57.3).toFixed(0)})()+' degrees a second');return out.join(' | ')})()"""
if __name__ == '__main__':
    with common.sync_playwright() as p:
        b, pg, errs = page(p, False, (400, 300))
        for m in (3, 0): pg.evaluate(NEW, [m, 11, [{'d': 0, 'c': 1}], False]); print('map', m, pg.evaluate("c=>window.__zz(c)", J), flush=True)
        print('errors', errs[:3])
