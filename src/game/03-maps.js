/* ---------- map ---------- */
// terrain: 0 plain,1 scrub,2 pond,3 rock,4 sea,5 bridge,6 forest,7 road,8 urban
const PASS_V=[1,1,0,0,0,1,0,1,0,0,0],PASS_I=[1,1,0,0,0,1,1,1,0,0,1],PASS_A=[1,1,1,0,1,1,0,1,0,0,0],WET=[0,0,1,0,1,1,0,0,0,0,0];
const TRN=new Set(),TRD=15,TR_MAX=12,TR_T=3,digOK=i=>(terr[i]===0||terr[i]===1||terr[i]===7)&&!hgt[i]&&!blk[i]&&LV[i]%1===0&&!MBT.has(i);
const NN=MW-1,ROT=(x,y,k)=>{k&=3;for(let i=0;i<k;i++){const t=x;x=NN-y;y=t}return[x,y]},mir=(x,y)=>ROT(x,y,2);
const P_CC=[8,NN-14],P_SC=[13,NN-13],P_EX=[18,NN-17],P_PP=[4,NN-18],BASEC=[12,NN-14];
const BASE0={c:[12,NN-14],cc:[8,NN-14],sc:[13,NN-13],ex:[18,NN-17],pp:[4,NN-18]};
function setBaseOff(rec){const b=rec&&rec.custom&&rec.M&&Array.isArray(rec.M.base)?rec.M.base:null;let dx=0,dy=0;if(b){dx=Math.max(12,Math.min(NN-14,Math.round(+b[0]||12)))-12;dy=Math.max(16,Math.min(NN-14,Math.round(+b[1]||NN-14)))-(NN-14)}for(const[A,k]of[[BASEC,'c'],[P_CC,'cc'],[P_SC,'sc'],[P_EX,'ex'],[P_PP,'pp']]){A[0]=BASE0[k][0]+dx;A[1]=BASE0[k][1]+dy}}
let IMG=[],HAS_SEA=true,TH=null,hax;
function setSym(s){IMG=s==='r'?[{f:(x,y)=>[x,y],v:(x,y)=>[x,y],odd:0},{f:(x,y)=>[y,x],v:(x,y)=>[y,x],odd:1}]
 :(s===4?[0,1,2,3]:[0,2]).map(k=>({f:(x,y)=>ROT(x,y,k),v:(x,y)=>ROT(x,y,4-k),odd:k&1}))}
const imgB=(tx,ty,w,h,im)=>{const c=im.f(tx+(w-1)/2,ty+(h-1)/2);return[Math.round(c[0]-(w-1)/2),Math.round(c[1]-(h-1)/2)]};


