#!/usr/bin/env python3
"""Bridge layers and laid bridges can be destroyed: python3 tests/bridge_fight.py"""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import bridges as X, common
from ks import page, NEW
LAY = """(([dx,dy,w])=>{for(const e of ents)if(e.__t)e.dead=true;for(const P of MBS){if(P.old)mbTiles(P,false);SC.remove(P.g)}MBS.length=0;const[cx,cy]=__C;terr.set(__T0);const wd=w*(dx&&dy?2:1);for(let b=-11;b<=11;b++)for(let a=-11;a<=11;a++){const s=a*dx+b*dy;if(s>=0&&s<wd)terr[(cy+b)*MW+cx+a]=2}rebuildBlock();
 window.C=x=>(x+.5)*TS;window.at=(k,o)=>[C(cx+dx*k-dy*(o||0)),C(cy+dy*k+dx*(o||0))];window.mk1=(t,k,o,tm)=>{const[x,y]=at(k,o);const u=dbgSpawn(t,tm||0,x,y);u.ang=Math.atan2(dy,dx);u.__t=1;return u};window.sec=(n,f)=>{let t=0;while(t<n&&!f()){__iv.step(1);t+=.05}return f()?t.toFixed(1)+'s':'TIMEOUT'};
 window.u=mk1('mbr',-2,0);const P=planDir(u,[dx,dy]);order(u,{t:'brg',plan:P});return P.err||'laid '+(w<0?0:1)})"""
UP = "sec(40,()=>MBS[0]&&MBS[0].st==='up')"
def main():
    with common.sync_playwright() as p:
        b, pg, errs = page(p, False, (400, 300)); E = lambda c: pg.evaluate("c=>window.__zz(c)", c); pg.evaluate(NEW, [3, 11, [{'d': 0, 'c': 1}], False]); E(X.SETUP); E("window.MBS_=0")
        for d in ((1, 0, 6), (1, 1, 5)):
            print('---', d)
            E(LAY + f"({list(d)})"); print('laid', E(UP)); E("__iv.step(80)")
            print('layer with its bridge out, shot by an enemy tank:', E("(()=>{const h=u.hp;const T=mk1('mbt',-7,2,1);order(T,{t:'atk',id:u.id});const r=sec(20,()=>u.hp<h*.7);const s='hp '+h+' -> '+Math.round(u.hp)+' in '+r;const k=sec(60,()=>u.dead);T.dead=true;return s+', destroyed after '+k+', bridge '+(MBS[0]?MBS[0].st:'gone')})()"))
            E(LAY + f"({list(d)})"); E(UP); E("__iv.step(80)")
            print('enemy tanks shoot the bridge with my units on it:', E("(()=>{const P=MBS[0],[x,y]=[P.ft.x,P.ft.y];const on=['mbt','rifle'].map((t,i)=>{const e=dbgSpawn(t,0,x,y);e.x=x+(i?mbSpot(P).ux*20:0);e.y=y+(i?mbSpot(P).uy*20:0);e.__t=1;e.hold=true;return e}),off=mk1('mbt',-4,2);const T=[0,1,2].map(i=>mk1('mbt',-6,i-5,1));for(const t of T){t.hp=t.max=9e5;order(t,{t:'atk',id:P.ft.id})}for(const e of on)e.hp=e.max=9e5;const m=P.max,r=sec(90,()=>P.st==='fall');for(const t of T)t.dead=true;return m+' strength, gone in '+r+', on it dead '+on.map(e=>e.dead)+', beside it dead '+off.dead+', tiles left '+(MBT.size+MBE.size+MBD.size)+', layer noB '+u.noB+' brg '+u.brg})()"))
            print('sinks:', E("sec(5,()=>!MBS.length)"), '| lay again without a bridge:', E("(()=>{const q=planDir(u,"+str([d[0],d[1]])+");order(u,{t:'brg',plan:q});__iv.step(40);return MBS.length?'LAID (wrong)':'refused'})()"))
            print('new bridge:', E("(()=>{let W=ents.find(e=>e.b&&e.team===0&&e.type==='wf'&&!e.dead);if(!W){const c=teams[0];for(let r=5;r<16&&!W;r++)for(let a=0;a<30&&!W;a++){const tx=Math.round(c.cx/TS+Math.cos(a/30*6.28)*r),ty=Math.round(c.cy/TS+Math.sin(a/30*6.28)*r);if(canPlace(0,'wf',tx,ty))W=__iv.placeB(0,'wf',tx,ty)}if(!W)return 'no place';W.build=D.wf.bt;W.done=true;W.hp=W.max;blockDirty=true;__iv.step(3)}const[x,y]=[W.x+TS*7,W.y];const f=nearFree(x,y,u)||{x,y};u.x=f.x===undefined?f[0]:f.x;u.y=f.y===undefined?f[1]:f.y;u.path=null;teams[0].money=5000;__iv.step(1);const m=teams[0].money;order(u,{t:'newb'});const r=sec(60,()=>!u.noB);return r+', money '+m+' -> '+Math.round(teams[0].money)})()"))
            E(LAY + f"({list(d)})")
            print('layer destroyed while laying:', E("(()=>{sec(20,()=>MBS[0]&&MBS[0].t>2);kill(u,null);__iv.step(2);const s=MBS[0].st;return s+', cleared '+sec(5,()=>!MBS.length)})()"))
            E(LAY + f"({list(d)})"); E(UP); E("__iv.step(80)")
            print('computer units go for it by themselves:', E("(()=>{const P=MBS[0],T=[0,1,2,3,4,5].map(i=>mk1('mbt',-4,i-3,1));aiBridgeHit({T:1},T);const n=T.filter(t=>t.ord&&t.ord.t==='atk').length;const r=sec(90,()=>P.st!=='up');for(const t of T)t.dead=true;return n+' ordered, down in '+r})()"))
            E(LAY + f"({list(d)})"); E(UP); E("__iv.step(80)")
            print('player shoots own bridge (ATTACK HERE):', E("(()=>{const P=MBS[0],T=[0,1].map(i=>mk1('mbt',-4,i*2+2));const n=forceFire(T,P.ft.x,P.ft.y);return n+' firing, down in '+sec(90,()=>P.st!=='up')})()"))
            E(LAY + f"({list(d)})"); E(UP); E("__iv.step(80)"); print('folding still works:', E("(()=>{order(u,{t:'brr'});return sec(40,()=>!MBS.length)+' noB '+(u.noB||0)})()"))
        print('errors', errs[:3])
if __name__ == '__main__': main()
