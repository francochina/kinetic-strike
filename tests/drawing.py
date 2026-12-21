#!/usr/bin/env python3
"""Three-view drawing sheets (top / side / front, orthographic, black outlines on white) for marking up model changes.

  python3 tests/drawing.py TYPE "Title" OUTFILE.png
"""
import sys, io, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from ks import page
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont

import os
VW, VH, PPU = 2400, 2000, int(os.environ.get("PPU", "22"))   # viewport px, pixels per model unit (PPU env to zoom)
JS = """([t,view,PPU,extra])=>{const iv=__iv,T3=iv.T3,REN=iv.REN,X=iv.X,o=X.PARTS(t,0),S=new T3.Scene();
 const add=(list,pos)=>{if(!list)return;const G=X.build(list);for(const k of['lit','glow','blur']){const geo=G[k];if(!geo)continue;const ca=geo.attributes.color;if(ca){const a=ca.array;for(let i=0;i<a.length;i+=3){const L=.3*a[i]+.59*a[i+1]+.11*a[i+2],v=L<.012?.08:.88;a[i]=a[i+1]=a[i+2]=v}}
  const m=new T3.Mesh(geo,k==='lit'?new T3.MeshLambertMaterial({color:0xffffff,vertexColors:true,flatShading:true}):new T3.MeshBasicMaterial({color:k==='blur'?0xb8c0c8:0xe2e5e8,transparent:k==='blur',opacity:.35,side:T3.DoubleSide}));
  if(pos)m.position.set(...pos);S.add(m);if(k!=='blur'){const e=new T3.LineSegments(new T3.EdgesGeometry(geo,22),new T3.LineBasicMaterial({color:0x111111}));if(pos)e.position.set(...pos);S.add(e)}}};
 add(o.body);add(o.tur,o.tp);add(o.rot,o.rp);
 if(extra){const q=X.PARTS(extra[0],0),off=extra[1],sh=(p)=>p?[p[0]+off[0],p[1]+off[1],p[2]+off[2]]:off;add(q.body,off);add(q.tur,sh(q.tp));}
 S.add(new T3.AmbientLight(0xffffff,1.1));const L=new T3.DirectionalLight(0xffffff,1.6);L.position.set(1,2,1.4);S.add(L);
 const bb=new T3.Box3().setFromObject(S),c=bb.getCenter(new T3.Vector3()),W=REN.domElement.width,H=REN.domElement.height,hw=W/2/PPU,hh=H/2/PPU;
 const cam=new T3.OrthographicCamera(-hw,hw,hh,-hh,.1,1000);
 if(view==='top'){cam.position.set(c.x,c.y+300,c.z);cam.up.set(0,0,-1);cam.lookAt(c.x,c.y,c.z)}
 else if(view==='side'){cam.position.set(c.x,c.y,c.z+300);cam.up.set(0,1,0);cam.lookAt(c.x,c.y,c.z)}
 else{cam.position.set(c.x+300,c.y,c.z);cam.up.set(0,1,0);cam.lookAt(c.x,c.y,c.z)}
 cam.updateProjectionMatrix();const oc=REN.getClearColor(new T3.Color()),oa=REN.getClearAlpha(),sh=REN.shadowMap.enabled;REN.shadowMap.enabled=false;REN.setClearColor(0xffffff,1);const rt=new T3.WebGLRenderTarget(W,H,{samples:4});REN.setRenderTarget(rt);REN.render(S,cam);const px=new Uint8Array(W*H*4);REN.readRenderTargetPixels(rt,0,0,W,H,px);REN.setRenderTarget(null);const cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d'),id=cx.createImageData(W,H);for(let y=0;y<H;y++)id.data.set(px.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);cx.putImageData(id,0,0);
 return cv.toDataURL('image/png')}"""

def crop(im):
    g = im.convert('L').point(lambda v: 255 if v < 245 else 0); bx = g.getbbox()
    return im.crop((bx[0] - 20, bx[1] - 20, bx[2] + 20, bx[3] + 20)) if bx else im

def main(t, title, out, extra=None):
    ims = {}
    with sync_playwright() as p:
        b, pg, errs = page(p, False, (VW, VH), 1)
        pg.evaluate("()=>{document.getElementById('menu').classList.add('hide')}")
        pg.add_style_tag(content='body>*:not(canvas){display:none!important}')
        for v in ('top', 'side', 'front'):
            import base64
            u = pg.evaluate(JS, [t, v, PPU, extra])
            ims[v] = crop(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'))
        if errs: print('page errors:', *errs[:3])
        b.close()
    F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
    Fr = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', n)
    top, side, front = ims['top'], ims['side'], ims['front']
    m = 60; W = m * 3 + max(top.width, side.width) + front.width; H = m * 4 + top.height + side.height + 150
    S = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(S)
    for x in range(0, W, 25): d.line([(x, 0), (x, H)], fill=(236, 240, 244))
    for y in range(0, H, 25): d.line([(0, y), (W, y)], fill=(236, 240, 244))
    x0 = m; y0 = m + 30
    S.paste(top, (x0, y0)); d.text((x0, y0 - 34), 'TOP VIEW', font=F(24), fill=(20, 20, 20))
    y1 = y0 + top.height + m + 30; S.paste(side, (x0, y1)); d.text((x0, y1 - 34), 'SIDE VIEW (left side)', font=F(24), fill=(20, 20, 20))
    x2 = x0 + max(top.width, side.width) + m; S.paste(front, (x2, y1)); d.text((x2, y1 - 34), 'FRONT VIEW', font=F(24), fill=(20, 20, 20))
    nx = x0 + top.width + m; d.text((nx, y0 - 34), 'NOTES / CHANGES', font=F(24), fill=(20, 20, 20)); d.rectangle((nx, y0, W - m, y0 + top.height), outline=(150, 150, 150), width=2)
    # title block
    tb = (W - 900, H - 130, W - 20, H - 20); d.rectangle(tb, outline=(20, 20, 20), width=3)
    d.line([(tb[0], tb[1] + 55), (tb[2], tb[1] + 55)], fill=(20, 20, 20), width=2)
    d.text((tb[0] + 15, tb[1] + 12), title, font=F(28), fill=(20, 20, 20))
    d.text((tb[0] + 15, tb[1] + 68), 'Kinetic Strike v9.4 design review  ·  all views same scale  ·  mark changes in red', font=Fr(17), fill=(60, 60, 60))
    d.rectangle((6, 6, W - 7, H - 7), outline=(20, 20, 20), width=3)
    S.save(out); print('saved', out, S.size)

if __name__ == '__main__':
    ex = None
    if len(sys.argv) > 4:
        k, o = sys.argv[4].split('@'); ex = [k, [float(v) for v in o.split(',')]]
    main(sys.argv[1], sys.argv[2], sys.argv[3], ex)
