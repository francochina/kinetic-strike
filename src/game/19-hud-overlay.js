/* 2D overlay */
function circ(x,y,r,h){hx.beginPath();for(let i=0;i<=26;i++){const a=i/26*TAU,s=w2s(x+Math.cos(a)*r,y+Math.sin(a)*r,h||0);if(i)hx.lineTo(s.x,s.y);else hx.moveTo(s.x,s.y)}}
const wpLive=w=>{if(w.id){const T=byId.get(w.id);if(T&&!T.dead){w.x=T.x;w.y=T.y}}};
function drawExGrid(){if(!exMode)return;const m=exMode;if(m.dig){m.tiles.forEach((j,k)=>{const X=(j%MW)*TS,Y=((j/MW)|0)*TS,P=[[X+2,Y+2],[X+TS-2,Y+2],[X+TS-2,Y+TS-2],[X+2,Y+TS-2]].map(p=>w2s(p[0],p[1],0));hx.beginPath();P.forEach((p,q)=>q?hx.lineTo(p.x,p.y):hx.moveTo(p.x,p.y));hx.closePath();hx.fillStyle='rgba(150,105,55,.55)';hx.fill();hx.strokeStyle='#e0a35a';hx.lineWidth=2;hx.stroke()});return}
 for(let y=m.cy-EXR;y<=m.cy+EXR;y++)for(let x=m.cx-EXR;x<=m.cx+EXR;x++){if(x<0||y<0||x>=MW||y>=MH)continue;const i=y*MW+x,cl=clearable(terr[i]),k=m.tiles.indexOf(i);
  const X=x*TS,Y=y*TS,P=[[X+1.5,Y+1.5],[X+TS-1.5,Y+1.5],[X+TS-1.5,Y+TS-1.5],[X+1.5,Y+TS-1.5]].map(p=>w2s(p[0],p[1],0));
  hx.beginPath();P.forEach((p,j)=>j?hx.lineTo(p.x,p.y):hx.moveTo(p.x,p.y));hx.closePath();
  if(k>=0){hx.fillStyle='rgba(255,160,50,.5)';hx.fill();hx.strokeStyle='#ffb347';hx.lineWidth=2;hx.stroke();const c=w2s(X+TS/2,Y+TS/2,0);hx.fillStyle='#fff';hx.font='700 11px system-ui';hx.textAlign='center';hx.fillText(k+1,c.x,c.y+4)}
  else if(cl){hx.fillStyle='rgba(255,214,120,.16)';hx.fill();hx.strokeStyle='rgba(255,214,120,.75)';hx.lineWidth=1.2;hx.stroke()}
  else{hx.strokeStyle='rgba(255,255,255,.14)';hx.lineWidth=1;hx.stroke()}}
 const a=w2s((m.cx-EXR)*TS,(m.cy-EXR)*TS,0),b=w2s((m.cx+EXR+1)*TS,(m.cy-EXR)*TS,0),c=w2s((m.cx+EXR+1)*TS,(m.cy+EXR+1)*TS,0),d=w2s((m.cx-EXR)*TS,(m.cy+EXR+1)*TS,0);
 hx.strokeStyle='rgba(255,200,90,.9)';hx.lineWidth=2;hx.setLineDash([8,6]);hx.beginPath();hx.moveTo(a.x,a.y);hx.lineTo(b.x,b.y);hx.lineTo(c.x,c.y);hx.lineTo(d.x,d.y);hx.closePath();hx.stroke();hx.setLineDash([])}
function drawHealRings(){for(const A of sel){if(A.dead||!A.cargoU)continue;for(const med of[false,true]){const n=A.cargoU.filter(p=>med?p.d.med:p.d.eng).length;if(n<2||med&&A.d.lift)continue;const R_=apcHealR(n);hx.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,p=w2s(A.x+Math.cos(a)*R_,A.y+Math.sin(a)*R_,0);i?hx.lineTo(p.x,p.y):hx.moveTo(p.x,p.y)}
  hx.fillStyle='rgba(95,211,138,.08)';hx.fill();hx.strokeStyle='rgba(125,255,168,.8)';hx.lineWidth=1.6;hx.setLineDash([7,5]);hx.stroke();hx.setLineDash([]);const t=w2s(A.x,A.y-R_,0);hx.fillStyle='#bff7c9';hx.font='600 10px system-ui';hx.textAlign='center';hx.fillText((med?'HEALING FIELD · ':'REPAIR FIELD · ')+n+(med?' MEDICS':' ENGINEERS'),t.x,t.y-4)}}}
function drawRoutes(){const seenR=new Set();for(const u of sel){if(u.dead||!u.rte||seenR.has(u.rte.pts))continue;seenR.add(u.rte.pts);const P=u.rte.pts;let ax_=u.x,ay_=u.y;hx.setLineDash([6,6]);const lp=u.rte.loop,n=P.length;
  for(let k=0;k<(lp?n:n-u.rte.i);k++){const i=(u.rte.i+k)%n,w=P[i];wpLive(w);const q=w2s(w.x,w.y,1),c=w.k==='atk'?'#ff5a4a':w.k==='fol'?'#5fd38a':lp?'rgba(120,200,255,.9)':'rgba(255,210,74,.9)';hx.strokeStyle=c;hx.lineWidth=1.6;hx.beginPath();segLine(ax_,ay_,w.x,w.y,1);hx.stroke();hx.beginPath();hx.arc(q.x,q.y,6,0,TAU);hx.stroke();
   if(w.k==='fol'){hx.setLineDash([]);hx.fillStyle=c;hx.font='700 9px sans-serif';hx.textAlign='center';hx.fillText('FOLLOW',q.x,q.y-10);hx.setLineDash([6,6])}ax_=w.x;ay_=w.y}
  if(lp){const w=P[u.rte.i];hx.strokeStyle='rgba(120,200,255,.9)';hx.beginPath();segLine(ax_,ay_,w.x,w.y,1);hx.stroke();const q=w2s(P[0].x,P[0].y,1);hx.setLineDash([]);hx.fillStyle='rgba(120,200,255,.95)';hx.font='700 9px sans-serif';hx.textAlign='center';hx.fillText('PATROL',q.x,q.y-10)}hx.setLineDash([])}}
function drawRadarRings(){const L=[];for(const e of sel)if(!e.dead&&e.type==='rdr')L.push([e.x,e.y,e.d.radar]);if(placing&&placing.type==='rdr')L.push([(placing.tx+.5)*TS,(placing.ty+.5)*TS,D.rdr.radar]);
 for(const[x,y,r]of L){hx.setLineDash([8,6]);hx.strokeStyle='rgba(109,255,216,.75)';hx.lineWidth=2;hx.beginPath();for(let k=0;k<=72;k++){const a=k/72*TAU,p=w2s(x+Math.cos(a)*r,y+Math.sin(a)*r,0);k?hx.lineTo(p.x,p.y):hx.moveTo(p.x,p.y)}hx.stroke();hx.setLineDash([])}}
function drawClears(){drawPadMode();drawRadarRings();drawCamo();if((edgeChk+=1)%8===0)edgeScan();drawBorder(hudDt);drawExGrid();drawRoutes();drawBridgePlans();drawHealRings();for(const u of ents){if(u.dead||u.team!==0||!u.d.dozer||!u.ord||u.ord.t!=='clear')continue;const q=u.ord.q;
  q.forEach((j,k)=>{const x=(j%MW)*TS,y=((j/MW)|0)*TS,P=[[x+2,y+2],[x+TS-2,y+2],[x+TS-2,y+TS-2],[x+2,y+TS-2]].map(p=>w2s(p[0],p[1],0));if(P.some(p=>p.x<-40||p.y<-40||p.x>W+40||p.y>H+40))return;
   hx.fillStyle=k===0?`rgba(255,170,60,${.25+.15*Math.sin(performance.now()/150)})`:'rgba(255,170,60,.14)';hx.strokeStyle=k===0?'#ffb347':'rgba(255,179,71,.7)';hx.lineWidth=k===0?2:1.2;hx.setLineDash(k===0?[]:[4,3]);
   hx.beginPath();P.forEach((p,i)=>i?hx.lineTo(p.x,p.y):hx.moveTo(p.x,p.y));hx.closePath();hx.fill();hx.stroke();hx.setLineDash([]);
   const c=w2s(x+TS/2,y+TS/2,0);hx.fillStyle='#fff';hx.font='700 10px system-ui';hx.textAlign='center';hx.fillText(k+1,c.x,c.y+3.5)})}}
