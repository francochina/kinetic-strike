#!/usr/bin/env python3
"""Finds the flat places for the flag on every vehicle, aircraft and ship: one on each side, and one on top of aircraft and ships. Writes src/game/16i-flag-spots.js.
Run again after a new or changed model: python3 tests/flag_spots.py   (hints by hand: HINT below = search area in model units, t = top [x0,x1,z0,z1], s = sides [x0,x1,y0,y1], measured from the unit's centre)"""
import sys, pathlib, json
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent)); import bridges as X, common; from ks import page, NEW
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/'tools')); import team_patches as TP, re
SKIP='rifle atgm stinger fpv sf eng med cyb snp mor'.split()
FIX={}   # set by hand, {type:[[part,x,y,z,nx,ny,nz,width],...]}
NONE=['rdog','scout','loiter']   # Isaac, 2 Jan 2027: units where a flag is too difficult to place go without
HINT={'scout':{'s':[-12,12,5.5,10.5]},'shorad':{'s':[-15,-1,11,20],'w':3.4},'pb':{'s':[-1.5,12,2,20]},'d9':{'s':[-5.3,3,16.6,19.3]}}   # search area where the finder needs help (wheels, windows), w = width
JS=r"""(()=>{const out={};for(const t in D){const d=D[t];if(d.b||SKIP.includes(t)||!d.spd)continue;let G;try{G=modelGeo(t,0)}catch(e){continue}
 const T=[],add=(g,tp,part)=>{if(!g||!g.lit)return;const a=g.lit.index?g.lit.toNonIndexed():g.lit,P=a.attributes.position.array,C=a.attributes.color&&a.attributes.color.array,ci=a.attributes.color?a.attributes.color.itemSize:3;for(let i=0;i<P.length;i+=9){const v=[0,1,2].map(k=>[P[i+k*3]+tp[0],P[i+k*3+1]+tp[1],P[i+k*3+2]+tp[2]]);const u=v[1].map((q,j)=>q-v[0][j]),w=v[2].map((q,j)=>q-v[0][j]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n);if(l<1e-6)continue;const c=C?[C[i/3*ci],C[i/3*ci+1],C[i/3*ci+2]]:[0,0,0];T.push({v,n:n.map(q=>q/l),part,tm:c[2]>c[0]*1.7&&c[2]>.12?1:0})}};
 add(G.body,[0,0,0],0);if(G.tur)add(G.tur,G.tp,1);if(G.kit)for(const k of['wing','st','g0','base'])if(G.kit[k])add(G.kit[k],[0,0,0],2);
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y0=1e9,y1=-1e9;for(const q of T)for(const v of q.v){x0=Math.min(x0,v[0]);x1=Math.max(x1,v[0]);y0=Math.min(y0,v[1]);y1=Math.max(y1,v[1]);z0=Math.min(z0,v[2]);z1=Math.max(z1,v[2])}
 const len=x1-x0,S=Math.max(.3,len/130),R=[];
 const scan=(ax,bx,cx,sg,a0,a1,b0,b1,minN,cap,lowest,hb,nr)=>{if(nr)cap=nr[4];const na=Math.ceil((a1-a0)/S),nb=Math.ceil((b1-b0)/S),H=new Float32Array(na*nb).fill(-1e9),I=new Int32Array(na*nb).fill(-1);
  T.forEach((q,k)=>{const p=q.v.map(v=>[(v[ax]-a0)/S,(v[bx]-b0)/S,v[cx]*sg]),A0=Math.max(0,Math.floor(Math.min(p[0][0],p[1][0],p[2][0]))),A1=Math.min(na-1,Math.ceil(Math.max(p[0][0],p[1][0],p[2][0]))),B0=Math.max(0,Math.floor(Math.min(p[0][1],p[1][1],p[2][1]))),B1=Math.min(nb-1,Math.ceil(Math.max(p[0][1],p[1][1],p[2][1])));const D_=(p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[2][0]-p[0][0])*(p[1][1]-p[0][1]);if(Math.abs(D_)<1e-9)return;
   for(let b=B0;b<=B1;b++)for(let a=A0;a<=A1;a++){const u=((a+.5-p[0][0])*(p[2][1]-p[0][1])-(p[2][0]-p[0][0])*(b+.5-p[0][1]))/D_,w=((p[1][0]-p[0][0])*(b+.5-p[0][1])-(a+.5-p[0][0])*(p[1][1]-p[0][1]))/D_;if(u<-.001||w<-.001||u+w>1.001)continue;const h=p[0][2]+u*(p[1][2]-p[0][2])+w*(p[2][2]-p[0][2]);if(h>H[b*na+a]){H[b*na+a]=h;I[b*na+a]=k}}});
  let best=null;for(let W=cap;W>=Math.min(1.6,cap);W*=.93){const wa=Math.max(2,Math.round(W/S)),wb=Math.max(2,Math.round(W*.75/S));for(let b=0;b+wb<=nb;b++)for(let a=0;a+wa<=na;a++){if(hb&&(a0+a*S<hb[0]||a0+(a+wa)*S>hb[1]||b0+b*S<hb[2]||b0+(b+wb)*S>hb[3]))continue;if(nr&&a0+a*S<nr[1]+.45&&a0+(a+wa)*S>nr[0]-.45&&b0+b*S<nr[3]+.3&&b0+(b+wb)*S>nr[2]-.3)continue;const m=I[(b+(wb>>1))*na+a+(wa>>1)];if(m<0)continue;const q=T[m];if(q.n[cx]*sg<minN)continue;const h0=H[(b+(wb>>1))*na+a+(wa>>1)],ga=-q.n[ax]/(q.n[cx]*sg),gb=-q.n[bx]/(q.n[cx]*sg);let ok=1,tm=0;
    for(let j=0;j<wb&&ok;j++)for(let i=0;i<wa;i++){const o=(b+j)*na+a+i,r=I[o];if(r<0){ok=0;break}const t_=T[r],e=Math.abs(H[o]-(h0+ga*(i-(wa>>1))*S+gb*(j-(wb>>1))*S));if(e>.22||t_.part!==q.part||t_.n[0]*q.n[0]+t_.n[1]*q.n[1]+t_.n[2]*q.n[2]<.96){ok=0;break}tm+=t_.tm}
    if(!ok)continue;const A=a0+(a+wa/2)*S,B=b0+(b+wb/2)*S,sc=nr?-Math.hypot(Math.max(0,nr[0]-(A+W/2),A-W/2-nr[1]),Math.abs(B-(nr[2]+nr[3])/2)*5):-tm/(wa*wb)*3+(lowest?(B-y0)/(y1-y0)*.8-Math.abs(A-(x0+x1)/2)/len*.5:-Math.abs(B)/(z1-z0)*1.2+(h0-y0)/(y1-y0)*1.1-Math.abs(A-(x0+x1)/2)/len*.4);if(!best||sc>best.sc)best={sc,W,A,B,h:h0+ga*S*.5*(1-wa%2)+gb*S*.5*(1-wb%2),n:q.n,part:q.part}}if(best)break}return best};
 const hi=HINT[t]||{},cT=Math.min(len*.2,Math.max(3.2,Math.min(13,len*.17))),top=scan(0,2,1,1,x0,x1,z0,z1,.86,cT,false,hi.t),pt=PATCH[t]||[],ri=scan(0,1,2,1,x0,x1,y0,y1,.55,hi.w||cT*.8,true,hi.s,pt[0]),le=scan(0,1,2,-1,x0,x1,y0,y1,.55,hi.w||cT*.8,true,hi.s,pt[1]);const r=v=>+v.toFixed(2);
 /* Isaac, 2 Jan 2027: ground vehicles carry it on the sides only; aircraft and ships also on top */if(top&&(d.air||d.nav||NAVAL.includes(t)))R.push([top.part,r(top.A),r(top.h),r(top.B),...top.n.map(r),r(top.W*.94)]);if(ri)R.push([ri.part,r(ri.A),r(ri.B),r(ri.h),...ri.n.map(r),r(ri.W*.94)]);if(le)R.push([le.part,r(le.A),r(le.B),r(-le.h),...le.n.map(r),r(le.W*.94)]);
 /* turret spots are kept relative to the turret's own centre */for(const q of R)if(q[0]===1){q[1]=r(q[1]-G.tp[0]);q[2]=r(q[2]-G.tp[1]);q[3]=r(q[3]-G.tp[2])}out[t]=R}return out})()"""
