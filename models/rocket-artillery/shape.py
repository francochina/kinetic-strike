"""Rocket Artillery, detailed model, revision B (Isaac: like the Lynx): 8x8 truck, square cab, two separate boxes of six, flat for driving, raised to fire.
python3 models/rocket-artillery/shape.py pictures. Game model only, plain closed shapes."""
import sys, os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from ks_lib import *
WX=(15.4,8.9,-8.3,-14.8); WR=2.95; PIN=(-16.6,8.6); LX=(5.0,-18.9)
def build():
    M_=std(); DK,ST,GL,TL,TM,CH,AM,WL=[M_[k] for k in('DK','ST','GL','TL','TM','CH','AM','WL')]
    C=coll('NEW_mlrs'); A=empty('ROCKET_ARTILLERY',(0,0,0),C); H=empty('Body',(0,0,0),C,A); W=empty('Wheels',(0,0,0),C,A); T=empty('Pod',(0,0,0),C,A); F=empty('Feet',(0,0,0),C,A); K=Kit(C,H); bx,tb,facet,loft,plate,prism=K.bx,K.tb,K.facet,K.loft,K.plate,K.prism
    kw=dict(dust=(.38,.30,.19),low=(1.0,.15),dn=(.44,.78))
    P=paint('RA_paint',(.105,.116,.070),(.078,.088,.056),**kw); E=paint('RA_edge',(.125,.137,.086),(.096,.107,.070),**kw); Q=paint('RA_dark',(.036,.039,.036),(.030,.033,.031),**kw); M=[P,E]; S2=(1,-1)
    TY=paint('RA_tyre',(.026,.026,.026),(.021,.021,.021),dust=(.30,.24,.16),low=(1.3,.1),dn=(.4,.75)); RM=paint('RA_rim',(.095,.105,.062),(.080,.090,.054),dust=(.36,.28,.17),low=(1.2,.1),dn=(.42,.78)); CV=paint('RA_cover',(.42,.40,.33),(.36,.34,.28),dust=(.38,.30,.19),low=(-9,-10)); YL=flat('RA_yellow',(.50,.30,.03),.6); RD=flat('RA_red',(.55,.05,.02),.5)
    # frame and wheels
    bx('frame',(.5,4.7,0),(39.5,1.7,5.2),Q)
    for x in WX:
        tb('axle',(x,WR,-4.2),(x,WR,4.2),.6,Q,8,W)
        for s in S2:
            z=s*5.35; tb('tyre',(x,WR,z-s*1.3),(x,WR,z+s*1.3),WR,TY,32,W)
            for k in range(20):
                a=k*math.tau/20
                for d in(-.65,.65): bx('lug',(x+(WR+.02)*math.cos(a+(.08 if d>0 else -.08)),WR+(WR+.02)*math.sin(a+(.08 if d>0 else -.08)),z+d),(.28,.62,1.1),TY,rot=(0,-a,0),bev=0,par=W)
            tb('rim',(x,WR,z+s*1.24),(x,WR,z+s*1.36),1.8,RM,24,W); tb('rimd',(x,WR,z+s*1.34),(x,WR,z+s*1.4),1.25,Q,20,W); tb('hub',(x,WR,z+s*1.34),(x,WR,z+s*1.64),.68,RM,12,W)
    # square, upright armoured cab
    cab=[(20.9,4.6),(21.3,5.4),(21.3,8.2),(20.5,13.0),(19.9,13.6),(12.2,13.6),(11.6,13.0),(11.6,6.6),(18.0,6.6),(18.9,4.6)]
    for s in S2: facet('cab',cab,0,s*6.6,.32,M,.03)
    fx=lambda y:21.3-(y-8.2)*.8/4.8
    fq=lambda y0,y1,z0,z1:[(fx(y0),y0,z0),(fx(y0),y0,z1),(fx(y1),y1,z1),(fx(y1),y1,z0)]
    plate('wseal',fq(8.7,12.7,-5.9,5.9),DK,.045,0); [plate('wind',fq(9.05,12.35,z0,z1),GL,.07,.01) for z0,z1 in((-5.6,-.2),(.2,5.6))]
    bx('gril',(21.35,7.2,0),(.15,1.5,6.2),DK,bev=0); [bx('slat',(21.45,6.75+i*.45,0),(.12,.16,6.0),Q,bev=0) for i in range(3)]
    for s in S2:
        plate('dseal',[(19.6,9.0,s*6.42),(12.8,9.0,s*6.42),(12.8,12.7,s*6.42),(19.1,12.7,s*6.42)],DK,.06,0)
        plate('sw1',[(19.2,9.3,s*6.46),(16.3,9.3,s*6.46),(16.3,12.4,s*6.46),(18.8,12.4,s*6.46)],GL,.08,.01); plate('sw2',[(15.8,9.3,s*6.46),(13.2,9.3,s*6.46),(13.2,12.4,s*6.46),(15.8,12.4,s*6.46)],GL,.08,.01)
        for x in(16.05,12.6): bx('dline',(x,8.0,s*6.45),(.1,2.4,.12),DK,bev=0)
        plate('team',[(15.6,7.1,s*6.45),(12.9,7.1,s*6.45),(12.9,8.6,s*6.45),(15.6,8.6,s*6.45)],TM,.09,0)
        bx('lampb',(21.3,6.0,s*5.1),(.4,1.3,2.3),DK); bx('led',(21.55,6.05,s*5.1),(.15,.65,1.7),WL)
        bx('mirr',(20.6,11.4,s*7.45),(.35,2.1,.9),Q); tb('mirs',(20.4,12.2,s*6.3),(20.6,12.2,s*7.4),.1,DK,6); bx('step',(12.6,4.5,s*6.0),(1.5,.4,1.3),Q)
        for x in WX: prism('arch',[(x-3.45,5.4),(x-2.4,6.6),(x+2.4,6.6),(x+3.45,5.4),(x+3.0,5.4),(x+2.15,6.25),(x-2.15,6.25),(x-3.0,5.4)],s*4.0,s*6.7,M,.01)
        facet('sbox',[(-4.6,3.0),(4.0,3.0),(4.0,6.9),(-4.6,6.9)],s*4.0,s*6.6,.2,M); [bx('sline',(x,4.95,s*6.6),(.12,3.3,.1),DK,bev=0) for x in(-1.6,1.4)]; [bx('shan',(x,5.9,s*6.65),(.9,.2,.12),ST,bev=0) for x in(-3.1,-.1,2.9)]
        bx('tl',(-19.75,5.2,s*4.8),(.3,.7,1.7),TL); bx('amber',(4.6,6.2,s*6.4),(.3,.35,.5),AM)
    bx('bump',(21.4,4.4,0),(1.0,1.3,12.4),Q); [tb('tow',(21.8,4.4,z),(22.3,4.4,z),.4,RD,10) for z in(-2.6,2.6)]
    bx('teamroof',(16.4,13.66,0),(4.2,.14,7.0),TM,bev=0); tb('rhat',(13.6,13.5,-3.6),(13.6,14.0,-3.6),1.2,Q,16); [tb('beac',(19.2,13.5,z),(19.2,14.1,z),.34,AM,10) for z in(4.8,-4.8)]
    tb('ant',(12.3,13.4,5.2),(11.6,20.5,5.2),.07,DK,5); tb('ant',(12.3,13.4,-5.2),(11.6,18.5,-5.2),.07,DK,5)
    # engine and equipment box behind the cab, deck
    bx('eng',(9.0,9.4,0),(3.8,5.6,11.8),M); [bx('eg',(9.0,12.25,-4.9+i*1.1),(2.8,.12,.5),DK,bev=0) for i in range(10)]
    bx('deck',(-6.0,6.1,0),(26,.8,9.6),Q); bx('rbump',(-19.6,4.3,0),(.7,1.1,11.4),Q)
    # turning ring and cradle
    tb('ring',(-11.5,6.4,0),(-11.5,7.1,0),4.4,Q,28,T); bx('table',(-12.0,7.2,0),(11.5,.6,8.4),M,par=T)
    for s in S2: facet('cradle',[(-18.2,7.2),(-10.0,7.2),(-15.4,9.6),(-17.8,9.6)],s*.2,s*.8,.1,M,.02,T)
    PD=empty('Box',(0,0,0),C,T); x0,x1,y0,y1=-19.4,5.6,7.8,15.0
    bx('beam',(-13.0,8.6,0),(11.0,1.0,2.4),Q,par=PD); bx('beam2',(-4.0,8.4,0),(1.0,.8,8.6),Q,par=PD); bx('beam3',(-15.5,8.4,0),(1.0,.8,8.6),Q,par=PD); tb('pin',(PIN[0],PIN[1],-1.3),(PIN[0],PIN[1],1.3),.9,ST,16,PD)
    tb('ram',(-9.0,7.3,0),(-5.6,7.7,0),.55,Q,12,PD); tb('rod',(-5.7,7.7,0),(-2.4,8.1,0),.32,CH,10,PD)
    # two separate boxes, six closed tubes each (two across, three high), open space between them
    ZC=3.75; HW=2.5
    for s in S2:
        c=s*ZC
        bx('core',((x0+x1)/2,(y0+y1)/2,c),(x1-x0-1.2,y1-y0-.7,HW*2-.7),M,par=PD,bev=.03)
        for i in range(5): bx('rib',(x0+.6+i*(x1-x0-1.2)/4,(y0+y1)/2,c),(.9 if i in(0,4) else .55,y1-y0,HW*2),M if i in(0,4) else Q,par=PD,bev=.02)
        for zz in(-1,1):
            for y in(y0+.35,y1-.35): bx('rail',((x0+x1)/2,y,c+zz*(HW-.25)),(x1-x0-1,.5,.4),E,par=PD,bev=.01)
        bx('teamb',(-9.9,(y0+y1)/2,s*(ZC+HW-.3)),(4.6,3.4,.2),TM,bev=0,par=PD); bx('teamtop',(-9.9,y1-.3,c),(4.6,.2,3.4),TM,bev=0,par=PD); bx('lug2',(-2.0,y1,c),(1.2,.4,.9),ST,par=PD)
        for y in(9.2,11.4,13.6):
            for z in(-1.12,1.12):
                tb('tube',(x1-.6,y,c+z),(x1+.3,y,c+z),.92,Q,20,PD); tb('cover',(x1+.25,y,c+z),(x1+.36,y,c+z),.7,CV,18,PD); tb('back',(x0+.3,y,c+z),(x0-.15,y,c+z),.85,DK,16,PD)
    for s in S2:   # stabiliser legs: a beam slides out sideways (LB), then the plate goes down (LF)
        LB=empty('Out'+'LR'[s>0],(0,0,0),C,F); LF=empty('Down'+'LR'[s>0],(0,0,0),C,LB)
        for x in LX:
            bx('beam_',(x,4.75,s*3.9),(1.1,1.1,5.0),Q,par=LB); bx('house',(x,4.75,s*5.9),(1.7,2.9,1.5),M,par=LB); tb('legr',(x,6.2,s*5.9),(x,3.2,s*5.9),.5,CH,10,LF); bx('foot',(x,3.0,s*5.9),(3.2,.45,3.2),YL,par=LF); bx('foot2',(x,3.3,s*5.9),(1.6,.4,1.6),Q,par=LF)