function drawSweeps(){if(!sweeps.length)return;const c0=s2w(W/2,H/2)||{x:cam.x,y:cam.y},qs=[[0,2],[W,2],[W,H],[0,H]].map(p=>s2w(p[0],p[1])),all=qs.every(Boolean),y0=clamp((all?Math.min(...qs.map(p=>p.y)):c0.y-1600)-40,0,WORLD),y1=clamp((all?Math.max(...qs.map(p=>p.y)):c0.y+1600)+40,0,WORLD);
 for(const s of sweeps){const wx=sweepX(s)*TS,bw=SWB*TS*.6,P=[[wx-bw,y0],[wx+bw,y0],[wx+bw,y1],[wx-bw,y1]].map(p=>w2s(p[0],p[1],0));
  hx.fillStyle='rgba(110,220,255,.16)';hx.beginPath();P.forEach((p,i)=>i?hx.lineTo(p.x,p.y):hx.moveTo(p.x,p.y));hx.closePath();hx.fill();
  const a=w2s(wx,y0,0),b=w2s(wx,y1,0);hx.strokeStyle='rgba(170,240,255,.95)';hx.lineWidth=2.4;hx.setLineDash([10,8]);hx.lineDashOffset=-performance.now()/30;hx.beginPath();hx.moveTo(a.x,a.y);hx.lineTo(b.x,b.y);hx.stroke();hx.setLineDash([]);
  /* the satellite sits where the line leaves the screen: at the top, or at a side when the map is turned */const f_=b.y===a.y?0:(78-a.y)/(b.y-a.y),e_=f_>0&&f_<1?{x:a.x+(b.x-a.x)*f_,y:78}:null,tw=Math.abs(b.x-a.x)>1?((b.x>a.x?W-60:70)-a.x)/(b.x-a.x):0,sp=e_&&e_.x>-60&&e_.x<W+60?e_:{x:a.x+(b.x-a.x)*tw,y:a.y+(b.y-a.y)*tw};if(sp.x>-60&&sp.x<W+60&&sp.y>60&&sp.y<H){const x=sp.x,y=sp.y;hx.save();hx.translate(x,y);hx.rotate(-.25);hx.fillStyle='rgba(150,235,255,.25)';hx.beginPath();hx.moveTo(-4,4);hx.lineTo(4,4);hx.lineTo(16,40);hx.lineTo(-16,40);hx.closePath();hx.fill();
   hx.fillStyle='#2b5e9e';hx.strokeStyle='#cfe8ff';hx.lineWidth=1;for(const sx of[-1,1]){hx.fillRect(sx>0?7:-25,-4,18,8);hx.strokeRect(sx>0?7:-25,-4,18,8);hx.beginPath();hx.moveTo(sx*7,0);hx.lineTo(sx*3,0);hx.stroke()}
   hx.fillStyle='#e6edf2';hx.fillRect(-4,-6,8,12);hx.fillStyle='#ffd27a';hx.beginPath();hx.arc(0,7,2.2,0,TAU);hx.fill();hx.restore();
   hx.font='600 10px system-ui';hx.textAlign='center';hx.fillStyle='#cfefff';hx.fillText('SAT SWEEP',x,y-12)}}}
function bar2(s,w,p,col){hx.fillStyle='rgba(0,0,0,.7)';hx.fillRect(s.x-w/2-1,s.y-.8,w+2,3.2);hx.fillStyle=col||(SET.cb==='1'?(p>.6?'#e8f2f8':p>.3?'#f0e442':'#e66a00'):(p>.6?'#5fd38a':p>.3?'#f2b33d':'#ff5a4a'));hx.fillRect(s.x-w/2,s.y,w*clamp(p,0,1),1.6)}
const WRENCH=new Path2D('M14.6 5.2a4.4 4.4 0 0 0-5.6 5.6L3.6 16.2a2 2 0 0 0 2.8 2.8l5.4-5.4a4.4 4.4 0 0 0 5.6-5.6l-2.7 2.7-2.6-.5-.5-2.6z');
function drawRally(e,a){const c=w2s(e.x,e.y,0),r=w2s(e.rally.x,e.rally.y,0),L=hyp(r.x-c.x,r.y-c.y);if(L<4)return;hx.save();hx.globalAlpha=a;hx.lineCap='round';
 hx.strokeStyle='rgba(0,30,10,.55)';hx.lineWidth=5;hx.setLineDash([.1,10]);hx.lineDashOffset=-(performance.now()/60%10);hx.beginPath();hx.moveTo(c.x,c.y);hx.lineTo(r.x,r.y);hx.stroke();
 hx.strokeStyle='#7dffa8';hx.lineWidth=3.2;hx.stroke();hx.setLineDash([]);
 hx.fillStyle='rgba(125,255,168,.25)';hx.beginPath();hx.ellipse(r.x,r.y,11,6.5,0,0,TAU);hx.fill();hx.strokeStyle='#7dffa8';hx.lineWidth=1.6;hx.stroke();
 hx.strokeStyle='#e8fff0';hx.lineWidth=1.6;hx.beginPath();hx.moveTo(r.x,r.y);hx.lineTo(r.x,r.y-20);hx.stroke();hx.fillStyle='#7dffa8';hx.beginPath();hx.moveTo(r.x,r.y-20);hx.lineTo(r.x+11,r.y-16);hx.lineTo(r.x,r.y-12);hx.closePath();hx.fill();hx.restore()}
// health bar setting: all = every unit, dmg = damaged units only (even when selected), sel = selected units only
const hbOn=(e,s)=>SET.hb==='dmg'?e.hp<e.max:SET.hb==='all'?!e.pile:s;
// your own building sites: name, percentage and seconds left above the progress bar
function siteLabel(e,top){const p=clamp(e.build/e.d.bt,0,1),t=Math.max(0,Math.ceil(e.d.bt-e.build)),s=e.d.n+'  '+Math.floor(p*100)+'%  ·  '+t+'s';hx.font="600 11px 'Chakra Petch',system-ui,sans-serif";hx.textAlign='center';
 hx.lineWidth=3;hx.strokeStyle='rgba(8,12,10,.8)';hx.strokeText(s,top.x,top.y-9);hx.fillStyle='#f6d58a';hx.fillText(s,top.x,top.y-9);hx.textAlign='left'}
