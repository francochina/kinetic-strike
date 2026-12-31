"""Blender helpers for the Kinetic Strike unit models. Works inside Blender and with the bpy package (pip install bpy)."""
import bpy, bmesh, math
from mathutils import Vector, Matrix, Euler
def coll(n):
    c=bpy.data.collections.get(n)
    if not c: c=bpy.data.collections.new(n); bpy.context.scene.collection.children.link(c)
    return c
def flat(n,col,rough=.6,metal=0,emit=0):
    m=bpy.data.materials.get(n) or bpy.data.materials.new(n); m.use_nodes=True; b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=emit
    m.diffuse_color=(*col,1); return m
def finish(bm,name,mats,c,par=None,bev=0,smooth=False):
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if bev:
        es=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>.35]
        r=bmesh.ops.bevel(bm,geom=es,offset=bev,offset_type='OFFSET',segments=1,profile=.5,affect='EDGES',clamp_overlap=True)
        if len(mats)>1:
            for f in r['faces']: f.material_index=1
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in mats: me.materials.append(m)
    o=bpy.data.objects.new(name,me); c.objects.link(o)
    if par: o.parent=par
    return o
def box(name,loc,size,mats,c,par=None,rot=(0,0,0),bev=.012):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts: v.co=Vector((v.co.x*size[0],v.co.y*size[1],v.co.z*size[2]))
    if bev: bev=min(bev,min(size)*.3)
    o=finish(bm,name,mats,c,par,bev); o.location=loc; o.rotation_euler=rot; return o
def tube(name,p0,p1,r,mats,c,par=None,seg=12,r2=None,bev=0,smooth=True):
    p0=Vector(p0);p1=Vector(p1);d=p1-p0
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=d.length)
    o=finish(bm,name,mats,c,par,bev)
    if smooth:
        for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    o.location=(p0+p1)/2; o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y'); return o
def empty(name,loc,c,par=None):
    o=bpy.data.objects.new(name,None); o.empty_display_size=.3; o.location=loc; c.objects.link(o)
    if par: o.parent=par
    return o
def paint(name,a,b,dust=(.36,.27,.17),edge=False,rough=.72,camo=.5,cs=.9,low=(1.35,.1),dn=(.36,.70),third=None):
    """worn vehicle paint: two shades, dirt, dust low down and on top; edge=True adds chips"""
    m=bpy.data.materials.get(name)
    if m: bpy.data.materials.remove(m)
    m=bpy.data.materials.new(name); m.use_nodes=True; T=m.node_tree; N=T.nodes; L=T.links
    bs=next(x for x in N if x.type=='BSDF_PRINCIPLED'); geo=N.new('ShaderNodeNewGeometry')
    def noise(sc_,det=4): n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc_; n.inputs['Detail'].default_value=det; L.new(geo.outputs['Position'],n.inputs['Vector']); return n.outputs[0]
    def ramp(src,p0,p1): r=N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=p0; r.inputs['From Max'].default_value=p1; L.new(src,r.inputs['Value']); return r.outputs[0]
    def mix(f,c0,c1):
        x=N.new('ShaderNodeMixRGB')
        if hasattr(f,'node'): L.new(f,x.inputs[0])
        else: x.inputs[0].default_value=f
        for i,c in ((1,c0),(2,c1)):
            if hasattr(c,'node'): L.new(c,x.inputs[i])
            else: x.inputs[i].default_value=(*c,1)
        return x.outputs[0]
    def mul(p,q):
        x=N.new('ShaderNodeMath'); x.operation='MULTIPLY'; L.new(p,x.inputs[0])
        if hasattr(q,'node'): L.new(q,x.inputs[1])
        else: x.inputs[1].default_value=q
        return x.outputs[0]
    col=mix(ramp(noise(cs,2),camo-.015,camo+.015),a,b);
    if third: col=mix(ramp(noise(cs*1.37,2),.585,.605),col,third)
    col=mix(mul(ramp(noise(9,8),.45,.7),.4),col,tuple(x*.55 for x in a))
    if edge: col=mix(ramp(noise(14,6),.53,.60),col,(.20,.20,.18))
    sep=N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Position'],sep.inputs[0]); col=mix(mul(ramp(sep.outputs[2],*low),ramp(noise(3.5,8),*dn)),col,dust)
    nz=N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'],nz.inputs[0]); col=mix(mul(mul(ramp(nz.outputs[2],.6,1),ramp(noise(5,8),.4,.75)),.32),col,dust)
    L.new(col,bs.inputs['Base Color']); bs.inputs['Roughness'].default_value=rough; m.diffuse_color=(*a,1); return m
