"""Laser Container, base defence, detailed model (Isaac, 2 Jan 2027: no tower; a container-sized object with two rotating laser heads on top).
python3 models/laser-container/shape.py OUT pictures. Game model only, plain closed shapes, nothing inside. 20-foot container = 27.5 x 11.8 x 11 units."""
import sys, os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from ks_lib import *
X=13.75; Z=5.5; Y0=1.1; Y1=12.6; HX=(7.4,-7.4)
def build():
    M_=std(); DK,ST,GL,TM,AM=[M_[k] for k in('DK','ST','GL','TM','AM')]
    C=coll('NEW_lasc'); A=empty('LASER_CONTAINER',(0,0,0),C); H=empty('Body',(0,0,0),C,A); K=Kit(C,H); bx,tb,facet,plate=K.bx,K.tb,K.facet,K.plate
    kw=dict(dust=(.38,.30,.19),low=(.75,.05),dn=(.44,.78))
    P=paint('LC_paint',(.105,.116,.070),(.078,.088,.056),**kw); E=paint('LC_edge',(.125,.137,.086),(.096,.107,.070),**kw); Q=paint('LC_dark',(.036,.039,.036),(.030,.033,.031),**kw); W=paint('LC_head',(.30,.31,.29),(.26,.27,.255),dust=(.36,.30,.2),low=(-9,-10)); M=[P,E]; S2=(1,-1)
    YL=flat('LC_yellow',(.62,.40,.03),.6); LN=flat('LC_lens',(.03,.16,.30),.05,.3); LG=flat('LC_glow',(.15,.75,1.0),.2,0,2.2); GN=flat('LC_green',(.1,.8,.25),.3,0,2)
    # shell with ribbed walls and a strong frame
    bx('core',(0,(Y0+Y1)/2,0),(X*2-.9,Y1-Y0-.5,Z*2-.9),M)
    for s in S2:
        for x in(X-.45,-X+.45): bx('post',(x,(Y0+Y1)/2,s*(Z-.45)),(.9,Y1-Y0,.9),M)
        for y in(Y0+.45,Y1-.4): bx('rail',(0,y,s*(Z-.4)),(X*2-1,.8,.8),M)
        for x in(X-.55,-X+.55):
            for y in(Y0+.35,Y1-.3): bx('cast',(x,y,s*(Z-.5)),(1.25,.95,1.2),Q); tb('eye',(x,y,s*(Z+.1)),(x,y,s*(Z+.14)),.25,DK,8)
        for i in range(17):
            x=-X+2.0+i*1.47
            if not(-6.6<x<4.2): bx('rib',(x,(Y0+Y1)/2,s*(Z-.35)),(.75,Y1-Y0-1.7,.5),M,bev=.02)
        # flat middle panel: team colour, and free room beside it for the flag
        bx('panel',(-1.2,7.2,s*(Z-.3)),(10.4,6.6,.5),M); bx('team',(-3.7,7.6,s*(Z-.02)),(4.2,3.0,.1),TM,bev=0)
        bx('hatch',(-1.2,2.75,s*(Z-.3)),(10.2,1.3,.45),Q); [bx('slot',(-5.2+i*1.15,2.75,s*(Z-.05)),(.75,.8,.1),DK,bev=0) for i in range(8)]
        for i in range(8): bx('haz',(-X+2.2+i*3.33,Y1-.4,s*(Z+.02)),(1.5,.34,.06),YL,bev=0)
        for x in(10.6,-10.6): bx('foot',(x,.55,s*4.5),(2.0,1.1,2.0),Q); bx('plate_',(x,.15,s*4.6),(3.0,.3,2.8),Q)
    # door end (front) with lock bars; cooling end (back) with two big fans
    for z in(-2.45,2.45):
        bx('door',(X-.3,6.9,z),(.5,10.0,4.6),M)
        for d in(-1.1,1.1): tb('bar',(X+.1,2.2,z+d),(X+.1,11.6,z+d),.16,ST,8); bx('hand',(X+.15,5.6,z+d*.55),(.2,.25,1.2),ST,bev=0)
    bx('label',(X+.0,9.9,-2.4),(.1,1.2,1.6),YL,bev=0); bx('lamp',(X+.1,12.0,0),(.35,.5,1.2),AM,bev=0)
    for z in(-2.6,2.6):
        bx('fanb',(-X+.1,7.9,z),(.7,5.0,4.8),Q); tb('fan',(-X-.1,7.9,z),(-X-.32,7.9,z),2.05,DK,24); tb('fhub',(-X-.3,7.9,z),(-X-.45,7.9,z),.6,ST,12)
        for k in range(7): a=k*math.tau/7; bx('blade',(-X-.36,7.9+1.25*math.sin(a),z+1.25*math.cos(a)),(.08,.55,1.4),Q,rot=(a,0,0),bev=0)
    bx('cab',(-X-.5,3.0,0),(1.5,3.2,6.0),Q); bx('led',(-X-1.3,3.9,1.9),(.1,.35,.9),GN,bev=0); [tb('cable',(-X-1.0,2.0,z),(-X-2.6,.3,z),.28,DK,8) for z in(-1.6,-.6,.4)]
    # roof: walkway plate, low coolers between the heads, rings
    bx('roof',(0,Y1+.05,0),(X*2-1.6,.3,Z*2-1.4),Q); bx('teamroof',(0,Y1+.22,0),(3.4,.1,7.4),TM,bev=0)
    for s in S2: bx('cool',(0,Y1+.7,s*3.0) if 0 else (s*2.9,Y1+.75,0),(1.7,1.3,7.0),M); [bx('cg',(s*2.9,Y1+1.43,-2.9+i*.97),(1.2,.1,.5),DK,bev=0) for i in range(7)]
    tb('mast',(0,Y1+.2,4.4),(0,Y1+5.6,4.4),.13,DK,6); bx('mbox',(0,Y1+5.8,4.4),(.7,.9,.7),Q); tb('ant',(-.0,Y1+.2,-4.4),(0,Y1+7.6,-4.4),.07,DK,5)
    # the two heads: turning table (T), fork, tilting head (N) with one big round window
    for i,hx in enumerate(HX):
        T=empty(f'Turn{i}',(0,0,0),C,A); N=empty(f'Tilt{i}',(0,0,0),C,T); y=Y1+.2; c=y+5.6
        tb('ring',(hx,y-.1,0),(hx,y+.55,0),4.1,Q,28); tb('table',(hx,y+.5,0),(hx,y+1.25,0),3.6,M,28,T)
        for s in S2:
            facet('fork',[(hx-2.1,y+1.1),(hx+2.1,y+1.1),(hx+1.25,c+1.3),(hx-1.25,c+1.3)],s*3.0,s*3.85,.12,M,.03,T); tb('axle',(hx,c,s*2.6),(hx,c,s*4.15),.95,Q,18,T)
        # head: short fat drum with a rounded back, plain solid
        tb('drum',(hx-2.2,c,0),(hx+2.3,c,0),2.75,W,28,N); tube('back',G((hx-2.2,c,0)),G((hx-3.5,c,0)),2.75*U,[W],C,N,seg=28,r2=1.6*U)
        tb('collar',(hx+2.1,c,0),(hx+3.1,c,0),2.9,Q,28,N); tb('glass',(hx+3.0,c,0),(hx+3.16,c,0),2.25,LN,28,N); tb('glow',(hx+3.1,c,0),(hx+3.2,c,0),.75,LG,20,N)
        bx('cam',(hx+1.2,c+3.15,0),(2.6,1.3,2.2),Q,par=N); tb('camg',(hx+2.45,c+3.15,.45),(hx+2.56,c+3.15,.45),.42,LG,12,N); tb('camg2',(hx+2.45,c+3.15,-.5),(hx+2.56,c+3.15,-.5),.3,GL,12,N)
        bx('stripe',(hx-.6,c,0),(.5,5.6,5.6),TM,bev=0,par=N) if 0 else tb('band',(hx-1.2,c,0),(hx-.5,c,0),2.82,TM,28,N)
