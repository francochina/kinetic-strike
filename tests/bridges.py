#!/usr/bin/env python3
"""Bridge layer: python3 tests/bridges.py. Digs a river across open ground for each of the 8 directions and several widths, lays a bridge,
sends tanks, haulers and soldiers over and back, then retracts it. `shot` as argument also saves tests/out/bridge_*.png"""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common; common.HOOK += "window.__zz=c=>eval(c);\n"
from ks import page, NEW
SETUP = """(()=>{DBG.noAI=true;const tm=teams[0];const RR=11;for(let y=RR+2;y<MH-RR-2;y++)for(let x=RR+2;x<MW-RR-2;x++){let ok=1;for(let b=-RR;b<=RR&&ok;b++)for(let a=-RR;a<=RR&&ok;a++){const i=(y+b)*MW+x+a;if(blk[i]||WET[terr[i]]||hgt[i]||LV[i]!==LV[y*MW+x]||terr[i]===5)ok=0}if(ok){window.__C=[x,y];window.__T0=terr.slice();return 'field at '+x+','+y}}return 'no field'})()"""
RUN = """(([dx,dy,w])=>{const [cx,cy]=__C;terr.set(__T0);const L=Math.hypot(dx,dy);
 /* river: w tiles wide measured along the bridge line */const wd=w*(dx&&dy?2:1);for(let b=-11;b<=11;b++)for(let a=-11;a<=11;a++){const s=a*dx+b*dy;if(s>=0&&s<wd)terr[(cy+b)*MW+cx+a]=2}
 rebuildBlock();const C=(x)=>(x+.5)*TS,at=(k,o)=>[C(cx+dx*k-dy*(o||0)),C(cy+dy*k+dx*(o||0))];const back=Math.min(3,2);
 const mk1=(t,k,o)=>{const[x,y]=at(k,o);const u=dbgSpawn(t,0,x,y);u.ang=Math.atan2(dy,dx);return u};const out=[];
 const u=mk1('mbr',-3,0);u.ang+=1;const P=planDir(u,[dx,dy]);if(P.err)return 'PLAN '+P.err;out.push('tiles '+P.tiles.length+'+'+P.side.length+(P.far?' far':' open '+P.part));order(u,{t:'brg',plan:P});let t=0;while(t<40&&!(MBS[0]&&MBS[0].st==='up')){__iv.step(1);t+=.05}if(!(MBS[0]&&MBS[0].st==='up'))return out+' NOT LAID '+t;out.push('laid '+t.toFixed(1)+'s '+P.m+'x'+P.Ls.toFixed(0));__iv.step(60);
 if(!P.far){MBS.slice().forEach(p=>{mbTiles(p,false);SC.remove(p.g)});MBS.length=0;for(const e of ents)if(!e.b&&!e.pile&&e.team===0&&e.hp)e.dead=true;return out.join(' ')}
 const T=['mbt','mbt','ifv','apc','truck','rifle','rifle','rifle','rifle','rifle','rifle'].map((q,i)=>mk1(q,-4+(i%2),(i%5)-2+(i>4?.3:0)));
 let wet=0,off=0;const go=(k)=>{const[x,y]=at(k,0);sel=T;cmdMove(T,x,y,false);let t=0,done=()=>T.every(e=>(e.x-C(cx))*dx+(e.y-C(cy))*dy>0===k>0&&!mbeAt(e.x,e.y)&&!MBT.has(tile(e.y)*MW+tile(e.x)));while(t<90&&!done()){__iv.step(1);t+=.05;for(const e of T){const i=tile(e.y)*MW+tile(e.x);if(WET[terr[i]]&&terr[i]!==5)wet++;const p=mbeAt(e.x,e.y);if(p&&Math.abs(mbOff(p,e.x,e.y))>10.5)off++}}return t.toFixed(0)+(done()?'s':'s STUCK '+T.filter(e=>!((e.x-C(cx))*dx+(e.y-C(cy))*dy>0===k>0)).map(e=>e.type))};
 out.push('over '+go(wd/(dx&&dy?2:1)+3));out.push('back '+go(-4));out.push('wet '+wet+' off '+off);
 for(const e of T)e.dead=true;/* fold it up from the far bank */{const[x,y]=at(wd/(dx&&dy?2:1)+2,0);u.x=x;u.y=y;u.path=null;__iv.step(2)}order(u,{t:'brr'});t=0;while(t<40&&MBS.length){__iv.step(1);t+=.05}out.push(MBS.length?'NOT RETRACTED':'back in '+t.toFixed(0)+'s, '+MBT.size+MBE.size+MBD.size+' left, layer on the '+((u.x-C(cx))*dx+(u.y-C(cy))*dy>0?'far':'NEAR')+' side');u.dead=true;return out.join(' | ')})"""
