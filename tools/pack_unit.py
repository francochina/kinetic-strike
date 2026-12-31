#!/usr/bin/env python3
"""Turns a tracked vehicle exported from Blender into a game data file (see models/*/README.md).

  python3 tools/pack_unit.py models/NAME/unit.json

unit.json: {const, out, note, s: game units per metre, tp: turret pivot [x,y,z] in metres, wheels: [[x,y]...], wr: wheel radius,
 lk: track link length, hw: half the distance between the tracks, zi/zo: inner and outer side of the track, outline: [[x,y]...] of
 the track (a wheeled vehicle has wheel3d instead and no track), gun: [min x, axis y] of the barrel in turret metres, paint/gpaint: brightness of paint and barrel, slide: recoil, size: optional enlargement (the Merkava is 1.25; also set r in 01-unit-types.js and TRKV),
 tint: optional [r,g,b] correction of the picture}
Beside it: geometry.json {hull:{p,u}, turret:{p,u}} (metres, x forward, y up, z side; triangles), col.png and mask.png (512 px)."""
import sys, json, io, base64, math, pathlib
import numpy as np
from PIL import Image, ImageFilter
cfg = pathlib.Path(sys.argv[1]); d = cfg.parent; c = json.loads(cfg.read_text()); g = json.loads((d/'geometry.json').read_text()); Z = c.get('size', 1); S = c['s']*Z; R = lambda L: [round(v*S, 2) for v in L]
col = Image.open(d/'col.png').convert('RGB'); col = Image.fromarray(np.clip(np.asarray(col)*np.array(c.get('tint', [1, 1, 1])), 0, 255).astype('uint8')); mask = Image.open(d/'mask.png').convert('L'); C = np.asarray(col)/255; M = np.asarray(mask)/255; N = col.width
def webp(im, q): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def facecol(uv, k):
    out = []
    for i in range(0, len(uv), 6):
        t = np.array(uv[i:i+6]).reshape(3, 2); acc = []; mm = []
        for a in np.linspace(.08, .84, 7):
            for b in np.linspace(.08, max(.08, .92-a), 5):
                q = t[0]*(1-a-b)+t[1]*a+t[2]*b; x = min(N-1, max(0, int(q[0]*N))); y = min(N-1, max(0, int((1-q[1])*N))); acc.append(C[y, x]); mm.append(M[y, x])
        r = np.mean(np.array(acc)**2.2, 0)**(1/2.2)*k**(1/2.2); out.append([int(v*255) for v in r]+[1 if np.mean(mm) > .5 else 0])
    return out