def slab(name,quad,mats,c,par=None,th=.03,inset=.03,lift=.0,bev=.01):
    q=[Vector(v) for v in quad]; n=((q[2]-q[0]).cross(q[3]-q[1])).normalized(); m=sum(q,Vector())/4
    q=[v+((m-v).normalized())*inset for v in q]; bm=bmesh.new(); a=[bm.verts.new(v+n*(lift-.02)) for v in q]; b=[bm.verts.new(v+n*(lift+th)) for v in q]
    for i in range(4): bm.faces.new((a[i],a[(i+1)%4],b[(i+1)%4],b[i]))
    bm.faces.new(a[::-1]); bm.faces.new(b); return finish(bm,name,mats,c,par,bev)
# ---- game units: x forward, y up, z right; 1 unit = .22 m
U=.22
def G(p): return (p[0]*U,-p[2]*U,p[1]*U)
class Kit:
    """shape helpers in game units for one collection; H = default parent"""
    def __init__(s,C,H): s.C=C; s.H=H
    ml=staticmethod(lambda m:m if isinstance(m,list) else [m])
    def bx(s,n,c,z,m,rot=(0,0,0),bev=.012,par=None): return box(n,G(c),(z[0]*U,z[2]*U,z[1]*U),s.ml(m),s.C,par or s.H,rot=rot,bev=bev)
    def tb(s,n,a,b,r,m,seg=12,par=None): return tube(n,G(a),G(b),r*U,s.ml(m),s.C,par or s.H,seg=seg)
    def prism(s,n,pts,z0,z1,m,bev=.02,par=None): return s.facet(n,pts,z0,z1,0,m,bev,par)
    def facet(s,n,pts,z0,z1,ins,m,bev=.015,par=None):
        """outline pushed from z0 to z1; the outer face is smaller by ins (bevelled armour)"""
        cx=sum(p[0] for p in pts)/len(pts); cy=sum(p[1] for p in pts)/len(pts); w=max(p[0] for p in pts)-min(p[0] for p in pts); h=max(p[1] for p in pts)-min(p[1] for p in pts)
        q=[(cx+(x-cx)*(1-2*ins/w),cy+(y-cy)*(1-2*ins/h)) for x,y in pts]; bm=bmesh.new(); a=[bm.verts.new(G((x,y,z0))) for x,y in pts]; b=[bm.verts.new(G((x,y,z1))) for x,y in q]; k=len(pts)
        for i in range(k): bm.faces.new((a[i],a[(i+1)%k],b[(i+1)%k],b[i]))
        bm.faces.new(a); bm.faces.new(b); return finish(bm,n,s.ml(m),s.C,par or s.H,bev)
    def loft(s,n,secs,m,bev=.03,par=None):
        """cross-sections (x,[(half width,y)...]) mirrored left/right"""
        bm=bmesh.new(); R=[[bm.verts.new(G((x,y,w))) for w,y in pp]+[bm.verts.new(G((x,y,-w))) for w,y in pp[::-1]] for x,pp in secs]; k=len(R[0])
        for a,b in zip(R,R[1:]):
            for i in range(k): bm.faces.new((a[i],a[(i+1)%k],b[(i+1)%k],b[i]))
        bm.faces.new(R[0]); bm.faces.new(R[-1]); return finish(bm,n,s.ml(m),s.C,par or s.H,bev)
    def plate(s,n,q,m,th=.03,inset=.02,par=None,ref=(0,1.0),bev=.008):
        """thin plate lying on a four-cornered face, always facing away from the middle of the vehicle"""
        q=[Vector(G(p)) for p in q]; nn=(q[2]-q[0]).cross(q[3]-q[1]); c=sum(q,Vector())/4
        if nn.dot(c-Vector((c.x-(.6 if c.x>0 else -.6),0,ref[1])))<0: q=q[::-1]
        return slab(n,q,s.ml(m),s.C,par or s.H,th=th,inset=inset,bev=bev)
    def tracks(s,circles,wheels,zt,wd,shoe,pad,rim,W,pitch=1.25):
        """track shoes round the outline of the circles (x,y,r), on both sides, plus wheels"""
        pt=sorted({(x+r*math.cos(k*math.tau/48),y+r*math.sin(k*math.tau/48)) for x,y,r in circles for k in range(48)}); cr=lambda o,a,b:(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
        def half(P):
            h=[]
            for p in P:
                while len(h)>1 and cr(h[-2],h[-1],p)<=0: h.pop()
                h.append(p)
            return h
        hull=half(pt)[:-1]+half(pt[::-1])[:-1]; L=[]; T=0
        for i,p in enumerate(hull): q=hull[(i+1)%len(hull)]; d=math.dist(p,q); L.append((T,d,p,q)); T+=d
        N=round(T/pitch)
        def at(t):
            for a,d,p,q in L:
                if t%T<=a+d+1e-9: k=(t%T-a)/d; return p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,math.atan2(q[1]-p[1],q[0]-p[0])
        for z in(zt,-zt):
            sg=1 if z>0 else -1
            for k in range(N):
                x,y,a=at(k*T/N); nx,ny=math.sin(a),-math.cos(a); s.bx('shoe',(x+nx*.1,y+ny*.1,z),(pitch*.9,.4,wd),shoe,rot=(0,-a,0),bev=0,par=W); s.bx('pad',(x+nx*.38,y+ny*.38,z),(pitch*.48,.3,wd*.8),pad,rot=(0,-a,0),bev=0,par=W)
            for x,y,r in wheels:
                s.tb('wheel',(x,y,z-sg*1.7),(x,y,z+sg*1.9),r,pad,22,W); s.tb('rim',(x,y,z+sg*1.9),(x,y,z+sg*2.1),r*.74,rim,22,W); s.tb('hub',(x,y,z+sg*2.1),(x,y,z+sg*2.4),r*.34,rim,12,W)
def std():
    """shared materials"""
    return dict(DK=flat('KS_dark',(.018,.019,.020),.7),ST=flat('KS_steel_edge',(.33,.33,.32),.45,.6),GL=flat('KS_glass',(.012,.035,.042),.08),HL=flat('KS_headlight',(.92,.93,.88),.3,0,1.5),TL=flat('KS_taillight',(.55,.015,.01),.4,0,.6),TM=flat('KS_team',(.035,.19,.68),.6),TS=flat('KS_track_steel',(.060,.052,.045),.75),CH=flat('KS_chrome',(.62,.64,.66),.2,.95),AM=flat('KS_amber',(1,.42,.04),.4,0,2),WL=flat('KS_led',(.85,.93,1),.3,0,3))
def stage():
    """sand, sky and sun for review pictures"""
    sc=bpy.context.scene; C=coll('Stage'); me=bpy.data.meshes.new('Ground'); me.from_pydata([(-90,-90,0),(90,-90,0),(90,90,0),(-90,90,0)],[],[(0,1,2,3)]); me.materials.append(paint('Ground_sand',(.44,.31,.19),(.38,.26,.155),low=(-9,-10),cs=.35)); C.objects.link(bpy.data.objects.new('Ground',me))
    l=bpy.data.lights.new('Sun','SUN'); l.energy=3.6; l.angle=.02; l.color=(1,.93,.82); o=bpy.data.objects.new('Sun',l); o.rotation_euler=(math.radians(48),0,math.radians(-62)); C.objects.link(o)
    w=bpy.data.worlds.new('Sky'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.42,.55,.72,1); w.node_tree.nodes['Background'].inputs[1].default_value=.75
    cam=bpy.data.objects.new('Cam',bpy.data.cameras.new('Cam')); C.objects.link(cam); sc.camera=cam; cam.data.lens=50; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
def shot(path,loc,dist,rot,size=(900,600),samples=20):
    sc=bpy.context.scene; r=sc.render; cam=sc.camera; q=Euler([math.radians(a) for a in rot]).to_quaternion(); cam.rotation_mode='QUATERNION'; cam.rotation_quaternion=q; cam.location=Vector(loc)+q@Vector((0,0,dist))
    r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=samples; sc.cycles.use_denoising=True; sc.cycles.max_bounces=4; r.resolution_x,r.resolution_y=size; r.resolution_percentage=100; r.image_settings.file_format='JPEG'; r.image_settings.quality=92; r.filepath=path; bpy.ops.render.render(write_still=True)