EXT = """(([dx,dy,ex,ey])=>{/* a lake: one bridge out into the water, a second layer carries on from its end in another direction */terr.set(__T0);const[cx,cy]=__C;const C=x=>(x+.5)*TS,ln=(x,y,d,n)=>{let q=[];for(let i=1;i<=n;i++)q.push([x+d[0]*i,y+d[1]*i]);return q};
 const n1=dx&&dy?6:8,sx=cx-dx*(n1-1)-dx*1,sy=cy-dy*(n1-1)-dy*1;for(let b=-11;b<=11;b++)for(let a=-11;a<=11;a++){const X=cx+a,Y=cy+b,i=Y*MW+X;const back=(X-sx)*dx+(Y-sy)*dy,L2=ex*ex+ey*ey,past=((X-cx)*ex+(Y-cy)*ey)/L2;if(back>0&&past<5)terr[i]=2}rebuildBlock();
 const mk1=(k,o)=>{const u=dbgSpawn('mbr',0,C(sx-dx*k-dy*(o||0)),C(sy-dy*k+dx*(o||0)));u.ang=Math.atan2(dy,dx);return u};const u=mk1(1),out=[];const P=planDir(u,[dx,dy],[sx,sy]);if(P.err)return P.err;order(u,{t:'brg',plan:P});let t=0;while(t<40&&!(MBS[0]&&MBS[0].st==='up')){__iv.step(1);t+=.05}__iv.step(120);expl.fill(1);calcVis();
 const w=mk1(1,2);sel=[w];brStart(w);out.push(brMode.A?'offers the end':'NO END');const e=mbEnds()[0];if(!e)return out+' none, tiles '+P.tiles.length+' far '+P.far;brAim(C(e.x+ex*3),C(e.y+ey*3));out.push('aim '+brMode.dir+' plan '+(brMode.P.err||brMode.P.tiles.length+(brMode.P.far?' far':' open')));brDeploy();t=0;while(t<60&&!(MBS[1]&&MBS[1].st==='up')){__iv.step(1);t+=.05}out.push(MBS[1]&&MBS[1].st==='up'?'laid '+t.toFixed(0)+'s':'NOT LAID');__iv.step(300);out.push('layer off the bridge: '+!MBT.has(tile(w.y)*MW+tile(w.x)));
 if(MBS[1]&&MBS[1].far){const T=['mbt','apc','rifle','rifle'].map((k,i)=>{const q=dbgSpawn(k,0,C(sx-dx*(1+i%2)+dy),C(sy-dy*(1+i%2)-dx));return q});sel=T;const f=MBS[1].far;cmdMove(T,C(f[0]+Math.sign(ex)),C(f[1]+Math.sign(ey)),false);t=0;const ok=()=>T.every(q=>!MBT.has(tile(q.y)*MW+tile(q.x))&&hyp(q.x-C(f[0]),q.y-C(f[1]))<TS*4);while(t<90&&!ok()){__iv.step(1);t+=.05}out.push(ok()?'crossed both '+t.toFixed(0)+'s':'CROSSING FAILED');for(const q of T)q.dead=true}
 u.dead=w.dead=true;MBS.slice().reverse().forEach(p=>{if(p.old)mbTiles(p,false);SC.remove(p.g)});MBS.length=0;brMode=null;return out.join(' | ')})"""
if __name__ == '__main__':
    with common.sync_playwright() as p:
        b, pg, errs = page(p, False, (400, 300)); pg.evaluate(NEW, [3, 11, [{'d': 0, 'c': 1}], False]); print(pg.evaluate("c=>window.__zz(c)", SETUP), flush=True)
        for d in ((1,0,1,0),(1,0,1,1),(1,0,0,1),(1,1,1,1),(1,1,1,0),(0,1,-1,1),(-1,0,0,-1),(-1,-1,-1,-1)): print('extend',d,pg.evaluate('c=>window.__zz(c)',EXT+f'({list(d)})'),flush=True)
        for w in (1, 2, 4, 6, 8, 9):
            for d in ((1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1)): print(w, d, pg.evaluate("c=>window.__zz(c)", RUN + f"([{d[0]},{d[1]},{w}])"), flush=True)
        print('errors', errs[:3])