function hud(){hx.setTransform(dpr,0,0,dpr,0,0);hx.clearRect(0,0,W,H);const pp=ppu(),ss=new Set(sel),tt=performance.now()/1000;hx.lineJoin='round';if(!RP){drawClears();drawSweeps()}
 for(const e of ents){if(RP)break;if(e.dead||e.pile||!seen(e))continue;if(e.b&&e.rally&&e.team===0&&e.rallyT>time&&!ss.has(e))drawRally(e,Math.min(1,(e.rallyT-time)/.6));const s=ss.has(e),lowp=e.b&&e.team===0&&e.done&&teams[0].low&&e.d.pw<0;if(!s&&!hbOn(e,s)&&e.done!==false&&!lowp&&!e.rank&&!e.repairing&&!(e.cargoU&&e.cargoU.length)&&!(e.d.aim&&e.team===0)&&!(e.team===0&&e.hold&&!e.ord&&!e.b)&&!(e.d.truck&&e.team===0&&(e.st==='load'||e.st==='unload'))&&!(e.d.dozer&&e.dz>0)&&!(e.b&&e.sabT>time)&&!e.d.sf)continue;
  const c=w2s(e.x,e.y,0);if(c.x<-80||c.y<-80||c.x>W+80||c.y>H+120)continue;
  if(s){hx.strokeStyle='rgba(125,255,168,.6)';hx.lineWidth=1.3;if(e.b){const hw=e.d.w*TS/2,hh=e.d.h*TS/2,a=w2s(e.x-hw,e.y-hh),b=w2s(e.x+hw,e.y-hh),c2=w2s(e.x+hw,e.y+hh),d2=w2s(e.x-hw,e.y+hh);hx.beginPath();hx.moveTo(a.x,a.y);hx.lineTo(b.x,b.y);hx.lineTo(c2.x,c2.y);hx.lineTo(d2.x,d2.y);hx.closePath();hx.stroke();
    if(e.rally)drawRally(e,1)}
   else{if(e.d.air){const t0=w2sA(e.x,e.y,altOf(e)-4);hx.globalAlpha=.4;hx.beginPath();hx.moveTo(t0.x,t0.y);hx.lineTo(c.x,c.y);hx.stroke();hx.globalAlpha=1}}}
  const top=w2s(e.x,e.y,e.b?e.d.ht+6:altOf(e)+(e.d.air?10:e.d.nav?20:12));
  if(e.b&&!e.done){bar2(top,Math.max(30,e.d.w*TS*.6*pp),e.build/e.d.bt,'#f2b33d');if(e.team===0)siteLabel(e,top)}else if(hbOn(e,s))bar2(top,e.b?Math.max(30,e.d.w*TS*.6*pp):Math.max(20,e.r*2.2*pp),e.hp/e.max);
  if(e.b&&e.sabT>time){const sx=top.x,sy=top.y-14,w=Math.max(30,e.r*2*pp);hx.fillStyle='rgba(30,8,6,.85)';hx.beginPath();hx.arc(sx,sy,8,0,TAU);hx.fill();hx.strokeStyle='#ff6a5a';hx.lineWidth=1.6;hx.stroke();hx.fillStyle='#ffd24a';hx.beginPath();hx.moveTo(sx+1.5,sy-5.5);hx.lineTo(sx-3,sy+.8);hx.lineTo(sx,sy+.8);hx.lineTo(sx-1.5,sy+5.5);hx.lineTo(sx+3,sy-.8);hx.lineTo(sx,sy-.8);hx.closePath();hx.fill();hx.strokeStyle='#ff6a5a';hx.lineWidth=1.8;hx.beginPath();hx.moveTo(sx-6,sy-6);hx.lineTo(sx+6,sy+6);hx.stroke();bar2({x:top.x,y:top.y+(s||e.hp<e.max?6:0)},w,(e.sabT-time)/sabDur(e),'#ff6a5a')}
  if(e.d.dozer&&e.dz>0){const shown=s||e.hp<e.max;bar2({x:top.x,y:top.y+(shown?6:0)},Math.max(22,e.r*2.2*pp),e.dz/(e.ord&&e.ord.pad&&e.ord.q&&!clearable(terr[e.ord.q[0]])?PAD_T:CLR_T),'#ffb347')}
  if(e.d.truck&&e.team===0&&e.cargo>0&&(s||e.st==='load'||e.st==='unload')){const shown=s||e.hp<e.max;bar2({x:top.x,y:top.y+(shown?6:0)},Math.max(20,e.r*2.2*pp),e.cargo/(e.d.carry||150),'#f2b33d')}
  if(e.d.sf){const sx=top.x-(e.hold&&!e.ord&&e.team===0?10:0),sy=top.y-(e.rank?e.rank*4.5+12:9);hx.fillStyle='#f2cf55';hx.strokeStyle='rgba(20,14,0,.85)';hx.lineWidth=1.4;hx.beginPath();for(let k=0;k<10;k++){const r_=k%2?2.4:5.6,a=-PI/2+k*PI/5;hx.lineTo(sx+Math.cos(a)*r_,sy+Math.sin(a)*r_)}hx.closePath();hx.stroke();hx.fill()}
   if(e.team===0&&e.hold&&!e.ord&&!e.b){const sx=top.x,sy=top.y-(e.rank?e.rank*4.5+12:9);hx.fillStyle='rgba(90,176,255,.95)';hx.strokeStyle='rgba(4,10,16,.85)';hx.lineWidth=1.6;hx.beginPath();hx.moveTo(sx,sy-6.5);hx.lineTo(sx+5.5,sy-4.5);hx.lineTo(sx+5,sy+1);hx.quadraticCurveTo(sx+3.8,sy+5,sx,sy+7);hx.quadraticCurveTo(sx-3.8,sy+5,sx-5,sy+1);hx.lineTo(sx-5.5,sy-4.5);hx.closePath();hx.fill();hx.stroke();hx.strokeStyle='rgba(255,255,255,.85)';hx.lineWidth=1.2;hx.beginPath();hx.moveTo(sx,sy-4);hx.lineTo(sx,sy+4.5);hx.stroke()}
  if(lowp&&Math.sin(tt*6)>0){const bx=top.x,by=top.y-15;hx.fillStyle='#ffd24a';hx.strokeStyle='rgba(0,0,0,.75)';hx.lineWidth=1.5;hx.beginPath();hx.moveTo(bx+2.5,by-9);hx.lineTo(bx-5.5,by+1.5);hx.lineTo(bx-.5,by+1.5);hx.lineTo(bx-2.5,by+9);hx.lineTo(bx+5.5,by-1.5);hx.lineTo(bx+.5,by-1.5);hx.closePath();hx.fill();hx.stroke()}
  if(e.rank){const cy=top.y-5;hx.strokeStyle='#ffd24a';hx.lineWidth=2.2;for(let k=0;k<e.rank;k++){const yy=cy-k*4.5;hx.beginPath();hx.moveTo(top.x-5.5,yy-3.5);hx.lineTo(top.x,yy);hx.lineTo(top.x+5.5,yy-3.5);hx.stroke()}}
  if(e.repairing){hx.save();hx.translate(top.x-9,top.y-26);hx.scale(.75,.75);hx.strokeStyle='#5fd38a';hx.lineWidth=2.6;hx.stroke(WRENCH);hx.restore()}
  if(e.cargoU&&e.cargoU.length){hx.fillStyle='#7dffa8';for(let k=0;k<e.cargoU.length;k++){hx.beginPath();hx.arc(top.x-(e.d.cap-1)*3.5+k*7,top.y+9,2.4,0,TAU);hx.fill()}}
  if(e.d.aim&&e.team===0&&e.done){const r=e.rcd>0?1-e.rcd/e.d.reload:1;bar2({x:top.x,y:top.y+7},Math.max(30,e.d.w*TS*.6*pp),r,r>=1?'#ff9a3a':'#7a5a2c')}}
 for(const f of fx){const p=f.t/f.life;
  if(f.k==='tr'){if(!visAt(f.x,f.y)&&!visAt(f.x2,f.y2))continue;const a=w2sA(f.x,f.y,f.h||8),b=w2sA(f.x2,f.y2,f.h2||6),cn=f.wt==='cannon';hx.strokeStyle=cn?`rgba(255,180,90,${.95*(1-p)})`:`rgba(255,236,160,${.9*(1-p)})`;hx.lineWidth=cn?2.6:1.3;hx.beginPath();hx.moveTo(a.x+(b.x-a.x)*p*.6,a.y+(b.y-a.y)*p*.6);hx.lineTo(b.x,b.y);hx.stroke()}
  else if(f.k==='lz'){if(!visAt(f.x,f.y)&&!visAt(f.x2,f.y2))continue;const a=w2sA(f.x,f.y,f.h||8),b=w2sA(f.x2,f.y2,f.h2||6),q=1-p;hx.lineCap='round';hx.strokeStyle=`rgba(90,220,255,${.35*q})`;hx.lineWidth=7;hx.beginPath();hx.moveTo(a.x,a.y);hx.lineTo(b.x,b.y);hx.stroke();hx.strokeStyle=`rgba(200,250,255,${.95*q})`;hx.lineWidth=2;hx.beginPath();hx.moveTo(a.x,a.y);hx.lineTo(b.x,b.y);hx.stroke();hx.fillStyle=`rgba(220,255,255,${q})`;hx.beginPath();hx.arc(b.x,b.y,4*q+2,0,TAU);hx.fill();hx.lineCap='butt'}
  else if(f.k==='ring'){hx.strokeStyle=f.c||'#7dffa8';hx.globalAlpha=1-p;hx.lineWidth=2.2;circ(f.x,f.y,16*(1-p)+4,.5);hx.stroke();hx.globalAlpha=1}
  else if(f.k==='aps'){if(!visAt(f.x,f.y))continue;hx.strokeStyle=`rgba(190,255,245,${1-p})`;hx.lineWidth=2.5;circ(f.x,f.y,14+p*16,9);hx.stroke()}
  else if(f.k==='heal'){if(!visAt(f.x,f.y))continue;const q=w2s(f.x,f.y,10+p*20);hx.globalAlpha=1-p;hx.strokeStyle='#5fd38a';hx.lineWidth=2.4;hx.beginPath();hx.moveTo(q.x-4,q.y);hx.lineTo(q.x+4,q.y);hx.moveTo(q.x,q.y-4);hx.lineTo(q.x,q.y+4);hx.stroke();hx.globalAlpha=1}
  else if(f.k==='txt'){const s=w2s(f.x,f.y,14+p*22);hx.globalAlpha=1-p;hx.fillStyle='#ffc94d';hx.font='700 12px sans-serif';hx.textAlign='center';hx.strokeStyle='rgba(0,0,0,.7)';hx.lineWidth=3;hx.strokeText(f.s,s.x,s.y);hx.fillText(f.s,s.x,s.y);hx.globalAlpha=1}}
 for(const s of strikes){const p=s.t/3.2,c=w2s(s.x,s.y,1);hx.strokeStyle='#ff5a4a';hx.lineWidth=2;circ(s.x,s.y,22+p*85,1);hx.stroke();circ(s.x,s.y,105,1);hx.globalAlpha=.35;hx.stroke();hx.globalAlpha=1;hx.beginPath();hx.moveTo(c.x-10,c.y);hx.lineTo(c.x+10,c.y);hx.moveTo(c.x,c.y-7);hx.lineTo(c.x,c.y+7);hx.stroke()}
 for(const s of scans){hx.strokeStyle='rgba(120,220,255,.55)';hx.lineWidth=1.5;hx.setLineDash([6,6]);circ(s.x,s.y,s.r*TS,26);hx.stroke();hx.setLineDash([])}
 for(const e of sel)if(e.b&&e.d.aim){hx.strokeStyle='rgba(255,154,58,.55)';hx.lineWidth=1.5;hx.setLineDash([8,8]);circ(e.x,e.y,e.d.arange,1);hx.stroke();hx.setLineDash([])}
 for(const e of ents)if(!e.dead&&e.salvoQ&&e.team===0){const c=w2s(e.salvoQ.x,e.salvoQ.y,1);hx.strokeStyle='#ff5a4a';hx.lineWidth=2;circ(e.salvoQ.x,e.salvoQ.y,70,1);hx.stroke();hx.beginPath();hx.moveTo(c.x-9,c.y);hx.lineTo(c.x+9,c.y);hx.moveTo(c.x,c.y-6);hx.lineTo(c.x,c.y+6);hx.stroke()}
 {/* guard areas: amber circle; while placing one, how far the chosen units reach */
  const ring=(x,y,r,c,w,ds)=>{hx.strokeStyle=c;hx.lineWidth=w;hx.setLineDash(ds);hx.beginPath();const n=r>200?64:36;for(let i=0;i<=n;i++){const a=i/n*TAU,q=w2s(clamp(x+Math.cos(a)*r,1,WORLD-1),clamp(y+Math.sin(a)*r,1,WORLD-1),1);i?hx.lineTo(q.x,q.y):hx.moveTo(q.x,q.y)}hx.stroke();hx.setLineDash([])};const dn={};
  for(const u of ents){if(u.dead||u.team!==0||!u.ga)continue;const A=u.ga,on=sel.includes(u),k=A.x+','+A.y+','+A.r;if(on){const a=w2s(u.x,u.y,1),b=w2s(A.x,A.y,1);hx.strokeStyle='rgba(255,210,74,.55)';hx.lineWidth=1.5;hx.setLineDash([3,6]);hx.beginPath();hx.moveTo(a.x,a.y);hx.lineTo(b.x,b.y);hx.stroke();hx.setLineDash([])}
   if(dn[k])continue;dn[k]=1;hx.save();hx.globalAlpha=ents.some(v=>v.ga&&!v.dead&&v.ga.x===A.x&&v.ga.y===A.y&&sel.includes(v))?1:.5;ring(A.x,A.y,A.r,'#ffd24a',2.4,[9,6]);hx.fillStyle='rgba(255,210,74,.10)';hx.fill();const q=w2s(A.x,A.y,1);hx.font='700 11px sans-serif';hx.textAlign='center';hx.fillStyle='rgba(0,0,0,.55)';hx.fillRect(q.x-25,q.y-9,50,17);hx.fillStyle='#ffd24a';hx.fillText('GUARD',q.x,q.y+4);hx.restore()}
  if(gaMode)for(const u of gaMode.us)if(!u.dead){ring(u.x,u.y,u.d.range,'rgba(125,255,168,.9)',2.2,[10,7]);ring(u.x,u.y,u.d.minR,'rgba(255,90,74,.9)',2,[6,6])}}
 {/* heavy lifter shuttle zones: PZ green, LZ orange, dashed rings on the ground with a dotted route between them */
  for(const u of ents){if(u.dead||u.team!==0||!u.sh)continue;const S=u.sh,on=sel.includes(u),A_=on?1:.55;hx.save();hx.globalAlpha=A_;
   const ring=(x,y,c,t)=>{hx.strokeStyle=c;hx.lineWidth=2.4;hx.setLineDash([9,6]);hx.beginPath();for(let i=0;i<=32;i++){const a=i/32*TAU,q=w2s(clamp(x+Math.cos(a)*SHR,1,WORLD-1),clamp(y+Math.sin(a)*SHR,1,WORLD-1),1);i?hx.lineTo(q.x,q.y):hx.moveTo(q.x,q.y)}hx.stroke();hx.setLineDash([]);const q=w2s(x,y,1);hx.font='700 12px sans-serif';hx.textAlign='center';hx.fillStyle='rgba(0,0,0,.55)';hx.fillRect(q.x-14,q.y-9,28,17);hx.fillStyle=c;hx.fillText(t,q.x,q.y+4)};
   if(S.ax!==undefined)ring(S.ax,S.ay,'#7dffa8','PZ');if(S.bx!==undefined)ring(S.bx,S.by,'#ffb35a','LZ');
   if(S.ax!==undefined&&S.bx!==undefined){const a=w2s(S.ax,S.ay,1),b=w2s(S.bx,S.by,1);hx.strokeStyle='rgba(255,255,255,.6)';hx.lineWidth=1.5;hx.setLineDash([3,6]);hx.beginPath();hx.moveTo(a.x,a.y);hx.lineTo(b.x,b.y);hx.stroke();hx.setLineDash([])}hx.restore()}}
 if(wpMode){const us=selU();if(us.length){let cx=0,cy=0;for(const u of us){cx+=u.x;cy+=u.y}cx/=us.length;cy/=us.length;const col=us.every(u=>u.stance==='focus')?'#7dd8ff':'#ff9a3a';hx.strokeStyle=col;hx.lineWidth=2.2;hx.setLineDash([7,6]);hx.beginPath();let px_=cx,py_=cy;for(const w of wps){wpLive(w);segLine(px_,py_,w.x,w.y,1);px_=w.x;py_=w.y}hx.stroke();hx.setLineDash([]);
  wps.forEach((w,i)=>{const q=w2s(w.x,w.y,1),c=w.k==='atk'?'#ff5a4a':w.k==='fol'?'#5fd38a':col;hx.strokeStyle=c;hx.lineWidth=2.2;hx.fillStyle=w.k==='atk'?'rgba(60,8,6,.85)':w.k==='fol'?'rgba(6,40,16,.85)':'rgba(8,16,12,.78)';hx.beginPath();hx.arc(q.x,q.y,10,0,TAU);hx.fill();hx.stroke();
   if(w.k==='atk'){hx.beginPath();hx.moveTo(q.x-15,q.y);hx.lineTo(q.x-11,q.y);hx.moveTo(q.x+11,q.y);hx.lineTo(q.x+15,q.y);hx.moveTo(q.x,q.y-15);hx.lineTo(q.x,q.y-11);hx.moveTo(q.x,q.y+11);hx.lineTo(q.x,q.y+15);hx.stroke()}
   hx.fillStyle='#fff';hx.font='700 11px sans-serif';hx.textAlign='center';hx.textBaseline='middle';hx.fillText(i+1,q.x,q.y+.5);hx.textBaseline='alphabetic';
   if(w.k==='fol'||w.k==='atk'){const s_=w.k==='fol'?'FOLLOW':'ATTACK';hx.font='700 10px sans-serif';const tw=hx.measureText(s_).width+10;hx.fillStyle='rgba(6,12,10,.85)';hx.fillRect(q.x-tw/2,q.y-31,tw,15);hx.strokeStyle=c;hx.lineWidth=1;hx.strokeRect(q.x-tw/2,q.y-31,tw,15);hx.fillStyle=c;hx.fillText(s_,q.x,q.y-20)}})}}
 if(placing){const d=D[placing.type];if(d.range){hx.strokeStyle=placing.ok?'#5fd38a':'#ff5a4a';hx.lineWidth=1.5;hx.setLineDash([6,6]);circ((placing.tx+d.w/2)*TS,(placing.ty+d.h/2)*TS,d.range,1);hx.stroke();hx.setLineDash([])}}
 if(G&&G.moved&&!G.held&&G.mode==='lasso'&&G.pts.length>1){hx.strokeStyle='#7dffa8';hx.fillStyle='rgba(125,255,168,.1)';hx.lineWidth=2;hx.setLineDash([6,5]);hx.beginPath();G.pts.forEach((p,i)=>i?hx.lineTo(p.x,p.y):hx.moveTo(p.x,p.y));hx.closePath();hx.fill();hx.stroke();hx.setLineDash([])}
 if(G&&G.moved&&!G.held&&G.mode==='path'&&G.pts.length>1){hx.strokeStyle=amMode?'#ff9a3a':'#7dffa8';hx.lineWidth=3;hx.lineCap='round';hx.beginPath();let l;G.pts.forEach((p,i)=>{l=w2s(p.x,p.y,1);i?hx.lineTo(l.x,l.y):hx.moveTo(l.x,l.y)});hx.stroke();hx.fillStyle=hx.strokeStyle;hx.beginPath();hx.arc(l.x,l.y,6,0,TAU);hx.fill()}}

