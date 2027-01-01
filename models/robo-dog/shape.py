"""Robo Dog, detailed model, first look: four-legged robot with real knees, sensor head, side armour and a small gun pod on its back.
python3 models/robo-dog/shape.py pictures. Game model only, plain closed shapes, nothing inside."""
import sys, os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from ks_lib import *
HIP=[(7.6,11.2),(-7.6,11.2)]; HZ=4.9; L1,L2=6.1,6.3; STAND=10.4; GX=6.9  # the gun stands over the shoulders, the barrel reaches past the nose (Isaac)
LEGS=[(i,s) for i in(0,1) for s in(1,-1)]
def build():
    M_=std(); DK,ST,GL,TL,TM,CH,AM,WL=[M_[k] for k in('DK','ST','GL','TL','TM','CH','AM','WL')]
    C=coll('NEW_rdog'); A=empty('ROBO_DOG',(0,0,0),C); H=empty('Body',(0,0,0),C,A); T=empty('Gun',(0,0,0),C,H); K=Kit(C,H); bx,tb,facet,loft,plate,prism=K.bx,K.tb,K.facet,K.loft,K.plate,K.prism
    kw=dict(dust=(.38,.30,.19),low=(1.0,.15),dn=(.44,.78))
    P=paint('RD_paint',(.105,.116,.070),(.078,.088,.056),**kw); E=paint('RD_edge',(.125,.137,.086),(.096,.107,.070),**kw); Q=paint('RD_dark',(.034,.036,.036),(.027,.029,.029),**kw); M=[P,E]; S2=(1,-1)
    RB=paint('RD_rubber',(.022,.022,.022),(.018,.018,.018),dust=(.36,.28,.17),low=(1.4,.05),dn=(.4,.75)); EY=flat('RD_eye',(.02,.75,.85),.3); BR=flat('RD_brass',(.42,.28,.08),.45)
    # body: slim armoured back, belly pack
    loft('torso',[(10.2,[(2.3,11.0),(3.0,12.2),(2.9,13.4),(2.0,14.0)]),(7.5,[(2.8,9.9),(3.7,11.8),(3.5,13.9),(2.5,14.9)]),(-7.5,[(2.8,9.9),(3.7,11.8),(3.5,13.9),(2.5,14.9)]),(-10.4,[(2.3,10.8),(3.0,12.2),(2.9,13.5),(2.0,14.2)])],M,.03)
    facet('belly',[(-5.2,9.0),(5.2,9.0),(6.0,10.4),(-6.0,10.4)],0,2.6,.3,Q,.02); [bx('fin',(-3.6+i*1.2,9.3,0),(.4,.9,5.4),DK,bev=0) for i in range(7)]
    for s in S2:
        facet('side',[(-4.8,10.9),(4.8,10.9),(5.6,12.2),(4.7,14.0),(-4.7,14.0),(-5.6,12.2)],s*3.3,s*4.25,.25,M,.03); plate('team',[(-3.0,11.6,s*4.28),(1.6,11.6,s*4.28),(2.3,13.2,s*4.28),(-2.3,13.2,s*4.28)],TM,.08,0); [bx('vent',(3.5,11.8+i*.55,s*4.2),(1.3,.22,.2),DK,bev=0) for i in range(3)]
        bx('rail',(-2.0,15.0,s*2.3),(9.0,.35,.4),Q,bev=.01); bx('tl',(-10.5,13.0,s*1.7),(.3,.5,.9),TL,bev=0)
    bx('hatch',(-7.9,14.75,0),(3.4,.4,3.6),M); bx('teamtop',(-7.9,14.98,0),(2.6,.12,2.6),TM,bev=0)
    # head: wedge with a dark visor and two lit eyes, chin lidar
    loft('neck',[(11.6,[(1.5,11.6),(1.9,12.1),(1.9,13.3),(1.5,13.7)]),(9.6,[(1.9,11.3),(2.4,12.0),(2.4,13.5),(1.8,13.9)])],Q,.02)
    loft('head',[(15.9,[(1.4,12.3),(1.9,12.7),(1.9,13.4),(1.5,13.8)]),(14.6,[(1.9,11.6),(2.6,12.3),(2.5,14.0),(1.8,14.9)]),(11.5,[(2.1,11.6),(2.8,12.3),(2.7,14.2),(2.0,15.2)]),(10.9,[(1.8,12.0),(2.3,12.6),(2.2,14.0),(1.7,14.7)])],M,.03)
    plate('visor',[(15.95,12.75,-1.75),(15.95,12.75,1.75),(15.95,13.45,1.75),(15.95,13.45,-1.75)],DK,.08,0)
    for s in S2: bx('eye',(16.3,13.1,s*.95),(.5,.5,1.05),EY,bev=0); plate('cheek',[(14.3,12.5,s*2.62),(12.0,12.5,s*2.8),(12.0,13.7,s*2.78),(14.3,13.6,s*2.6)],Q,.06,.01)
    # on the back: battery pack and the round scanner, out of the line of fire
    facet('pack',[(-5.4,14.8),(1.6,14.8),(2.6,15.5),(1.4,16.3),(-5.0,16.3),(-5.8,15.5)],0,1.95,.3,M,.03); [bx('pfin',(-3.9+i*.9,16.35,-.7),(.35,.3,1.9),DK,bev=0) for i in range(4)]
    tb('lidar',(.3,16.2,0),(.3,17.2,0),.95,Q,20); tb('lidg',(.3,16.45,0),(.3,16.95,0),.98,GL,20)
    tb('ant',(-9.4,14.6,1.8),(-11.0,21.5,1.8),.07,DK,5); tb('beac',(-9.6,14.8,-1.7),(-9.6,15.5,-1.7),.32,AM,10)
    # hips and legs
    for i,s in LEGS:
        hx,hy=HIP[i]; n=f'{"FR"[i]}{"LR"[s>0]}'; z=s*HZ
        tb('hipb',(hx,hy,s*3.0),(hx,hy,s*4.2),1.95,Q,24)
        U_=empty('Up'+n,(0,0,0),C,H); D_=empty('Lo'+n,(0,0,0),C,U_)
        tb('hip',(hx,hy,s*4.1),(hx,hy,s*6.0),1.75,P,24,U_); tb('hipc',(hx,hy,s*5.95),(hx,hy,s*6.15),1.15,ST,20,U_); tb('hipd',(hx,hy,s*6.1),(hx,hy,s*6.25),.55,DK,12,U_)
        kx,ky=hx,hy-L1; facet('thigh',[(hx-1.35,hy+.4),(hx+1.35,hy+.4),(hx+.95,ky+.3),(hx-.95,ky+.3)],s*4.35,s*5.75,.25,M,.03,U_); facet('guard',[(hx+.2,hy-1.5),(hx+1.5,hy-1.2),(hx+1.15,ky+1.0),(hx+.2,ky+1.0)],s*4.5,s*5.95,.2,E,.02,U_)
        tb('knee',(kx,ky,s*4.25),(kx,ky,s*5.85),1.05,Q,20,U_); tb('kneec',(kx,ky,s*5.8),(kx,ky,s*6.0),.6,ST,16,U_)
        fx,fy=kx,ky-L2; facet('shin',[(kx-.75,ky+.2),(kx+.75,ky+.2),(fx+.42,fy+.6),(fx-.42,fy+.6)],s*4.6,s*5.5,.18,Q,.03,D_); tb('rod',(kx-.75,ky-.8,z+s*.1),(kx-.6,fy+2.4,z+s*.1),.2,CH,8,D_); facet('shing',[(kx+.35,ky-.9),(kx+1.0,ky-.8),(fx+.62,fy+1.9),(fx+.2,fy+1.9)],s*4.5,s*5.6,.15,M,.02,D_)
        tb('foot',(fx,fy+.55,s*4.45),(fx,fy+.55,s*5.65),.8,RB,18,D_)
    # gun pod: round base, smooth housing, one plain barrel bundle, ammunition box; turns on the back
    gx=GX; tb('gcol',(gx,13.9,0),(gx,14.9,0),2.05,Q,24); tb('gring',(gx,14.8,0),(gx,15.4,0),2.3,Q,24,T); facet('yoke',[(gx-1.3,15.3),(gx+1.3,15.3),(gx+.8,17.9),(gx-.8,17.9)],0,2.35,.3,M,.02,T)
    facet('pod',[(gx-3.0,16.5),(gx+2.6,16.3),(gx+3.5,17.0),(gx+3.4,18.3),(gx+2.2,19.0),(gx-2.6,19.0),(gx-3.3,18.3)],0,1.55,.3,M,.04,T)
    for q in S2: bx('ammo',(gx-.9,17.5,q*2.6),(3.4,2.6,1.9),M,par=T); bx('ammol',(gx-.9,18.85,q*2.6),(3.0,.15,1.5),Q,par=T,bev=0); bx('feed',(gx+1.3,17.7,q*1.9),(1.4,.9,.9),BR,par=T)
    bx('sight',(gx+.8,19.4,0),(1.7,1.0,1.3),Q,par=T); bx('sightp',(gx+.6,18.9,0),(.9,.7,.8),Q,par=T,bev=0); bx('sightg',(gx+1.68,19.4,0),(.1,.65,.95),EY,par=T,bev=0)
    tb('brl',(gx+3.2,17.6,0),(gx+10.6,17.6,0),.55,DK,12,T); tb('brr',(gx+4.1,17.6,0),(gx+4.7,17.6,0),.85,Q,16,T); tb('brm',(gx+9.9,17.6,0),(gx+10.8,17.6,0),.74,Q,16,T)
