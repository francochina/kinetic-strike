#!/usr/bin/env python3
"""Navigation loop finder: sends mixed groups at enemy buildings/units on several maps and flags units that keep moving or
turning without getting anywhere (windows of 6 s: walked > 2.2 s worth of its speed but net move < 25% of that, or > 1.5
full turns while net move is small). Prints loop-seconds per scenario and what state the looping units were in."""
import sys, json, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from ks import page, NEW
from playwright.sync_api import sync_playwright

RUN = """([kind,seed,secs])=>{const iv=__iv,s=iv.s,X=iv.X,t0=s.teams[0],t1=s.teams[1];X.fogOff();
 let r=seed*7919+13;const R=()=>(r=(r*1103515245+12345)&0x7fffffff)/0x7fffffff;
 const MIX={mix:['mbt','ifv','rifle','atgm','rifle','stinger','scout','mbt','mor','rifle','apc'],inf:['rifle','rifle','rifle','rifle','atgm','atgm','sf','snp','rifle','rifle'],
  tank:['mbt','mbt','mbt','mbt','mbt','mbt','mbt','mbt','mbt','mbt'],army:['mbt','mbt','mbt','ifv','ifv','ifv','rifle','rifle','rifle','rifle','atgm','atgm','stinger','stinger','fpv','sf','sf','snp','mor','mor','cyb','cyb','med','scout','scout','rdog','rdog','apc','shorad','shorad','mlrs','mlrs','aav','eng'],arty:['mor','mor','mlrs','mlrs','rifle','mbt','mbt','rifle']};
 const W=X.MW()*32,out=[];const LV=X.LV();const free=(x,y)=>{const i=Math.floor(y/32)*X.MW()+Math.floor(x/32);return x>60&&y>60&&x<W-60&&y<W-60&&!iv.M.blk[i]&&!X.water(x,y)};
 const near=(x,y)=>{for(let k=0;k<400;k++){const a=k*.7,d=k*3,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;if(free(px,py))return[px,py]}return[x,y]};
 const [grp,mode]=kind.split(':');const a0=Math.atan2(t0.cy-t1.cy,t0.cx-t1.cx)+(R()-.5)*1.2,[gx,gy]=near(t1.cx+Math.cos(a0)*900,t1.cy+Math.sin(a0)*900);
 const L=MIX[grp].filter(k=>iv.D[k]),U=[];L.forEach((k,i)=>{const [x,y]=near(gx+(i%6)*34-80,gy+Math.floor(i/6)*34-60);const u=iv.mk(k,0,x,y);u.hp=u.max=1e6;U.push(u)});
 const E=[];for(let i=0;i<5;i++){const[x,y]=near(t1.cx+(R()-.5)*420,t1.cy+(R()-.5)*420),e=iv.mk(['mbt','rifle','ifv','atgm','rifle'][i],1,x,y);e.hp=e.max=mode==='kill'?400:6000;E.push(e)}
 const tg=()=>{if(mode==='unit')return E.find(e=>!e.dead);const B=s.ents.filter(e=>!e.dead&&e.b&&e.team===1);return B.length?B[Math.floor(R()*B.length)]:null};
 for(const e of s.ents)if(e.team===1&&e.b)e.hp=e.max=mode==='kill'?1500:3e5;
 const give=()=>{const T=tg();if(!T)return;if(mode==='amove')X.cmdMove(U.filter(u=>!u.dead),T.x,T.y,true);else for(const u of U)if(!u.dead)iv.order(u,{t:'atk',id:T.id})};give();
 const H=U.map(()=>[]);let loop=0;const why={};const N=secs*10;
 for(let k=0;k<N;k++){iv.step(2);if(k&&(k%300===0||mode==='kill'&&k%60===0&&!U.some(u=>!u.dead&&u.ord)))give();U.forEach((u,i)=>{if(u.dead||u.d.air)return;const h=H[i],p=h[h.length-1];let w=0,tu=0;if(p){w=Math.hypot(u.x-p.x,u.y-p.y);tu=Math.abs(Math.atan2(Math.sin(u.ang-p.a),Math.cos(u.ang-p.a)))}h.push({x:u.x,y:u.y,a:u.ang,w,tu});if(h.length>60)h.shift();if(h.length<60)return;
   const sw=h.reduce((q,z)=>q+z.w,0),st=h.reduce((q,z)=>q+z.tu,0),net=Math.hypot(h[59].x-h[0].x,h[59].y-h[0].y);
   if((sw>u.d.spd*2.2&&net<sw*.25)||(st>9.4&&net<60)){loop+=.1;const T=X.tgtOf(u),st_=[u.type,(u.ord&&u.ord.t)||'-',u.fg?(u.fg.lead?'lead':'mem'):'nofg',T?X.why(u,T):'noT'].join(' ');why[st_]=(why[st_]||0)+.1}})}
 return{loop,why}}"""

if __name__ == '__main__':
    secs = int(sys.argv[1]) if len(sys.argv) > 1 else 60
    tot = 0; W = {}
    with sync_playwright() as p:
        b, pg, errs = page(p, False, (600, 400), 1)
        for m in range(10):
            row = []
            for i, kind in enumerate(['army:bld', 'army:unit', 'army:amove', 'army:kill', 'inf:amove', 'tank:kill', 'tank:amove']):
                pg.evaluate(NEW, [m, 11 + i, [{'d': 0, 'c': 1}], False])
                r = pg.evaluate(RUN, [kind, m * 10 + i, secs]); tot += r['loop']; row.append(f"{kind} {r['loop']:.0f}")
                for k, v in r['why'].items(): W[k] = W.get(k, 0) + v
            print('map', m, ' | '.join(row), flush=True)
        print('TOTAL loop-seconds', tot)
        for k, v in sorted(W.items(), key=lambda q: -q[1])[:25]: print('  %6.1f  %s' % (v, k))
        print('errors', errs[:3])