function setGfx(v){gfx=v;for(const q of XL){q.l.visible=!!gfx;q.t=q.lf}{const g=$('grade');if(g)g.style.display=gfx?'':'none';cv.classList.toggle('grd',!!gfx)}pr=Math.min(window.devicePixelRatio||1,gfx?QPR:1.3);REN.setPixelRatio(pr);REN.setSize(W,H,false);REN.shadowMap.enabled=!!gfx;sun.castShadow=!!gfx;for(const m_ of[MAT,MAT_RS,MAT_BAT,...txMats()])m_.needsUpdate=true;groundMat.needsUpdate=true;if(groundMat.userData.sh)groundMat.userData.sh.uniforms.gdQ.value=gfx?1:0;if(world)world.traverse(o=>{if(o.material)o.material.needsUpdate=true});const s=H*pr/(2*TANF);psF.mat.uniforms.sc.value=psS.mat.uniforms.sc.value=s;}
let hudDt=.016;
/* the fog layers float above the ground (draped +25; the unexplored sheet flat at 54) so tall things stay hidden. Seen at an
   angle they would be drawn off to one side of the ground they cover: shift their textures along the view so each fog cell
   sits over its own ground (exact at the screen centre) */
function fogAlign(){if(fogAlign.off){fogTex.offset.set(0,0);fogTex2.offset.set(0,0);return}const P=CAMR.position,g=GH(clamp(cam.x,0,WORLD-1),clamp(cam.y,0,WORLD-1)),dy=P.y-g;if(dy<5)return;const sx=(P.x-cam.x)/dy,sz=(P.z-cam.y)/dy,h2=Math.max(0,54-g);
 fogTex.offset.set(-25*sx/WORLD,-25*sz/WORLD);fogTex2.offset.set(-h2*sx/WORLD,-h2*sz/WORLD)}