def pose(feet,lift=0,turn=0,pit=0):
    """feet: for each leg (forward, up) from the spot under the hip"""
    o=bpy.data.objects; R=lambda p,a:Matrix.Translation(p)@Matrix.Rotation(-a,4,'Y')@Matrix.Translation(-p); hh=STAND+lift; o['Body'].matrix_basis=R(Vector(G((0,hh,0))),pit) if pit else Matrix()
    for (i,s),(fx,fy) in zip(LEGS,feet):
        n=f'{"FR"[i]}{"LR"[s>0]}'; hx,hy=HIP[i]; h=hh-fy; d=min(math.hypot(fx,h),L1+L2-.05)
        a=math.atan2(fx,h)-math.acos((L1*L1+d*d-L2*L2)/(2*L1*d)); b=math.pi-math.acos((L1*L1+L2*L2-d*d)/(2*L1*L2))
        o['Up'+n].matrix_basis=R(Vector(G((hx,hy,0))),a); o['Lo'+n].matrix_basis=R(Vector(G((hx,hy-L1,0))),b)
    c=Vector(G((GX,0,0))); o['Gun'].matrix_basis=Matrix.Translation(c)@Matrix.Rotation(math.radians(turn),4,'Z')@Matrix.Translation(-c); o['ROBO_DOG'].location=(0,0,(hh-HIP[0][1]+.1)*U)
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); build(); stage(); out=sys.argv[1] if len(sys.argv)>1 else '/tmp/dog'
    ST_=[(-.8,0)]*4; TR=[(3.4,2.2),(-3.6,0),(-3.4,0),(3.6,2.2)]
    for n,f,l,tu,t,d,r in(('a',ST_,0,0,(0,0,2.0),12,(68,0,52)),('b',TR,-.5,25,(0,0,2.0),12,(74,0,40)),('c',ST_,0,0,(0,0,2.0),12,(86,0,0)),('d',TR,-.5,-20,(0,0,1.9),12,(58,0,215))): pose(f,l,tu); shot(f'{out}_{n}.jpg',t,d,r,(900,520))
    pose(ST_); bpy.ops.wm.save_as_mainfile(filepath=out+'.blend')
