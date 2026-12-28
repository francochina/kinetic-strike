#!/usr/bin/env python3
"""A crowd of Supply Haulers (default 40): python3 tests/hauler_crowd.py [count]. Selects them all, STOP, then the HARVEST button in the
command bar, and plays 3 minutes. spin = hauler-seconds spent turning (nearly) a full circle in one direction within 4 s while hardly getting anywhere;
idle = haulers that had moved less than 25 units 8 s after HARVEST and were not loading; stuck = hauler-seconds standing 12 s+ without loading,
unloading or waiting in a queue; queue = share of time spent waiting."""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common; common.HOOK += "window.__zz=c=>eval(c);\n"
from ks import page, NEW
J = """(n)=>window.__zz(`(()=>{const n=${n};DBG.noAI=true;for(const e of ents)if(e.team===1&&!e.b)e.dead=true;const t0=teams[0],T=()=>ents.filter(e=>!e.dead&&e.type==='truck'&&e.team===0);
 let k=0;while(T().length<n&&k<3000){const a=k*.7,d=130+k*1.6,x=t0.cx+Math.cos(a)*d,y=t0.cy+Math.sin(a)*d;k++;if(x<60||y<60||x>WORLD-60||y>WORLD-60||blk[tile(y)*MW+tile(x)]||T().some(v=>Math.hypot(v.x-x,v.y-y)<40))continue;dbgSpawn('truck',0,x,y)}
 const U=T();for(const u of U){u.ord=null;u.path=null;u.hs=null}sel=U.slice();rebuildBar();window.__U=U;return U.length})()`)"""
R = """(sec)=>window.__zz(`(()=>{const U=window.__U,H=U.map(u=>({x:u.x,y:u.y,a:u.ang,s:0,x4:u.x,y4:u.y,t:0,sx:u.x,sy:u.y}));let spin=0,idle=0,stuck=0,q=0,nn=0,ov=0;const W={};const idL=[];
 for(let k=0;k<${sec}*10;k++){__iv.step(2);U.forEach((u,i)=>{if(u.dead)return;const h=H[i];h.s+=Math.atan2(Math.sin(u.ang-h.a),Math.cos(u.ang-h.a));h.a=u.ang;nn++;const w=u.hs&&u.hs.w&&!u.path;if(w)q++;
   if(k%40===39){if(Math.abs(h.s)>5.5&&Math.hypot(u.x-h.x4,u.y-h.y4)<90){spin+=4;const z='spin '+u.st+(u.hs?(u.hs.w?' queue':' place'):' none');W[z]=(W[z]||0)+4}h.s=0;h.x4=u.x;h.y4=u.y}
   if(Math.hypot(u.x-h.x,u.y-h.y)>12||u.st==='load'||u.st==='unload'||w){h.x=u.x;h.y=u.y;h.t=0}else h.t+=.1;if(h.t>12){stuck+=.1;const z='stuck '+(u.ord?u.st:'noOrd')+(u.hs?(u.hs.w?' queue':' place'):' none')+(u.path?' path':'');W[z]=(W[z]||0)+.1}
   if(k===79&&u.st!=='load'&&Math.hypot(u.x-h.sx,u.y-h.sy)<25){idle++;const z='idle '+(u.ord?u.st:'noOrd')+(u.hs?(u.hs.w?' queue':' place'):' none')+(u.path?' path':'');W[z]=(W[z]||0)+1}})}
 return{spin,idle,stuck:Math.round(stuck),queue:Math.round(q/nn*100)+'%',sup:Math.round(stats?stats.sup:0),W}})()`)"""
if __name__ == '__main__':
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 40
    with common.sync_playwright() as p:
        b, pg, errs = page(p, False, (1058, 626), 1)
        for m in (0, 1, 3, 5, 7, 8):
            pg.evaluate(NEW, [m, 11, [{'d': 0, 'c': 1}], False]); got = pg.evaluate(J, n)
            hit = pg.evaluate("()=>{const b=[...document.querySelectorAll('button')].find(b=>/HARVEST/.test(b.textContent));if(b)b.click();return b?b.textContent:'NO BUTTON'}")
            r = pg.evaluate(R, 180); print(f"map {m}: {got} haulers [{hit}] spin {r['spin']} s, idle after HARVEST {r['idle']}, stuck {r['stuck']} s, queueing {r['queue']}, supplies {r['sup']}", {k: round(v) for k, v in sorted(r['W'].items(), key=lambda q: -q[1])[:7]}, flush=True)
        print('errors', errs[:3])