function render(dt){hudDt=Math.min(.1,Math.max(.001,(performance.now()-(render.lt||performance.now()))/1000));render.lt=performance.now();{const n_=performance.now();if(n_-terrChk>8000){terrChk=n_;repaintTerrain()}}cam.sh=Math.max(0,cam.sh-dt*2.2);camUpdate();fogAlign();const tt=performance.now()/1000,e=Math.round(cam.d*(1.05+.4*camLow())),sc=sun.shadow.camera;
 if(sc.right!==e){sc.left=-e;sc.right=e;sc.top=e;sc.bottom=-e;sc.near=100;sc.far=3000;sc.updateProjectionMatrix()}
 const sf=cam.d*(.12+.12*camLow()),sx_=cam.x-sf*Math.sin(cam.a),sy_=cam.y-sf*Math.cos(cam.a);sun.position.set(sx_+SUN.x*1400,SUN.y*1400,sy_+SUN.z*1400);sun.target.position.set(sx_,0,sy_);sun.target.updateMatrixWorld();
 const sd=paused&&!RP?0:dt;sync(tt,sd);subShadeTick(sync.n);brgFx(sd);batSync();txSync(sd);flSync();tmkSync(sd);voTick();sfxLoops();updSelGlow(tt);fxUpd(sd);psF.upd(sd);psS.upd(sd);updFog(dt);waterMat.uniforms.t.value=tt;decoAnim(dt,tt);REN.render(SC,CAMR);if(SNAP.want){SNAP.want=0;snapNow()}hud();
 if(gfx&&autoG&&!paused&&!RP){emaDt+=(dt-emaDt)*.05;if(emaDt>.036){slowT+=dt;if(slowT>5){setGfx(0);toast('Graphics lowered for smoother play')}}else slowT=0}}
