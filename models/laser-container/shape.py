"""Laser Container, base defence, detailed model, revision B. Isaac, 2 Jan 2027: a container-sized object with two rotating laser heads on top, in the style of the
Iron Beam (heads at the two ends, flat walls with doors, coated glass). python3 models/laser-container/shape.py OUT pictures.
Game model only: plain closed shapes seen from outside, nothing inside, sizes chosen for the look on a phone."""
import sys, os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from ks_lib import *
X=17; Z=5.4; Y0=1.1; Y1=11.6; HX=(12.0,-12.0); HC=Y1+5.0
def lens_mat(name='LC_lens',R=2.35):
    """coated glass: cyan middle, green, then an orange-violet rim; the colours slide when you look from the side"""
    m=bpy.data.materials.new(name); m.use_nodes=True; T=m.node_tree; N=T.nodes; L=T.links; b=next(x for x in N if x.type=='BSDF_PRINCIPLED')
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/(R*U),1/(R*U),0); mp.inputs['Location'].default_value=(.16,-.10,0); L.new(tc.outputs['Object'],mp.inputs[0])
    ln=N.new('ShaderNodeVectorMath'); ln.operation='LENGTH'; L.new(mp.outputs[0],ln.inputs[0]); lw=N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35
    ad=N.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; L.new(lw.outputs['Facing'],ad.inputs[0]); ad.inputs[1].default_value=.35; L.new(ln.outputs['Value'],ad.inputs[2])
    r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=0; e[0].color=(.01,.30,.50,1); e[1].position=1; e[1].color=(.01,.02,.05,1)
    for p,c in((.38,(.01,.42,.55)),(.62,(.01,.40,.27)),(.76,(.03,.14,.13)),(.86,(.62,.22,.07)),(.94,(.25,.05,.22))): q=e.new(p); q.color=(*c,1)
    L.new(ad.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color']); L.new(r.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.55; b.inputs['Roughness'].default_value=.03; b.inputs['Metallic'].default_value=.4; return m
def build():
    M_=std(); DK,ST,GL,TM,AM=[M_[k] for k in('DK','ST','GL','TM','AM')]
    C=coll('NEW_lasc'); A=empty('LASER_CONTAINER',(0,0,0),C); H=empty('Body',(0,0,0),C,A); K=Kit(C,H); bx,tb,facet=K.bx,K.tb,K.facet
    kw=dict(dust=(.42,.34,.22),low=(.75,.05),dn=(.44,.78),camo=.3)
    P=paint('LC_paint',(.235,.190,.105),(.215,.172,.094),**kw); E=paint('LC_edge',(.285,.232,.135),(.26,.21,.12),**kw); Q=paint('LC_dark',(.040,.040,.037),(.032,.033,.031),**kw); M=[P,E]; S2=(1,-1)
    LN=lens_mat(); L2=lens_mat('LC_lens2',1.1); RG=flat('LC_ring',(.30,.25,.17),.4,.3); GN=flat('LC_green',(.1,.8,.25),.3,0,2)
    # smooth box with a strong frame
    bx('core',(0,(Y0+Y1)/2,0),(X*2-.5,Y1-Y0-.3,Z*2-.5),M)
    for s in S2:
        for x in(X-.5,-X+.5): bx('post',(x,(Y0+Y1)/2,s*(Z-.45)),(1.0,Y1-Y0,1.0),M)
        for y,h in((Y0+.5,1.0),(Y1-.45,.9)): bx('rail',(0,y,s*(Z-.35)),(X*2-1,h,.9),M)
        for x in(X-.55,-X+.55):
            for y in(Y0+.35,Y1-.3): bx('cast',(x,y,s*(Z-.45)),(1.3,1.0,1.3),Q)
        # two pairs of tall doors in the middle, small service doors near the ends
        for i in range(4):
            x=-6.3+i*4.2; bx('door',(x,6.3,s*(Z-.18)),(4.05,8.0,.3),M,bev=.02); h=x+(1.5 if i%2==0 else -1.5); bx('bar',(h,5.6,s*(Z+.08)),(.28,2.2,.25),ST,bev=0); bx('lock',(x+(.0),5.7,s*(Z+.05)),(1.3,.35,.2),DK,bev=0)
            [bx('hinge',(x+(-1.95 if i%2==0 else 1.95),y,s*(Z+.02)),(.3,.7,.2),Q,bev=0) for y in(3.3,9.3)]
        for d in S2:
            bx('sdoor',(d*12.3,7.7,s*(Z-.18)),(5.2,4.6,.3),M,bev=.02); bx('sbar',(d*10.6,7.6,s*(Z+.08)),(.28,1.6,.25),ST,bev=0); bx('grille',(d*12.3,3.6,s*(Z-.15)),(5.0,2.4,.3),Q); [bx('slat',(d*12.3,2.8+k*.55,s*(Z+.03)),(4.5,.16,.14),DK,bev=0) for k in range(4)]
        bx('team',(-6.3,7.9,s*(Z+.0)),(3.5,2.5,.12),TM,bev=0)
        for x in(14.4,4.5,-4.5,-14.4): bx('foot',(x,.55,s*4.4),(1.5,1.1,1.7),Q); bx('pad',(x,.15,s*4.6),(2.5,.3,2.5),Q)
        # roof rail on short posts
        for y in(Y1+1.0,): bx('rrail',(0,y,s*(Z-.35)),(X*2-2,.35,.35),E)
        [bx('rpost',(x,Y1+.5,s*(Z-.35)),(.4,1.0,.4),E) for x in(-15.5,-7.6,0,7.6,15.5)]
    # ends: fans at the back, cable box and ladder at the front
    for z in(-2.5,2.5):
        bx('fanb',(-X-.05,6.9,z),(.7,4.8,4.6),Q); tb('fan',(-X-.3,6.9,z),(-X-.48,6.9,z),1.95,DK,24); tb('fhub',(-X-.45,6.9,z),(-X-.6,6.9,z),.55,ST,12)
        for k in range(7): a=k*math.tau/7; bx('blade',(-X-.52,6.9+1.2*math.sin(a),z+1.2*math.cos(a)),(.08,.5,1.3),Q,rot=(a,0,0),bev=0)
    bx('ebox',(X+.6,3.9,2.0),(1.6,4.0,4.2),M); bx('led',(X+1.43,5.0,2.9),(.1,.35,.8),GN,bev=0); [tb('cable',(X+1.2,2.1,z),(X+2.8,.3,z),.28,DK,8) for z in(1.0,2.0,3.0)]
    for z in(-3.4,-1.6): tb('lad',(X+.35,1.4,z),(X+.35,Y1+1,z),.13,Q,6)
    for k in range(7): tb('rung',(X+.35,2.4+k*1.5,-3.4),(X+.35,2.4+k*1.5,-1.6),.11,Q,6)
    # roof: plate, low equipment frame in the middle, team patch
    bx('roof',(0,Y1+.02,0),(X*2-1.6,.3,Z*2-1.6),Q); bx('unit',(0,Y1+.9,-1.5),(7.6,1.5,4.0),M); [bx('ug',(-3+k*1.0,Y1+1.68,-1.5),(.55,.1,3.2),DK,bev=0) for k in range(7)]; bx('teamroof',(0,Y1+.25,2.9),(6.4,.14,3.2),TM,bev=0)
    tb('ant',(5.4,Y1+.2,-3.8),(5.4,Y1+7.6,-3.8),.07,DK,5); tb('ant',(-5.4,Y1+.2,-3.8),(-5.4,Y1+5.6,-3.8),.07,DK,5)
    # the two heads: round base and two arms turn (T); the square head with the big lens tilts (N)
    for i,hx in enumerate(HX):
        T=empty(f'Turn{i}',(0,0,0),C,A); N=empty(f'Tilt{i}',(0,0,0),C,T); y=Y1+.15; c=HC
        tb('ring',(hx,y,0),(hx,y+.5,0),3.9,Q,28); tb('table',(hx,y+.45,0),(hx,y+1.1,0),3.6,M,28,T)
        for s in S2:
            facet('arm',[(hx-1.9,y+.9),(hx+1.9,y+.9),(hx+1.5,c-.6),(hx+1.0,c+1.2),(hx-1.0,c+1.2),(hx-1.5,c-.6)],s*3.15,s*4.1,.15,M,.03,T); tb('axle',(hx,c,s*4.0),(hx,c,s*4.5),1.25,ST if s>0 else Q,20,T)
        facet('head',[(hx-2.9,c-2.3),(hx+1.0,c-2.6),(hx+1.5,c-1.9),(hx+1.5,c+2.4),(hx+.9,c+3.1),(hx-2.3,c+3.1),(hx-2.9,c+2.3)],2.95,-2.95,.35,M,.04,N)
        bx('hat',(hx-.9,c+3.35,-.3),(3.0,.7,4.2),M,par=N); bx('hatl',(hx-.9,c+3.8,-.3),(1.9,.3,2.6),Q,par=N)
        # cable chain: a dark ribbed band over one side of the head
        for k in range(13): a=math.radians(-60+k*17); bx('link',(hx-.6+2.75*math.cos(a+1.0),c+3.0*math.sin(a+1.0)+.2,3.25),(.95,.5,.7),DK,rot=(0,-(a+1.0+math.pi/2),0),bev=.008,par=N)
        # big lens low in the middle: barrel, black ring with bolts, coated glass set back
        lc=c-.35; lz=-.25
        tb('barrel',(hx+1.2,lc,lz),(hx+2.9,lc,lz),2.75,M,32,N); tb('bring',(hx+2.75,lc,lz),(hx+3.25,lc,lz),2.95,Q,32,N); tb('lip',(hx+3.2,lc,lz),(hx+3.3,lc,lz),2.6,RG,32,N); tb('glass',(hx+3.25,lc,lz),(hx+3.36,lc,lz),2.35,LN,40,N)
        for k in range(10): a=k*math.tau/10; tb('bolt',(hx+3.2,lc+2.77*math.sin(a),lz+2.77*math.cos(a)),(hx+3.38,lc+2.77*math.sin(a),lz+2.77*math.cos(a)),.17,ST,6,N)
        # small camera lens above it
        tb('cam',(hx+1.2,c+2.55,1.75),(hx+2.5,c+2.55,1.75),1.25,Q,24,N); tb('camg',(hx+2.45,c+2.55,1.75),(hx+2.56,c+2.55,1.75),1.0,L2,24,N)
def pose(a):
    """a = [(turn, tilt) in degrees for each head]"""
    o=bpy.data.objects
    for i,(t,u) in enumerate(a):
        c=Vector(G((HX[i],0,0))); o[f'Turn{i}'].matrix_basis=Matrix.Translation(c)@Matrix.Rotation(math.radians(t),4,'Z')@Matrix.Translation(-c)
        p=Vector(G((HX[i],HC,0))); o[f'Tilt{i}'].matrix_basis=Matrix.Translation(p)@Matrix.Rotation(-math.radians(u),4,'Y')@Matrix.Translation(-p)
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); build(); stage(); out=sys.argv[1] if len(sys.argv)>1 else '/tmp/lasc'
    for n,ps,l,d,r in(('a',[(-35,22),(-55,30)],(0,0,1.8),20,(68,0,30)),('b',[(-38,18),(0,0)],(2.6,0,3.5),6.5,(78,0,38)),('c',[(-90,8),(-90,8)],(0,0,1.9),18,(85,0,0)),('d',[(20,35),(-70,40)],(0,0,1.6),32,(40,0,35))): pose(ps); shot(f'{out}_{n}.jpg',l,d,r,(900,560))
    pose([(0,0),(180,0)]); bpy.ops.wm.save_as_mainfile(filepath=out+'.blend')
