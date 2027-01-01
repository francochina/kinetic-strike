#!/usr/bin/env python3
"""Rocket Artillery: legs down before it fires, folded before it drives, guard area. python3 tests/rocket_artillery.py"""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import bridges as X, common
from ks import page, NEW
S = """(()=>{for(const e of ents)if(!e.pile&&!e.b)e.dead=true;const[cx,cy]=__C;terr.set(__T0);window.QX=(cx+.5)*TS;window.QY=(cy+.5)*TS;updFog.off=true;DBG.noAI=true;
 window.mk2=(t,x,y,tm)=>{const u=dbgSpawn(t,tm||0,QX+x,QY+y);u.ang=u.tang=0;u.hold=!!tm;return u};
 window.until=(n,f,w)=>{let t=0;while(t<n&&!f()){__iv.step(1);t+=.05;w&&w()}return f()?t.toFixed(1)+' s':'TIMEOUT'};
 /* rule check every step: never fires with the legs not fully down, never moves with them out */
 window.bad=[];window.watch=u=>{u.__n=projs.filter(p=>p.src===u.id).length;u.__x=u.x;u.__y=u.y;return()=>{const n=u.mi||0;if(n!==u.__m&&u.__m!==undefined&&(u.__d||0)<.95&&!(u.bl>0))bad.push('fired at '+(u.__d||0).toFixed(2));const m=Math.hypot(u.x-u.__x,u.y-u.__y);if(m>.3&&(u.__d||0)>.05)bad.push('moved '+m.toFixed(1)+' at '+u.__d.toFixed(2));u.__m=n;u.__x=u.x;u.__y=u.y;u.__d=u.dep}};return QX+','+QY})()"""
def main():
    with common.sync_playwright() as p:
        b, pg, errs = page(p, False, (400, 300)); E = lambda c: pg.evaluate("c=>window.__zz(c)", c); pg.evaluate(NEW, [3, 11, [{'d': 0, 'c': 1}], False]); E(X.SETUP); print(E(S))
        print('attack a target 250 away: first rocket after', E("(()=>{window.u=mk2('mlrs',-150,0);window.T=mk2('mbt',100,0,1);T.hp=T.max=9e5;window.w=watch(u);order(u,{t:'atk',id:T.id});return until(20,()=>u.mi>0,w)})()"))
        print('ordered to drive: wheels turn after', E("(()=>{until(3,()=>0,w);const x=u.x,y=u.y;order(u,{t:'move',x:QX-150,y:QY+150});return until(20,()=>Math.hypot(u.x-x,u.y-y)>1,w)+', arrives after '+until(40,()=>!u.ord,w)+', then sets up and fires after '+(()=>{const m=u.mi;return until(15,()=>u.mi!==m,w)})()})()"))
        print('target out of range: drives closer, then fires after', E("(()=>{T.x=u.x+560;T.y=u.y;order(u,{t:'atk',id:T.id});const m=u.mi;return until(40,()=>u.mi!==m,w)+' at distance '+Math.round(Math.hypot(T.x-u.x,T.y-u.y))})()"))
        print('guard area:', E("(()=>{T.dead=true;u.dead=true;__iv.step(1);u=mk2('mlrs',-150,0);w=watch(u);const r=[setGuardArea([u],QX+400,QY,115),setGuardArea([u],u.x+50,QY,115),setGuardArea([u],QX+120,QY,115)];return 'too far '+r[0]+', too close '+r[1]+', in range '+r[2]+', legs down after '+until(10,()=>u.dep>=1,w)})()"))
        print('  enemy in range but outside the circle for 15 s: rockets', E("(()=>{const O=mk2('rifle',0,190,1);O.hp=O.max=9e5;const m=u.mi;until(15,()=>0,w);const r=(u.mi||0)-(m||0);O.dead=true;return r})()"))
        print('  friendly unit inside: rockets', E("(()=>{const O=mk2('rifle',120,0);const m=u.mi;until(8,()=>0,w);const r=(u.mi||0)-(m||0);O.dead=true;return r})()"))
        print('  enemy drives into it: fires', E("(()=>{const O=mk2('scout',120,-220,1);O.hp=O.max=9e5;O.hold=false;order(O,{t:'move',x:QX+120,y:QY});window.O=O;const a=until(20,()=>Math.hypot(O.x-QX-120,O.y-QY)<=115,w);return until(10,()=>u.mi>0,w)+' after crossing the line (crossed at '+a+')'})()"))
        print('  enemy leaves: rockets in the next 15 s', E("(()=>{O.ord=null;O.path=null;O.hold=true;O.tgt=0;O.x=QX;O.y=QY+230;until(1.5,()=>0,w);const m=u.lfT;until(15,()=>0,w);return u.lfT>m?'FIRED':0})()"))
        print('  salvos (start times):', E("(()=>{O.dead=true;const Q=mk2('mbt',120,0,1);Q.hp=Q.max=9e6;let l=u.lfT,n=u.mi||0;const L=[];until(50,()=>0,()=>{w();if(u.lfT!==l){l=u.lfT;L.push(time.toFixed(1))}});Q.dead=true;return L.join(' ')})()"))
        print('  being shot at from outside the circle it stays:', E("(()=>{u.hp=u.max=9e5;const x=u.x;const Q=mk2('ifv',-150,-130,1);order(Q,{t:'atk',id:u.id});until(5,()=>0,w);const r='hp '+Math.round(u.hp)+', moved '+Math.round(Math.abs(u.x-x))+', still guarding '+!!u.ga;Q.dead=true;return r})()"))
        print('  a move order ends it:', E("(()=>{order(u,{t:'move',x:QX-60,y:QY+60});until(20,()=>!u.ord,w);return !u.ga})()"))
        print('group of 8 with tanks attack-moving:', E("(()=>{O.dead=true;u.dead=true;const L=[];for(let i=0;i<4;i++){L.push(mk2('mlrs',-260,i*50-75));L.push(mk2('mbt',-200,i*50-75))}const En=[0,1,2].map(i=>{const e=mk2('mbt',330,i*60-60,1);e.hp=e.max=900;return e});cmdMove(L,QX+250,QY,true);const ws=L.filter(u=>u.d.dep).map(watch);const r=until(90,()=>En.every(e=>e.dead),()=>ws.forEach(f=>f()));return 'enemies gone in '+r+', lost '+L.filter(u=>u.dead).length+', all arrive '+until(90,()=>L.every(u=>u.dead||!u.ord),()=>ws.forEach(f=>f()))})()"))
        print('rules broken:', E("JSON.stringify(bad.slice(0,6))+' '+bad.length"), '| page errors', errs[:3])
if __name__ == '__main__': main()
