#!/usr/bin/env python3
"""APC add-ons (one per kind of soldier inside): models/apc-mods/geometry.json + col.png -> src/game/16d-apc-mods.js.
geometry.json: {NAME_h or NAME_t: {p,u}} in metres, vehicle coordinates (x forward, y up, z side); _t parts turn with the turret."""
import json, io, base64, pathlib
from PIL import Image, ImageDraw
root = pathlib.Path(__file__).resolve().parent.parent; d = root/'models/apc-mods'; g = json.loads((d/'geometry.json').read_text()); V = json.loads((root/'models/apc/unit.json').read_text())
im = Image.open(d/'col.png').convert('RGB'); mk = Image.new('L', im.size, 0); w_ = im.width; u_ = g['snp_t']['u'][-24*6:]   # the sniper's leaf net: darker
for i in range(0, len(u_), 6): ImageDraw.Draw(mk).polygon([(u_[i+k]*w_, (1-u_[i+k+1])*w_) for k in (0, 2, 4)], fill=255, outline=255)
im = Image.composite(Image.eval(im, lambda v: int(v*.5)), im, mk); S = V['s']; T = V['tp']; b = io.BytesIO(); im.save(b, 'WEBP', quality=86, method=6)
# where the shots leave (metres; turret parts from the turret's pivot), used in turn
MZ = {'rifle': [[2.2, 2.04, 1.58], [2.2, 2.04, -1.58], [-.1, 2.04, 1.58], [-.1, 2.04, -1.58]], 'atgm': [[.42, .46, 1.03], [.42, .46, -1.03]], 'stinger': [[-2.36, 3.27, .86]], 'mor': [[-3.04, 3.42, 0]],
      'fpv': [[-3.05, 2.8, -.88]], 'snp': [[1.77, .91, 0]], 'sf': [[2.9, 2.47, -.82]], 'cyb': [[2.2, .41, .5], [2.2, .41, -.5]]}
# enlarged so they can be told apart from playing distance: factor and the points they grow from (the nearest one counts)
BIG = {'rifle': (1.4, [[x, 2.0, z] for x in (-1.1, 1.16) for z in (-1.43, 1.43)]), 'mor': (1.4, [[-3.4, 2.34, 0]]), 'snp': (1.25, [[-1.4, 2.94, 0]]), 'fpv': (1.12, [[-3.05, 2.34, -.88]]), 'sf': (1.2, [[1.95, 2.18, -.8], [1.95, 2.18, .8]])}
def grow(name, p, off=(0, 0, 0)):
    if name not in BIG: return p
    f, C = BIG[name]; r = []
    for i in range(0, len(p), 3):
        q = [p[i+k]+off[k] for k in range(3)]; c = min(C, key=lambda c: abs(c[0]-q[0])*(name == 'rifle' and .6 or 1)+2*abs(c[2]-q[2])); r += [c[k]+(q[k]-c[k])*f-off[k] for k in range(3)]
    return r
o = {}; n = 0
for k, q in g.items():
    name, w = k.rsplit('_', 1); off = T if w == 't' else [0, 0, 0]; q['p'] = grow(name, q['p']); mz = [grow(name, m, off) for m in MZ.get(name, [])]
    o[name] = dict(t=int(w == 't'), p=[round((v-off[i % 3])*S, 2) for i, v in enumerate(q['p'])], u=q['u'], mz=[[round(c*S, 2) for c in m] for m in mz]); n += 1; print(name, len(q['p'])//9, end='  ')
(root/'src/game/16d-apc-mods.js').write_text('/* ---------- APC add-ons, one per kind of soldier inside ----------\n   Written by tools/pack_mods.py from models/apc-mods/; don\'t edit by hand. t = turns with the turret, p = corners, u = place in the picture,\n   mz = where the shots leave */\nconst APM='+json.dumps(dict(parts=o, col='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()), separators=(',', ':'))+';\n')
print('| picture', len(b.getvalue())//1024, 'KB')
