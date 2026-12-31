"""Rocket Artillery, detailed model, first look: long, low six-wheeled armoured truck, rocket box flat for driving, raised to fire.
python3 models/rocket-artillery/shape.py pictures. Game model only, plain closed shapes."""
import sys, os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from ks_lib import *
WX=(13.2,-6.4,-13.6); WR=3.05; PIN=(-16.6,7.9)
def build():
    M_=std(); DK,ST,GL,TL,TM,CH,AM,WL=[M_[k] for k in('DK','ST','GL','TL','TM','CH','AM','WL')]
    C=coll('NEW_mlrs'); A=empty('ROCKET_ARTILLERY',(0,0,0),C); H=empty('Body',(0,0,0),C,A); W=empty('Wheels',(0,0,0),C,A); T=empty('Pod',(0,0,0),C,A); F=empty('Feet',(0,0,0),C,A); K=Kit(C,H); bx,tb,facet,loft,plate,prism=K.bx,K.tb,K.facet,K.loft,K.plate,K.prism
    kw=dict(dust=(.38,.30,.19),low=(1.0,.15),dn=(.44,.78))
    P=paint('RA_paint',(.105,.116,.070),(.078,.088,.056),**kw); E=paint('RA_edge',(.125,.137,.086),(.096,.107,.070),**kw); Q=paint('RA_dark',(.036,.039,.036),(.030,.033,.031),**kw); M=[P,E]; S2=(1,-1)
    TY=paint('RA_tyre',(.026,.026,.026),(.021,.021,.021),dust=(.30,.24,.16),low=(1.3,.1),dn=(.4,.75)); RM=paint('RA_rim',(.095,.105,.062),(.080,.090,.054),dust=(.36,.28,.17),low=(1.2,.1),dn=(.42,.78)); CV=paint('RA_cover',(.42,.40,.33),(.36,.34,.28),dust=(.38,.30,.19),low=(-9,-10)); RD=flat('RA_red',(.55,.05,.02),.5)
    # frame and wheels
    bx('frame',(-1.5,4.6,0),(35,1.7,5.2),Q)
    for x in WX:
        tb('axle',(x,WR,-4.2),(x,WR,4.2),.6,Q,8,W)
        for s in S2:
            z=s*5.35; tb('tyre',(x,WR,z-s*1.3),(x,WR,z+s*1.3),WR,TY,32,W)
            for k in range(20):
                a=k*math.tau/20
                for d in(-.65,.65): bx('lug',(x+(WR+.02)*math.cos(a+(.08 if d>0 else -.08)),WR+(WR+.02)*math.sin(a+(.08 if d>0 else -.08)),z+d),(.28,.62,1.1),TY,rot=(0,-a,0),bev=0,par=W)
            tb('rim',(x,WR,z+s*1.24),(x,WR,z+s*1.36),1.8,RM,24,W); tb('rimd',(x,WR,z+s*1.34),(x,WR,z+s*1.4),1.25,Q,20,W); tb('hub',(x,WR,z+s*1.34),(x,WR,z+s*1.64),.68,RM,12,W)
    # armoured cab: wedge, wide raked windscreen
    loft('cab',[(21.6,[(5.2,3.4),(6.3,3.9),(6.4,5.9),(5.6,6.4)]),(19.4,[(5.2,2.9),(6.8,3.6),(6.9,6.6),(6.3,7.6)]),(14.4,[(5.2,5.9),(6.9,6.3),(6.95,7.6),(5.3,12.3)]),(8.4,[(5.2,4.4),(6.9,5.0),(6.95,7.6),(5.5,12.6)]),(7.2,[(5.0,4.4),(6.7,5.0),(6.7,7.6),(5.3,11.9)])],M,.03)
    cf=lambda t,w:(19.4-5.0*t,7.6+4.7*t,(6.3-1.0*t)*w)
    plate('wseal',[cf(.10,-.95),cf(.10,.95),cf(.93,.95),cf(.93,-.95)],DK,.045,0)
    for a,b in((-.91,-.03),(.03,.91)): plate('wind',[cf(.17,a),cf(.17,b),cf(.86,b),cf(.86,a)],GL,.07,.01)
    for s in S2:
        sd=lambda x,t:(x,7.6+4.85*t,s*(6.95-1.5*t)); plate('dseal',[sd(16.4,.12),sd(9.0,.12),sd(9.0,.88),sd(14.3,.88)],DK,.045,0); plate('sw1',[sd(15.7,.2),sd(12.6,.2),sd(12.6,.8),sd(14.2,.8)],GL,.07,.01); plate('sw2',[sd(12.1,.2),sd(9.5,.2),sd(9.5,.8),sd(12.1,.8)],GL,.07,.01)
        plate('door',[(12.3,5.4,s*6.93),(8.8,5.4,s*6.93),(8.8,7.4,s*6.97),(12.3,7.4,s*6.97)],M,.06,.02); bx('step',(10.4,3.9,s*6.2),(3.4,.4,1.4),Q); plate('team',[(12.0,5.8,s*7.0),(9.3,5.8,s*7.0),(9.7,7.0,s*7.05),(12.4,7.0,s*7.05)],TM,.09,0)
        bx('lampb',(21.45,5.2,s*5.0),(.6,1.1,2.1),DK); bx('led',(21.8,5.35,s*5.0),(.15,.5,1.7),WL); bx('mirr',(16.6,9.4,s*7.3),(.4,1.5,.8),Q); tb('mirs',(16.2,8.9,s*6.5),(16.6,9.0,s*7.3),.1,DK,6)
        # wheel arches as slanted armour
        for x in WX: prism('arch',[(x-4.0,5.7),(x-2.7,7.15),(x+2.7,7.15),(x+4.0,5.7),(x+3.5,5.7),(x+2.4,6.8),(x-2.4,6.8),(x-3.5,5.7)],s*4.0,s*6.95,M,.01) if x<13 else None
        # side boxes between the wheels
        facet('sbox',[(-2.2,3.2),(6.2,3.2),(6.8,4.2),(6.8,7.2),(-1.6,7.2),(-2.6,6.2)],s*4.2,s*6.9,.35,M); bx('sline',(2.2,5.4,s*6.92),(7.6,.12,.06),DK,bev=0); bx('shan',(2.2,6.1,s*6.95),(1.2,.22,.12),ST,bev=0)
        bx('tl',(-19.0,5.2,s*4.6),(.3,.7,1.6),TL); bx('amber',(6.0,7.35,s*6.6),(.8,.25,.35),AM)
    bx('bump',(21.5,3.5,0),(1.2,.9,9.6),Q); [tb('tow',(21.9,3.6,z),(22.5,3.6,z),.4,RD,10) for z in(-2.4,2.4)]; bx('grille',(20.6,6.55,0),(1.7,.15,6.0),DK,rot=(0,.42,0)); bx('teamroof',(11.6,12.62,0),(3.6,.16,6.4),TM,bev=0); tb('rhat',(9.6,12.5,-3.4),(9.6,12.95,-3.4),1.25,Q,16)
    tb('ant',(7.6,12.0,4.6),(6.8,19.5,4.6),.07,DK,5); tb('ant',(7.6,12.0,-4.6),(6.8,17.5,-4.6),.07,DK,5); [tb('beac',(14.0,12.35,z),(14.0,12.95,z),.34,AM,10) for z in(4.2,-4.2)]
    # deck behind the cab: engine box with grille, exhaust
    bx('eng',(5.9,8.6,0),(2.2,5.0,11.4),M); [bx('eg',(5.9,11.2,-4.4+i*1.1),(1.7,.15,.5),DK,bev=0) for i in range(9)]; bx('deck',(-7.0,5.9,0),(24,.8,9.6),Q); bx('rbump',(-18.9,4.3,0),(.8,1.1,11.0),Q)
    # turning ring, cradle and lifting rams
    tb('ring',(-11.5,6.3,0),(-11.5,7.0,0),4.4,Q,28,T)
    for s in S2:
        facet('cradle',[(-18.0,6.9),(-7.0,6.9),(-9.0,7.6),(-15.4,9.0),(-17.6,9.0)],s*4.0,s*4.8,.1,M,.02,T)
    PD=empty('Box',(0,0,0),C,T)
    x0,x1,y0,y1=-19.2,4.2,7.7,13.0
    # the box: two rows of three closed tubes in an armoured frame
    facet('podL',[(x0+.8,y0),(x1-.6,y0),(x1,y0+.8),(x1,y1-.8),(x1-.6,y1),(x0+.8,y1),(x0,y1-.8),(x0,y0+.8)],0,5.9,.35,M,.03,PD); facet('podR',[(x0+.8,y0),(x1-.6,y0),(x1,y0+.8),(x1,y1-.8),(x1-.6,y1),(x0+.8,y1),(x0,y1-.8),(x0,y0+.8)],0,-5.9,.35,M,.03,PD)
    for s in S2:
        for i in range(4): bx('rib',(-16.6+i*5.9,10.35,s*5.75),(.6,5.0,.5),Q,par=PD)
        plate('panel',[(-15.8,8.6,s*5.82),(-11.3,8.6,s*5.82),(-11.3,12.0,s*5.82),(-15.8,12.0,s*5.82)],M,.05,.02,PD,ref=(0,2.2)); plate('teamb',[(-9.6,9.0,s*5.85),(-5.6,9.0,s*5.85),(-5.0,11.6,s*5.85),(-9.0,11.6,s*5.85)],TM,.07,0,PD,ref=(0,2.2))
        tb('ram',(-8.0,7.0,s*3.0),(-3.4,7.5,s*3.0),.55,Q,12,PD); tb('rod',(-3.6,7.48,s*3.0),(.6,7.9,s*3.0),.32,CH,10,PD); tb('pin',(PIN[0],PIN[1],s*3.8),(PIN[0],PIN[1],s*6.1),.8,ST,16,PD)
    [bx('trib',(-16.6+i*5.9,13.05,0),(.6,.25,10.6),Q,par=PD) for i in range(4)]; bx('teamtop',(-7.7,13.06,0),(4.2,.12,7.6),TM,bev=0,par=PD); bx('tspine',(-13.6,13.1,0),(4.0,.3,2.6),M,par=PD)
    for y in(9.05,11.65):
        for z in(-3.7,0,3.7):
            tb('tube',(x1-.2,y,z),(x1+.35,y,z),1.32,Q,20,PD); tb('cover',(x1+.3,y,z),(x1+.42,y,z),1.08,CV,20,PD); tb('covd',(x1+.4,y,z),(x1+.46,y,z),.42,RD,12,PD); tb('back',(x0+.1,y,z),(x0-.2,y,z),1.2,DK,16,PD)
    for s in S2:   # rear steadying feet, up for driving
        facet('leg',[(-18.6,4.2),(-16.9,4.2),(-16.9,6.4),(-18.6,6.4)],s*5.0,s*6.4,.1,M,.015,F); tb('legr',(-17.75,4.4,s*5.7),(-17.75,2.6,s*5.7),.42,CH,10,F); bx('foot',(-17.75,2.4,s*5.7),(2.2,.4,2.0),Q,par=F)
def pose(up,turn=0):
    """box angle in degrees above flat, turn in degrees"""
    o=bpy.data.objects; p=Vector(G((PIN[0],PIN[1],0))); o['Box'].matrix_basis=Matrix.Translation(p)@Matrix.Rotation(-math.radians(up),4,'Y')@Matrix.Translation(-p)
    c=Vector(G((-11.5,0,0))); o['Pod'].matrix_basis=Matrix.Translation(c)@Matrix.Rotation(math.radians(turn),4,'Z')@Matrix.Translation(-c); o['Feet'].location=(0,0,-.46 if up else 0)
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); build(); stage(); out=sys.argv[1] if len(sys.argv)>1 else '/tmp/mlrs'
    for n,u,t,l,d,r in(('a',0,0,(0,0,1.4),17,(68,0,52)),('b',42,0,(-.2,0,2.3),21,(74,0,52)),('c',0,0,(0,0,1.6),17,(85,0,0)),('d',42,35,(-.4,0,2.0),20,(62,0,215))): pose(u,t); shot(f'{out}_{n}.jpg',l,d,r,(900,520))
    pose(0); bpy.ops.wm.save_as_mainfile(filepath=out+'.blend')