O = c['outline']; cum = [0]
for i in range(len(O)): cum.append(cum[-1]+math.dist(O[i], O[(i+1) % len(O)]))
near = lambda a, b: abs(a-b) < .006; idx = lambda x, y: min(range(len(O)), key=lambda i: math.dist(O[i], (x, y)))
bp, bu, bw, tp, tu, caps = [], [], [], [], [], {1: [], -1: []}; P, U = g['hull']['p'], g['hull']['u']
for f in range(0, len(P)//9):
    v = [P[f*9+k*3:f*9+k*3+3] for k in range(3)]; w = [U[f*6+k*2:f*6+k*2+2] for k in range(3)]; s = 1 if v[0][2] > 0 else -1
    if all(near(abs(q[2]), c['zo']) or near(abs(q[2]), c['zi']) for q in v) and all(q[2]*s > 0 for q in v):
        if all(near(abs(q[2]), c['zo']) for q in v): caps[s] += list(zip(v, w))
        elif True:
            ids = [idx(q[0], q[1]) for q in v]; wrap = 0 in ids and len(O)-1 in ids
            for q, i in zip(v, ids): tp += q; tu += [0 if near(abs(q[2]), c['zi']) else 1, (cum[-1] if wrap and i == 0 else cum[i])/c['lk']]
            continue
    for q, z in zip(v, w): bp += q; bu += z; bw += [0, 0, 0]
nb = len(bp)//9
if 'wheel3d' in c:      # wheeled vehicle: one modelled wheel (geometry.json 'wheel', standing at wheel3d) copied to every place on both sides
    wx, wy = c['wheel3d']; Q, V = g['wheel']['p'], g['wheel']['u']; side = 1 if Q[2] > 0 else -1
    for s in (1, -1):
        for x, y in c['wheels']:
            for i in range(0, len(Q), 9):
                for k in ((0, 1, 2) if s == side else (0, 2, 1)):
                    q = Q[i+k*3:i+k*3+3]; bp += [q[0]-wx+x, q[1]-wy+y, q[2]*side*s]; bu += V[(i//9)*6+k*2:(i//9)*6+k*2+2]; bw += [s, round(x*S, 2), round(y*S, 2)]
for s in (() if 'wheel3d' in c else (1, -1)):       # wheels: 8-sided discs that reuse the wheels painted on the track's side
    A = np.linalg.lstsq(np.array([[q[0], q[1], 1] for q, _ in caps[s]]), np.array([w for _, w in caps[s]]), rcond=None)[0]; r = c['wr']*.92
    for x, y in c['wheels']:
        ring = [(r*math.cos(k*math.pi/4+.39), r*math.sin(k*math.pi/4+.39)) for k in range(8)]
        for k in range(1, 7):
            tri = [ring[0], ring[k], ring[k+1]]
            for a, b in (tri if s > 0 else tri[::-1]): bp += [x+a, y+b, s*(c['zo']+.025)]; bu += [round(float(e), 4) for e in np.array([x+a*.97, y+b*.97, 1])@A]; bw += [s, round(x*S, 2), round(y*S, 2)]
if 'ripper' in g:       # a part at the back that turns round the point 'rip' (the D9's ripper): w = (0, that point)
    bp += g['ripper']['p']; bu += g['ripper']['u']; bw += [0, round(c['rip'][0]*S, 2), round(c['rip'][1]*S, 2)]*(len(g['ripper']['p'])//3)
T = g['turret']['p']; gx, gy = c['gun']; gf = []
for i in range(0, len(T), 9): f = 1 if min(T[i], T[i+3], T[i+6]) > gx and all(math.hypot(T[i+k*3+1]-gy, T[i+k*3+2]) < .24 for k in range(3)) else 0; gf += [f]*3
tc = facecol(g['turret']['u'], c['paint'])
for i in range(len(tc)):
    if gf[i*3]: tc[i][:3] = [30, 31, 32]
if 'steel' in c: n, k, f = c['steel']; gf = [1 if i//3 < n and i//3 % k < f else 0 for i in range(len(T)//3)]      # 'steel' [n, k, f]: of the first n triangles of the 'turret', f out of every k are polished steel (the front of the D9's blade)
B = np.asarray(col.convert('L').filter(ImageFilter.BoxBlur(4))).astype(int); B = np.where((B > 38) & (B < 90), B, 999); y, x = np.unravel_index(B.argmin(), B.shape)
o = dict(dark=[round(x/N, 4), round(1-y/N, 4)], tp=R(c['tp']), s=round(S, 4), wr=c['wr'], lk=c['lk'], hw=c['hw'], zi=c['zi'], zo=c['zo'], gy=round(gy*S, 3), paint=c['paint'], gpaint=c['gpaint'], slide=round(c['slide']*Z, 2),
  body=dict(p=R(bp), u=bu, w=bw, c=facecol(bu, c['paint'])), tur=dict(p=R(T), u=g['turret']['u'], c=tc, g=gf), trk=dict(p=R(tp), u=[round(v, 3) for v in tu]), col=webp(col, 84), mask=webp(mask.resize((256, 256), Image.LANCZOS), 70))
if 'crate' in g: o['crate'] = dict(p=R(g['crate']['p']), u=g['crate']['u']); o['cp'] = [[round(x*S, 2), round(c['floor']*S, 2), round(z*S, 2)] for x, z in c['crates']]   # load: one crate, and the places it fills in order
if 'sec' in g: o['sec'] = dict(p=R(g['sec']['p']), u=g['sec']['u'], c=facecol(g['sec']['u'], c['paint']))   # one section of the bridge layer's bridge, hinge end at 0
if 'steel' in c: o['steel'] = 1
if 'vane' in c: o['vane'] = 1      # the 'ripper' is a board that opens forward while the gun still recoils (amphibious carrier)
if 'tnt' in c: o['tnt'] = c['tnt']      # how strongly other teams' colour shows in the paint (default .62)
root = pathlib.Path(__file__).resolve().parent.parent
(root/c['out']).write_text('/* ---------- '+c['note']+' ----------\n   Written by tools/pack_unit.py from '+str(cfg.parent.name)+"/unit.json in models/; don't edit by hand. p = corners (x forward, y up, z side), u = place in the\n   picture, w = wheel (side, centre), g = gun barrel, c = plain colour per triangle (icons), last 1 = team colour. */\nconst "+c['const']+'='+json.dumps(o, separators=(',', ':'))+';\n')
print('triangles: hull+wheels', len(bp)//9, 'turret', len(T)//9, 'tracks', len(tp)//9, 'total', (len(bp)+len(T)+len(tp))//9, '| picture', len(o['col'])*3//4096, 'KB | barrel corners', sum(gf))