/* themes: g = ground rgb per terrain, mc = minimap colours */
const THEMES={
 temperate:{g:[[150,136,95],[112,118,72],0,[104,96,84],0,0,[62,80,44],[84,82,78],[118,112,100]],mc:['#948a62','#767c4e','#2c5a70','#5d554b','#1f4a62','#9a9a96','#3a5629','#7a7466','#8a847a'],beach:[190,174,130],bmc:'#b8a878',sh:[78,104,98],dp:[28,48,60],w0:[.2,.5,.52],w1:[.03,.17,.27],tr:[[.13,.26,.12],[.24,.3,.12]],bu:[.2,.27,.12],rk:[1.02,.95,.86],rv:.3,spk:['rgba(52,44,24,.10)','rgba(255,238,196,.08)'],gr:['rgba(40,58,24,.34)','rgba(60,50,30,.22)','rgba(255,244,214,.15)'],ts:1},
 marsh:{g:[[124,128,86],[94,112,64],0,[100,98,88],0,0,[52,76,42],[84,82,78],[118,112,100]],mc:['#7f8458','#5f7445','#2c5a70','#5d5a50','#1f4a62','#9a9a96','#31502a','#7a7466','#8a847a'],beach:[150,140,104],bmc:'#a39a72',sh:[70,100,88],dp:[26,52,58],w0:[.18,.46,.42],w1:[.04,.2,.24],tr:[[.12,.25,.12],[.2,.3,.13]],bu:[.18,.28,.12],rk:[1,.97,.9],rv:.3,spk:['rgba(40,52,24,.12)','rgba(230,240,200,.07)'],gr:['rgba(36,62,26,.36)','rgba(50,48,30,.22)','rgba(230,244,206,.12)'],ts:1},
 tropical:{g:[[180,164,112],[108,132,64],0,[116,104,88],0,0,[46,92,40],[84,82,78],[150,140,120]],mc:['#b3a26d','#6f8a42','#2a8a90','#6a5e50','#1d7a8c','#a0a09a','#2d6428','#7a7466','#9a9282'],beach:[232,214,160],bmc:'#e2d29c',sh:[70,176,170],dp:[16,70,104],w0:[.12,.66,.62],w1:[.02,.24,.38],tr:[[.1,.33,.1],[.2,.4,.12]],bu:[.18,.34,.12],rk:[1.04,.96,.86],rv:.33,spk:['rgba(60,52,24,.09)','rgba(255,244,200,.1)'],gr:['rgba(40,70,24,.3)','rgba(70,60,30,.2)','rgba(255,248,220,.16)'],ts:1.1},
 urban:{g:[[132,130,122],[104,114,80],0,[110,106,100],0,0,[60,84,48],[80,80,80],[116,114,110]],mc:['#8a8880','#6c7650','#2c5a70','#66625c','#1f4a62','#9a9a96','#3d5a30','#6c6c6c','#9c968c'],beach:[150,146,136],bmc:'#a09c90',sh:[70,96,98],dp:[26,42,54],w0:[.18,.42,.46],w1:[.04,.15,.24],tr:[[.14,.28,.13],[.22,.32,.14]],bu:[.2,.28,.13],rk:[1,.98,.95],rv:.34,spk:['rgba(40,40,40,.10)','rgba(240,240,236,.07)'],gr:['rgba(50,60,40,.25)','rgba(60,58,54,.22)','rgba(240,240,232,.12)'],ts:1},
 desert:{g:[[206,176,124],[180,156,104],0,[168,118,82],0,0,[86,110,52],[96,88,78],[184,166,136]],mc:['#cfae78','#b39a68','#2a8a90','#9a6a4c','#1d6a7c','#a0a09a','#5a7238','#7a7466','#b0a080'],beach:[214,192,140],bmc:'#d8c08a',sh:[70,150,140],dp:[24,80,96],w0:[.14,.58,.54],w1:[.03,.26,.34],tr:[[.18,.32,.1],[.3,.38,.14]],bu:[.42,.38,.2],rk:[1.3,.95,.72],rv:.36,spk:['rgba(120,80,40,.10)','rgba(255,240,200,.10)'],gr:['rgba(150,110,60,.22)','rgba(120,90,50,.2)','rgba(255,246,220,.18)'],ts:.9},
 arctic:{g:[[222,228,234],[190,200,200],0,[112,116,124],0,0,[64,86,78],[118,120,124],[176,176,182]],mc:['#dde4ea','#bcc8c8','#6aa0b8','#707480','#3d7090','#b0b4b8','#3e5a50','#8a8c90','#a8a8b0'],beach:[206,214,222],bmc:'#d0d8e0',sh:[120,168,186],dp:[30,66,92],w0:[.42,.66,.74],w1:[.08,.24,.36],tr:[[.1,.2,.15],[.75,.8,.84]],bu:[.66,.7,.72],rk:[.95,.98,1.08],rv:.36,spk:['rgba(90,110,130,.10)','rgba(255,255,255,.14)'],gr:['rgba(120,140,160,.18)','rgba(160,170,180,.16)','rgba(255,255,255,.3)'],ts:1.1},
 jungle:{g:[[108,116,66],[78,104,50],0,[92,92,78],0,0,[36,66,30],[84,80,70],[120,114,96]],mc:['#6c7442','#4e6832','#2c6a60','#5c5c4e','#1f5a5a','#9a9a96','#24421e','#7a7466','#8a847a'],beach:[150,138,96],bmc:'#a09468',sh:[64,110,90],dp:[22,54,50],w0:[.16,.48,.38],w1:[.03,.2,.2],tr:[[.07,.22,.07],[.13,.3,.09]],bu:[.12,.28,.08],rk:[.95,1,.88],rv:.3,spk:['rgba(20,40,12,.14)','rgba(220,240,180,.06)'],gr:['rgba(24,60,18,.38)','rgba(46,50,24,.22)','rgba(220,240,190,.1)'],ts:1.25},
 canyon:{g:[[196,132,86],[170,122,78],0,[150,82,58],0,0,[96,104,56],[100,84,72],[176,140,110]],mc:['#c4845a','#aa7a4e','#2a7a88','#96523a','#1d5a74','#a09890','#606838','#7a6a5c','#b08870'],beach:[200,160,110],bmc:'#c8a070',sh:[70,140,130],dp:[24,70,90],w0:[.14,.52,.5],w1:[.03,.22,.3],tr:[[.2,.3,.1],[.3,.34,.12]],bu:[.4,.34,.16],rk:[1.45,.88,.62],rv:.34,spk:['rgba(110,50,20,.12)','rgba(255,220,180,.09)'],gr:['rgba(130,70,30,.24)','rgba(110,70,40,.2)','rgba(255,230,200,.15)'],ts:.9}};

