"""Bridge Layer, light game version: shape, picture and geometry.json/col.png/mask.png. python3 models/bridge-layer/light.py
Only one half (z > 0) is modelled and painted; the other half is its mirror image with the same part of the picture."""
import sys, os, json, math; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import numpy as np
from PIL import Image
from shape import *
import shape
S=4.5455; TMP='/tmp/mbrbake'; os.makedirs(TMP,exist_ok=True)
def hull2(P):
    P=sorted(set(P)); cr=lambda o,a,b:(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
    def h(Q):
        r=[]
        for p in Q:
            while len(r)>1 and cr(r[-2],r[-1],p)<=1e-9: r.pop()
            r.append(p)
        return r
    return h(P)[:-1]+h(P[::-1])[:-1]
CI=[(16.4,3.7,1.95),(-20.2,3.8,2.0),(-16.6,2.25,1.95),(13.4,2.25,1.95)]
O=hull2([(round(x+(r+.45)*math.cos(math.radians(a)),3),round(max(.05,y+(r+.45)*math.sin(math.radians(a))),3)) for x,y,r in CI for a in range(0,360,45)])
ZI,ZO=6.4,11.0
parts={}
def poly(part,pts,ref):
    """one flat face; turned so that it looks away from ref"""
    q=[np.array(p,float) for p in pts]; n=np.zeros(3)
    for i in range(len(q)): n+=np.cross(q[i],q[(i+1)%len(q)])
    if n.dot(sum(q)/len(q)-np.array(ref,float))<0: q=q[::-1]
    parts.setdefault(part,[]).append([tuple(p) for p in q])
def loft(part,rings,cap=(1,1)):
    for (xa,A),(xb,B) in zip(rings,rings[1:]):
        for i in range(len(A)-1): poly(part,[(xa,A[i][1],A[i][0]),(xa,A[i+1][1],A[i+1][0]),(xb,B[i+1][1],B[i+1][0]),(xb,B[i][1],B[i][0])],((xa+xb)/2,4.5,0))
    for k,(x,A) in((0,rings[0]),(1,rings[-1])):
        if cap[k]: poly(part,[(x,y,z) for z,y in A]+[(x,A[0][1],0)],(0,4,0))
def bar(part,pts,z0,z1,inner=True):
    c=np.mean(pts,0); r=(c[0],c[1],(z0+z1)/2)
    for z in((z0,z1) if inner else (z1,)): poly(part,[(x,y,z) for x,y in pts],r)
    for i in range(len(pts)): a,b=pts[i],pts[(i+1)%len(pts)]; poly(part,[(*a,z0),(*b,z0),(*b,z1),(*a,z1)],(*((np.array(a)+b)/2-(((np.array(a)+b)/2-c)*0+np.array([b[1]-a[1],-(b[0]-a[0])])*SG(pts)*.01)),(z0+z1)/2))
def SG(p): return 1 if sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p)))>0 else -1
# hull: side wall above the tracks, shoulder, deck, long nose
loft('hull',[(25.0,[(6.0,2.9),(8.8,3.6),(7.4,4.15),(0,4.15)]),(18.0,[(6.1,2.0),(12.1,5.3),(9.8,6.95),(0,6.95)]),(10.0,[(6.1,1.8),(12.3,6.1),(10.3,8.25),(0,8.25)]),(-18.0,[(6.1,1.8),(12.3,6.35),(10.3,8.45),(0,8.45)]),(-23.6,[(6.1,2.4),(11.6,6.4),(9.4,8.0),(0,8.0)]),(-25.2,[(5.6,4.6),(10.0,6.2),(8.8,7.0),(0,7.0)])])
sk=[(-22.0,3.7),(-21.0,2.95),(15.2,2.95),(19.8,4.9),(17.6,6.05),(-20.4,6.55)]; c=(-1,4.7); inn=[(c[0]+(x-c[0])*.985,c[1]+(y-c[1])*.70) for x,y in sk]
poly('hull',[(x,y,12.75) for x,y in inn],(0,4,0))
for i in range(6): a,b,p,q=sk[i],sk[(i+1)%6],inn[(i+1)%6],inn[i]; poly('hull',[(*a,11.2),(*b,11.2),(*p,12.75),(*q,12.75)],(c[0],c[1],8))
loft('hull',[(22.6,[(6.5,4.7),(5.9,5.03),(0,5.03)]),(15.4,[(8.9,7.1),(7.0,10.33),(0,10.33)]),(12.0,[(8.9,7.9),(7.0,10.63),(0,10.63)]),(10.6,[(8.7,8.0),(7.4,9.0),(0,9.0)])],(0,1))
bar('tur',[(-19.3,8.3),(-16.6,7.45),(6.3,9.1),(9.4,11.1),(8.4,12.3),(5.0,11.0),(-18.4,9.5)],10.4,11.5)
bar('rip',[(17.7,5.0),(18.8,6.35),(24.1,3.85),(27.3,.5),(25.0,.35),(22.6,2.7)],10.6,12.1)
poly('caps',[(x,y,ZO) for x,y in O],(0,3,0))
X0,X1,PH,Y3=-30.0,11.0,1.08,8.55+3*1.2
bar('sec',[(X0+1.6,Y3),(X1-1.6,Y3),(X1,Y3+PH*.55),(X1-.6,Y3+PH+.12),(X0+.6,Y3+PH+.12),(X0,Y3+PH*.55)],2.6,10.05)
for x in(-24,-9.5,5):
    for y,r in((Y3+PH*.82,0),(Y3+PH*.2,99)): poly('sec',[(x-.8,y,0),(x+.8,y,0),(x+.8,y,2.6),(x-.8,y,2.6)],(x,r,0))
    for d in(-.8,.8): poly('sec',[(x+d,Y3+PH*.2,0),(x+d,Y3+PH*.2,2.6),(x+d,Y3+PH*.82,2.6),(x+d,Y3+PH*.82,0)],(x,Y3+.5,1))
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); build(); shape.claws(0); sc=bpy.context.scene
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
        for sd in(1,-1):
            for k in((0,1,2) if sd>0 else (0,2,1)): g['p']+=[round(pp[k].x,4),round(pp[k].z,4),round(-pp[k].y*sd,4)]; g['u']+=[round(uu[k].x,4),round(uu[k].y,4)]
    json.dump(geo,open(TMP+'/geo.json','w')); print({k:len(v['p'])//9 for k,v in geo.items()})
    # bake each group on its own copy, so parts in front of others don't throw their paint on them
    im={k:bpy.data.images.new(k,1024,1024) for k in('col','ao')}; bm=bpy.data.materials.new('bake'); bm.use_nodes=True; tx=bm.node_tree.nodes.new('ShaderNodeTexImage'); bm.node_tree.nodes.active=tx
    w=bpy.data.worlds.new('W'); sc.world=w; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.render.bake.use_selected_to_active=True; sc.render.bake.margin=0; sc.render.bake.use_clear=False
    src=[o for o in bpy.data.objects if o.type=='MESH' and o is not lo]; top=lambda o:(o.parent.name if o.parent else '')
    def sel(o,part):
        n=o.name.split('.')[0]; p=top(o)
        return {'hull':p=='Body','tur':p=='Arms','rip':p=='Claws','caps':p=='Tracks','sec':p=='Bridge' and n.endswith('3') and not n.startswith('hinge')}[part]
    acc={}
    for part,ext in(('hull',.12),('tur',.06),('rip',.06),('caps',.1),('sec',.06)):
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
    # both faces of a section show the deck: folded sections lie upside down
    sp,su=geo['sec']['p'],geo['sec']['u']; tri=[(np.array(sp[i*9:i*9+9]).reshape(3,3),i) for i in range(len(sp)//9)]; yy=lambda q,y:np.abs(q[:,1]-y*.22).max()<.01 and np.abs(q[:,2]).min()>2.5*.22
    tq=[(q,i) for q,i in tri if yy(q,Y3+PH+.12)]; A=np.array([[a[0],abs(a[2]),1] for q,i in tq for a in q]); Bv=np.array([su[i*6+k*2:i*6+k*2+2] for q,i in tq for k in range(3)]); M_=np.linalg.lstsq(A,Bv,rcond=None)[0]; nb=0
    for q,i in tri:
        if yy(q,Y3): nb+=1; su[i*6:i*6+6]=[round(float(v),4) for a in q for v in np.array([X0*.22+(a[0]-X0*.22-1.6*.22)*(41-1.2)/(41-3.2)+.6*.22,abs(a[2]),1])@M_]
    print('deck copied to',nb,'triangles below')
    # ---- geometry for tools/pack_unit.py: arms and claws round their pins, the track band, the bridge section round its middle
    OM=[[round(x*.22,3),round(y*.22,3)] for x,y in O]; TP=[-18.2*.22,8.5*.22,0]; hull=geo['hull']; zi,zo=ZI*.22,ZO*.22
    for a in'pu': hull[a]+=geo['caps'][a]
    for s in(1,-1):
        for i in range(len(OM)):
            a,b=OM[i],OM[(i+1)%len(OM)]; q=[(*a,s*zi),(*a,s*zo),(*b,s*zo),(*b,s*zi)]; n=np.cross(np.subtract(q[1],q[0]),np.subtract(q[2],q[0]))
            if n[0]*(b[1]-a[1])-n[1]*(b[0]-a[0])<0: q=q[::-1]
            for t3 in((0,1,2),(0,2,3)):
                for k in t3: hull['p']+=[round(v,4) for v in q[k]]; hull['u']+=[0,0]
    geo['tur']['p']=[round(v-TP[i%3],4) for i,v in enumerate(geo['tur']['p'])]; sm=[X0*.22,(Y3+PH/2)*.22,0]
    json.dump({'hull':hull,'turret':geo['tur'],'ripper':geo['rip'],'sec':{'p':[round(v-sm[i%3],4) for i,v in enumerate(geo['sec']['p'])],'u':geo['sec']['u']}},open(HERE+'/geometry.json','w'),separators=(',',':'))
    json.dump({'const':'BLV','out':'src/game/16d-bridge-layer-data.js','note':'Bridge Layer (type mbr): shape and picture','s':S,'tp':[round(v,3) for v in TP],'wheels':[[round(x*.22,3),round(y*.22,3)] for x,y in [(16.4,3.7),(-20.2,3.8)]+[(-16.6+k*5.0,2.25) for k in range(7)]],'wr':.375,'lk':.275,'hw':round(8.7*.22,3),'zi':round(zi,4),'zo':round(zo,4),'outline':OM,'gun':[99,0],'paint':1,'gpaint':1,'slide':0,'rip':[round(18.6*.22,3),round(5.5*.22,3)],'tnt':.45},open(HERE+'/unit.json','w'),indent=1)
