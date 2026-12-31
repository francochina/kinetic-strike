"""Amphibious carrier, light game version (half modelled, other half mirrored): python3 models/aav/light.py, then
python3 tools/pack_unit.py models/aav/unit.json"""
import sys, os, json, math; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import numpy as np
from PIL import Image
from shape import *
S=4.5455; TMP='/tmp/aavbake'; os.makedirs(TMP,exist_ok=True); parts={}
def poly(part,pts,ref):
    """one flat face; turned so that it looks away from ref"""
    q=[np.array(p,float) for p in pts]; n=np.zeros(3)
    for i in range(len(q)): n+=np.cross(q[i],q[(i+1)%len(q)])
    if n.dot(sum(q)/len(q)-np.array(ref,float))<0: q=q[::-1]
    parts.setdefault(part,[]).append([tuple(p) for p in q])
def bar(part,pts,z0,z1,inner=True):
    c=np.mean(pts,0); r=(c[0],c[1],(z0+z1)/2)
    for z in((z0,z1) if inner else (z1,)): poly(part,[(x,y,z) for x,y in pts],r)
    for i in range(len(pts)): a,b=pts[i],pts[(i+1)%len(pts)]; poly(part,[(*a,z0),(*b,z0),(*b,z1),(*a,z1)],(*((np.array(a)+b)/2-(((np.array(a)+b)/2-c)*0+np.array([b[1]-a[1],-(b[0]-a[0])])*SG(pts)*.01)),(z0+z1)/2))
def SG(p): return 1 if sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p)))>0 else -1
def loft(part,rings,cap=(1,1)):
    for (xa,A),(xb,B) in zip(rings,rings[1:]):
        for i in range(len(A)-1): poly(part,[(xa,A[i][1],A[i][0]),(xa,A[i+1][1],A[i+1][0]),(xb,B[i+1][1],B[i+1][0]),(xb,B[i][1],B[i][0])],((xa+xb)/2,8.0 if xa<20 else 9.8,0))
    for k,(x,A) in((0,rings[0]),(1,rings[-1])):
        if cap[k]: poly(part,[(x,y,z) for z,y in A],(0,8,0))
loft('hull',[(21.0,[(0,9.3),(5.5,9.3),(6.1,9.8),(5.6,10.5),(0,10.5)]),(12.4,[(0,2.9),(3.2,3.4),(7.0,8.5),(6.2,12.1),(0,12.1)]),(7.6,[(0,2.7),(3.4,4.2),(7.05,8.4),(6.0,13.0),(0,13.0)]),(-16.8,[(0,2.7),(3.4,4.2),(7.05,8.4),(5.9,13.2),(0,13.2)]),(-20.0,[(0,4.6),(3.2,5.4),(6.8,8.6),(5.8,12.7),(0,12.7)])])
def bx4(part,x0,x1,y0,y1,z0,z1,skip=''):
    c=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)
    for k,q in dict(t=[(x0,y1,z0),(x1,y1,z0),(x1,y1,z1),(x0,y1,z1)],b=[(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)],f=[(x1,y0,z0),(x1,y1,z0),(x1,y1,z1),(x1,y0,z1)],r=[(x0,y0,z0),(x0,y1,z0),(x0,y1,z1),(x0,y0,z1)],o=[(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],i=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0)]).items():
        if k not in skip: poly(part,q,c)
bx4('hull',-7.5,-5.95,13.1,16.6,1.5,2.3,'tb'); bx4('hull',-7.45,-6.05,16.5,17.1,0,2.6,'i')
bx4('hull',-16.9,-9.0,13.1,14.6,3.45,5.5,'bi')
# propeller ring: short tube with a dark disc
N=8; px,py,pz=-19.1,5.0,5.0; cs=lambda k,r:(py+r*math.sin((k+.5)*math.tau/N),pz+r*math.cos((k+.5)*math.tau/N))
for k in range(N): a,b=cs(k,1.86),cs(k+1,1.86); poly('hull',[(px-.75,*a),(px+.75,*a),(px+.75,*b),(px-.75,*b)],(px,py,pz))
poly('hull',[(px-.3,*cs(k,1.8)) for k in range(N)],(px+5,py,pz))
# wave board, hinged at the very front
VH=(20.9,10.55); vf=lambda x:10.5+(21.0-x)*(1.62/8.6)
bar('rip',[(12.9,vf(12.9)+.12),(20.9,vf(20.9)+.12),(20.9,vf(20.9)+.72),(12.9,vf(12.9)+.72)],0,5.3,False)
# gun station
TP=(0,13.1,0)
for a in(((-1.6,13.2),(1.5,13.2),(.9,15.6),(-1.2,15.6)),): bar('tur',a,0,1.15,False)
bx4('tur',-1.8,2.2,15.4,16.8,0,.8,'i'); bx4('tur',-1.2,1.1,15.2,16.9,.8,2.15,'i')
for k in range(4):
    a,b=[(-math.pi/2+(k+e)*math.pi/4) for e in(0,1)]; y0,z0,y1,z1=[f(q)*.62 for q in(a,b) for f in(math.sin,math.cos)]
    poly('tur',[(2.1,16.2+y0,z0),(9.2,16.2+y0,z0),(9.2,16.2+y1,z1),(2.1,16.2+y1,z1)],(5,16.2,0))