/* ---------- map recipes ---------- */
const polyX=(W,y)=>{for(let i=0;i<W.length-1;i++){const a=W[i],b=W[i+1];if(y<=a[1]&&y>=b[1]){const t=(a[1]-y)/(a[1]-b[1]);return a[0]+(b[0]-a[0])*t}}return MW/2};
const XRIV=[];for(let y=-8;y<=136;y+=4)XRIV.push([63.5+6*Math.sin((y-63.5)*.07),y]);const xriv=y=>63.5+6*Math.sin((y-63.5)*.07);
const WAY=[[30,134],[30,114],[40,98],[52,80],[63.5,63.5],[75,47],[87,29],[97,13],[97,-7]];
function river(c,r,n){if(c.two){c.path(4,WAY,r,{n});return[[0,polyX(WAY,93),92],[0,polyX(WAY,64),63]]}c.path(4,XRIV,r*.8,{n});return[[0,xriv(104),104],[0,xriv(84),84]]}
function rvr(c,P,R,o){for(let i=0;i<P.length-1;i++)c.cap(4,P[i][0],P[i][1],P[i+1][0],P[i+1][1],R(i/(P.length-2)),Object.assign({n:.5},o||{}))}
const adiag=(o,amp,fr,s0,s1)=>{const N=MW-1,C=N/2,P=[];for(let s=s0;s<=s1+1e-6;s+=.04){const w=o+amp*Math.sin(s*fr),a=s*C*1.45;P.push([C+a*.707-w*.707,C+a*.707+w*.707])}return P};
const dsc=o=>{const k=(MW/128)**2,r={};for(const q in o)r[q]=q==='fm'?o[q]:Math.round(o[q]*k);return r};
const MAPS=[
 {id:'cross',n:'Crossroads',d:'A winding waterway splits the valley; bridges are the prize.',th:'temperate',
  gen(c){for(const s of river(c,6.8,.8))c.seed(...s);c.deco({});c.town(47,62,5.6);c.town(22,44,4.8)}},
 {id:'arch',n:'Archipelago',d:'Island chains in open sea. Navies decide this one.',th:'tropical',fill:4,isl:1,
  gen(c){const I=c.two?[[16,108,24],[46,94,10],[28,72,9],[64,64,12],[66,110,8],[12,50,8],[90,98,7],[44,40,6]]:[[16,110,23],[44,96,9],[64,64,12],[38,74,7],[64,114,7],[16,80,6]];
   for(const[x,y,r]of I)c.blob(0,x,y,r,{n:1.6,z:2});c.deco({ridge:2,rock:3,forest:12,pond:0,scrub:14,fm:3});c.town(64,64,3)}},
 {id:'metro',n:'Metro',d:'Dense city blocks, wide avenues and a canal. Expect ambushes.',th:'urban',
  gen(c){const B=c.two?[[64,64,22],[40,86,13],[28,52,12],[62,104,10],[88,98,9]]:[[64,64,20],[40,86,12],[34,54,10],[62,104,9]];
   for(const[x,y,r]of B)c.blob(8,x,y,r,{k:4,g:4,n:1});
   c.avenue([[-2,63.5],[129,63.5]]);c.avenue([[63.5,-2],[63.5,129]]);
   if(c.two){const P=[];for(let t=-8;t<=136;t+=4){const o=3*Math.sin((t-63.5)*.1);P.push([t+o*.7,t-o*.7])}c.path(4,P,2.4,{n:.3,z:8})}
   else{c.ring(4,63.5,63.5,17,2.2,{z:8});c.seed(0,63.5-17,63.5)}
   c.scatter(6,6,2,3.5,{z:7,on:[0,1,8,7],m:2});c.blob(0,63.5,63.5,4,{z:7});c.deco({ridge:0,rock:0,forest:2,pond:1,scrub:8})}},
 {id:'desert',n:'Desert Storm',d:'Open dunes, mesas and rare oases. Armour country.',th:'desert',
  gen(c){c.deco({ridge:7,rock:8,forest:0,pond:0,scrub:12});
   for(let i=0;i<(c.two?3:2);i++){const p=c.spot(8,24);if(p){c.blob(6,p[0],p[1],4.6,{n:.6});c.blob(2,p[0],p[1],2.2,{z:6})}}
   c.town(64,64,4);c.town(40,80,2.6)}},
 {id:'frozen',n:'Frozen Pass',d:'Arctic mountains. Every route runs through a narrow pass.',th:'arctic',fill:3,
  gen(c){const V=c.two?[[16,110,20],[64,64,13],[16,16,15],[40,84,8]]:[[16,110,20],[64,64,12],[16,66,10],[64,112,10],[40,88,7]];
   for(const[x,y,r]of V)c.blob(9,x,y,r,{n:1.2});
   const PS=c.two?[[[24,98],[34,88],[44,78],[56,70]],[[12,92],[10,70],[14,44],[16,28]],[[30,116],[60,118],[90,114],[104,112]]]:[[[24,98],[38,86],[54,72]],[[12,92],[14,78]],[[30,114],[52,113]]];
   for(const P of PS)c.path(9,P,2.3,{n:.6});
   c.blob(2,64,64,3.6,{z:10});if(c.two)c.blob(2,16,16,3,{z:10});
   c.scatter(6,12,1.5,2.6,{m:0,rb:16});c.scatter(1,16,2,4,{m:0,rb:12})}},
 {id:'delta',n:'River Delta',d:'A maze of channels and marsh islands. Bridges everywhere.',th:'marsh',extra:4,
  gen(c){if(c.two){const ch=(off,t0,t1,amp)=>{const P=[];for(let t=t0;t<=t1+1e-6;t+=.05){const o=off(t)+amp*Math.sin(3*t);P.push([63.5+70*t+o*.707,63.5+70*t-o*.707])}return P};
    c.path(4,ch(()=>0,-1.1,1.1,4),3.2,{n:.5});c.path(4,ch(t=>13*Math.sin(PI*(t+.9)/1.2),-.9,.3,0),2.4,{n:.5});c.path(4,ch(t=>-9*Math.sin(PI*(t+.2)/.9),-.2,.7,0),2.3,{n:.5})}
   else{const P=[];for(let x=64;x>=-6;x-=3)P.push([x,63.5+4*Math.sin(x*.15)]);c.path(4,P,3,{n:.5});c.blob(4,63.5,63.5,7,{n:.6});
    c.path(4,[[46,66],[34,74],[22,78],[8,80],[-6,82]],2.3,{n:.5});c.path(4,[[38,62],[32,52],[28,42]],2.2,{n:.5})}
   c.deco({ridge:1,rock:1,forest:8,pond:6,scrub:26})}},
 {id:'jungle',n:'Jungle',d:'Thick rainforest. Infantry slip through; vehicles keep to the trails.',th:'jungle',
  gen(c){for(const s of river(c,3.6,.5))c.seed(...s);c.scatter(6,30,6,10,{m:3,rb:16});c.deco({ridge:0,rock:3,forest:0,pond:4,scrub:10});
   for(let i=0;i<3;i++){const p=c.spot(3,20);if(p)c.town(p[0],p[1],2.2)}}},
 {id:'twin',n:'Twin Lakes',d:'A ringed plateau between lakes. Hold the high ground.',th:'temperate',piles:[[64,64,32000],[57,64,26000]],
  gen(c){if(c.two){c.blob(4,30,32,21,{n:2});c.blob(0,30,32,3,{z:3})}else c.blob(4,6,70,16,{n:1.5});
   const g=[PI/4,3*PI/4,5*PI/4,7*PI/4];c.ring(3,63.5,63.5,15,1.3,{gaps:g,gw:.3});c.blob(1,63.5,63.5,10,{k:4,z:4});c.deco({ridge:3,rock:3,forest:9,pond:1,scrub:16})}},
 {id:'canyon',n:'Canyon',d:'Sheer walls split the map. One long gorge between you and them.',th:'canyon',
  gen(c){if(c.two){c.cap(3,-12,-12,139,139,19,{n:1.4});const P=[];for(let s=-40;s<=40;s+=4){const o=6*Math.sin(s*.12);P.push([63.5+s*.707+o*.707,63.5-s*.707+o*.707])}c.path(9,P,2.3,{n:.4})}
   else{c.cap(3,-12,63.5,139,63.5,12,{n:1.2});c.blob(3,63.5,63.5,16,{n:1});const P=[];for(let y=44;y<=84;y+=4)P.push([30+4*Math.sin((y-63.5)*.25),y]);c.path(9,P,2.2,{n:.4})}
   c.deco({ridge:6,rock:6,forest:2,pond:0,scrub:14})}},
 {id:'coast',n:'Coastline',d:'Land on one side, open sea on the other. Fleets can outflank.',th:'tropical',sym2:'r',
  pc:[[17,122,14000],[6,104,14000],[28,98,18000],[40,112,20000],[34,80,22000],[56,96,22000],[52,72,24000],[64,64,26000],[80,110,24000]],
  gen(c){if(c.refl){c.hp(4,1,1,100,{n:3});for(const[x,y,r]of[[34,34,8],[14,62,5],[56,18,4]])c.blob(0,x,y,r,{z:2,n:.8});c.town(44,72,4);c.town(78,100,3.4)}
   else{c.blob(4,63.5,63.5,42,{k:4,n:2.4});c.blob(0,63.5,63.5,6,{z:2,n:.8});c.town(30,86,3.6)}
   c.deco({ridge:3,rock:3,forest:9,pond:1,scrub:16})}},
 {id:'twinr',n:'Twin Rivers',sz:176,th:'temperate',plat:3,d:'Two rivers wall off the middle ground. The big bridges will be fought over; narrow necks invite a bridge layer, wide reaches need two linked.',
  gen(c){const N=MW-1,C=N/2,o=C*.36;rvr(c,adiag(o,4,6,-1.35,1.35),t=>{const s=t*2.7-1.35;return Math.abs(Math.abs(s)-.42)<.07?2.6:5.4+1.1*Math.sin(s*9)});
   c.seed(0,C-o*.707,C+o*.707);c.town(C-o*.707-10,C+o*.707+10,4.2);c.town(C,C,5.6);
   c.blob(6,C+14,C-24,6,{n:1});c.blob(6,C-30,C+4,5,{n:1});c.deco(dsc({ridge:5,rock:5,forest:14,pond:2,scrub:20}))}},
 {id:'highl',n:'Highland Siege',sz:176,th:'desert',plat:5,d:'Mesas and rock walls carve the desert into corridors. Hold the high ground, or cut your own road with a Dozer.',
  gen(c){const N=MW-1,C=N/2;c.ring(3,C,C,C*.42,1.3,{gaps:[PI/4,3*PI/4,5*PI/4,7*PI/4],gw:.16});c.ring(3,C,C,C*.72,1.2,{gaps:[0,PI/2,PI,3*PI/2],gw:.11});
   c.blob(2,C,C,3.2,{z:6});c.town(C+8,C-8,3.6);c.town(C-8,C+8,3.6);for(const[x,y]of[[C*.55,C*1.5],[C*.32,C*.9]]){c.blob(2,x,y,2,{z:6});c.blob(6,x+4,y+3,3,{n:.5})}
   c.deco(dsc({ridge:9,rock:8,forest:1,pond:0,scrub:12}))}},
 {id:'urbfr',n:'Urban Front',sz:176,th:'urban',plat:0,d:'A sprawling city split by a canal. Fight block by block: garrison buildings, hold the bridges, flank through the parks.',
  gen(c){const N=MW-1,C=N/2;c.blob(8,C,C,C*.5,{k:4,g:3,n:1});for(const[x,y,r]of[[C*.45,C*1.36,10],[C*1.18,C*1.58,9]])c.blob(8,x,y,r,{k:3,g:3,n:1});
   c.path(4,adiag(0,2.5,5,-1.35,1.35),2.3,{n:.25,z:8});for(const s of[-.55,0,.55]){const a=s*C*1.45,w=2.5*Math.sin(s*5);c.seed(s<0?0:1,C+a*.707-w*.707,C+a*.707+w*.707)}
   c.avenue([[-2,C],[N+2,C]]);c.avenue([[C,-2],[C,N+2]]);c.scatter(6,8,2,3.6,{z:7,on:[0,1,8,7],m:2});c.deco(dsc({ridge:0,rock:1,forest:3,pond:1,scrub:10}))}},
 {id:'griver',n:'Great River',sz:224,th:'temperate',plat:4,d:'A mighty river divides the land. Two great bridges, a few narrow necks, and a long swim for everyone else.',
  gen(c){const N=MW-1,C=N/2;rvr(c,adiag(0,7,4,-1.35,1.35),t=>{const s=t*2.7-1.35,a=Math.abs(s);return Math.abs(a-.72)<.06?2.7:5.6+.9*Math.cos(s*7)});
   for(const s of[-.32,.32]){const a=s*C*1.45,w=7*Math.sin(s*4);c.seed(0,C+a*.707-w*.707,C+a*.707+w*.707)}
   for(const[x,y]of[[C*.6,C*1.22],[C*.3,C*.72],[C*.95,C*1.7]])c.town(x,y,4);c.deco(dsc({ridge:5,rock:5,forest:16,pond:2,scrub:22}))}},
 {id:'badl',n:'Badlands',sz:224,th:'desert',plat:7,d:'A maze of mesas, rock walls and dry gullies around scattered oases. Scouts and dozers rule here.',
  gen(c){const N=MW-1,C=N/2;for(const[x0,y0,x1,y1]of[[.2,.35,.8,.55],[.55,.95,1.05,1.25],[.15,1.05,.45,.8],[.85,.2,1.35,.45],[1.1,.7,1.6,.95],[.3,1.55,.75,1.4]])c.cap(3,x0*C,y0*C,x1*C,y1*C,1.4,{n:.6});
   for(const[x,y]of[[C,C],[C*.5,C*1.45],[C*.36,C*.45]]){c.blob(2,x,y,2.6,{z:6});c.town(x+6,y-6,3)}c.deco(dsc({ridge:12,rock:10,forest:2,pond:0,scrub:14}))}},
 {id:'dwars',n:'Delta Wars',sz:224,th:'marsh',plat:2,d:'Channels of every width carve the marsh into islands. Bridge them, link bridge layers across the wide ones, or go round by water.',
  gen(c){const N=MW-1,C=N/2;rvr(c,adiag(0,5,5,-1.35,1.35),t=>{const s=Math.abs(t*2.7-1.35);return s<.12?5:3.4+1.6*Math.sin(s*6)});c.seed(0,C,C);
   for(const s of[-.85,-.35,.35,.85]){const a=s*C*1.45,cx=C+a*.707,cy=C+a*.707,L=C*.5,P2=[];for(let q=-1;q<=1.0001;q+=.1){const d=q*L,w=3*Math.sin(q*5+s*3);P2.push([cx-d*.707+w*.707,cy+d*.707+w*.707])}
    rvr(c,P2,t=>2.2+.6*Math.sin(t*9));c.seed(1,cx-L*.45*.707,cy+L*.45*.707);c.town(cx-26*.707+9,cy+26*.707+3,3)}
   c.deco(dsc({ridge:2,rock:2,forest:18,pond:6,scrub:20}))}}];
