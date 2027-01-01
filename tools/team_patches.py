#!/usr/bin/env python3
"""Where the team-colour rectangles sit on the sides of the painted units, in model units (x forward, y up, z side): python3 tools/team_patches.py"""
import re, json, io, base64, glob, pathlib, numpy as np
from PIL import Image
from scipy import ndimage
R=pathlib.Path(__file__).resolve().parents[1]/'src/game'
def patches(D,side=1):
    im=np.asarray(Image.open(io.BytesIO(base64.b64decode(D['mask'].split(',')[1]))).convert('L')).astype(float)/255; H,W=im.shape; out=[]
    for part,k in ((0,'body'),(1,'tur')):
        p=np.array(D[k]['p'],float).reshape(-1,3,3); u=np.array(D[k]['u'],float).reshape(-1,3,2)
        if part==1: p=p+np.array(D['tp'])
        n=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; pts=[]
        for t in range(len(p)):
            if n[t,2]*side<.5: continue
            q=np.stack([u[t,:,0]*W,(1-u[t,:,1])*H],1); x0,y0=np.floor(q.min(0)).astype(int); x1,y1=np.ceil(q.max(0)).astype(int); d=(q[1,0]-q[0,0])*(q[2,1]-q[0,1])-(q[2,0]-q[0,0])*(q[1,1]-q[0,1])
            if abs(d)<1e-6: continue
            X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5); a=((X-q[0,0])*(q[2,1]-q[0,1])-(q[2,0]-q[0,0])*(Y-q[0,1]))/d; b=((q[1,0]-q[0,0])*(Y-q[0,1])-(X-q[0,0])*(q[1,1]-q[0,1]))/d; ok=(a>=-.01)&(b>=-.01)&(a+b<=1.01)
            ok&=im[np.clip(Y.astype(int),0,H-1),np.clip(X.astype(int),0,W-1)]>.5
            pts+=[p[t,0]+a_*(p[t,1]-p[t,0])+b_*(p[t,2]-p[t,0]) for a_,b_ in zip(a[ok],b[ok])]
        if not pts: continue
        P=np.array(pts); S=.35; I=np.floor((P[:,:2]-P[:,:2].min(0))/S).astype(int); G=np.zeros(I.max(0)+1,bool); G[I[:,0],I[:,1]]=1; L,m=ndimage.label(ndimage.binary_closing(np.pad(G,2),np.ones((3,3)))[2:-2,2:-2],np.ones((3,3)))
        for i in range(1,m+1):
            s=P[L[I[:,0],I[:,1]]==i]
            if len(s)<6: continue
            a,b=s.min(0),s.max(0); w,h=b[0]-a[0],b[1]-a[1]
            if w*h>1.2: out.append([part,*[round(float(v),1) for v in (a[0],b[0],a[1],b[1],s[:,2].mean())]])
    return out
if __name__=='__main__':
    for f in sorted(R.glob('16d-*-data.js')):
        m=re.search(r'=(\{.*\});?\s*$',f.read_text(),re.S); D=json.loads(m[1]); print(f.name[4:-8]); [print('   part',q[0],'x',q[1:3],'y',q[3:5],'z',q[5],' size %.1f x %.1f'%(q[2]-q[1],q[4]-q[3])) for q in patches(D)]