def pose(up,turn=0):
    """box angle in degrees above flat, turn in degrees"""
    o=bpy.data.objects; p=Vector(G((PIN[0],PIN[1],0))); o['Box'].matrix_basis=Matrix.Translation(p)@Matrix.Rotation(-math.radians(up),4,'Y')@Matrix.Translation(-p)
    c=Vector(G((-11.5,0,0))); o['Pod'].matrix_basis=Matrix.Translation(c)@Matrix.Rotation(math.radians(turn),4,'Z')@Matrix.Translation(-c); 
    for n,s in(('L',-1),('R',1)): o['Out'+n].location=(0,-s*(5.2*U if up else 0),0); o['Down'+n].location=(0,0,-2.75*U if up else 0)
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); build(); stage(); out=sys.argv[1] if len(sys.argv)>1 else '/tmp/mlrs'
    for n,u,t,l,d,r in(('a',0,0,(0,0,1.4),17,(68,0,52)),('b',42,0,(-.2,0,2.3),21,(74,0,52)),('c',0,0,(0,0,1.6),17,(85,0,0)),('d',42,35,(-.4,0,2.0),20,(62,0,215))): pose(u,t); shot(f'{out}_{n}.jpg',l,d,r,(900,520))
    pose(0); bpy.ops.wm.save_as_mainfile(filepath=out+'.blend')