const icons={};
const sils={};
function silhouette(src){const W0=src.width,H0=src.height,t=document.createElement('canvas');t.width=W0;t.height=H0;const x=t.getContext('2d');x.drawImage(src,0,0);const im=x.getImageData(0,0,W0,H0),a=im.data;let x0=W0,y0=H0,x1=-1,y1=-1;
 for(let y=0;y<H0;y++)for(let i=0;i<W0;i++){const p=(y*W0+i)*4;if(a[p+3]>60){if(i<x0)x0=i;if(i>x1)x1=i;if(y<y0)y0=y;if(y>y1)y1=y}}
 if(x1<0)return'';const w=x1-x0+1,h=y1-y0+1,o=document.createElement('canvas'),S=3;o.width=Math.ceil(w/h*14*S);o.height=14*S;const ox=o.getContext('2d');
 // solid green profile with a slightly brighter rim so the shape reads at tiny sizes
 const m=document.createElement('canvas');m.width=w;m.height=h;const mx_=m.getContext('2d'),mi=mx_.createImageData(w,h);
 for(let y=0;y<h;y++)for(let i=0;i<w;i++){const p=((y+y0)*W0+i+x0)*4,q=(y*w+i)*4;if(a[p+3]>60){mi.data[q]=124;mi.data[q+1]=240;mi.data[q+2]=138;mi.data[q+3]=255}}
 mx_.putImageData(mi,0,0);ox.imageSmoothingEnabled=true;ox.drawImage(m,0,0,o.width,o.height);return o.toDataURL()}
/* bounding box of the visible parts only (hidden kits such as cables or rocket pods don't count) */
function visBox(o){const B_=new T3.Box3(),t=new T3.Box3();o.updateMatrixWorld(true);(function w(n){if(!n.visible)return;if(n.isMesh){n.geometry.computeBoundingBox();t.copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld);B_.union(t)}for(const ch of n.children)w(ch)})(o);return B_}
/* soldiers: a thin light outline so the small dark figures read on the dark card */
function haloIcon(c){const W=c.width,o=document.createElement('canvas');o.width=o.height=W;const x=o.getContext('2d'),t=document.createElement('canvas');t.width=t.height=W;const tx=t.getContext('2d');
 tx.drawImage(c,0,0);tx.globalCompositeOperation='source-in';tx.fillStyle='rgba(225,236,214,.9)';tx.fillRect(0,0,W,W);for(const[dx,dy]of[[-1.6,0],[1.6,0],[0,-1.6],[0,1.6],[-1.1,-1.1],[1.1,-1.1],[-1.1,1.1],[1.1,1.1]])x.drawImage(t,dx,dy);x.drawImage(c,0,0);return o.toDataURL()}
function makeIcons(){try{const c=document.createElement('canvas');c.width=c.height=120;const r=new T3.WebGLRenderer({canvas:c,alpha:true,antialias:true,preserveDrawingBuffer:true});r.outputColorSpace=T3.SRGBColorSpace;r.toneMapping=T3.ACESFilmicToneMapping;r.toneMappingExposure=1.25;
  const s=new T3.Scene();s.add(new T3.HemisphereLight(0xe2eeff,0x6b5a40,.85*PI));const l=new T3.DirectionalLight(0xfff2d8,1.25*PI);l.position.set(-2,4,3);s.add(l);const cm=new T3.PerspectiveCamera(28,1,1,3000);
  for(const k in D){const d=D[k];ICN=d.arm==='inf'?1:0;const m=makeModel({type:k,team:0,b:d.b,d});ICN=0;let sz=d.b?Math.max(d.w,d.h)*TS*(d.coastal?1.35:1.05):d.arm==='inf'?(k==='fpv'?31:k==='stinger'?24:21):k==='tlt'?72:k==='ucav'||k==='heli'||k==='f47'?46:k==='pb'?33:k==='ss'?46:d.nav?(d.r*2.45):36,cy=d.b?d.ht*.3:d.air?0:d.nav?3:d.arm==='inf'?(k==='fpv'?10:k==='stinger'?8.5:6.5):6;if(!d.b&&!d.air&&!d.nav&&d.arm!=='inf'){const v=new T3.Box3().setFromObject(m).getSize(new T3.Vector3());sz=Math.max(sz,v.x*.8)}
   if(d.arm==='inf'||k==='pb'){/* frame by what is drawn: soldiers fill the card, the patrol boat matches the other ships */m.rotation.y=.55;const bx=visBox(m),c_=bx.getCenter(new T3.Vector3()),v=bx.getSize(new T3.Vector3());m.position.x-=c_.x;m.position.z-=c_.z;
    if(d.arm==='inf'){sz=Math.max(v.y*1.02,Math.hypot(v.x,v.z)*.62,11);cy=c_.y*.92}else{sz=Math.max(v.x,v.z)*.95;cy=c_.y*.6}}if(!d.b)m.rotation.y=.55;if(m.userData.cargoS)m.userData.cargoS.forEach(t=>t.visible=true);
   s.add(m);cm.position.set(sz*1.1,cy+sz*1.25,sz*1.75);cm.lookAt(0,cy,0);r.render(s,cm);icons[k]=d.arm==='inf'?haloIcon(c):c.toDataURL();
   if(!d.b){m.rotation.set(0,0,0);if(m.userData.cargoS)m.userData.cargoS.forEach(t=>t.visible=false);const H=sz*.75,oc=new T3.OrthographicCamera(-H,H,H,-H,1,4000);oc.position.set(0,cy,sz*3);oc.lookAt(0,cy,0);r.render(s,oc);sils[k]=silhouette(c)}
   s.remove(m)}
  r.dispose();try{r.forceContextLoss()}catch(_){}}catch(e){}}
makeIcons();
const icon=k=>icons[k]||'';const sil=k=>sils[k]||icons[k]||'';
const mm=$('mm'),mx=mm.getContext('2d');
let rdrT=0,rdrWarn=-99;const RDR=[];
// selection ring textures: thinner strokes for bigger rings so every unit's ring is the same line width on the ground
// selection rings are drawn by a shader so the line is the same width on the ground for every unit; only the ring's size follows the unit
const SGV='varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 SGF='uniform float s,hw,op;varying vec2 vU;float bd(float d,float w,float a){return 1.-smoothstep(w-a,w+a,d);}void main(){float r=length(vU-.5)*s,R=min(.40*s,.5*s-1.15*hw),d=abs(r-R),a=max(fwidth(r),.001);vec4 c=vec4(0.,.102,.031,.6*bd(d,1.08*hw,a));c=mix(c,vec4(.169,1.,.369,1.),bd(d,.63*hw,a));c=mix(c,vec4(.659,1.,.745,1.),bd(d,.225*hw,a));if(c.a<.01)discard;gl_FragColor=vec4(c.rgb,c.a*op);}';
function updSelGlow(tt){if(!SG.length){
  for(let i=0;i<60;i++){const pg_=new T3.PlaneGeometry(1,1);pg_.rotateX(-PI/2);const g=new T3.Mesh(pg_,new T3.ShaderMaterial({uniforms:{s:{value:1},hw:{value:1},op:{value:1}},vertexShader:SGV,fragmentShader:SGF,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6}));g.rotation.order='YZX';g.renderOrder=1;g.visible=false;SC.add(g);SG.push(g)}}
 let n=0;for(const e of sel){if(e.dead||e.b||n>=SG.length||!seen(e))continue;const g=SG[n++],air=e.d.air,ud=e.m&&e.m.userData,afloat=!air&&!e.d.nav&&e.d.amph&&(e.gh||0)<0,gh=air||e.d.nav||afloat?GH(e.x,e.y):surfH(e),s=e.r*(air?2.6:e.d.arm==='inf'?3.4:e.d.nav?1.75:3.1)*(1+.03*Math.sin(tt*3.5));{const u=g.material.uniforms;u.s.value=s;u.hw.value=Math.min(1,cam.d/(W>H?560:860))}
  g.position.set(e.x,gh+(e.d.nav||afloat?1.6:1.2),e.y);g.scale.set(s,1,s);
  if(!air&&!e.d.nav&&!afloat&&ud&&ud.pt!==undefined)g.rotation.set(ud.rl,-e.ang,ud.pt);else g.rotation.set(0,0,0);
  g.material.uniforms.op.value=air?.6:1;g.visible=true}for(;n<SG.length;n++)SG[n].visible=false}
