# High-ground check for every unit type: spawns each unit on a plateau (also with a stale stored height, as after
# being pushed or unloaded), drives every ground unit up the ramps from low ground, and places every building on the
# plateau. Ground units must stand on the ground, aircraft must fly well above it. Run: python3 tests/high_ground.py [map]
import sys
from playwright.sync_api import sync_playwright
from common import open_game
MAP=int(sys.argv[1]) if len(sys.argv)>1 else 3
errs=[]
SETUP=r"""m=>{const iv=__iv,K=__mk,C=iv.s.CFG;C.mode=0;C.map=m;C.seed=5;C.ai=[{d:0,c:1}];document.getElementById('menu').classList.add('hide');iv.newGame();iv.X.noAuto();iv.X.fogOff();
 const T=K.terr,LV=K.LV,MW=K.MW,TS=K.TS;let mx=0;for(const v of LV)if(v>mx)mx=v;
 const okT=i=>K.PASS_V[T[i]]&&T[i]!==9;let top=null;
 for(let lv=mx;lv>=1&&!top;lv--)for(let R=3;R>=2&&!top;R--)for(let y=6;y<MW-6&&!top;y++)for(let x=6;x<MW-6;x++){const i=y*MW+x;if(LV[i]!==lv)continue;let ok=1;for(let dy=-R;dy<=R&&ok;dy++)for(let dx=-R;dx<=R;dx++){const j=i+dy*MW+dx;if(LV[j]!==lv||!okT(j)){ok=0;break}}if(ok){top=[(x+.5)*TS,(y+.5)*TS];mx=lv;break}}
 let low=null,bd=1e9;for(let y=4;y<MW-4;y++)for(let x=4;x<MW-4;x++){const i=y*MW+x;if(LV[i]!==0||!okT(i))continue;let ok=1;for(let dy=-2;dy<=2&&ok;dy++)for(let dx=-2;dx<=2;dx++)if(LV[i+dy*MW+dx]!==0||!okT(i+dy*MW+dx)){ok=0;break}if(!ok)continue;
   const d=Math.hypot((x+.5)*TS-top[0],(y+.5)*TS-top[1]);if(d>18*TS&&d<bd){bd=d;low=[(x+.5)*TS,(y+.5)*TS]}}
 window.__top=top;window.__low=low;const s=iv.s;s.cam.x=top[0];s.cam.y=top[1];s.cam.d=500;
 return {mx,top,low,gTop:K.groundH(top[0],top[1]),gLow:K.groundH(low[0],low[1]),types:Object.keys(K.D).filter(k=>!K.D[k].b)}}"""
MEAS=r"""e=>{const K=__mk,T3=K.T3;const g=e.m;if(!g)return null;g.updateMatrixWorld(true);const bb=new T3.Box3().setFromObject(g);const gr=K.groundH(e.x,e.y),gt=K.GH(e.x,e.y);
 let tmin=1e9,tmax=-1e9;const R=(e.r||8)*1.1;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const h=K.groundH(Math.min(K.WORLD-1,Math.max(0,e.x+a*R/2)),Math.min(K.WORLD-1,Math.max(0,e.y+b*R/2)));if(h<tmin)tmin=h;if(h>tmax)tmax=h}
 return {py:+(g.position.y-gr).toFixed(2),minY:+(bb.min.y-gr).toFixed(2),maxY:+(bb.max.y-gr).toFixed(2),under:+(bb.min.y-tmin).toFixed(2),overTop:+(bb.max.y-tmax).toFixed(2),gr:+gr.toFixed(1),terr:+gt.toFixed(1),vis:g.visible}}"""