/* ---------- custom maps from the Map Editor (saved on this device) ---------- */
function custDec(b64,n){const out=new Uint8Array(n);try{const s=atob(b64||'');let p=0;for(let i=0;i+1<s.length&&p<n;i+=2){const v=s.charCodeAt(i),c=s.charCodeAt(i+1);out.fill(v,p,Math.min(n,p+c));p+=c}}catch(e){}return out}
function custGen(c,M){const T=custDec(M.t,NT),L=custDec(M.l,NT),bc=IMG.map(im=>im.f(BASEC[0],BASEC[1]));
 for(let i=0;i<NT;i++){const t=T[i];terr[i]=t===5||t>8?0:t}
 const lv=new Uint8Array(NT),rp=new Uint8Array(NT);
 const bk=bc.map(b=>{const c=[0,0,0];for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const x=b[0]+dx,y=b[1]+dy;if(x<0||y<0||x>NN||y>NN)continue;const i=y*MW+x;if(!WET[terr[i]])c[Math.min(2,L[i]&3)]++}return c[2]>c[1]&&c[2]>c[0]?2:c[1]>c[0]?1:0});
 for(let i=0;i<NT;i++){const x=i%MW,y=(i/MW)|0;let k=Math.min(2,L[i]&3);const bi=bc.findIndex(b=>hyp(x-b[0],y-b[1])<16);if(bi>=0)k=bk[bi];else if(WET[terr[i]])k=0;lv[i]=k;rp[i]=(L[i]>>2)&1}
 for(let i=0;i<NT;i++){const k=lv[i];if(!k){LV[i]=0;continue}const x=i%MW,y=(i/MW)|0;let ring=false;
  for(let dy=-1;dy<=1&&!ring;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<=NN&&yy<=NN&&lv[yy*MW+xx]<k){ring=true;break}}
  if(ring){LV[i]=k-.5;if(rp[i]){if(!PASS_V[terr[i]])terr[i]=0}else terr[i]=9}else LV[i]=k}
 for(const b of M.br||[])if(Array.isArray(b)&&b.length===3)c.seed(b[0]|0,b[1]|0,b[2]|0);
 if(typeof M.s==='string'&&M.s){try{const S=custDec(M.s,NT);for(let i=0;i<NT;i++)SURF[i]=S[i]<10?S[i]:0}catch(e){}}
 hillsCustom(M,bc)}