let brG=null;const BRG_FIX=12,SEC_HP=2000;
function brgInit(){bridges.forEach((B,k)=>{const V_=B.ax===1,x0=V_?B.x0-1:B.x0,x1=V_?B.x1+1:B.x1,y0=V_?B.y0:B.y0-1,y1=V_?B.y1:B.y1+1;B.tiles=[];
  for(let y=Math.max(0,y0);y<=Math.min(NN,y1);y++)for(let x=Math.max(0,x0);x<=Math.min(NN,x1);x++){const i=y*MW+x;if(hgt[i]>0&&WET[terr[i]])B.tiles.push([i,terr[i],hgt[i],hax[i]])}
  B.X0=B.x0*TS;B.X1=(B.x1+1)*TS;B.Y0=B.y0*TS;B.Y1=(B.y1+1)*TS;B.dead=false;B.broken=false;B.tsec=null;if(!B.secs)B.secs=[{parts:[],cx:(B.X0+B.X1)/2,cy:(B.Y0+B.Y1)/2,lo:V_?B.Y0:B.X0,hi:V_?B.Y1:B.X1}];for(const S of B.secs){S.st=0;S.hp=SEC_HP;S.t=0}B.hp=SEC_HP*B.secs.length;
  for(const T_ of B.tiles){const c=V_?(((T_[0]/MW)|0)+.5)*TS:(T_[0]%MW+.5)*TS;let k=B.secs.findIndex(S=>c>=S.lo&&c<S.hi);if(k<0)k=c<B.secs[0].lo?0:B.secs.length-1;T_[4]=k}
  const ex=V_?[[(B.x0+1)*TS,B.Y0-TS*1.5],[(B.x0+1)*TS,B.Y1+TS*1.5]]:[[B.X0-TS*1.5,(B.y0+1)*TS],[B.X1+TS*1.5,(B.y0+1)*TS]];B.ends=ex;
  B.ft={id:900000+k,x:(B.X0+B.X1)/2,y:(B.Y0+B.Y1)/2,r:Math.max(B.X1-B.X0,B.Y1-B.Y0)*.42,b:0,brg:B,team:-3,hp:B.hp,max:B.hp,d:{n:'Bridge',arm:'bldg',sight:0},gh:20,dead:false};byId.set(B.ft.id,B.ft)})}
const brgAt=(wx,wy)=>bridges.find(B=>B.tiles&&wx>=B.X0-8&&wx<=B.X1+8&&wy>=B.Y0-8&&wy<=B.Y1+8);
const secAlive=S=>S.st===0;
function brgNear(B,x,y){let b=null,bd=1e9;for(const S of B.secs)if(secAlive(S)){const d=hyp(S.cx-x,S.cy-y);if(d<bd){bd=d;b=S}}return b}
function brgAim(B){const S=B.tsec&&secAlive(B.tsec)?B.tsec:null;if(S){B.ft.x=S.cx;B.ft.y=S.cy;B.ft.r=Math.max(20,(S.hi-S.lo)*.45)}}
function brgDmg(B,dmg,src,x,y){if(B.near){mbDmg(B,dmg,src);return}if(B.dead||!B.ft)return;let S;
 if(x!==undefined)S=brgNear(B,x,y);else{if(!B.tsec||!secAlive(B.tsec))B.tsec=src?brgNear(B,src.x,src.y):brgNear(B,B.ft.x,B.ft.y);S=B.tsec}
 if(!S)return;S.hp-=dmg;S.hit=.12;B.ft.hit=.12;if(!B.tsec)B.tsec=S;brgAim(B);if(S.hp<=0)secCollapse(B,S);B.hp=B.secs.reduce((a,q)=>a+(secAlive(q)?Math.max(0,q.hp):0),0);B.ft.hp=B.hp}
function secCollapse(B,S){if(NETS)nsEv(['bc',bridges.indexOf(B),B.secs.indexOf(S)]);S.st='fall';S.t=0;S.hp=0;B.broken=true;const k=B.secs.indexOf(S),m_=miniT.getContext('2d'),V_=B.ax===1;
 for(const T_ of B.tiles){if(T_[4]!==k)continue;const i=T_[0];hgt[i]=0;hax[i]=0;if(terr[i]===5)terr[i]=2;m_.fillStyle=TH.mc[2]||'#2a5a7a';m_.fillRect(i%MW,(i/MW)|0,1,1)}
 for(const e of ents){if(e.dead||e.d.air||e.d.nav)continue;const al=V_?e.y:e.x;if(al>=S.lo-2&&al<=S.hi+2&&e.x>=B.X0-4&&e.x<=B.X1+4&&e.y>=B.Y0-4&&e.y<=B.Y1+4)kill(e,null)}
 blockDirty=true;for(let q=0;q<3;q++){const f=(q+.5)/3,x=V_?S.cx:S.lo+(S.hi-S.lo)*f,y=V_?S.lo+(S.hi-S.lo)*f:S.cy;setTimeout(()=>{boom(x,y,26,false,18);addChunks(x,y,18,20,10)},q*120)}
 for(const e of ents){if(e.dead)continue;if(e.ord&&e.ord.t==='atk'&&e.ord.id===B.ft.id){e.ord=null;e.path=null}if(e.tgt===B.ft.id)e.tgt=0}
 const nx=brgNear(B,S.cx,S.cy);B.tsec=nx;if(nx)brgAim(B);
 if(!nx){B.dead=true;B.ft.dead=true;byId.delete(B.ft.id)}
 if(visAt(S.cx,S.cy)||expl[tile(S.cy)*MW+tile(S.cx)]){toast(B.dead?'A bridge has been destroyed':'Bridge section destroyed');sfx('COLLAPSE',S.cx,S.cy);cam.sh=Math.max(cam.sh,6)}}
function brgFx(dt){if(!dt||!bridges)return;let rb=false;for(const B of bridges){if(!B.secs||!B.ft)continue;const V_=B.ax===1;
 for(const S of B.secs){const g=S.g;
  if(S.st==='fall'){S.t+=dt;const k=Math.min(1,S.t/1.7);if(g){g.position.y=19-70*k*k;const tl=(S.tl||(S.tl=(Math.random()<.5?-1:1)))*(.08+k*.75);if(V_)g.rotation.x=tl;else g.rotation.z=tl}
   if(!S.spl&&k>.45){S.spl=1;for(let q=0;q<26;q++){const x=S.cx+(V_?R1()*30:R1()*(S.hi-S.lo)*.5),y=S.cy+(V_?R1()*(S.hi-S.lo)*.5:R1()*30);psS.add(x,2,y,R1()*18,30+Math.random()*40,R1()*18,1.2+Math.random()*.6,6,22,.92,.96,1,.7,60)}sfx('SPLASH',S.cx,S.cy)}
   else if(k<.45&&Math.random()<dt*30)psS.add(S.cx+R1()*24,14-k*30,S.cy+R1()*24,R1()*6,-4,R1()*6,.9,4,12,.45,.43,.4,.5,40);
   if(k>=1){S.st='gone';rb=true}continue}
  if(S.st!==0||S.hp>=SEC_HP)continue;const f=S.hp/SEC_HP;if(!visAt(S.cx,S.cy))continue;
  if(f<.7){S.sm=(S.sm||0)-dt;if(S.sm<=0){S.sm=f<.35?.06:.16;psS.add(S.cx+R1()*(V_?24:(S.hi-S.lo)*.45),21,S.cy+R1()*(V_?(S.hi-S.lo)*.45:24),R1()*4,12+Math.random()*10,R1()*4,2.6+Math.random(),12,40,.22,.22,.22,.6)}}
  if(f<.35){if(Math.random()<dt*26)psF.add(S.cx+R1()*(V_?20:(S.hi-S.lo)*.4),21,S.cy+R1()*(V_?(S.hi-S.lo)*.4:20),R1()*3,16+Math.random()*12,R1()*3,.55+Math.random()*.35,13,3,1,.55,.18,.95);
   if(Math.random()<dt*1.5){const x=S.cx+R1()*24,y=S.cy+R1()*24;psS.add(x,15,y,R1()*4,-6,R1()*4,1.1,3,2,.4,.38,.36,.95,120)}}
  if(g){const sag=f<.35?(1-f/.35):0,tl=(S.tl||(S.tl=(Math.random()<.5?-1:1)))*sag*.05;g.position.y=19-sag*2.6;if(V_)g.rotation.x=tl;else g.rotation.z=tl}}}
 if(rb)rebuildBridges()}
