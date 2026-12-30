"""Bridge Layer, detailed model: low and long (Isaac, 31 Dec 2026), four bridge sections. python3 models/bridge-layer/shape.py pictures"""
import sys, os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from ks_lib import *
def build():
    global K
    M_=std(); DK,ST,GL,HL,TL,TM,TS,CH,AM,WL=[M_[k] for k in('DK','ST','GL','HL','TL','TM','TS','CH','AM','WL')]
    C=coll('NEW_mbr'); A=empty('BRIDGE_LAYER',(0,0,0),C); H=empty('Body',(0,0,0),C,A); W=empty('Tracks',(0,0,0),C,A); BR=empty('Bridge',(0,0,0),C,A); AR=empty('Arms',(0,0,0),C,A); CL=empty('Claws',(0,0,0),C,A); K=Kit(C,H); bx,tb,prism,facet,loft,plate=K.bx,K.tb,K.prism,K.facet,K.loft,K.plate
    kw=dict(dust=(.38,.30,.19),low=(1.1,.1),dn=(.42,.76))
    P=paint('BL_paint',(.100,.112,.072),(.076,.087,.058),**kw); E=paint('BL_edge',(.115,.127,.085),(.090,.100,.068),**kw); Q=paint('BL_dark',(.040,.044,.041),(.034,.037,.035),**kw); M=[P,E]
    B1=paint('BL_bridge',(.125,.135,.138),(.110,.119,.122),dust=(.36,.29,.19),low=(-9,-10),dn=(.5,.85)); B2=paint('BL_deck',(.040,.044,.045),(.034,.038,.039),dust=(.38,.31,.20),low=(-9,-10),dn=(.5,.85)); YL=paint('BL_yellow',(.72,.42,.02),(.66,.38,.02),dust=(.38,.30,.19),low=(-9,-10)); MB=[B1,B1]
    S2=(1,-1)
    K.tracks([(16.4,3.7,1.95),(-20.2,3.8,2.0),(-16.6,2.25,1.95),(13.4,2.25,1.95)],[(16.4,3.7,1.6),(-20.2,3.8,1.65)]+[(-16.6+k*5.0,2.25,1.72) for k in range(7)],8.7,4.6,TS,DK,Q,W)
    # one long, low wedge
    loft('hull',[(25.0,[(6.0,2.9),(6.0,3.3),(8.8,3.6),(7.4,4.1)]),(18.0,[(6.1,2.0),(6.1,5.7),(12.0,5.3),(9.8,6.9)]),(10.0,[(6.1,1.8),(6.1,6.1),(12.3,6.0),(10.3,8.1)]),(-18.0,[(6.1,1.8),(6.1,6.2),(12.3,6.3),(10.3,8.3)]),(-23.6,[(6.1,2.4),(6.1,6.2),(11.6,6.4),(9.4,7.9)]),(-25.2,[(5.6,4.6),(5.6,5.6),(10.0,6.2),(8.8,7.0)])],M,.03)
    for s in S2:   # side armour: three long plates, slanted joints, one clean line
        for a,b in((-22.2,-9.6),(-9.2,4.4),(4.8,17.4)):
            lo=3.0; pts=[(a+.9,lo),(b-.3,lo),(b+1.1,6.0),(b+.7,6.5),(a+2.0,6.5),(a+.2,3.7)] if b<10 else [(a+.9,lo),(b-2.2,lo),(b+2.6,4.9),(b+.2,6.0),(a+2.0,6.5),(a+.2,3.7)]
            facet('skirt',pts,s*11.2,s*12.75,.55,M)
        facet('slash',[(-19.0,4.6),(13.6,4.6),(14.6,5.2),(-18.2,5.2)],s*12.7,s*12.82,.05,Q,0); facet('team',[(-6.2,4.3),(1.6,4.3),(2.8,5.5),(-5.0,5.5)],s*12.72,s*12.92,.05,TM,0); bx('amber',(-21.0,6.9,s*11.6),(1.6,.25,.3),AM)
    # low armoured cab, part of the nose
    loft('cab',[(22.6,[(6.4,4.6),(6.6,4.8),(5.9,5.0)]),(15.4,[(8.6,6.8),(8.9,7.4),(7.0,10.3)]),(12.0,[(8.6,7.6),(8.9,8.0),(7.0,10.6)]),(10.6,[(8.4,7.8),(8.7,8.0),(7.4,9.0)])],M,.03)
    cf=lambda t,w:(22.6-7.2*t,5.0+5.3*t,(5.9+1.1*t)*w)
    plate('wseal',[cf(.44,-.97),cf(.44,.97),cf(.93,.97),cf(.93,-.97)],DK,.045,0)
    for a,b in((-.93,-.34),(-.30,.30),(.34,.93)): plate('wind',[cf(.48,a),cf(.48,b),cf(.89,b),cf(.89,a)],GL,.07,.01)
    plate('hood',[cf(.05,-.86),cf(.05,.86),cf(.38,.90),cf(.38,-.90)],M,.035,.02)
    for s in S2:
        sd=lambda x,t:(x,7.5+2.85*t,s*(8.9-1.9*t))
        plate('sws',[sd(17.2,.18),sd(12.6,.36),sd(12.6,.86),sd(15.5,.86)],DK,.045,0); plate('sw',[sd(16.5,.27),sd(13.0,.42),sd(13.0,.79),sd(15.3,.79)],GL,.07,.01)
        plate('ledb',[(24.6,4.15,s*6.4),(23.2,4.55,s*10.2),(22.2,4.95,s*9.9),(23.6,4.5,s*6.3)],DK,.04,0); plate('led',[(24.35,4.22,s*6.7),(23.2,4.52,s*9.8),(22.85,4.68,s*9.6),(23.95,4.36,s*6.6)],WL,.07,0)
        bx('tl',(-25.1,6.35,s*6.6),(.25,.3,5.0),TL); tb('ant',(11.2,9.4,s*7.2),(8.8,16.5,s*7.2),.06,DK,5); bx('exh',(-24.6,5.2,s*7.6),(1.6,.8,3.2),DK); tb('hatch',(13.6,10.35,s*3.4),(13.6,10.75,s*3.4),1.25,Q,16)
    bx('sens',(12.6,10.9,0),(1.1,.6,2.4),Q); bx('sensg',(13.2,10.95,0),(.15,.35,1.9),GL); bx('deck',(-7,8.35,0),(31,.25,13),Q); [bx('grille',(-20.5+k*.95,8.55,0),(.45,.2,11),DK,bev=0) for k in range(8)]; bx('teamdeck',(-1.0,8.5,0),(8.0,.2,7.0),TM)
    for s in S2:   # claws: slim feet, flush with the nose
        facet('claw',[(17.6,6.2),(19.6,6.3),(24.2,3.8),(26.4,1.5),(25.0,1.0),(22.6,2.8),(18.0,4.7)],s*10.6,s*12.0,.28,M,par=CL); tb('clawpin',(18.6,5.5,s*10.2),(18.6,5.5,s*12.35),.85,ST,14,CL)
        facet('clawtip',[(24.3,3.3),(25.2,3.0),(27.3,.55),(25.8,.4),(23.9,2.0)],s*10.4,s*12.2,.22,YL,par=CL); bx('clawfoot',(26.0,.45,s*11.3),(2.8,.4,2.6),ST,par=CL); tb('ccyl',(15.4,7.2,s*11.0),(18.8,6.6,s*11.0),.42,Q,10,CL); tb('crod',(18.6,6.65,s*11.0),(21.4,5.5,s*11.0),.24,CH,8,CL)
    # the bridge: four slim sections lying flat
    X0,X1=-30.0,11.0; PH=1.08; GP=.12; Y0=8.55
    for k in range(4):
        y=Y0+k*(PH+GP)
        for s in S2:
            a,b=s*2.6,s*10.0; prism('beam%d'%k,[(X0+1.6,y),(X1-1.6,y),(X1,y+PH*.55),(X1-.7,y+PH),(X0+.7,y+PH),(X0,y+PH*.55)],a,b,MB,.02,BR)
            for i in range(6):
                x0=X0+3.4+i*5.75; L_=4.7; prism('hole%d'%k,[(x0,y+PH*.5),(x0+.7,y+.22),(x0+L_-.7,y+.22),(x0+L_,y+PH*.5),(x0+L_-.7,y+PH-.22),(x0+.7,y+PH-.22)],b-s*.03,b+s*.05,B2,0,BR)
            for d,xx in((1,X0),(-1,X1)): prism('trim%d'%k,[(xx+d*.55,y+PH*.72),(xx+d*2.2,y+PH*.72),(xx+d*2.2,y+PH*.95),(xx+d*.8,y+PH*.95)],b,b+s*.07,YL,0,BR)
            if k<3:
                xh=X1-.35 if k%2==0 else X0+.35
                for z in(s*3.6,s*9.0): tb('hinge%d'%k,(xh,y+PH+GP/2,z-.7),(xh,y+PH+GP/2,z+.7),.42,CH,12,BR)
        for x in(-24,-9.5,5): bx('cross%d'%k,(x,y+PH*.5,0),(1.6,PH*.6,5.4),MB,par=BR)
    yt=Y0+3*(PH+GP)+PH
    for s in S2:
        bx('lane3',((X0+X1)/2,yt+.03,s*6.3),(X1-X0-3.0,.1,6.2),B2,bev=0,par=BR); [bx('cleat3',(X0+3.4+i*1.18,yt+.14,s*6.3),(.28,.14,5.8),DK,bev=0,par=BR) for i in range(30)]
        bx('curb3',((X0+X1)/2,yt+.2,s*9.75),(X1-X0-1.8,.42,.36),MB,par=BR); bx('curbi3',((X0+X1)/2,yt+.16,s*2.85),(X1-X0-1.8,.34,.3),MB,par=BR)
        for xx in(X1-1.7,X0+1.7): bx('tipl3',(xx,yt+.18,s*6.3),(.7,.14,6.2),YL,bev=0,par=BR)
        bx('teamtop3',(-9.5,yt+.23,s*6.3),(9.0,.1,2.4),TM,bev=0,par=BR); [bx('amb3',(x,yt+.12,s*10.03),(1.0,.2,.14),AM,par=BR) for x in(-26,-9.5,7)]
    for s in S2:   # slim lifting arms, flush with the sides
        facet('arm',[(-19.4,7.7),(-16.6,7.4),(6.2,9.0),(9.4,10.9),(9.0,12.4),(7.4,12.4),(4.6,10.7),(-18.6,9.5)],s*10.35,s*11.45,.28,M,.018,AR); facet('armin',[(-15.4,8.15),(3.4,9.45),(4.0,10.0),(-15.8,8.75)],s*11.45,s*11.53,.06,DK,0,AR)
        tb('armpin',(-18.2,8.5,s*9.8),(-18.2,8.5,s*11.9),1.0,ST,16,AR); tb('hook',(8.4,11.6,s*9.8),(8.4,11.6,s*11.7),.62,CH,14,AR); tb('pist',(3.6,7.6,s*11.0),(-1.4,8.7,s*11.0),.5,Q,12,AR); tb('prod',(-1.2,8.65,s*11.0),(-5.0,9.4,s*11.0),.3,CH,10,AR)
    claws(24)
def claws(deg):
    """0 = feet on the ground, 24 = folded up for driving"""
    p=Vector(G((18.6,5.5,0))); bpy.data.objects['Claws'].matrix_basis=Matrix.Translation(p)@Matrix.Rotation(-math.radians(deg),4,'Y')@Matrix.Translation(-p)
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); build(); stage(); out=sys.argv[1] if len(sys.argv)>1 else '/tmp/mbr'
    for n,l,d,r in(('a',(0,0,1.0),21,(62,0,48)),('b',(-.4,0,1.0),21,(58,0,-48)),('c',(0,0,1.2),21,(84,0,0)),('d',(.8,0,1.0),17,(74,0,64))): shot(f'{out}_{n}.jpg',l,d,r,(900,520))
    bpy.ops.wm.save_as_mainfile(filepath=out+'.blend')