function addCustom(M,id){if(!M||!M.t||![128,176,224].includes(+M.sz))return null;const rec={id:'c_'+(id||M.id),n:String(M.n||'Custom map').slice(0,28),d:String(M.d||'').trim()||'A map made in the Map Editor.',th:THEMES[M.th]?M.th:'temperate',sz:+M.sz,custom:1,cs:M.sym===4?4:2,plat:0,M,auto:(M.auto&&typeof M.auto==='object')?M.auto:{},
  pc:(M.ore||[]).filter(o=>Array.isArray(o)).map(o=>[o[0]|0,o[1]|0,+o[2]||20000]),gen(c){custGen(c,this.M)}};MAPS.push(rec);return rec}
/* editor's live 3D pane: index.html?embed=1 loads the map being edited (ks_livemap) as custom map "__live" */
const EMBED_=/[?&]embed=1\b/.test(location.search);
{let CL=[];try{CL=JSON.parse(localStorage.getItem('ks_maps')||'[]')}catch(e){}
 for(const M of Array.isArray(CL)?CL:[])addCustom(M);
 if(EMBED_){try{addCustom(JSON.parse(localStorage.getItem('ks_livemap')||'null'),'__live')}catch(e){}}}
function custPV(rec,sy){rec._pv=rec._pv||{};if(rec._pv[sy])return rec._pv[sy];const M=rec.M,sz=rec.sz,n=sz*sz,N=sz-1,T=custDec(M.t,n),L=custDec(M.l,n),mc=(THEMES[rec.th]||THEMES.temperate).mc.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
 const cv_=document.createElement('canvas');cv_.width=cv_.height=sz;const g=cv_.getContext('2d'),im=g.createImageData(sz,sz);
 for(let i=0;i<n;i++){const c=mc[T[i]]||mc[0],f=1+.12*(L[i]&3);im.data[i*4]=c[0]*f;im.data[i*4+1]=c[1]*f;im.data[i*4+2]=c[2]*f;im.data[i*4+3]=255}g.putImageData(im,0,0);
 const R=(x,y,k)=>{k&=3;for(let i=0;i<k;i++){const t=x;x=N-y;y=t}return[x,y]};
 return rec._pv[sy]={mw:sz,im:cv_,p:rec.pc.map(o=>[o[0]/2,o[1]/2]),b:[0,1,2,3].map(cn=>{const k=sy===4?cn:[0,2][cn];if(k===undefined)return null;const bb=Array.isArray(M.base)?M.base:[12,N-14],p=R(bb[0],bb[1],k);return[p[0]/2,p[1]/2]})}}


function mkNoise(sc){const P=[];for(let i=0;i<4;i++)P.push([(.05+rnd()*.2)*sc,(.05+rnd()*.2)*sc,rnd()*TAU,rnd()*TAU,.35+rnd()*.5]);return(x,y)=>{let v=0;for(const p of P)v+=p[4]*Math.sin(x*p[0]+p[2])*Math.sin(y*p[1]+p[3]);return v}}
const hash2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
let landD,seaD,seaM,navOK;