function brgRepair(B){if(NETS)nsEv(['brp',bridges.indexOf(B)]);B.dead=false;B.broken=false;B.tsec=null;for(const S of B.secs){S.st=0;S.hp=SEC_HP;S.t=0;S.spl=0;S.tl=0}B.hp=SEC_HP*B.secs.length;B.ft.hp=B.hp;B.ft.max=B.hp;B.ft.x=(B.X0+B.X1)/2;B.ft.y=(B.Y0+B.Y1)/2;B.ft.r=Math.max(B.X1-B.X0,B.Y1-B.Y0)*.42;B.ft.dead=false;byId.set(B.ft.id,B.ft);const m_=miniT.getContext('2d');for(const[i,t,h,a]of B.tiles){terr[i]=t;hgt[i]=h;hax[i]=a;m_.fillStyle='#8c9093';m_.fillRect(i%MW,(i/MW)|0,1,1)}blockDirty=true;rebuildBridges();toast('Bridge repaired');sfx('ok')}
function rebuildBridges(){if(!world)return;if(brG){world.remove(brG);brG.traverse(o=>{if(o.isMesh)o.geometry.dispose()})}brG=new T3.Group();const L=[];
 for(const B of bridges){if(!B.parts)continue;if(!B.secs){for(const q of B.parts)L.push(q);continue}for(const q of B.ruin)L.push(q);
  for(const S of B.secs){S.g=null;if(S.st==='gone'||!S.parts.length)continue;const g=new T3.Group();addMeshes(g,build(S.parts),true,true);g.position.set(S.cx,19,S.cy);g.children.forEach(c=>c.position.set(-S.cx,-19,-S.cy));brG.add(g);S.g=g}}
 if(L.length)addMeshes(brG,build(L),true,true);world.add(brG)}
function updRadar(dt){if((rdrT-=dt)>0)return;rdrT=.4;RDR.length=0;for(const e of ents)if(!e.dead&&e.type==='rdr'&&e.done&&ally0(e.team)&&!(e.sabT>time))RDR.push(e);if(!RDR.length)return;let fresh=0;
 for(const e of ents){if(e.dead||!e.d.air||!foe(0,e.team))continue;let ok=false;for(const r of RDR)if(hyp(e.x-r.x,e.y-r.y)<r.d.radar){ok=true;break}
  if(ok){if(!(e.rdT>time-1.5))fresh++;e.rdT=time+.9}}
 if(fresh&&time-rdrWarn>9){rdrWarn=time;toast('Radar: '+(fresh>1?fresh+' enemy aircraft incoming':'enemy aircraft incoming'),1);sfx('bad')}}
function drawMini(){const s=mm.width/MW;mx.clearRect(0,0,mm.width,mm.height);mx.imageSmoothingEnabled=false;mx.drawImage(miniT,0,0,mm.width,mm.height);
 const SS=new Set(sel);for(const e of ents){if(e.dead||!seen(e))continue;const on=SS.has(e);if(e.pile)mx.fillStyle='#f2b33d';else mx.fillStyle=on?'#8dffb0':MMC[teams[e.team].col];const r=(e.b?e.d.w*s*.5:s*.75)*(on&&!e.b?1.35:1);mx.fillRect(e.x/TS*s-r,e.y/TS*s-r,r*2,r*2)}
 mx.imageSmoothingEnabled=true;mx.drawImage(fogC,0,0,mm.width,mm.height);/* unexplored parts let the battlefield show through */mx.globalCompositeOperation='destination-out';mx.globalAlpha=.62;mx.drawImage(fogC,0,0,mm.width,mm.height);mx.globalAlpha=1;mx.globalCompositeOperation='source-over';
 if(RDR.length){mx.setLineDash([3,3]);mx.strokeStyle='rgba(109,255,216,.45)';mx.lineWidth=1.2;for(const r of RDR){mx.beginPath();mx.arc(r.x/TS*s,r.y/TS*s,r.d.radar/TS*s,0,TAU);mx.stroke()}mx.setLineDash([]);const bl=(performance.now()/260|0)%2;for(const e of ents){if(e.dead||!(e.rdT>time))continue;const X=e.x/TS*s,Y=e.y/TS*s;mx.fillStyle='#ff3b30';mx.beginPath();mx.arc(X,Y,s*1.5,0,TAU);mx.fill();if(bl){mx.strokeStyle='rgba(255,90,74,.8)';mx.lineWidth=1;mx.beginPath();mx.arc(X,Y,s*3,0,TAU);mx.stroke()}}}
 for(const sw of sweeps){const x=sweepX(sw)*s;mx.fillStyle='rgba(120,225,255,.25)';mx.fillRect(x-SWB*s*.6,0,SWB*s*1.2,mm.height);mx.fillStyle='rgba(170,240,255,.9)';mx.fillRect(x-1,0,2,mm.height)}
 for(const p of pings){const X=p.x/TS*s,Y=p.y/TS*s;if(p.k==='spot'){const ph=(p.t*1.6)%1;mx.fillStyle=`rgba(255,60,50,${.55+.45*Math.sin(p.t*9)**2})`;mx.beginPath();mx.arc(X,Y,3.2,0,TAU);mx.fill();mx.strokeStyle=`rgba(255,80,70,${ph})`;mx.lineWidth=2;mx.beginPath();mx.arc(X,Y,3+(1-ph)*12,0,TAU);mx.stroke();continue}mx.strokeStyle='#ff5a4a';mx.lineWidth=2;mx.beginPath();mx.arc(X,Y,4+(p.t%1)*10,0,TAU);mx.stroke()}
 const q=[s2w(0,0),s2w(W,0),s2w(W,H),s2w(0,H)];if(q.every(Boolean)){mx.strokeStyle='#fff';mx.lineWidth=1.5;mx.beginPath();q.forEach((p,i)=>i?mx.lineTo(p.x/TS*s,p.y/TS*s):mx.moveTo(p.x/TS*s,p.y/TS*s));mx.closePath();mx.stroke()}
 for(const u of ents)if(!u.dead&&u.team===0&&u.ga){mx.strokeStyle='#ffd24a';mx.lineWidth=1.5;mx.beginPath();mx.arc(u.ga.x/TS*s,u.ga.y/TS*s,Math.max(3,u.ga.r/TS*s),0,7);mx.stroke()}
 for(const u of ents){if(u.dead||u.team!==0||!u.sh)continue;const S=u.sh,R=Math.max(3,SHR/TS*s);mx.lineWidth=1.5;if(S.ax!==undefined){mx.strokeStyle='#7dffa8';mx.beginPath();mx.arc(S.ax/TS*s,S.ay/TS*s,R,0,7);mx.stroke()}if(S.bx!==undefined){mx.strokeStyle='#ffb35a';mx.beginPath();mx.arc(S.bx/TS*s,S.by/TS*s,R,0,7);mx.stroke()}}
 if(wpMode&&wps.length){mx.strokeStyle='#ffd24a';mx.fillStyle='#ffd24a';mx.lineWidth=1.5;mx.beginPath();wps.forEach((p,i)=>i?mx.lineTo(p.x/TS*s,p.y/TS*s):mx.moveTo(p.x/TS*s,p.y/TS*s));mx.stroke();for(const p of wps){mx.beginPath();mx.arc(p.x/TS*s,p.y/TS*s,3,0,7);mx.fill()}}}

