"""Amphibious carrier in the style of the ACV 1.1 (Isaac's wish, 1 Jan 2027), detailed model. python3 models/aav/shape.py pictures
Real size about 9.2 x 3.1 m, hull 2.9 m high: 1 game unit = .22 m. Game model only, simplified shapes."""
import sys, os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from ks_lib import *
WX=(11.4,3.9,-3.9,-11.4); WR=3.15
def build():
    M_=std(); DK,ST,GL,TL,TM,CH,AM,WL=[M_[k] for k in('DK','ST','GL','TL','TM','CH','AM','WL')]
    C=coll('NEW_aav'); A=empty('AAV',(0,0,0),C); H=empty('Body',(0,0,0),C,A); W=empty('Wheels',(0,0,0),C,A); T=empty('Turret',(0,0,0),C,A); V=empty('Vane',(0,0,0),C,A); K=Kit(C,H); bx,tb,facet,loft,plate=K.bx,K.tb,K.facet,K.loft,K.plate
    kw=dict(dust=(.38,.30,.19),low=(1.0,.15),dn=(.45,.80),cs=.62,camo=.53)
    P=paint('AC_paint',(.118,.135,.052),(.030,.031,.027),third=(.105,.060,.034),**kw); E=paint('AC_edge',(.140,.158,.066),(.045,.046,.040),third=(.125,.075,.045),**kw); Q=paint('AC_dark',(.034,.037,.032),(.028,.030,.027),**kw); M=[P,E]; S2=(1,-1)
    TY=paint('AC_tyre',(.026,.026,.026),(.021,.021,.021),dust=(.30,.24,.16),low=(1.3,.1),dn=(.4,.75)); RM=paint('AC_rim',(.105,.120,.048),(.090,.104,.042),dust=(.36,.28,.17),low=(1.2,.1),dn=(.42,.78)); OR=flat('AC_orange',(.80,.12,.015),.5); JG=flat('AC_can',(.060,.105,.052),.6)
    # hull: undercut boat nose, sides that lean in above the belt line, flanks cut away over the wheels
    B_=[(3.0,2.7),(3.5,6.1),(7.05,8.4)]
    loft('hull',[(21.0,[(5.5,9.3),(5.8,9.45),(6.1,9.8),(5.6,10.5)]),(12.4,[(2.9,2.9),(3.5,6.1),(7.0,8.5),(6.2,12.1)]),(7.6,B_+[(6.0,13.0)]),(-16.8,B_+[(5.9,13.2)]),(-20.0,[(2.8,4.6),(3.4,6.4),(6.8,8.6),(5.8,12.7)])],M,.03)
    # front plate details: tow eyes, seams, lamp recesses in the corners
    fp=lambda t,w:(21.0-8.6*t,9.3-6.4*t,w)
    for s in S2:
        tb('eye',fp(.62,s*1.9),(fp(.62,0)[0]+.9,fp(.62,0)[1]+.1,s*1.9),.55,Q,10); tb('eye2',fp(.62,s*1.9),(fp(.62,0)[0]+1.0,fp(.62,0)[1]+.1,s*1.9),.28,ST,8)
        plate('lampr',[(20.3,9.62,s*6.05),(17.0,9.15,s*6.42),(17.3,10.9,s*6.05),(20.2,10.35,s*5.72)],DK,.05,.02)
        for x in(19.6,18.5,17.6): tb('lamp',(x,9.95,s*5.8),(x+.05,9.98,s*6.42-s*(x-17.6)*.12),.36,WL if x>18 else AM,12)
        plate('seam',[(12.2,8.9,s*7.0),(12.45,8.9,s*7.0),(12.1,12.0,s*6.25),(11.85,12.0,s*6.25)],DK,.03,0)
    # wave board folded on the long sloping bow, with ribs
    vf=lambda x:10.5+(21.0-x)*(1.62/8.6)
    K.prism('vane',[(12.9,vf(12.9)+.12),(20.9,vf(20.9)+.12),(20.9,vf(20.9)+.62),(12.9,vf(12.9)+.62)],-5.3,5.3,M,.03,V)
    for z in(-3.6,-1.2,1.2,3.6): K.prism('vrib',[(13.4,vf(13.4)+.6),(20.5,vf(20.5)+.6),(20.5,vf(20.5)+.86),(13.4,vf(13.4)+.86)],z-.17,z+.17,Q,0,V)
    # belt line, side panels, team colour
    sd=lambda x,t:(x,8.4+4.7*t,7.05-1.1*t)
    for s in S2:
        q=lambda x,t,s=s:(sd(x,t)[0],sd(x,t)[1],s*sd(x,t)[2])
        plate('sideA',[q(7.0,.10),q(.4,.10),q(.8,.86),q(6.6,.86)],M,.07,.02); plate('sideB',[q(-.4,.10),q(-7.6,.10),q(-7.2,.86),q(0,.86)],M,.07,.02)
        plate('team',[q(5.6,.36),q(1.4,.36),q(2.2,.68),q(6.0,.68)],TM,.10,0)
        plate('slatb',[q(-9.6,.16),q(-17.4,.16),q(-17.2,.62),q(-9.4,.62)],DK,.05,.01)
        for i in range(6): plate('slat',[q(-9.9-i*1.25,.18),q(-10.75-i*1.25,.18),q(-10.6-i*1.25,.60),q(-9.75-i*1.25,.60)],M,.12,0)
        bx('belt',(-4.6,8.42,s*7.05),(24.5,.35,.28),M); bx('amber',(-18.6,9.2,s*6.85),(.9,.3,.2),AM); bx('tl',(-20.05,10.4,s*5.2),(.25,1.1,.6),TL)
        # propellers in rings behind the last wheels
        px,py,pz=-18.6,5.0,s*5.0
        n=18; [bx('ring',(px-.5,py+1.75*math.sin(k*math.tau/n),pz+1.75*math.cos(k*math.tau/n)),(1.5,.70,.2),Q,rot=(-k*math.tau/n,0,0),bev=0) for k in range(n)]
        for k in range(4): a=k*math.pi/2+.4; bx('blade',(px-.4,py+.85*math.sin(a),pz+.85*math.cos(a)),(.22,.62,1.6),ST,rot=(-a,0,0),bev=0)
        tb('prophub',(px+1.4,py,pz),(px-1.1,py,pz),.42,Q,10); bx('propst',(px+.3,py+1.9,pz),(1.0,1.6,.5),Q)
        # wheels on struts
        for x in WX:
            z=s*5.55; tb('strut',(x,3.2,s*3.7),(x,7.0,s*3.95),.42,Q,8,W); tb('axle',(x,WR,s*2.8),(x,WR,s*5.0),.55,Q,8,W); tb('tyre',(x,WR,z-s*1.25),(x,WR,z+s*1.25),WR,TY,32,W)
            for k in range(20):
                a=k*math.tau/20
                for d in(-.62,.62): bx('lug',(x+(WR+.02)*math.cos(a+(.08 if d>0 else -.08)),WR+(WR+.02)*math.sin(a+(.08 if d>0 else -.08)),z+d),(.28,.62,1.05),TY,rot=(0,-a,0),bev=0,par=W)
            tb('rim',(x,WR,z+s*1.2),(x,WR,z+s*1.32),1.85,RM,24,W); tb('rimd',(x,WR,z+s*1.3),(x,WR,z+s*1.36),1.3,Q,20,W); tb('hub',(x,WR,z+s*1.3),(x,WR,z+s*1.6),.7,RM,12,W)
    # roof: driver and commander hatches at the front, grille, rear hatches with team colour
    for z,x in((3.0,9.6),(-3.0,9.6),(-3.0,5.2)):
        tb('hatch',(x,12.8,z),(x,13.25,z),1.5,M,18)
        for a in(-.7,0,.7): bx('scope',(x+1.75*math.cos(a),13.15,z+1.75*math.sin(a)),(.45,.6,.7),Q,rot=(0,0,-a),bev=.005)
    bx('grille',(4.8,13.1,2.6),(5.4,.2,4.2),Q); [bx('gs',(2.6+i*.85,13.28,2.6),(.35,.15,3.9),DK,bev=0) for i in range(6)]
    for z in(-2.6,2.6): bx('rhatch',(-12.6,13.35,z),(7.2,.35,4.4),M); bx('teamroof',(-12.6,13.56,z),(5.4,.12,2.6),TM,bev=0)
    # U-shaped mast behind the gun
    for z in(-1.9,1.9): facet('mast',[(-7.6,13.1),(-5.9,13.1),(-6.2,16.6),(-7.3,16.6)],z-.35,z+.35,.05,Q)
    bx('mastt',(-6.75,16.8,0),(1.3,.6,5.2),Q); bx('mcam',(-6.0,16.9,1.5),(.6,.8,1.0),Q); bx('mcamg',(-5.68,16.9,1.5),(.1,.5,.7),GL)
    for x,z,h in((-9.0,-5.0,22.5),(-17.6,4.8,21),(-17.6,-4.8,18.5)): tb('antb',(x,13.0,z),(x,14.0,z),.22,Q,8); tb('ant',(x,14.0,z),(x-.6,h,z),.06,DK,5)
    # kit on the roof, orange beacon
    for z in(3.9,5.0): tb('roll',(-16.9,14.0+(.0 if z>4.5 else .1),z),(-9.0,14.0+(.0 if z>4.5 else .1),z),.62,JG,12)
    tb('beac',(-2.0,13.1,4.9),(-2.0,13.9,4.9),.38,OR,10); tb('tow',(-19.0,13.0,0),(-19.0,13.7,0),.3,OR,8)
    # rear ramp
    plate('ramp',[(-19.98,5.2,-3.0),(-19.98,5.2,3.0),(-20.05,12.0,4.4),(-20.05,12.0,-4.4)],M,.10,.02); bx('rampw',(-20.3,10.2,0),(.2,1.0,1.8),GL); [bx('rib',(-20.35,7.4,z),(.2,3.6,.35),Q) for z in(-2,2)]
    # small remote gun station, plain game shapes
    tb('ring',(0,13.1,0),(0,13.6,0),2.5,Q,20,T); facet('stand',[(-1.6,13.5),(1.5,13.5),(.9,15.9),(-1.2,15.9)],-1.1,1.1,.1,M,.02,T); bx('box',(.2,16.1,0),(4.0,1.3,1.5),Q,par=T); bx('ammo',(-.3,15.9,-1.5),(1.9,1.5,1.2),M,par=T)
    bx('opt',(.2,16.1,1.55),(1.8,1.5,1.3),Q,par=T); bx('optg',(1.12,16.2,1.55),(.1,.9,.9),GL,par=T); tb('barrel',(2.0,16.2,0),(8.8,16.2,0),.36,DK,10,T); tb('sleeve',(2.0,16.2,0),(4.6,16.2,0),.58,DK,10,T); tb('muz',(8.3,16.2,0),(9.2,16.2,0),.52,DK,10,T)
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); build(); stage(); out=sys.argv[1] if len(sys.argv)>1 else '/tmp/aav'
    for n,l,d,r in(('a',(0,0,1.7),17,(76,0,60)),('b',(0,0,1.5),17,(60,0,38)),('c',(0,0,1.8),17,(85,0,0)),('d',(0,0,1.6),17,(66,0,230))): shot(f'{out}_{n}.jpg',l,d,r,(900,520))
    bpy.ops.wm.save_as_mainfile(filepath=out+'.blend')