with sync_playwright() as p:
    b,pg,errs=open_game(p,(640,300))
    info=pg.evaluate(SETUP,MAP);print('plateau level',info['mx'],'top',info['top'],'ground',info['gTop'],'| low',info['low'],'ground',info['gLow'])
    pg.evaluate("()=>{window.__meas="+MEAS+"}")
    bad=[];rows=[]
    for t in info['types']:
        r=pg.evaluate("""([t,stale])=>{const iv=__iv,K=__mk,s=iv.s,[x,y]=__top;let e;try{e=iv.mk(t,0,x,y)}catch(err){return {err:String(err)}}if(stale&&!e.d.air)e.gh=0;
            iv.X.run(.1);if(stale&&!e.d.air)e.gh=0;s.cam.x=x;s.cam.y=y;iv.X.rend(.016);iv.X.rend(.016);const m=__meas(e);const air=!!e.d.air,nav=!!e.d.nav,alt=air?K.altOf(e)-K.groundH(e.x,e.y):null;
            e.dead=true;if(e.m&&e.m.parent)e.m.parent.remove(e.m);iv.X.run(.05);return {t,air,nav,alt:alt&&+alt.toFixed(1),m}}""",[t,False])
        r2=pg.evaluate("""([t])=>{const iv=__iv,K=__mk,s=iv.s,[x,y]=__top;const e=iv.mk(t,0,x,y);if(e.d.air||e.d.nav){e.dead=true;return null}e.gh=0;iv.X.rend(.016);iv.X.rend(.016);const m=__meas(e);e.dead=true;if(e.m&&e.m.parent)e.m.parent.remove(e.m);iv.X.run(.05);return m}""",[t])
        rows.append((r,r2))
        if r.get('err'):bad.append((t,'spawn error',r['err']));continue
        if r['nav']:continue
        m=r['m']
        if r['air']:
            if r['t']!='cdr' and m['minY']<20:bad.append((t,'air too low over plateau',m))
        else:
            if abs(m['py'])>.6 or m['minY']<-3 or m['minY']>4:bad.append((t,'static on plateau',m))
            if r2 and (abs(r2['py'])>.6 or r2['minY']<-3):bad.append((t,'stale height (pushed/unloaded)',r2))
    print('STATIC: %d unit types checked'%len(rows))
    for r,r2 in rows:
        if r.get('err'):continue
        m=r['m'];print(f"  {r['t']:6s} {'air' if r['air'] else 'nav' if r['nav'] else 'gnd'}  model-ground {m['py']:6}  bottom {m['minY']:6}  top {m['maxY']:6}" + (f"  alt {r['alt']}" if r['air'] else '') + (f"  | stale-gh bottom {r2['minY']}" if r2 else ''))
    # climbing: drive each ground type from low ground up to the plateau
    print('CLIMB:')
    for t in info['types']:
        r=pg.evaluate("""t=>{const iv=__iv,K=__mk,s=iv.s,[lx,ly]=__low,[tx,ty]=__top;const e=iv.mk(t,0,lx,ly);if(e.d.air||e.d.nav||e.d.sdr){e.dead=true;return null}
          iv.order(e,{t:'move',x:tx,y:ty});let worst=0,wb=99,wt=0,maxLv=0,frames=0,wo=99;
          for(let k=0;k<200;k++){iv.X.run(.3);s.cam.x=e.x;s.cam.y=e.y;iv.X.rend(.016);const m=__meas(e);frames++;
            if(Math.abs(m.py)>Math.abs(worst)){worst=m.py}if(m.under<wb){wb=m.under;wt=s.time}if(m.overTop<wo)wo=m.overTop;const lv=K.LV[Math.floor(e.y/K.TS)*K.MW+Math.floor(e.x/K.TS)];if(lv>maxLv)maxLv=lv;
            if(Math.hypot(e.x-tx,e.y-ty)<60&&!e.path)break}
          const d=Math.round(Math.hypot(e.x-tx,e.y-ty));e.dead=true;if(e.m&&e.m.parent)e.m.parent.remove(e.m);iv.X.run(.05);return {t,arrived:d<80,dist:d,maxLv,worstModelVsGround:worst,lowestBottom:wb,lowestTopAboveGround:wo,frames}}""",t)
        if not r:continue
        flag=''
        # the bulldozer's blade touches down on ramps, so it gets more room
        if abs(r['worstModelVsGround'])>.6 or r['lowestBottom']<(-6 if t=='d9' else -3.5) or r['lowestTopAboveGround']<4:
            flag='  <-- SINKS/FLOATS';bad.append((t,'climb',r))
        if not r['arrived']:flag+='  (did not reach plateau)'
        print(f"  {t:6s} reached level {r['maxLv']} dist {r['dist']:5}  worst model-vs-ground {r['worstModelVsGround']:6}  bottom below lowest ground {r['lowestBottom']:6}  top above highest ground {r['lowestTopAboveGround']:6}{flag}")
    # buildings on the plateau
    print('BUILDINGS:')
    blds=pg.evaluate("()=>Object.keys(__mk.D).filter(k=>__mk.D[k].b&&!__mk.D[k].brg&&!__mk.D[k].nav&&!__mk.D[k].coastal)")
    for t in blds:
        r=pg.evaluate("""t=>{const iv=__iv,K=__mk,[x,y]=__top;let e;try{e=iv.mk(t,0,x,y)}catch(err){return {t,err:String(err)}}e.done=true;iv.X.rend(.016);iv.X.rend(.016);const m=__meas(e);e.dead=true;if(e.m&&e.m.parent)e.m.parent.remove(e.m);iv.blockDirty=true;iv.X.run(.05);return {t,m}}""",t)
        if r.get('err'):print('  ',t,'error',r['err']);continue
        m=r['m'];flag='  <-- WRONG' if (m['minY']<-6 and t!='af') or m['minY']>3 else ''  # the airfield hangar is a half-buried half-cylinder
        if flag:bad.append((t,'building',m))
        print(f"  {t:5s} bottom {m['minY']:6} top {m['maxY']:6}{flag}")
    b.close()
print('PROBLEMS:',len(bad));[print('  ',x) for x in bad]
print('errs',errs[:3])
sys.exit(1 if bad or errs else 0)