FILES={'mbt':'merkava','ifv':'light-tank','apc':'apc','aav':'aav','mlrs':'rocket-artillery','truck':'hauler','d9':'d9','mbr':'bridge-layer','rdog':'robo-dog'}
def near():
    """Isaac, 2 Jan 2027: the side flag is about as big as the team-colour rectangle on that side and sits close to it"""
    o={}
    for t,f in FILES.items():
        D=json.loads(re.search(r'=(\{.*\});?\s*$',(TP.R/f'16d-{f}-data.js').read_text(),re.S)[1]); o[t]=[]
        for sd in(1,-1):
            P=[q for q in TP.patches(D,sd) if not(t=='truck' and q[3]<7)]   # the hauler's wheel hubs are blue too
            if P: q=max(P,key=lambda q:(q[2]-q[1])*(q[4]-q[3])); w=(((q[2]-q[1])*(q[4]-q[3]))*4/3)**.5; o[t].append([*q[1:5],round(max(2.2,w/.94),2)])
            else: o[t].append(None)
        if all(o[t]): w=max(q[4] for q in o[t]); [q.__setitem__(4,w) for q in o[t]]   # same size left and right
        print(t,o[t])
    return o
if __name__=='__main__':
    with common.sync_playwright() as p:
        b,pg,errs=page(p,False,(400,300)); E=lambda c:pg.evaluate("c=>window.__zz(c)",c); pg.evaluate(NEW,[3,11,[{'d':0,'c':1}],False]); E(X.SETUP); o=E(JS.replace('SKIP',json.dumps(SKIP)).replace('PATCH[t]','('+json.dumps(near())+')[t]').replace('NAVAL',json.dumps('pb lhd ffg ddg dcs ss cg sdr'.split())).replace('HINT[t]','('+json.dumps(HINT)+')[t]')); print(errs[:3])
    o.update(FIX)
    for t in NONE: o.pop(t,None)
    for t,v in o.items(): print(f'{t:7}',len(v),' '.join(f"{'bt k'[q[0]] if q[0]<2 else 'k'}:{q[7]}" for q in v))
    (pathlib.Path(__file__).resolve().parents[1]/'src/game/16i-flag-spots.js').write_text('/* ---------- where the flag goes on each unit (written by tests/flag_spots.py): part (0 body, 1 turret), centre x y z, direction it faces, width ---------- */\nconst FLGP='+json.dumps(o,separators=(',',':')).replace('],"','],\n"')+';\n')