poly('tur',[(9.2,16.2+math.sin(-math.pi/2+k*math.pi/4)*.62,math.cos(-math.pi/2+k*math.pi/4)*.62) for k in range(5)],(0,16.2,0))
# one wheel
NW=10; wz0,wz1=4.35,6.85; w=lambda k,r=WR+.12:(WX[1]+r*math.cos(k*math.tau/NW),WR+r*math.sin(k*math.tau/NW))
for k in range(NW): a,b=w(k),w(k+1); poly('wheel',[(*a,wz0),(*b,wz0),(*b,wz1),(*a,wz1)],(WX[1],WR,(wz0+wz1)/2))
poly('wheel',[(*w(k),wz1) for k in range(NW)],(WX[1],WR,5))
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); build(); sc=bpy.context.scene
    for m in bpy.data.materials:
        for n in m.node_tree.nodes:
            if n.type=='BSDF_PRINCIPLED': n.inputs['Metallic'].default_value=0; n.inputs['Emission Strength'].default_value=0
    names=list(parts); fl=[(k,q) for k in names for q in parts[k]]; L=bpy.data.collections.new('LIGHT'); sc.collection.children.link(L); vs=[];fs=[]
    for k,q in fl: fs.append(list(range(len(vs),len(vs)+len(q)))); vs+=[G(p) for p in q]
    me=bpy.data.meshes.new('all'); me.from_pydata(vs,[],fs); lo=bpy.data.objects.new('all',me); L.objects.link(lo); me.validate()
    # joined edges give larger pieces in the picture
    at=me.attributes.new('part','INT','FACE'); [setattr(at.data[i],'value',names.index(k)) for i,(k,q) in enumerate(fl)]
    bpy.context.view_layer.objects.active=lo; lo.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.002); bpy.ops.uv.smart_project(angle_limit=math.radians(50),island_margin=.006,area_weight=.0,scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT'); lo.select_set(False)
    me=lo.data; pid=[d.value for d in me.attributes['part'].data]; me.calc_loop_triangles(); uv=me.uv_layers.active.data; geo={k:{'p':[],'u':[]} for k in names}
    for t in me.loop_triangles:
        g=geo[names[pid[t.polygon_index]]]; pp=[me.vertices[i].co for i in t.vertices]; uu=[uv[i].uv for i in t.loops]
        for sd in((1,) if names[pid[t.polygon_index]]=='wheel' else (1,-1)):
            for k in((0,1,2) if sd>0 else (0,2,1)): g['p']+=[round(pp[k].x,4),round(pp[k].z,4),round(-pp[k].y*sd,4)]; g['u']+=[round(uu[k].x,4),round(uu[k].y,4)]
    json.dump(geo,open(TMP+'/geo.json','w')); print({k:len(v['p'])//9 for k,v in geo.items()})
    # bake each group on its own copy, so parts in front of others don't throw their paint on them
    im={k:bpy.data.images.new(k,1024,1024) for k in('col','ao')}; bm=bpy.data.materials.new('bake'); bm.use_nodes=True; tx=bm.node_tree.nodes.new('ShaderNodeTexImage'); bm.node_tree.nodes.active=tx
    w=bpy.data.worlds.new('W'); sc.world=w; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.render.bake.use_selected_to_active=True; sc.render.bake.margin=0; sc.render.bake.use_clear=False
    src=[o for o in bpy.data.objects if o.type=='MESH' and o is not lo]; bpy.context.view_layer.update(); top=lambda o:(o.parent.name if o.parent else '')
    def sel(o,part):
        n=o.name.split('.')[0]; p=top(o)
        return {'hull':p=='Body' and n not in('blade','prophub','ant','antb','beac','tow'),'tur':p=='Turret','rip':p=='Vane','wheel':p=='Wheels' and n not in('strut','axle') and abs(o.location.x/.22-WX[1])<3.7 and o.location.y<0}[part]
    acc={}
    for part,ext in(('hull',.13),('tur',.09),('rip',.07),('wheel',.09)):
        for o in src: o.hide_render=not sel(o,part); o.select_set(False)
        o2=lo.copy(); o2.data=lo.data.copy(); o2.hide_render=False; L.objects.link(o2); b=bmesh.new(); b.from_mesh(o2.data); la=b.faces.layers.int['part']; bmesh.ops.delete(b,geom=[f for f in b.faces if names[f[la]]!=part],context='FACES'); b.to_mesh(o2.data); o2.data.materials.clear(); o2.data.materials.append(bm); lo.hide_render=True
        for o in src:
            if sel(o,part): o.select_set(True)
        o2.select_set(True); bpy.context.view_layer.objects.active=o2
        for k,ty,sp in(('col','DIFFUSE',4),('ao','AO',32)):
            tx.image=im[k]; im[k].generated_color=(0,0,0,0) ; im[k].pixels.foreach_set(np.zeros(1024*1024*4,np.float32)); sc.cycles.samples=sp
            bpy.ops.object.bake(type=ty,pass_filter={'COLOR'} if ty=='DIFFUSE' else set(),use_selected_to_active=True,cage_extrusion=ext,max_ray_distance=ext*2.6,margin=0,use_clear=False)
            a=np.zeros(1024*1024*4,np.float32); im[k].pixels.foreach_get(a); acc.setdefault(k,[]).append(a.reshape(1024,1024,4)[::-1].copy())
        bpy.data.objects.remove(o2); print(part,'baked',float((acc['col'][-1][...,3]>.5).mean()),flush=True)
    np.savez_compressed(TMP+'/bake.npz',**{k:np.stack(v) for k,v in acc.items()})
    # ---- one picture: shading over colour, holes filled, team areas grey + mask
    from PIL import ImageFilter
    from scipy import ndimage
    C=np.stack(acc['col']); AO=np.stack(acc['ao']); ok=C[...,3]>.5; col=np.zeros((1024,1024,3)); ao=np.ones((1024,1024)); have=np.zeros((1024,1024),bool)
    for i in range(len(C)): m=ok[i]&~have; col[m]=C[i][m][:,:3]; ao[m]=AO[i][m][:,0]; have|=m
    R,G_,B=col[...,0],col[...,1],col[...,2]; tm=(B>R*1.5)&(B>G_*1.15)&(B>.33)&have; lum=R*.3+G_*.55+B*.15
    for k in range(3): col[...,k]=np.where(tm,np.clip(lum*1.25,.42,.85),col[...,k])
    o=np.clip(col*(.42+.58*np.clip(ao,0,1)**.8)[...,None]*1.12,0,1); ix=ndimage.distance_transform_edt(~have,return_distances=False,return_indices=True); o=o[ix[0],ix[1]]; tm=tm[ix[0],ix[1]]
    Image.fromarray((o*255).astype('uint8')).resize((512,512),Image.LANCZOS).save(HERE+'/col.png'); Image.fromarray((tm*255).astype('uint8')).resize((512,512),Image.LANCZOS).save(HERE+'/mask.png'); print('filled',have.mean(),'team',tm.mean())
    # the board shows the same ribbed side when it is open: its underside gets the picture of the top
    rp,ru=geo['rip']['p'],geo['rip']['u']; tr=[(np.array(rp[i*9:i*9+9]).reshape(3,3),i) for i in range(len(rp)//9)]; on=lambda q,h:np.abs(q[:,1]-np.array([(vf(x/.22)+h)*.22 for x in q[:,0]])).max()<.01
    A_=np.array([[v[0],abs(v[2]),1] for q,i in tr if on(q,.72) for v in q]); B_=np.array([ru[i*6+k*2:i*6+k*2+2] for q,i in tr if on(q,.72) for k in range(3)]); M_=np.linalg.lstsq(A_,B_,rcond=None)[0]; nb=0
    for q,i in tr:
        if on(q,.12): nb+=1; ru[i*6:i*6+6]=[round(float(x),4) for v in q for x in np.array([v[0],abs(v[2]),1])@M_]
    print('underside of the board:',nb,'triangles')
    gp=lambda k,off=(0,0,0):[round(v-off[i%3]*.22,4) for i,v in enumerate(geo[k]['p'])]
    json.dump({'hull':geo['hull'],'turret':{'p':gp('tur',TP),'u':geo['tur']['u']},'ripper':geo['rip'],'wheel':geo['wheel']},open(HERE+'/geometry.json','w'),separators=(',',':'))
    json.dump({'const':'AVV','out':'src/game/16d-aav-data.js','note':'Amphibious carrier in the style of the ACV 1.1 (type aav): shape and picture','s':S,'tp':[round(v*.22,3) for v in TP],'wheels':[[round(x*.22,3),round(WR*.22,3)] for x in WX],'wheel3d':[round(WX[1]*.22,3),round(WR*.22,3)],'wr':round(WR*.22,3),'lk':.155,'hw':round(5.6*.22,3),'zi':98,'zo':99,'outline':[[0,0],[1,0],[0,1]],'gun':[2.0*.22,round(3.1*.22,3)],'paint':.72,'gpaint':.6,'slide':.5,'rip':[round(VH[0]*.22,3),round(VH[1]*.22,3)],'tnt':.5,'vane':1},open(HERE+'/unit.json','w'),indent=1)
