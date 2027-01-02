#!/usr/bin/env python3
"""One small picture with every country's flag, from the free flag-icons set (MIT licence, github.com/lipis/flag-icons).
npm pack flag-icons, unpack, then: python3 models/flags/make_sheet.py PATH/package  ->  src/game/16h-flag-sheet.js"""
import sys, json, subprocess, io, base64, pathlib
from PIL import Image
P=pathlib.Path(sys.argv[1]); R=pathlib.Path(__file__).resolve().parents[2]; L=json.load(open(P/'country.json'))
# places that are part of another country and have no armed forces of their own are left out, to keep the list short
NO=set('as ai aq aw bm io bv ky cx cc ck fk gf tf fo gi gl gp gg hm hk im je yt mo ms nc nf nu mp mq pf pn pr bl sh mf pm re sx gs sj tk tc um vg vi wf ax bq cw eh gu'.split())
X={'gb-eng','gb-sct','gb-wls','xk'}; L=[c for c in L if (c.get('iso') and c['code'] not in NO) or c['code'] in X]; L.sort(key=lambda c:c['name'])
W,H,N=64,48,14; S=Image.new('RGB',(W*N,H*-(-len(L)//N)),(128,128,128))
for i,c in enumerate(L):
    b=subprocess.run(['rsvg-convert','-w',str(W*4),'-h',str(H*4),str(P/c['flag_4x3'])],capture_output=True,check=True).stdout; im=Image.open(io.BytesIO(b)).convert('RGBA'); bg=Image.new('RGBA',im.size,'white'); bg.alpha_composite(im); S.paste(bg.convert('RGB').resize((W,H),Image.LANCZOS),(i%N*W,i//N*H))
o=io.BytesIO(); S.save(o,'WEBP',quality=82,method=6); S.save('/tmp/flags.png')
(R/'src/game/16h-flag-sheet.js').write_text('/* ---------- flags of the countries (written by models/flags/make_sheet.py; pictures: flag-icons, MIT licence, (c) 2013 Panayiotis Lipiridis) ---------- */\nconst FLAGS='+json.dumps({'n':N,'w':W*N,'h':S.height,'L':[[c['code'],c['name']] for c in L],'img':'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()},separators=(',',':'),ensure_ascii=False)+';\n')
print(len(L),'flags',S.size,len(o.getvalue())//1024,'KB',[c['name'] for c in L if c['code'] in('tw','il','us','cn','gb','cz','ps','xk','kr','kp','tr')])
