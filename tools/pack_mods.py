#!/usr/bin/env python3
"""APC add-ons (one per kind of soldier inside): models/apc-mods/geometry.json + col.png -> src/game/16d-apc-mods.js.
geometry.json: {NAME_X: {p,u}} in metres. X = h: fixed to the hull, vehicle coordinates (x forward, y up, z side); w: weapon that rises through
the roof door, measured from the middle of the door, turns towards its target; a: welding arm part, measured from its joint; d: one door leaf; s: moving part from its own turning point."""
import json, io, base64, pathlib
from PIL import Image, ImageDraw
root = pathlib.Path(__file__).resolve().parent.parent; d = root/'models/apc-mods'; g = json.loads((d/'geometry.json').read_text()); S = json.loads((root/'models/apc/unit.json').read_text())['s']
im = Image.open(d/'col.png').convert('RGB'); mk = Image.new('L', im.size, 0); w_ = im.width; u_ = g['snp_w']['u'][-24*6:]   # the sniper's leaf net: darker
for i in range(0, len(u_), 6): ImageDraw.Draw(mk).polygon([(u_[i+k]*w_, (1-u_[i+k+1])*w_) for k in (0, 2, 4)], fill=255, outline=255)
im = Image.composite(Image.eval(im, lambda v: int(v*.42)), im, mk); b = io.BytesIO(); im.save(b, 'WEBP', quality=86, method=6)
# where the shots leave (metres, from the weapon's own turning point), used in turn
MZ = {'rifle': [[1.36, .18, 0]], 'atgm': [[.92, 1.5, .44], [.92, 1.5, -.44]], 'stinger': [[.92, 1.5, .44], [.92, 1.5, -.44]], 'mor': [[.5, 1.15, 0]], 'fpv': [[.4, .9, 0], [-.4, .9, 0]], 'snp': [[2.45, .57, 0]], 'sf': [[1.95, .62, 0]], 'cyb': [[1.94, .58, .33], [1.94, .58, -.33]]}
GUNS = [[1.16, 1.93, 1.72], [-1.10, 1.93, 1.72], [1.16, 1.93, -1.72], [-1.10, 1.93, -1.72]]     # side guns: right front, right back, left front, left back
DOOR = [-2.2, 2.34]
o = {}
for k, q in g.items():
    n, w = k.rsplit('_', 1); o[n] = dict(w=int(w == 'w'), p=[round(v*S, 2) for v in q['p']], u=q['u']); print(n, len(q['p'])//9, end='  ')
(root/'src/game/16d-apc-mods.js').write_text('/* ---------- APC add-ons, one per kind of soldier inside ----------\n   Written by tools/pack_mods.py from models/apc-mods/; don\'t edit by hand. w = rises through the roof door and turns, p = corners,\n   u = place in the picture, mz = where the shots leave, guns = the side guns, door = middle of the roof door */\nconst APM='+json.dumps(dict(s=S, door=[round(c*S, 2) for c in DOOR], guns=[[round(c*S, 2) for c in m] for m in GUNS], mz={k: [[round(c*S, 2) for c in m] for m in v] for k, v in MZ.items()}, parts=o, col='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()), separators=(',', ':'))+';\n')
print('| picture', len(b.getvalue())//1024, 'KB')
