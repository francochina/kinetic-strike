"""Amphibious AAV, detailed model, first look: a boat on tracks. python3 models/aav/shape.py pictures"""
import sys, os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from ks_lib import *
def build():
    M_=std(); DK,ST,GL,TL,TM,TS,CH,AM,WL=[M_[k] for k in('DK','ST','GL','TL','TM','TS','CH','AM','WL')]
    C=coll('NEW_aav'); A=empty('AAV',(0,0,0),C); H=empty('Body',(0,0,0),C,A); W=empty('Tracks',(0,0,0),C,A); T=empty('Turret',(0,0,0),C,A); V=empty('Vane',(0,0,0),C,A); K=Kit(C,H); bx,tb,facet,loft,plate=K.bx,K.tb,K.facet,K.loft,K.plate
    kw=dict(dust=(.38,.30,.19),low=(1.0,.1),dn=(.42,.76))
    P=paint('AV_paint',(.098,.118,.112),(.070,.088,.086),**kw); E=paint('AV_edge',(.120,.140,.132),(.095,.112,.108),**kw); Q=paint('AV_dark',(.036,.041,.042),(.030,.034,.035),**kw); M=[P,E]; S2=(1,-1)
    K.tracks([(15.2,4.3,2.0),(-18.6,4.2,2.1),(-14.8,2.25,1.95),(11.6,2.25,1.95)],[(15.2,4.3,1.65),(-18.6,4.2,1.7)]+[(-14.8+k*5.28,2.25,1.78) for k in range(6)],8.3,4.2,TS,DK,Q,W)
    # hull: a boat's bow, straight flanks leaning in, flat roof
    loft('hull',[(27.0,[(4.6,8.6),(5.6,9.3),(5.0,9.9)]),(21.5,[(5.9,4.6),(9.6,8.9),(8.4,11.1)]),(14.5,[(5.9,2.0),(11.8,7.6),(9.7,12.6)]),(8.0,[(5.9,1.8),(12.1,7.2),(9.9,13.2)]),(-19.0,[(5.9,1.8),(12.1,7.2),(9.9,13.2)]),(-23.0,[(5.9,3.2),(11.7,7.2),(9.7,12.8)])],M,.03)
    for s in S2:
        # flotation side panels: three long pieces with a clean dark joint, lower edge cut like a hull
        for a,b in((-22.0,-9.4),(-9.0,3.4),(3.8,17.0)):
            pts=[(a+.7,3.9),(b-.5,3.9),(b+.5,5.2),(b+.5,8.0),(a+.4,8.0),(a+.1,5.0)] if b<10 else [(a+.7,3.9),(b-3.0,3.9),(b+2.4,7.0),(b+1.2,8.0),(a+.4,8.0),(a+.1,5.0)]
            facet('panel',pts,s*11.0,s*12.9,.5,M)
        facet('slash',[(-20.4,6.7),(14.6,6.7),(15.4,7.2),(-19.6,7.2)],s*12.86,s*12.97,.05,Q,0); facet('team',[(-7.6,4.9),(1.0,4.9),(2.0,6.3),(-6.6,6.3)],s*12.86,s*13.05,.05,TM,0)
        sd=lambda x,t:(x,7.2+6.0*t,s*(12.1-2.2*t))
        for a,b in((-15.4,-8.6),(-7.6,-.8)): plate('sidebox',[sd(a,.2),sd(b,.2),sd(b-.5,.82),sd(a+.5,.82)],M,.10,.02)
        plate('grille',[sd(1.2,.22),sd(6.8,.22),sd(6.4,.8),sd(1.6,.8)],DK,.05,.02); [plate('slat',[sd(1.7+i*1.02,.28),sd(2.1+i*1.02,.28),sd(2.1+i*1.02,.75),sd(1.7+i*1.02,.75)],Q,.09,0) for i in range(5)]
        bx('rail',(-9,13.35,s*9.1),(22,.25,.3),Q); bx('amber',(-21.8,8.8,s*11.5),(1.4,.3,.3),AM); tb('ant',(-18.5,13.2,s*8.6),(-20.6,21,s*8.6),.07,DK,5)
        # bow lights
        bx('lamp',(21.7,10.2,s*7.7),(1.5,1.0,2.2),Q); bx('led',(22.5,10.3,s*7.7),(.2,.5,1.7),WL)
        # water jets with steering rings
        tb('jet',(-22.4,5.0,s*7.6),(-25.6,5.0,s*7.6),2.1,Q,20); tb('jetr',(-25.4,5.0,s*7.6),(-26.0,5.0,s*7.6),2.25,ST,20); tb('jeti',(-25.9,5.0,s*7.6),(-26.05,5.0,s*7.6),1.7,DK,20)
        bx('tl',(-23.4,9.8,s*9.2),(.3,1.3,.7),TL); bx('step',(-23.6,3.0,s*3.6),(.8,.4,2.2),Q)
        # snorkel exhausts
        tb('snork',(-14.6,13.2,s*7.6),(-14.6,16.4,s*7.6),.75,Q,12); bx('snorkc',(-15.2,16.5,s*7.6),(2.4,.7,1.7),Q)
    # rear ramp
    plate('ramp',[(-23.1,3.6,-4.9),(-23.1,3.6,4.9),(-23.05,11.6,5.2),(-23.05,11.6,-5.2)],M,.12,.02); [bx('ramprib',(-23.75,7.6,z),(.25,6.6,.5),Q) for z in(-3.2,0,3.2)]
    # driver's cab at the front left, commander right: low armoured windows
    loft('cab',[(16.6,[(6.0,12.1),(6.4,12.3),(5.7,12.4)]),(13.2,[(6.8,12.5),(7.1,13.2),(5.6,15.0)]),(8.6,[(6.8,12.9),(7.1,13.3),(5.6,15.1)]),(7.6,[(6.6,12.9),(6.9,13.2),(5.9,14.0)])],M,.03)
    cf=lambda t,w:(16.6-3.4*t,12.4+2.6*t,(5.7-.1*t)*w); plate('wseal',[cf(.14,-.96),cf(.14,.96),cf(.9,.94),cf(.9,-.94)],DK,.045,0)
    for a,b in((-.92,-.34),(-.29,.29),(.34,.92)): plate('wind',[cf(.24,a),cf(.24,b),cf(.82,b),cf(.82,a)],GL,.07,.01)
    for s in S2: plate('swin',[(13.0,13.4,s*6.95),(9.4,13.5,s*6.95),(9.4,14.6,s*6.0),(12.6,14.6,s*6.0)],GL,.05,.01)
    # roof: engine deck, hatches for the soldiers, team mark
    bx('roofh',(-15.6,13.35,0),(8.6,.35,8.2),M); bx('roofs',(-15.6,13.58,0),(.25,.12,8.0),DK); bx('teamroof',(-15.6,13.6,2.0),(6.4,.14,3.0),TM,bev=0); bx('teamroof',(-15.6,13.6,-2.0),(6.4,.14,3.0),TM,bev=0)
    # folding wave board on the bow
    facet('vane',[(17.6,12.6),(26.4,10.3),(26.7,10.9),(17.9,13.2)],-6.9,6.9,.0,M,.03,V); [bx('vrib',(22.2,12.05,z),(8.6,.3,.45),Q,rot=(0,math.atan2(2.3,8.8),0),par=V) for z in(-4.6,0,4.6)]
    for s in S2: tb('vcyl',(17.2,11.6,s*6.2),(21.2,11.2,s*6.2),.3,CH,8,V)
    # small roof turret, simple shapes
    tb('ring',(-3.6,13.2,0),(-3.6,13.8,0),4.7,Q,24,T); loft('tur',[(2.4,[(1.7,14.2),(2.5,15.0),(1.9,15.9)]),(-1.0,[(3.3,13.8),(4.3,15.0),(3.0,17.0)]),(-7.0,[(3.3,13.8),(4.2,15.0),(2.9,17.1)]),(-8.8,[(2.6,14.2),(3.3,15.0),(2.4,16.3)])],M,.03,T)
    tb('barrel',(1.6,15.3,0),(12.6,15.3,0),.55,DK,12,T); tb('sleeve',(1.6,15.3,0),(5.2,15.3,0),.95,Q,12,T); tb('muz',(11.6,15.3,0),(13.2,15.3,0),.8,DK,12,T)
    bx('eye',(-1.4,17.7,-1.6),(1.7,1.3,1.6),Q,par=T); bx('eyeg',(-.5,17.8,-1.6),(.15,.8,1.1),GL,par=T); tb('that',(-4.6,17.0,1.3),(-4.6,17.4,1.3),1.2,Q,16,T); bx('tteam',(-6.4,17.12,-1.2),(1.8,.12,2.2),TM,bev=0,par=T)
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); build(); stage(); out=sys.argv[1] if len(sys.argv)>1 else '/tmp/aav'
    for n,l,d,r in(('a',(0,0,1.5),21,(62,0,48)),('b',(0,0,1.5),21,(62,0,-132+84)),('c',(0,0,1.8),21,(84,0,0)),('d',(.2,0,1.6),21,(64,0,230))): shot(f'{out}_{n}.jpg',l,d,r,(900,520))
    bpy.ops.wm.save_as_mainfile(filepath=out+'.blend')