def pose(a):
    """a = [(turn, tilt) in degrees for each head]"""
    o=bpy.data.objects
    for i,(t,u) in enumerate(a):
        c=Vector(G((HX[i],0,0))); o[f'Turn{i}'].matrix_basis=Matrix.Translation(c)@Matrix.Rotation(math.radians(t),4,'Z')@Matrix.Translation(-c)
        p=Vector(G((HX[i],Y1+5.8,0))); o[f'Tilt{i}'].matrix_basis=Matrix.Translation(p)@Matrix.Rotation(-math.radians(u),4,'Y')@Matrix.Translation(-p)
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); build(); stage(); out=sys.argv[1] if len(sys.argv)>1 else '/tmp/lasc'
    for n,ps,l,d,r in(('a',[(-25,25),(-40,38)],(0,0,1.9),17,(66,0,40)),('b',[(-60,45),(130,30)],(0,0,1.9),17,(70,0,215)),('c',[(0,0),(180,0)],(0,0,2.0),15,(84,0,0)),('d',[(20,35),(-70,50)],(0,0,1.6),30,(40,0,35))): pose(ps); shot(f'{out}_{n}.jpg',l,d,r,(900,560))
    pose([(0,0),(180,0)]); bpy.ops.wm.save_as_mainfile(filepath=out+'.blend')
