/* ---------- How to Play: animated cards ---------- */
const TUT=(()=>{
 const BL='#5ab0ff',RD='#ff5a4a',GN='#7cf08a',W_=320,H_=200;
 const lerp=(a,b,t)=>a+(b-a)*t,cl=t=>t<0?0:t>1?1:t,ez=t=>{t=cl(t);return t*t*(3-2*t)};
 const kf=(t,K)=>{if(t<=K[0][0])return K[0].slice(1);for(let i=0;i<K.length-1;i++){const a=K[i],b=K[i+1];if(t<=b[0]){const u=ez((t-a[0])/(b[0]-a[0]));return a.slice(1).map((v,k)=>lerp(v,b[k+1],u))}}return K[K.length-1].slice(1)};
 const rr=(g,x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
 const TR=[[30,40],[290,36],[24,170],[300,168],[160,22],[60,100],[268,120],[120,180],[220,190],[10,120]];
 let BGP=null;
 function bg(g,ox,oy,z){if(!BGP){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#5b6a43';x.fillRect(0,0,64,64);for(let i=0;i<160;i++){x.fillStyle=Math.random()<.5?'rgba(40,52,28,.18)':'rgba(150,160,110,.12)';x.fillRect(Math.random()*64,Math.random()*64,1+Math.random()*2.5,1+Math.random()*2.5)}BGP=g.createPattern(c,'repeat')}
  g.fillStyle=BGP;g.fillRect(0,0,W_,H_);g.save();g.translate(W_/2,H_/2);g.scale(z||1,z||1);g.translate(-W_/2+(ox||0),-H_/2+(oy||0));g.fillStyle=BGP;g.fillRect(-200,-150,800,500);
  g.fillStyle='rgba(30,44,22,.18)';g.beginPath();g.ellipse(230,60,46,22,.3,0,7);g.fill();g.fillStyle='#2d6468';g.beginPath();g.ellipse(-60,150,60,30,0,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=1;g.beginPath();g.ellipse(-60,150,54,25,0,0,7);g.stroke();
  g.strokeStyle='#38393d';g.lineWidth=11;g.beginPath();g.moveTo(-80,170);g.quadraticCurveTo(160,120,400,150);g.stroke();g.strokeStyle='#c9b35a';g.lineWidth=.9;g.setLineDash([5,5]);g.beginPath();g.moveTo(-80,170);g.quadraticCurveTo(160,120,400,150);g.stroke();g.setLineDash([]);
  for(const[x,y]of TR){g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(x+3,y+3,6.5,0,7);g.fill();g.fillStyle='#24401e';g.beginPath();g.moveTo(x,y-7);g.lineTo(x+6.5,y+3);g.lineTo(x-6.5,y+3);g.closePath();g.fill();g.fillStyle='#35592a';g.beginPath();g.moveTo(x,y-7);g.lineTo(x+6.5,y+3);g.lineTo(x,y+1);g.closePath();g.fill()}return()=>g.restore()}
 // ---- real unit sprites rendered from the game's own 3D models ----
 let SR=null,sprBudget=0;const SPC={},IMC={},ICI={},K_=.6;
 function sprR(){if(SR)return SR;const c=document.createElement('canvas');c.width=c.height=112;const r=new T3.WebGLRenderer({canvas:c,alpha:true,antialias:true,preserveDrawingBuffer:true});r.outputColorSpace=T3.SRGBColorSpace;r.toneMapping=T3.ACESFilmicToneMapping;r.toneMappingExposure=1.25;
  const sc=new T3.Scene();sc.add(new T3.HemisphereLight(0xe2eeff,0x6b5a40,.9*PI));const l=new T3.DirectionalLight(0xfff2d8,1.25*PI);l.position.set(-2,4,3);sc.add(l);return SR={c,r,sc}}
 function spr(type,col){const k=type+'|'+col;if(SPC[k])return SPC[k];if(sprBudget<=0)return null;sprBudget--;
  try{const{c,r,sc}=sprR(),d=D[type],sv=teams;teams=[{col}];const m=makeModel({type,team:0,b:d.b,d});teams=sv;if(m.userData.cargoS)m.userData.cargoS.forEach(t=>t.visible=false);
   const sz=new T3.Box3().setFromObject(m).getSize(new T3.Vector3()),R_=Math.max(sz.x,sz.z)*.6+sz.y*.3+2,cy=sz.y*.35;sc.add(m);const cam=new T3.OrthographicCamera(-R_,R_,R_,-R_,1,6000);cam.position.set(0,cy+2000*Math.sin(PITCH),2000*Math.cos(PITCH));cam.lookAt(0,cy,0);
   const N=d.b?1:16,A=document.createElement('canvas');A.width=112*N;A.height=112;const ax=A.getContext('2d');
   for(let i=0;i<N;i++){m.rotation.y=-(i/N)*TAU;r.render(sc,cam);ax.drawImage(c,i*112,0)}sc.remove(m);return SPC[k]={A,N,R:R_}}catch(e){return SPC[k]={A:null,N:1,R:20}}}
 const TCOL=c=>c===RD?1:0;
 function ring(g,x,y,r){g.strokeStyle='rgba(0,26,8,.6)';g.lineWidth=2.6;g.beginPath();g.ellipse(x,y,r,r*.79,0,0,7);g.stroke();g.strokeStyle='#2bff5e';g.lineWidth=1.5;g.beginPath();g.ellipse(x,y,r,r*.79,0,0,7);g.stroke()}
 function unit(g,type,x,y,team,a,sel,hp,fb){const S=spr(type,team===1?1:0);const air=D[type].air;
  if(S&&S.A){const w=S.R*2*K_,fi=((Math.round(((a||0)%TAU+TAU)%TAU/TAU*S.N))%S.N);g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(x+(air?10:2),y+(air?14:3),w*.3,w*.2,0,0,7);g.fill();if(sel)ring(g,x,y+(air?14:1),w*.42);g.drawImage(S.A,fi*112,0,112,112,x-w/2,y-w/2-(air?6:0),w,w)}
  else if(fb)fb();if(hp!==undefined)bar(g,x,y-14,hp)}
 function tank(g,x,y,c,a,sel,hp,ty){unit(g,ty||'mbt',x,y,TCOL(c),a,sel,hp,()=>{g.save();g.translate(x,y);if(sel)ring(g,0,1,12);g.rotate(a||0);g.fillStyle=c;rr(g,-10,-7,20,13,3);g.fill();g.fillStyle='#e8eef2';g.beginPath();g.arc(0,-.5,4.2,0,7);g.fill();g.fillRect(2,-1.6,10,2.2);g.restore()})}
 function inf(g,x,y,c,sel,a){const ty=c==='#f2c84b'?'eng':c==='#2d3135'?'sf':'rifle';unit(g,ty,x,y,TCOL(c),a===undefined?-.6:a,sel,undefined,()=>{if(sel)ring(g,x,y+3,7);g.fillStyle=c;g.beginPath();g.arc(x,y,3.6,0,7);g.fill()})}
 const BTY={HQ:'cc',BAR:'bk',FAC:'wf',SUP:'sc',PWR:'pp',RKT:'rl',TC:'tc'};
 function bld(g,x,y,s,c,p,lbl){p=p===undefined?1:p;const ty=BTY[lbl]||'pp',S=spr(ty,TCOL(c));
  if(S&&S.A){const w=s*2.2;g.save();if(p<1){g.beginPath();g.rect(x-w/2,y-w/2+w*(1-p)*.8,w,w);g.clip();g.globalAlpha=.85}g.drawImage(S.A,0,0,112,112,x-w/2,y-w/2,w,w);g.restore();
   if(p<1){g.strokeStyle='#f2b33d';g.lineWidth=1.2;g.setLineDash([3,3]);g.strokeRect(x-s/2-2,y-s/2,s+4,s);g.setLineDash([]);g.fillStyle='rgba(0,0,0,.6)';g.fillRect(x-12,y+s/2+3,24,3);g.fillStyle='#f2b33d';g.fillRect(x-12,y+s/2+3,24*p,3)}}
  else{g.fillStyle='#7c7f80';g.fillRect(x-s/2,y-s/2+s*(1-p),s,s*p);g.fillStyle=c;g.fillRect(x-s/2,y-s/2+s*(1-p),s,Math.min(5,s*p))}}
 function bar(g,x,y,v){g.fillStyle='rgba(0,0,0,.6)';g.fillRect(x-12,y,24,3.5);g.fillStyle=v>.6?'#5fe07a':v>.3?'#f2c84b':'#ff5a4a';g.fillRect(x-12,y,24*v,3.5)}
 // ---- the game's own button look ----
 const img=src=>{if(!src)return null;let m=IMC[src];if(!m){m=IMC[src]=new Image();m.src=src}return m.complete&&m.naturalWidth?m:null};
 function icI(k,col){const key=k+col;let m=ICI[key];if(!m){const raw=k.startsWith('<svg')?k:(IC[k]||'');const svg=raw.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke="'+col+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ').replace(/class="f"/g,'fill="'+col+'" stroke="none"').replace(/style="stroke-width:3"/g,'stroke-width="3"');m=ICI[key]=new Image();m.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}return m.complete&&m.naturalWidth?m:null}
 const STB={on:['rgba(70,52,12,.62)','#f2b33d','#f2b33d'],ok:['rgba(28,84,46,.7)','#5fd38a','#d3fbe0'],bad:['rgba(84,30,24,.62)','#c9675b','#ffcfc7'],red:['rgba(90,26,20,.6)','#ff5a4a','#ffd5cf'],'':['rgba(14,24,30,.66)','rgba(150,205,225,.55)','#e2eaec']};
 function glass(g,x,y,w,h,st,r){const S_=STB[st||'']||STB[''];g.fillStyle=S_[0];rr(g,x,y,w,h,r||4);g.fill();g.strokeStyle=S_[1];g.lineWidth=st?1.2:.8;g.stroke();return S_[2]}
 function cbtn(g,x,y,w,h,ik,lbl,st){const c=glass(g,x,y,w,h,st),im=ik&&icI(ik,c);g.fillStyle=c;g.textAlign='center';
  if(lbl&&h>=20){if(im)g.drawImage(im,x+w/2-5,y+2,10,10);g.font='700 5.4px system-ui';g.fillText(lbl,x+w/2,y+h-3.2)}
  else if(lbl){g.font='700 6px system-ui';const tw=g.measureText(lbl).width,ox=im?6:0;if(im)g.drawImage(im,x+w/2-(tw+12)/2,y+h/2-5,10,10);g.fillText(lbl,x+w/2+ox,y+h/2+2.2)}
  else if(im)g.drawImage(im,x+w/2-6,y+h/2-6,12,12)}
 const CATN=[['inf','Infantry'],['veh','Vehicles'],['air','Aircraft'],['nav','Naval'],['base','Base'],['def','Defense']];
 function cats(g,on){CATN.forEach(([k,n],i)=>{const y=22+i*28;cbtn(g,4,y,32,25,k==='def'?DEF_ICO:k,n,i===on?'on':'')})}
 function card(g,x,y,k,on,badge){const d=D[k];g.fillStyle='#141c21';rr(g,x,y,36,34,4);g.fill();g.strokeStyle=on?'#f2b33d':'#2c3c45';g.lineWidth=on?1.3:.8;g.stroke();const m=img(icon(k));if(m)g.drawImage(m,x+6,y+1,24,24);
  g.fillStyle='#e2eaec';g.textAlign='center';{const nm=short(d.n).toUpperCase();let fs=4.8;g.font='700 '+fs+'px system-ui';const tw=g.measureText(nm).width;if(tw>33){fs*=33/tw;g.font='700 '+fs.toFixed(2)+'px system-ui'}g.fillText(nm,x+18,y+27.5)}g.fillStyle='#f2b33d';g.font='700 5px system-ui';g.fillText('$'+d.cost,x+18,y+32.6);
  if(badge){g.fillStyle='#f2b33d';g.beginPath();g.arc(x+33,y+3,5.5,0,7);g.fill();g.fillStyle='#111';g.font='700 7px system-ui';g.fillText(badge,x+33,y+5.5)}}

 function chip(g,x,y,w,cont,st){const c=glass(g,x,y,w,w,st);g.fillStyle=c;g.textAlign='center';
  if(cont&&cont.ik){const m=icI(cont.ik,c);if(m)g.drawImage(m,x+w/2-6,y+w/2-6,12,12)}else if(cont&&cont.sq){g.font='700 6px system-ui';g.textAlign='left';g.fillText(cont.sq,x+2.5,y+7);if(cont.u){const m=img(sil(cont.u));if(m){const ih=7,iw=m.naturalWidth/m.naturalHeight*ih;g.drawImage(m,x+w/2-iw/2-1,y+w/2-ih/2+1,iw,ih)}g.fillStyle='#5fd38a';g.font='700 5.5px system-ui';g.textAlign='right';g.fillText(cont.n,x+w-2,y+w/2+2.5)}}
  else{g.font='700 8px system-ui';g.fillText(cont,x+w/2,y+w/2+3)}}
 function pow(g,x,y,w,h,lbl,arm,cd){const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'#2a2412');gr.addColorStop(1,'#15130b');g.fillStyle=gr;rr(g,x,y,w,h,4);g.fill();g.strokeStyle=arm?'#f2b33d':'#5b4a1e';g.lineWidth=arm?1.6:1;g.stroke();
  if(cd){g.fillStyle='rgba(0,0,0,.62)';g.fillRect(x+w*(1-cd),y,w*cd,h)}g.fillStyle='#f2b33d';g.font='700 5.6px system-ui';g.textAlign='center';const L=lbl.split(' ');L.forEach((l,i)=>g.fillText(l,x+w/2,y+h/2+2+(i-(L.length-1)/2)*6.4))}
 function wbtn(g,x,y,lbl,hi){g.fillStyle=hi?'rgba(60,140,80,.75)':'rgba(16,40,28,.7)';g.beginPath();g.arc(x,y,15,0,7);g.fill();g.strokeStyle=hi?'#bfffd0':'rgba(125,255,168,.75)';g.lineWidth=1.2;g.stroke();g.fillStyle='#e2eaec';g.font='700 5.4px system-ui';g.textAlign='center';const L=lbl.split('\n');L.forEach((l,i)=>g.fillText(l,x,y+2+(i-(L.length-1)/2)*6.2))}
 function mini(g,x,y,w,cv){g.fillStyle='rgba(10,16,20,.85)';rr(g,x,y,w,w,4);g.fill();g.strokeStyle='rgba(150,205,225,.42)';g.lineWidth=.8;g.stroke();g.save();rr(g,x+1,y+1,w-2,w-2,3);g.clip();g.fillStyle='#3d4a2e';g.fillRect(x,y,w,w);g.fillStyle='#244a5c';g.beginPath();g.moveTo(x,y+w*.2);g.lineTo(x+w*.25,y);g.lineTo(x+w*.4,y);g.lineTo(x,y+w*.4);g.fill();if(cv)cv();g.restore()}
 function rip(g,x,y,k){if(k<0||k>.6)return;g.strokeStyle=`rgba(255,255,255,${.8*(1-k/.6)})`;g.lineWidth=2;g.beginPath();g.arc(x,y,4+k*30,0,7);g.stroke()}
 function tag(g,s,x,y,c){g.font='700 9px system-ui';const w=g.measureText(s).width+10;g.fillStyle='rgba(8,14,18,.82)';rr(g,x-w/2,y-8,w,15,4);g.fill();g.strokeStyle=c||'rgba(255,255,255,.35)';g.lineWidth=1;g.stroke();g.fillStyle=c||'#e8f0f4';g.textAlign='center';g.fillText(s,x,y+3)}

 function hand(g,x,y,pr,a){g.save();g.globalAlpha=a===undefined?1:a;g.translate(x,y);g.rotate(-.42);const s=pr?.88:1;g.scale(s,s);g.translate(0,pr?2:0);
  g.lineWidth=1.5;g.strokeStyle='#4a3326';g.fillStyle='rgba(0,0,0,.22)';rr(g,-4,6,28,34,9);g.fill();
  g.fillStyle='#f4d4b6';rr(g,-8,18,25,25,9);g.fill();g.stroke();
  rr(g,5,15,7,14,3.5);g.fill();g.stroke();rr(g,11,18,7,13,3.5);g.fill();g.stroke();
  g.save();g.translate(-9,27);g.rotate(-.55);rr(g,-3,-3,7,16,3.5);g.fill();g.stroke();g.restore();
  rr(g,-4.5,0,9,28,4.5);g.fill();g.stroke();g.fillStyle='#fff3e6';rr(g,-2.6,1.6,5.2,5,2.5);g.fill();g.restore()}
 const press=(t,T,len)=>T.some(q=>t>=q&&t<q+(len||.16)),ripAll=(g,t,T,P)=>T.forEach((q,i)=>rip(g,P[i][0],P[i][1],t-q));
 function boom(g,x,y,k){if(k<0||k>.8)return;g.fillStyle=`rgba(255,${180-k*120|0},60,${1-k/.8})`;g.beginPath();g.arc(x,y,4+k*18,0,7);g.fill()}
 const fxT=(g,a,b,t)=>{if(((t*9)|0)%2)return;g.strokeStyle='#ffe9a0';g.lineWidth=1.4;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()};
 const CARDS=[
 {h:'Select units',x:'<b>Tap</b> a unit to select it (a green ring appears under it). <b>Double-tap</b> one to grab every unit of that type on screen; <b>double-tap again</b> for the whole map.',D:5.4,f(g,t){const end=bg(g);
   const U=[[90,110],[150,86],[205,122]],s1=t>1,s2=t>3;U.forEach((p,i)=>tank(g,p[0],p[1],BL,-.3,i===0?s1:s2));inf(g,250,80,BL);inf(g,262,92,BL);inf(g,244,96,BL);end();
   const T=[1,2.9,3.1],P=[[90,110],[150,86],[150,86]];ripAll(g,t,T,P);const[x,y]=kf(t,[[0,300,190],[.8,90,110],[1.6,90,110],[2.6,150,86],[4.4,150,86],[5.2,300,190]]);hand(g,x,y,press(t,T));
   if(t>1&&t<2.7)tag(g,'TAP',90,140);if(t>3)tag(g,'DOUBLE-TAP · ALL TANKS ON SCREEN',160,170,GN)}},
 {h:'Move and attack',x:'With units selected, <b>tap the ground</b> to move there. <b>Tap an enemy</b> to attack it.',D:6.2,f(g,t){const end=bg(g);
   const[px,py]=kf(t,[[1.1,70,140],[2.7,190,140]]),dead=t>5.1;if(t>1&&t<2.8){g.strokeStyle=GN;g.lineWidth=1.5;g.beginPath();g.arc(190,140,6+(t*8%4),0,7);g.stroke()}
   if(!dead)tank(g,262,64,RD,2.3,false,t>3.8?Math.max(0,1-(t-3.8)/1.3):1);const a=t>3.4?Math.atan2(64-py,262-px):0;tank(g,px,py,BL,a,true);
   if(t>3.7&&t<5.1)fxT(g,[px+8,py-4],[262,64],t);boom(g,262,64,t-5.1);end();
   const T=[1,3.4],P=[[190,140],[262,64]];ripAll(g,t,T,P);const[x,y]=kf(t,[[0,300,195],[.8,190,140],[1.5,190,140],[3.2,262,64],[4,262,64],[5,300,195]]);hand(g,x,y,press(t,T));
   if(t>1&&t<2.9)tag(g,'TAP GROUND · MOVE',190,176);if(t>3.4&&t<5.6)tag(g,'TAP ENEMY · ATTACK',240,104,RD)}},
 {h:'Pan and zoom',x:'<b>Drag</b> on open ground to pan the map. <b>Pinch</b> with two fingers to zoom. Tap or drag the minimap to jump there. With units selected, <b>hold the minimap</b>: it enlarges; slide to a spot and release to send them, and the view stays put.',D:6.4,f(g,t){
   const[ox]=kf(t,[[.6,0],[2.6,-70],[3,-70],[6,-70]]),z=t<3.4?1:lerp(1,1.45,ez((t-3.6)/1.6)),end=bg(g,ox,0,t>5.9?1:z);tank(g,230+ox+70,90,BL,0);tank(g,250+ox+70,110,BL,0);end();
   if(t<3.2){const[x,y]=kf(t,[[0,260,150],[.6,240,120],[2.6,170,120],[3.2,300,190]]);hand(g,x,y,t>.6&&t<2.6);if(t>.6&&t<2.6)tag(g,'DRAG · PAN',200,170)}
   mini(g,262,142,52,()=>{g.strokeStyle='#fff';g.lineWidth=.8;g.strokeRect(286-ox*.15,160,16,11);g.fillStyle='#5ab0ff';g.fillRect(296,166,2.5,2.5)});
   if(t<3.2){}else{const k=ez((t-3.6)/1.6),d=lerp(18,60,k);hand(g,160+d,105+d*.35,t>3.6&&t<5.3);g.save();g.translate(160-d,105-d*.35);g.scale(-1,1);hand(g,0,0,t>3.6&&t<5.3);g.restore();if(t>3.6&&t<5.6)tag(g,'PINCH · ZOOM',160,175)}}},
 {h:'Lasso a group',x:'<b>Press on one of your units that is not selected</b>, then drag a loop around the others and let go: everything inside is selected. Start the drag on a unit: dragging from empty ground pans the map instead.',D:6.4,f(g,t){const end=bg(g);
   const U=[[150,62],[188,84],[176,122],[132,118],[160,94]],S0=[112,92],k=cl((t-1.4)/2),done=t>3.5;U.forEach(p=>tank(g,p[0],p[1],BL,-.2,done));tank(g,S0[0],S0[1],BL,-.2,done);inf(g,262,58,BL);end();
   const pt=a=>[154+Math.cos(a)*54,94+Math.sin(a)*44],a0=Math.atan2((S0[1]-94)/44,(S0[0]-154)/54);
   if(t>.9&&t<1.4){g.strokeStyle=GN;g.lineWidth=2;g.beginPath();g.arc(S0[0],S0[1],10+(t-.9)*8,0,7);g.stroke()}
   if(t>1.4&&t<4){g.strokeStyle=`rgba(125,255,168,${t>3.5?1-(t-3.5)*2:1})`;g.fillStyle='rgba(125,255,168,.1)';g.lineWidth=2;g.setLineDash([6,5]);g.beginPath();for(let i=0;i<=48*k;i++){const p=pt(a0+i/48*TAU);i?g.lineTo(...p):g.moveTo(...p)}g.stroke();if(k>=1)g.fill();g.setLineDash([])}
   let hx,hy;if(t<1.4)[hx,hy]=kf(t,[[0,300,190],[.8,...S0],[1.4,...S0]]);else if(t<3.4)[hx,hy]=pt(a0+k*TAU);else[hx,hy]=kf(t,[[3.4,...pt(a0+TAU)],[4.4,300,190]]);hand(g,hx,hy,t>.85&&t<3.4);
   if(t>.9&&t<1.6)tag(g,'START ON A UNIT',S0[0],S0[1]+26,GN);if(t>1.6&&t<3.4)tag(g,'DRAG A LOOP',154,170);if(t>3.5)tag(g,'6 SELECTED',154,170,GN)}},
 {h:'Draw a route',x:'<b>Drag from a selected unit</b> to draw the path the group should follow. Release to send them.',D:6.6,f(g,t){const end=bg(g);
   const C=[[60,150],[110,90],[180,140],[260,70]],at=u=>{u=cl(u)*3;const i=Math.min(2,u|0),f=u-i,a=C[i],b=C[i+1];return[lerp(a[0],b[0],f),lerp(a[1],b[1],f)]};
   const k=cl((t-.8)/1.8);if(t>.8){g.strokeStyle=GN;g.lineWidth=2.4;g.globalAlpha=t>5.6?1-(t-5.6):1;g.beginPath();for(let i=0;i<=60*k;i++){const p=at(i/60);i?g.lineTo(...p):g.moveTo(...p)}g.stroke();g.globalAlpha=1}
   const m=cl((t-2.9)/2.8);for(let j=0;j<3;j++){const p=at(Math.max(0,m-j*.07)),q=at(Math.max(0,m-j*.07)+.01);tank(g,p[0]+(j?-8:0),p[1]+(j===1?10:j===2?-10:0),BL,Math.atan2(q[1]-p[1],q[0]-p[0]),true)}end();
   let[x,y]=t<.8?kf(t,[[0,300,195],[.7,60,150]]):t<2.6?at(k):kf(t,[[2.6,260,70],[3.4,300,195]]);hand(g,x,y,t>.8&&t<2.6);if(t>.9&&t<2.8)tag(g,'DRAG FROM A SELECTED UNIT',160,185)}},
 {h:'Command wheel',x:'With units selected, <b>press and hold</b> on the map. The wheel opens: slide to <b>Attack Move</b> (up), <b>Guard</b> (right), <b>Scatter</b> (down) or <b>Stop</b> (left) and let go. Tap the red <b>Attack Here</b> button in the middle to fire on that exact spot whatever is there, even your own units or a bridge.',D:5.6,f(g,t){const end=bg(g);
   const mv=cl((t-3)/2),[cx,cy]=[170,100];for(let j=0;j<3;j++)tank(g,lerp(60,cx-14,mv)+j*14,lerp(160,cy+10,mv)-j*6,BL,-.4,true);end();
   const open=t>1.3&&t<3,hi=t>2.2;if(open){const L=[['ATTACK\nMOVE',-PI/2],['GUARD',0],['SCATTER',PI/2],['STOP',PI]];g.strokeStyle='#5fd38a';g.lineWidth=1.5;g.beginPath();g.arc(cx,cy,3.5,0,7);g.stroke();
    L.forEach(([s,a],i)=>wbtn(g,cx+Math.cos(a)*34,cy+Math.sin(a)*34,s,i===0&&hi))}
   const[x,y]=kf(t,[[0,300,195],[.8,cx,cy],[2,cx,cy],[2.4,cx,cy-34],[3.2,cx,cy-34],[4,300,195]]);hand(g,x,y,t>.8&&t<2.9);if(t>.8&&t<1.3)tag(g,'HOLD…',cx,cy+38);if(t>3)tag(g,'ATTACK-MOVE',cx,cy-36,RD)}},
 {h:'Build your base',x:'Tap <b>Base</b> in the left column, pick a building card, <b>drag the ghost</b> (it floats above your finger; drag it to the screen edge to scroll) and tap <b>BUILD</b>. Buildings need flat ground: never across a cliff edge.',D:8.2,f(g,t){const end=bg(g);bld(g,262,96,26,BL,1,'HQ');
   const gx=t<2.2?0:kf(t,[[2.2,150,90],[3.6,200,70]]),bp=cl((t-4.9)/2.2);if(t>4.8)bld(g,200,70,22,BL,bp,'BAR');end();
   cats(g,t>.9?4:-1);const sl=cl((t-1)/.35);if(sl>0&&t<4.8){g.save();g.globalAlpha=sl;['pp','bk','wf'].forEach((k,i)=>card(g,44+i*40-(1-sl)*20,140,k,i===1&&t>2));g.restore()}
   if(t>2.2&&t<4.8){g.strokeStyle=t>3.6?GN:'#ffd27a';g.lineWidth=1.6;g.setLineDash([4,3]);g.strokeRect(gx[0]-11,gx[1]-11,22,22);g.setLineDash([]);g.globalAlpha=.55;bld(g,gx[0],gx[1],20,BL,1,'BAR');g.globalAlpha=1;cbtn(g,226,170,22,22,'x',null,'bad');cbtn(g,250,170,58,22,'ok','BUILD',t>4.5?'on':'ok')}
   const T=[.9,2,4.6],P=[[20,146],[102,157],[279,181]];ripAll(g,t,T,P);let p;if(t<2.2)p=kf(t,[[0,300,195],[.7,20,146],[1.4,20,146],[1.9,102,157]]);else if(t<3.8){p=kf(t,[[2.2,102,157],[2.4,150,118],[3.6,200,98]])}else p=kf(t,[[3.8,200,98],[4.5,279,181],[5.2,279,181],[6,300,195]]);hand(g,p[0],p[1],press(t,T)||(t>2.4&&t<3.6));
   if(t>2.4&&t<3.8)tag(g,'DRAG THE GHOST',200,40);if(t>5)tag(g,'TRAINING CENTER UNDER CONSTRUCTION',160,30,GN)}},
 {h:'Train units',x:'Open a category and <b>tap a card</b> to queue that unit at your factory. <b>Hold a card</b> to cancel one. The badge shows the queue.',D:7.4,f(g,t){const end=bg(g);bld(g,240,90,30,BL,1,'FAC');
   const q=(t>.9)+(t>1.5)-(t>5.1),rk=cl((t-2.4)/1.4);if(t>2.4)tank(g,lerp(240,170,rk),lerp(108,140,rk),BL,2.6);end();
   cats(g,1);const n=t<2.4?q:Math.max(0,q-1);['ifv','mbt','shorad'].forEach((k,i)=>card(g,44+i*40,52,k,i===1,i===1&&n>0?n:0));
   if(n>0||t<2.4&&q){const pr=t<2.4?cl((t-.9)/1.5):cl((t-2.4)/2.5);g.fillStyle='#5fd38a';g.fillRect(86,84,34*pr,2)}
   const T=[.9,1.5],P=[[102,67],[102,67]];ripAll(g,t,T,P);const[x,y]=kf(t,[[0,300,195],[.7,102,67],[1.8,102,67],[2.6,200,190],[3.8,200,190],[4.2,102,67],[5.6,102,67],[6.4,300,195]]);hand(g,x,y,press(t,T)||(t>4.2&&t<5.2));
   if(t>4.3&&t<5.1){g.strokeStyle='#ff9a8a';g.lineWidth=2;g.beginPath();g.arc(102,67,20,-PI/2,-PI/2+TAU*cl((t-4.3)/.8));g.stroke()}
   if(t>.9&&t<2.4)tag(g,'TAP · QUEUE',160,24);if(t>5.1&&t<6.6)tag(g,'HOLD · CANCEL ONE',160,24,'#ff9a8a')}},
 {h:'Command bar',x:'With units selected, the bar along the bottom offers <b>WAYPOINT</b> (tap points on the map or the minimap, then GO once or PATROL to loop), <b>ALERT/FOCUS</b> (fight on the way or ignore all but the target), <b>STOP</b> and <b>GUARD</b>. The <b>COLUMNS / SINGLE FILE</b> button sets how a group marches (groups switch to single file by themselves at bridges and narrow passes) (aircraft fly arrowheads of five, one V behind another). Some units add their own: <b>HARVEST</b> puts stopped trucks back to work, <b>UNLOAD</b> empties APCs and ships, <b>CLEAR PATH</b> for the Dozer, <b>BRIDGE/RETRACT</b> for the bridge layer.',D:8.4,f(g,t){const end=bg(g);
   const W=[[120,120],[190,60],[270,110]],m=cl((t-4.4)/2.8),at=u=>{u=cl(u)*3;const i=Math.min(2,u|0),f=u-i,a=i?W[i-1]:[50,140],b=W[i];return[lerp(a[0],b[0],f),lerp(a[1],b[1],f)]};
   W.forEach((p,i)=>{if(t>1.8+i*.8&&t<7.6){g.fillStyle=GN;g.beginPath();g.arc(p[0],p[1],5,0,7);g.fill();g.fillStyle='#111';g.font='700 7px system-ui';g.textAlign='center';g.fillText(i+1,p[0],p[1]+2.5)}});
   for(let j=0;j<2;j++){const p=at(m-j*.04);tank(g,p[0]-j*10,p[1]+j*8,BL,0,true)}end();
   cbtn(g,6,174,62,24,t>1&&t<4.4?'ok':'flag',t>1&&t<4.4?'GO':'WAYPOINT',t>1&&t<4.4?'ok':t>.9&&t<1?'on':'');cbtn(g,72,174,52,24,t>6.6?'focus':'alert',t>6.6?'FOCUS':'ALERT',t>6.6?'on':'on');cbtn(g,128,174,44,24,'stop','STOP');cbtn(g,176,174,48,24,'guard','GUARD');cbtn(g,228,174,44,24,'types','TYPES');
   const T=[.8,1.8,2.6,3.4,4.3,6.5],P=[[37,187],W[0],W[1],W[2],[37,187],[98,187]];ripAll(g,t,T,P);const[x,y]=kf(t,[[0,300,195],[.6,37,187],[1.1,37,187],[1.7,...W[0]],[2.5,...W[1]],[3.3,...W[2]],[4.2,37,187],[5.4,37,187],[6.3,98,187],[7,98,187],[7.8,300,195]]);hand(g,x,y,press(t,T));
   if(t>1&&t<4.2)tag(g,'TAP POINTS, THEN GO',160,20);if(t>6.6)tag(g,'FOCUS: IGNORE EVERYTHING BUT THE TARGET',160,20,'#ffd27a')}},
 {h:'Squads and quick picks',x:'Top-left chips: <b>swords</b> selects your army on screen (tap again for the whole map, a third time to include units on guard), <b>+1</b> adds the nearest matching unit. <b>Hold 1–5</b> to save a squad, tap to recall it, tap again to jump the camera there. Tap more squads to add them (they light up); tap a lit one to drop it. Each saved squad lists its top 3 unit types with counts.',D:7.6,f(g,t){
   const jump=t>4.6&&t<6.8,end=bg(g,jump?-60:0,0);const sel=(t<2.8||t>3.9);[[120,100],[140,90],[136,112]].forEach(p=>tank(g,p[0]+(jump?-60:0),p[1],BL,0,sel));tank(g,200+(jump?-60:0),130,BL,0,t>6);end();
   chip(g,6,6,24,{ik:'swords'});chip(g,36,6,24,'+1',t>5.8&&t<6.2?'on':'');['1','2','3'].forEach((s,i)=>chip(g,66+i*30,6,24,i===0&&t>1.8?{sq:s,u:'mbt',n:3}:s,i===0&&t>1.8?'ok':''));chip(g,156,6,24,{ik:'x'},'bad');
   if(t>.8&&t<1.8){g.strokeStyle=GN;g.lineWidth=2;g.beginPath();g.arc(79,17,16,-PI/2,-PI/2+TAU*cl((t-.8)/.9));g.stroke()}
   const T=[2.8,3.9,4.6,5.9],P=[[230,60],[79,17],[79,17],[49,17]];ripAll(g,t,T,P);const[x,y]=kf(t,[[0,300,195],[.7,79,17],[2,79,17],[2.7,230,60],[3.2,230,60],[3.8,79,17],[5.2,79,17],[5.8,49,17],[6.6,49,17],[7.4,300,195]]);hand(g,x,y,press(t,T)||(t>.8&&t<1.8));
   if(t>1.8&&t<2.8)tag(g,'SQUAD 1 SAVED',160,60,GN);if(t>3.9&&t<4.6)tag(g,'TAP · RECALL',160,60);if(t>4.6&&t<5.8)tag(g,'TAP AGAIN · JUMP THERE',160,60);if(t>5.9&&t<7)tag(g,'+1 · NEAREST TANK ADDED',160,60,GN)}},
 {h:'Special units',x:'Vehicles driving into enemy infantry <b>crush</b> them; <b>Cyborgs</b> cannot be crushed, and the small Recon UGV and Robo Dog only knock soldiers aside and hurt them. <b>APC</b> (6) and <b>Amphibious AAV</b> (3): with infantry selected, tap it to board; UNLOAD drops them. Infantry can also tap a <b>house</b> to hold it. <b>Engineer</b>: tap a damaged building or vehicle to repair it. <b>Rocket Battery</b>: select it, then tap a target for a long-range salvo. <b>Engineer</b> on an enemy building: sabotage cuts its power. <b>combat dozer</b>: tap CLEAR PATH, mark up to 10 trees, rocks or cliff tiles in the grid, then EXCAVATE. <b>Drone Carrier</b>: its two strike drones take off at targets in range, fire two missiles each, then fly back, land and rearm on deck (5 s; a lost drone is replaced in 14 s). <b>Supply Drone</b> (Aircraft, needs a Research Lab): flies supplies over rivers and cliffs.',D:9.6,f(g,t){const end=bg(g);
   if(t<3.2){const k=cl((t-1)/1.4);tank(g,200,110,BL,0,false,undefined,'apc');for(let i=0;i<3;i++)if(k<1)inf(g,lerp(90+i*12,200,k),lerp(140-i*6,110,k),BL,true);g.fillStyle=GN;for(let i=0;i<3*(k>=1);i++){g.beginPath();g.arc(194+i*6,96,2,0,7);g.fill()}end();
    rip(g,200,110,t-.9);const[x,y]=kf(t,[[0,300,195],[.8,200,110],[1.4,200,110],[2.2,300,195]]);hand(g,x,y,press(t,[.9]));tag(g,'APC · BOARD',160,24)}
   else if(t<6.4){const u=t-3.2,hp=u<1.2?.3:Math.min(1,.3+(u-1.2)*.4);bld(g,200,90,30,BL,1,'SUP');bar(g,200,70,hp);const k=cl((u-.3)/.9);inf(g,lerp(100,180,k),lerp(150,108,k),'#f2c84b',true);
    if(u>1.2&&((u*8)|0)%2){g.fillStyle='#ffe9a0';g.beginPath();g.arc(186,100,2.5,0,7);g.fill()}end();rip(g,200,90,u-.25);const[x,y]=kf(u,[[0,300,195],[.2,200,90],[.8,200,90],[1.6,300,195]]);hand(g,x,y,press(u,[.25]));tag(g,'ENGINEER · REPAIR',160,24,'#f2c84b')}
   else{const u=t-6.4;bld(g,70,150,24,BL,1,'RKT');bld(g,262,50,24,RD,1,'PWR');for(let i=0;i<4;i++){const k=cl((u-.9-i*.18)/1);if(k>0&&k<1){const x=lerp(70,262,k),y=lerp(150,50,k)-Math.sin(k*PI)*50;g.fillStyle='#ffd27a';g.beginPath();g.arc(x,y,2.2,0,7);g.fill()}boom(g,262+(i-1.5)*6,50,u-1.9-i*.18)}end();
    const T=[.3,.8],P=[[70,150],[262,50]];ripAll(g,u,T,P);const[x,y]=kf(u,[[0,300,195],[.2,70,150],[.5,70,150],[.75,262,50],[1.4,262,50],[2.2,300,195]]);hand(g,x,y,press(u,T));tag(g,'ROCKET BATTERY · TAP TARGET',160,24,RD)}}},
 {h:'Navy and landings',x:'Build a <b>Shipyard</b> on the coast for warships: patrol boats, frigates, destroyers, cruisers, submarines and the drone carrier. The <b>Amphibious Assault Ship</b> carries <b>8 infantry and 2 vehicles</b>: select it and <b>tap a smooth beach</b> (no rocks or cliffs). It turns its stern to the shore and lowers the <b>rear ramp</b>. Tap the ship with troops or vehicles selected and they drive in. Sail anywhere, land on another beach and press <b>UNLOAD</b>.',D:9,f(g,t){g.fillStyle='#24506a';g.fillRect(0,0,W_,H_);g.fillStyle='#d8c58e';g.beginPath();g.moveTo(0,0);g.lineTo(120,0);g.quadraticCurveTo(95,100,130,200);g.lineTo(0,200);g.fill();g.fillStyle='#5b6a43';g.beginPath();g.moveTo(0,0);g.lineTo(92,0);g.quadraticCurveTo(70,100,100,200);g.lineTo(0,200);g.fill();
   const ph=t<2.6?0:t<4.6?1:2,k=cl((t-.2)/2.2),sx=lerp(300,150,k),sy=lerp(60,100,k),a=t<2.6?lerp(2.6,PI,cl(k*1.4)):0;
   g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=1;for(let i=0;i<3;i++){g.beginPath();g.arc(sx+20+i*9,sy,4+i*3,-.8,.8);g.stroke()}
   unit(g,'lhd',sx,sy,0,t<2.6?a:0,ph<2);
   if(t>=2.6){const r=cl((t-2.6)/.8);g.fillStyle='rgba(60,66,70,.9)';g.fillRect(sx-30-r*12,sy-6,r*12,12);
    for(let i=0;i<3;i++){const q=cl((t-3.4-i*.4)/1.2);if(q<=0)continue;if(i<2)inf(g,lerp(sx-34,80-i*14,q),lerp(sy,sy-20+i*12,q),BL,false,PI);else tank(g,lerp(sx-34,70,q),lerp(sy,sy+26,q),BL,PI)}}
   tag(g,t<2.6?'TAP A SMOOTH BEACH':'RAMP DOWN · UNLOAD',190,24,t<2.6?'#e8f0f4':GN);if(t<1.4){const[x,y]=kf(t,[[0,300,195],[.6,140,100],[1.2,140,100]]);hand(g,x,y,press(t,[.65]))}}},
 {h:'Online multiplayer',x:'Tap <b>MULTIPLAYER</b> on the menu, enter your name and <b>CREATE ROOM</b>. Share the 5-letter code: friends type it and tap <b>JOIN</b>. Pick the map, put players on teams and fill empty seats with <b>AI</b> at any level, then <b>START BATTLE</b>. If your connection drops the game reconnects by itself and holds your seat for 90 seconds. Leaving hands your base to an AI if a teammate is still playing; otherwise your side surrenders.',D:7,f(g,t){g.fillStyle='#0f171c';g.fillRect(0,0,W_,H_);
   const ph=(x,y,c,nm)=>{g.fillStyle='#1d2a31';rr(g,x-24,y-38,48,76,7);g.fill();g.strokeStyle=c;g.lineWidth=1.4;g.stroke();g.fillStyle='#3d4a2e';g.fillRect(x-20,y-30,40,54);g.fillStyle='#e8f0f4';g.font='700 7px system-ui';g.textAlign='center';g.fillText(nm,x,y+33)};
   ph(56,100,BL,'YOU');ph(264,100,RD,'FRIEND');g.fillStyle='#1d2a31';rr(g,136,70,48,46,6);g.fill();g.strokeStyle='#f2b33d';g.stroke();g.fillStyle='#f2b33d';g.font='700 7px system-ui';g.textAlign='center';g.fillText('SERVER',160,128);for(let i=0;i<3;i++){g.fillStyle=(((t*3)|0)%3)===i?'#7cf08a':'#3a4a3e';g.fillRect(146,78+i*11,28,6)}
   for(const[x0,x1]of[[80,136],[184,240]]){for(let i=0;i<4;i++){const q=((t*.8+i/4)%1),x=lerp(x0,x1,x0<150?q:1-q);g.fillStyle='#7cf08a';g.beginPath();g.arc(x,93,1.8,0,7);g.fill();const x2=lerp(x1,x0,x0<150?q:1-q);g.fillStyle='#5ab0ff';g.beginPath();g.arc(x2,103,1.8,0,7);g.fill()}}
   g.fillStyle='rgba(8,14,18,.85)';rr(g,108,22,104,22,5);g.fill();g.strokeStyle='#f2b33d';g.stroke();g.fillStyle='#f2b33d';g.font='800 12px system-ui';g.fillText('K7Q2M',160,37);tag(g,'ONE BATTLE · EVERY SCREEN',160,178,GN)}},
 {h:'Replays and sharing',x:'After a battle, <b>WATCH FULL BATTLE</b> replays the whole match from any side, with free camera and speed controls. <b>SHARE REPLAY</b> creates a link a friend can open in their browser (kept 90 days), or save the file and open it later with <b>WATCH REPLAY</b> on the menu. The victory card can be shared as an image too.',D:6,f(g,t){const end=bg(g);for(let i=0;i<4;i++)tank(g,80+i*40+Math.sin(t+i)*10,120-i*8,i%2?RD:BL,i%2?PI:0);end();
   g.fillStyle='rgba(6,10,12,.78)';g.fillRect(20,164,280,26);g.fillStyle='#2c3c45';g.fillRect(60,175,220,4);g.fillStyle='#f2b33d';g.fillRect(60,175,220*((t/6)%1),4);g.beginPath();g.moveTo(30,170);g.lineTo(42,177);g.lineTo(30,184);g.closePath();g.fill();
   g.fillStyle='rgba(8,14,18,.85)';rr(g,214,16,92,22,5);g.fill();g.strokeStyle=GN;g.stroke();g.fillStyle=GN;g.font='700 7.5px system-ui';g.textAlign='center';g.fillText('SHARE REPLAY',260,30);tag(g,'WATCH FULL BATTLE',90,27)}},
 {h:'Smart waypoints',x:'In WAYPOINT mode, a waypoint on an <b>enemy building</b> turns <b>red</b>: your units destroy it, then move on. A waypoint on one of <b>your units</b> turns <b>green FOLLOW</b>: they escort it.',D:8.6,f(g,t){const end=bg(g);
   const B=[205,62],F0=[262,150],alive=t<6.1;if(alive)bld(g,B[0],B[1],26,RD,1,'PWR');const fm=cl((t-6.2)/2.2),F=[lerp(F0[0],300,fm),lerp(F0[1],118,fm)];tank(g,F[0],F[1],BL,-.5);
   const W1=[118,128],mv=t<4?0:t<5.2?cl((t-4)/1.2):1,p1=[lerp(56,W1[0],mv),lerp(166,W1[1],mv)],m2=cl((t-5.2)/.9),p2=[lerp(p1[0],168,m2),lerp(p1[1],92,m2)],m3=cl((t-6.3)/2.1),p3=[lerp(p2[0],F[0]-28,m3),lerp(p2[1],F[1]+8,m3)];
   const P=t<5.2?p1:t<6.3?p2:p3;for(let j=0;j<2;j++)tank(g,P[0]-j*12,P[1]+j*9,BL,t<6.3?-.6:.1,true);if(t>5.3&&t<6.1)fxT(g,[P[0]+8,P[1]-4],B,t);boom(g,B[0],B[1],t-6.1);end();
   const mk_=(p,c,n,lb)=>{g.fillStyle='rgba(8,14,18,.85)';g.beginPath();g.arc(p[0],p[1],7,0,7);g.fill();g.strokeStyle=c;g.lineWidth=1.8;g.stroke();g.fillStyle='#fff';g.font='700 8px system-ui';g.textAlign='center';g.fillText(n,p[0],p[1]+3);if(lb)tag(g,lb,p[0],p[1]-17,c)};
   if(t>1&&t<5.2)mk_(W1,'#ffd24a',1);if(t>1.9&&t<6.1)mk_(B,RD,2,'ATTACK');if(t>2.8&&t<8.4)mk_([F[0],F[1]-1],GN,3,'FOLLOW');
   cbtn(g,6,174,62,24,t>.8&&t<3.8?'ok':'flag',t>.8&&t<3.8?'GO':'WAYPOINT',t>.8&&t<3.8?'ok':'');
   const T=[.6,1,1.9,2.8,3.6],Pp=[[37,187],W1,B,F0,[37,187]];ripAll(g,t,T,Pp);const[x,y]=kf(t,[[0,300,195],[.5,37,187],[.9,...W1],[1.8,...B],[2.7,...F0],[3.5,37,187],[4.2,300,195]]);hand(g,x,y,press(t,T));
   if(t>4.3&&t<6.1)tag(g,'DESTROY IT, THEN MOVE ON',150,22,RD);if(t>6.4)tag(g,'NOW ESCORTING YOUR TANK',150,22,GN)}},
 {h:'High ground',x:'Plateaus and mesas rise above the battlefield. Units up high get <b>+20% range</b> and <b>+2 sight</b> per level; shooting uphill does <b>25% less</b> damage. Units below <b>can\'t see up a cliff</b> until a shooter fires. Cliffs block movement: climb via the <b>ramps</b>.',D:8.4,f(g,t){const end=bg(g);
   const cx=118,cy=78,rx=88,ry=54,ra=.62,ramp=[cx+Math.cos(ra)*rx,cy+Math.sin(ra)*ry];
   g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(cx+7,cy+10,rx,ry,0,0,7);g.fill();
   g.fillStyle='#86935f';g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,7);g.fill();g.fillStyle='rgba(255,250,220,.08)';g.beginPath();g.ellipse(cx-6,cy-6,rx*.8,ry*.75,0,0,7);g.fill();
   g.strokeStyle='#3b3a33';g.lineWidth=5;g.beginPath();g.ellipse(cx,cy,rx,ry,0,ra+.22,ra-.22+TAU);g.stroke();
   g.fillStyle='#9aa06e';g.beginPath();const a1=ra-.2,a2=ra+.2;g.moveTo(cx+Math.cos(a1)*(rx-6),cy+Math.sin(a1)*(ry-6));g.lineTo(cx+Math.cos(a1)*(rx+20),cy+Math.sin(a1)*(ry+20));g.lineTo(cx+Math.cos(a2)*(rx+20),cy+Math.sin(a2)*(ry+20));g.lineTo(cx+Math.cos(a2)*(rx-6),cy+Math.sin(a2)*(ry-6));g.closePath();g.fill();
   const H=[92,70],E=[232,150],eDead=t>4.6;
   if(t>1&&t<4.8){const k=ez((t-1)/.9);g.strokeStyle='rgba(124,240,138,.75)';g.lineWidth=1.4;g.setLineDash([5,4]);g.beginPath();g.arc(H[0],H[1],lerp(60,150,k)*.62,0,7);g.stroke();g.setLineDash([])}
   if(!eDead)tank(g,E[0],E[1],RD,-2.6,false,t>3?Math.max(0,1-(t-3)/1.6):1);tank(g,H[0],H[1],BL,Math.atan2(E[1]-H[1],E[0]-H[0]),true);if(t>2.8&&t<4.6)fxT(g,[H[0]+8,H[1]+2],E,t);boom(g,E[0],E[1],t-4.6);
   const cm=cl((t-5.2)/2.6),C=kf(cm*3,[[0,262,186],[1,ramp[0]+14,ramp[1]+16],[2,ramp[0]-8,ramp[1]-6],[3,150,76]]);if(t>5)tank(g,C[0],C[1],BL,cm<.66?-2.3:-2.7);end();
   if(t>1.2&&t<2.8)tag(g,'+20% RANGE FROM HIGH GROUND',150,22,GN);if(t>2.9&&t<4.6)tag(g,"ENEMY BELOW CAN'T SEE UP",210,118,RD);if(t>5.4)tag(g,'CLIMB VIA THE RAMP',220,22)}},
 {h:'Special forces and bridges',x:'Build a <b>SOF Compound</b> to train elite <b>Special Forces</b> at the Training Center (gold star). The <b>Bridge Layer</b> from the Vehicle Plant spans water up to 10 tiles: tap <b>BRIDGE</b>, <b>drag to point</b> the bridge across the water, then tap <b>DEPLOY</b>. It steps aside once the bridge is down. Wider water: it builds 10 tiles out, and a second bridge layer driven onto the end continues it in a straight line. Map bridges can be destroyed (artillery, missiles, or <b>ATTACK HERE</b> on the bridge) and Engineers rebuild them: tap the wreck with engineers selected.',D:8,f(g,t){const end=bg(g);
   g.fillStyle='#2d6468';g.fillRect(150,0,64,200);g.fillStyle='#2b5a5e';g.fillRect(150,0,4,200);g.fillRect(210,0,4,200);g.fillStyle='rgba(255,255,255,.12)';for(let y=10;y<200;y+=22)g.fillRect(156+((y/22|0)%2)*20,y,26,2);
   const go=cl((t-1.8)/1.4);const V=[lerp(84,128,go),110];tank(g,V[0],V[1],BL,0,t<3.4,undefined,'mbr');
   const un=cl((t-3.4)/2),segs=4,L=16;for(let k=0;k<segs;k++){const f=cl(un*segs-k);if(f<=0)continue;const a=PI*(1-ez(f));g.save();g.translate(144+k*L,110);g.rotate(-a);g.fillStyle=k%2?'#555848':'#5f6250';g.fillRect(0,-6,L,12);g.fillStyle='#e2c24f';g.fillRect(L-1.5,-6,1.5,12);g.restore()}
   const cr=cl((t-5.8)/1.8);if(t>5.6){tank(g,lerp(90,262,cr),110,BL,0)}
   const sfx_=[[60,40],[72,52],[52,56]];sfx_.forEach(p=>{inf(g,p[0],p[1],'#2d3135')});const st=(x,y)=>{g.fillStyle='#f2cf55';g.beginPath();for(let k=0;k<10;k++){const r=k%2?1.8:4.2,a=-PI/2+k*PI/5;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath();g.fill()};sfx_.forEach(p=>st(p[0],p[1]-9));end();
   cbtn(g,6,174,58,24,BR_ICO,'BRIDGE',t>.8&&t<1.6?'on':'');
   const T=[.8,1.5],P=[[35,187],[182,110]];ripAll(g,t,T,P);const[x,y]=kf(t,[[0,300,195],[.6,35,187],[1.3,182,110],[2.2,300,195]]);hand(g,x,y,press(t,T));
   if(t<1.6)tag(g,'SPECIAL FORCES',64,24,'#f2cf55');if(t>3.4&&t<5.6)tag(g,'UNFOLDING',182,150);if(t>5.8)tag(g,'ANY LAND UNIT CAN CROSS',182,150,GN)}},
 {h:'Special powers',x:'Buttons on the right edge: <b>SAT SCAN</b> (Operations HQ) reveals an area, <b>SAT SWEEP</b> (Space Command) shows every enemy unit as it passes, <b>CRUISE</b> and <b>SWARM</b> (Research Lab) strike a target. Tap one, then tap the map. Each recharges after use.',D:6.4,f(g,t){const k=cl((t-2)/1.2);const end=bg(g);bld(g,210,80,24,RD,1,'FAC');tank(g,180,104,RD,2.6);end();
   g.fillStyle='rgba(4,8,10,.78)';g.beginPath();g.rect(0,0,W_,H_);if(k>0){g.moveTo(196+58*k,92);g.arc(196,92,58*k,0,TAU,true)}g.fill('evenodd');
   if(t>2){g.strokeStyle='rgba(120,220,255,.6)';g.setLineDash([6,6]);g.beginPath();g.arc(196,92,58*k,0,7);g.stroke();g.setLineDash([])}
   ['SAT SWEEP','SAT SCAN','CRUISE','SWARM'].forEach((s_,i)=>pow(g,272,14+i*27,42,24,s_,i===1&&t>.8&&t<2.2,i===1&&t>2.2?1-cl((t-2.2)/4):0));
   const T=[.8,1.9],P=[[293,53],[196,92]];ripAll(g,t,T,P);const[x,y]=kf(t,[[0,300,195],[.6,293,53],[1.2,293,53],[1.8,196,92],[2.6,196,92],[3.4,300,195]]);hand(g,x,y,press(t,T));
   if(t>2.4)tag(g,'AREA REVEALED',196,170,'#8fe3ff')}},
 {h:'Keyboard (PC)',x:'Playing on a computer? <b>Arrow keys</b> pan, the <b>mouse wheel</b> zooms. Selection: <b>Q</b> army, <b>Tab</b> idle unit, <b>1–5</b> squads (<b>Ctrl</b> saves, <b>Shift</b> adds). Commands: <b>A</b> attack-move, <b>S</b> stop, <b>G</b> guard, <b>E</b> scatter, <b>W</b> waypoint then <b>Enter</b>, <b>F</b> alert/focus, <b>T</b> types, <b>R</b> repair, <b>B</b> bridge, <b>Delete</b> sell. Build: <b>Z X C V N M</b> open the menus, <b>1–9</b> picks a card. <b>F1–F4</b> powers, <b>Space</b> jump to alert, <b>H</b> base, <b>P</b> pause, <b>+/−</b> speed.',D:8,f(g,t){g.fillStyle='#10171b';g.fillRect(0,0,W_,H_);
   const K=(x,y,w,l,c,on)=>{g.fillStyle=on?'rgba(70,52,12,.85)':'rgba(30,40,46,.95)';rr(g,x,y,w,16,3);g.fill();g.strokeStyle=on?'#f2b33d':'rgba(150,205,225,.45)';g.lineWidth=1;g.stroke();g.fillStyle=on?'#f2b33d':'#e2eaec';g.font='700 7px system-ui';g.textAlign='center';g.fillText(l,x+w/2,y+11);if(c){g.fillStyle='#8497a0';g.font='600 5.4px system-ui';g.fillText(c,x+w/2,y+23)}};
   const hl=Math.floor(t/.6)%14,rows=[[['Q','ARMY'],['W','WAYPT'],['E','SCATTER'],['R','REPAIR'],['T','TYPES']],[['A','ATK-MOVE'],['S','STOP'],['F','ALERT'],['G','GUARD'],['H','BASE']],[['Z','INF'],['X','VEH'],['C','AIR'],['V','NAVAL'],['B','BRIDGE'],['N','BASE'],['M','DEF']]];let q=0;
   rows.forEach((r,j)=>r.forEach((c,i)=>{K(18+j*10+i*36,20+j*44,30,c[0],c[1],q++===hl)}));K(18,152,30,'1-5','SQUADS');K(54,152,40,'CTRL+#','SAVE');K(100,152,34,'TAB','IDLE');K(140,152,46,'SPACE','ALERT');K(192,152,34,'F1-F4','POWERS');K(232,152,30,'P','PAUSE');K(268,152,34,'← ↑ → ↓','PAN')}},
 {h:'Supply, power and victory',x:'Trucks haul supplies from crates to your Logistics Hub automatically. Keep <b>Microreactors</b> ahead of demand. Destroy every enemy building to win; lose all of yours and it is over. New to this? Guided <b>TIP</b> cards walk you through the first build steps (Settings → Hints and tips).',D:6,f(g,t){const end=bg(g);
   bld(g,90,120,28,BL,1,'SUP');bld(g,60,60,20,BL,1,'PWR');for(const[x,y]of[[240,70],[256,82],[244,90]]){g.fillStyle='#d9a23a';g.fillRect(x-5,y-5,10,10);g.strokeStyle='#9a6c1b';g.strokeRect(x-5,y-5,10,10)}
   const k=(t%3)/3,there=k<.5,u=there?ez(k*2):ez((k-.5)*2),x=there?lerp(110,232,u):lerp(232,110,u),y=there?lerp(116,80,u):lerp(80,116,u);tank(g,x,y,BL,there?-.3:2.8,false,undefined,'truck');end();
   if(k>.9||k<.08){g.fillStyle='#7cf08a';g.font='700 11px system-ui';g.textAlign='center';g.fillText('+$300',100,96-(k>.9?(k-.9)*60:(k+.1)*60))}tag(g,'POWER OK',60,36,GN)}}];
 let cur=0,raf=0,t0=0,cv=null,g=null;
 const $t=id=>document.getElementById(id);
 function size(){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);cv.width=Math.max(1,r.width*d|0);cv.height=Math.max(1,r.height*d|0)}
 function loop(now){raf=requestAnimationFrame(loop);sprBudget=2;if(!t0)t0=now;const c=CARDS[cur],t=((now-t0)/1000)%c.D;const s=Math.min(cv.width/W_,cv.height/H_);g.setTransform(s,0,0,s,(cv.width-W_*s)/2,(cv.height-H_*s)/2);g.clearRect(-W_,-H_,W_*3,H_*3);g.save();g.beginPath();g.rect(0,0,W_,H_);g.clip();c.f(g,t);g.restore();
  g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,H_-2,W_*t/c.D,2)}
 function show(i){cur=(i+CARDS.length)%CARDS.length;t0=0;const c=CARDS[cur];$t('tutH').textContent=c.h;$t('tutX').innerHTML=c.x;$t('tutN').textContent=(cur+1)+' / '+CARDS.length;
  [...$t('tutDots').children].forEach((d,k)=>d.classList.toggle('on',k===cur));$t('tutNext').textContent=cur===CARDS.length-1?'DONE':'NEXT'}
 function open(){const o=$t('tut');o.classList.remove('hide');tab(false);cv=$t('tutC');g=cv.getContext('2d');size();show(0);cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
 function close(){$t('tut').classList.add('hide');cancelAnimationFrame(raf);if(SR){try{SR.r.dispose();SR.r.forceContextLoss()}catch(e){}SR=null}}
 function tab(u){$t('tutCard').classList.toggle('units',u);$t('tutU').classList.toggle('hide',!u);$t('tabC').classList.toggle('sel',!u);$t('tabU').classList.toggle('sel',u);if(u)unitGuide()}
 function init(){$t('tabC').onclick=()=>tab(false);$t('tabU').onclick=()=>tab(true);const d=$t('tutDots');CARDS.forEach((c,i)=>{const b=document.createElement('i');b.onclick=()=>show(i);d.appendChild(b)});
  $t('tutPrev').onclick=()=>show(cur-1);$t('tutNext').onclick=()=>cur===CARDS.length-1?close():show(cur+1);$t('tutClose').onclick=close;
  let sx=null,sy=0;const card=$t('tutCard');card.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
  card.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;sx=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3)show(cur+(dx<0?1:-1))},{passive:true});
  addEventListener('resize',()=>{if(!$t('tut').classList.contains('hide'))size()})}
 return{open,close,init,show,get n(){return CARDS.length},get cur(){return cur}}})();

const UGUIDE=[['INFANTRY',[['rifle','Cheap all-rounders. Run into a fight, go prone to shoot (harder to hit). Can take potshots at aircraft.','infantry, drones up close','tanks, armour, rockets and artillery'],['snp','Two-man sniper team (needs the SOF Compound). Hides in ghillie suits after standing still for 2 s and keeps firing unseen unless enemies come close.','infantry at long range','vehicles; spotted up close'],['mor','Mortar team: lobs shells over walls and hills at long range, but cannot hit anything closer than 90.','infantry and groups in cover','anything that gets close; vehicles'],
 ['atgm','Guided anti-tank missiles that punch through armour.','tanks, vehicles, ships','infantry, cannot hit aircraft'],
 ['stinger','Shoulder-fired anti-air missiles.','helicopters, UCAVs, drones','cannot hit anything on the ground'],
 ['fpv','Launches FPV kamikaze drones from long range, with splash damage.','vehicles and groups at range','fast units that close in; cannot hit aircraft'],
 ['sf','Elite squad from the SOF Compound: longer range, heavier fire, tougher. Night-vision goggles glow green; a gold star marks them on the battlefield.','infantry, light vehicles, scouting ahead','tanks, artillery; costly to lose'],
 ['med','Heals wounded infantry around them. Two or more medics riding in an APC create a healing field around it, the same size as the engineers\' repair field.','keeping infantry alive, long fights','unarmed; protect them'],
 ['cyb','Heavy armoured cyborg from the Training Center (needs a Research Lab). Big, tough and hard-hitting: shreds infantry and light vehicles, can fire at aircraft.','infantry, light vehicles, holding ground','tanks and anti-tank missiles; slow and costly'],
 ['eng','Repairs vehicles and buildings, rides in APCs as a medic, and can sabotage enemy buildings (microreactors go dark for 45s). Runs for cover when shot on foot.','keeping your army alive, crippling enemy bases','unarmed; anything that shoots']]],
 ['VEHICLES',[['truck','Armoured hauler: carries supplies from crates to your Logistics Hub, filling its tub one crate at a time. Your income. If you STOP trucks, press HARVEST (or tap a crate) to put them back to work.','—','unarmed'],
 ['scout','Compact unmanned 6x6 recon vehicle with a remote machine gun. Park it still next to rocks or trees and it disguises itself as one: enemies only spot it up close, it holds fire and sees 3 tiles further. Watch for a faint glint every few seconds.','scouting, infantry, drones','anything armoured'],
 ['apc','Carries 6 infantry. Load 4 or more of the same kind and their weapon comes out: side guns for riflemen; missiles, a mortar, drones, a long rifle, a rotary gun or twin heavy guns through the roof door. 1 engineer = self-repair; 2+ = a welding arm and a circle that repairs vehicles and buildings and grows with each engineer. 2+ medics = red crosses and a healing circle.','moving and protecting infantry','tanks and missiles'],
 ['ifv','Autocannon that also tracks helicopters.','light vehicles, infantry, helicopters','tanks'],
 ['mbt','Merkava-style heavy tank: big gun and a Trophy active protection system that swats some missiles.','vehicles and buildings','AT missiles, UCAVs, massed rockets; no anti-air'],
 ['shorad','8x8 with a high-energy laser. Burns drones and aircraft out of the sky instantly with no ammunition to run out of.','every aircraft and drone, especially cheap drone swarms','cannot hit ground targets'],
  ['rdog','Four-legged combat robot with a 6-barrel minigun. Walks through forest and rough ground that stops vehicles, and fires fast bursts. Needs a Research Lab.','infantry, drones and helicopters, light vehicles','tanks and heavy armour, artillery'],
 ['mlrs','Long-range rocket artillery (needs a minimum distance).','infantry, buildings, packed groups','anything that reaches it; fragile up close'],
 ['mbr','Slow armoured bridge layer. Tap BRIDGE, then tap a river or channel up to 10 tiles wide: it drives to the bank and unfolds a bridge any land unit can cross. RETRACT picks it back up.','crossing rivers, opening surprise routes','cannot fight; enemies can use your bridge too'],
 ['d9','Unarmed but extremely tough dozer. CLEAR PATH removes up to 10 trees, rocks or cliff tiles (cutting your own ramp up a plateau) or fills a trench back in. TRENCH digs up to 12 tiles of trench: no vehicle can cross it (yours or theirs), infantry climb through slowly.','opening new routes, new ramps','cannot fight back']]],
 ['AIRCRAFT',[['sdr','Fast supply drone from the Logistics Hub (needs a Research Lab). Flies straight over rivers and cliffs, lowers a cable to hook supply crates (100 per trip) and drops them at the Logistics Hub.','income on maps with long or blocked routes','anti-aircraft fire; carries less than a hauler'],['loiter','One-shot kamikaze drone with a big blast. Circles slowly overhead while it waits for a target.','tanks, clusters, defences','anti-air; it is spent on impact'],
 ['ucav','Missile-armed X-BAT strike drone. Makes attack runs, then stands on its tail and hovers when idle.','vehicles and ships','Laser SHORAD, SAM sites, AA teams'],['f47','Stealth fighter, 2 per Airfield, parked on its stands. Takes off for an order, makes attack runs, then lands to rearm. MISSILES (scrambles at enemy aircraft near the airfield) or ROCKETS (one 8-rocket salvo from long range, strong against buildings).','aircraft, or buildings and vehicles with rockets','SAM sites and AA fire; must return to rearm'],['tlt','Heavy lifter: 6 infantry through its rear ramp, or one vehicle on its cables (not the dozer, bridge layer or hauler). Slower with a vehicle, much slower with a tank. Select it and press UNLOAD over land.','moving troops and armour across rivers and cliffs','unarmed; anti-aircraft fire'],
 ['heli','Gunship that hits air, ground and submarines.','vehicles, submarines','anti-air fire']]],
 ['NAVAL',[['pb','Fast, cheap gunboat.','infantry on the coast, small craft, aircraft','frigates and missiles'],
 ['aav','Drives on land and sea and carries 3 infantry. Board on land, swim across, UNLOAD on the far shore.','surprise landings, river crossings','tanks'],
 ['lhd','Stealthy amphibious assault ship: 8 infantry plus 2 vehicles. Tap a smooth beach to land it stern-first; the rear ramp opens and units drive in or out. Light gun and close-in AA.','invading islands and far shores, moving armour across the sea','warships and submarines; keep it escorted'],
 ['ffg','Anti-ship missiles, area air defence, sub hunter.','ships, aircraft, submarines','cruiser barrages, massed attacks'],
 ['ddg','Naval gun with splash, plus AA and sonar.','shore targets, ships','UCAVs and missiles'],
 ['dcs','Two strike drones, two rockets each, then they fly home to reload. Light AA gun.','striking from 420 range','ships up close; AA picks off its drones'],
 ['ss','Hidden underwater; torpedoes wreck ships.','ships of every size','frigates, destroyers and helicopters can hunt it'],
 ['cg','Huge-range rocket barrages plus air defence.','bases, coasts, fleets at range','submarines; too close to fire (min range)']]],
 ['BUILDINGS',[['cc','Your headquarters. Builds everything else nearby and gives the SAT SCAN power.','—','losing it hurts badly'],
  ['pp','Power for the base. Watch the PWR meter: low power slows production and defences.','—','engineer sabotage, artillery'],
  ['sc','Trucks unload supplies here. Builds Supply Haulers.','—','raids on your trucks'],
  ['bk','Trains infantry. Needs a Microreactor.','—','—'],['wf','Builds vehicles. Needs a Logistics Hub.','—','—'],
  ['af','Builds drones and helicopters. Needs a Vehicle Plant.','—','—'],['ny','Builds warships and the Amphibious Assault Ship. Place on any explored shoreline away from enemy bases.','—','—'],
  ['rd','Repairs vehicles. CALL DAMAGED summons the most damaged vehicle; up to 6 queue per depot.','—','—'],
  ['tc','Unlocks Rocket Artillery, Robo Dogs, Attack Helos, Supply Drones, Missile Cruisers, the Rocket Battery and the CRUISE and SWARM powers.','—','—'],
  ['sfc','Unlocks Special Forces at the Training Center.','—','—'],['stc','Reveals the whole map (not enemy units) and unlocks SAT SWEEP.','—','—']]],
 ['DEFENCES',[['gt','Automatic cannon turret.','vehicles, infantry','artillery, aircraft'],['sam','Long-range anti-air site.','every aircraft','cannot hit ground'],['rdr','Early-warning radar (needs a Research Lab). Tracks every enemy aircraft and drone inside its ring, even in the fog: they show as red dots on the minimap and you get a warning when they come in.','air raids, sneaky drones','cannot shoot; build SAMs nearby'],['cb','Coastal missile battery.','ships','cannot hit land targets'],['rl','Aim it yourself: 8-rocket salvo at huge range, then a long reload.','bases and defensive lines','enemies that get close']]]];
function unitGuide(){const u=$t_('tutU');if(u.dataset.done)return;u.dataset.done=1;let h='<div class="ug"><div class="basics"><b>How damage works.</b> Bullets shred infantry but bounce off armour. Shells and missiles beat armour. Rockets and artillery wreck infantry and buildings. Only anti-air weapons (AA) can hit aircraft, and only torpedoes and sub-hunters touch submarines. Units gain ranks from kills; destroying a defence promotes them at once.</div><div class="basics"><b>High ground.</b> Plateaus (level 1) and mesas (level 2) give +20% range and +2 sight per level above the target. Firing uphill does 25% less damage, and units below cannot see up a cliff unless you have a unit up there or the shooter gives itself away by firing. Cliffs block all ground units; use the ramps, or cut a new one with a Dozer. Aircraft ignore height.</div>';
 for(const[t,L]of UGUIDE){h+='<h3>'+t+'</h3>';for(const[k,role,st,wk]of L){const d=D[k];h+=`<div class="row"><img src="${icon(k)}" alt=""><div><b>${d.n}</b><span class="c">$${d.cost}</span><p>${role}</p>${t==='BUILDINGS'?(wk==='—'?'':`<div class="sv"><span class="w">Weak vs:</span> ${wk}</div>`):`<div class="sv"><span class="s">Strong vs:</span> ${st}<br><span class="w">Weak vs:</span> ${wk}</div>`}</div></div>`}}u.innerHTML=h+'</div>'}
const $t_=id=>document.getElementById(id);
const SETUP=(()=>{const DN=DIFF_N.map(n=>n.toUpperCase()),DEF=[[1],[1,3],[2,1,3],[1,3,4]];
 const hexRGB=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 function preview(){CFG.seed=((Math.random()*0x7fffffff)|0)|1;rs=CFG.seed;{const r_=MAPS[CFG.map];if(r_&&r_.custom&&r_.cs===2&&MODES[CFG.mode].sym===4){CFG.mode=0;DEF[0].forEach((c,k)=>{CFG.ai[k].c=c===CFG.pc?0:c});modes();slots();toast('This map is built for 2 players: 1 v 1 only')}}const MD=MODES[CFG.mode],rec=MAPS[CFG.map],sy=MD.sym===4?4:(rec.sym2||2);
  if((rec.sz||128)!==SZ){if(rec.custom){drawPV(custPV(rec,sy));return}const P=PVD[rec.id]&&PVD[rec.id][sy];if(!P){drawPV(null);return}if(P.im===undefined){P.im=0;drawPV(null);pvImg(P,rec,o=>{P.im=o;if(MAPS[CFG.map]===rec)drawPV(P)})}else drawPV(P.im?P:null);return}
  genMap(rec,sy);draw()}
 function drawPV(P){const c=$('sPrev'),x=c.getContext('2d');x.fillStyle='#10171b';x.fillRect(0,0,c.width,c.height);if(!P)return;x.imageSmoothingEnabled=false;x.drawImage(P.im,0,0,c.width,c.height);const hm=P.mw>>1,s=c.width/hm;
  x.fillStyle='#f2b33d';for(const p of P.p){x.beginPath();x.arc((p[0]+.5)*s,(p[1]+.5)*s,Math.max(2,s*.6),0,TAU);x.fill()}marks(x,c.width/128,s,hm,cn=>P.b[cn])}
 function marks(x,s0,s,mw,pos){const MD=MODES[CFG.mode],sides=[[0,CFG.pc,'YOU']].concat(MD.cn.map((cn,k)=>[cn,CFG.ai[k].c,MD.al[k]===0?'ALLY':'']));
  for(const[cn,col,lb]of sides){const p=pos(cn);if(!p)continue;const X=(p[0]+.5)*s,Y=(p[1]+.5)*s;x.fillStyle='rgba(0,0,0,.55)';x.beginPath();x.arc(X,Y,s0*7,0,TAU);x.fill();x.fillStyle=MMC[col];x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.arc(X,Y,s0*4.6,0,TAU);x.fill();x.stroke();
   if(lb){x.font=`700 ${s0*5|0}px system-ui`;x.textAlign='center';const ty=Y+(p[1]<mw/2?s0*12:-s0*9);x.fillStyle='rgba(0,0,0,.7)';x.fillRect(X-s0*9,ty-s0*4.6,s0*18,s0*6.4);x.fillStyle='#fff';x.fillText(lb,X,ty+s0*.8)}}}
 function draw(){const c=$('sPrev'),x=c.getContext('2d'),o=document.createElement('canvas');o.width=o.height=MW;const ox=o.getContext('2d'),im=ox.createImageData(MW,MH),mc=TH.mc.map(hexRGB),br=[226,226,222],bm=hexRGB(TH.bmc);
  for(let i=0;i<NT;i++){const t=terr[i];let col=t===5?br:WET[t]?mc[seaM[i]?4:2]:(seaD[i]<=1&&t<2)?bm:mc[t];const v=.94+((i*2654435761>>>0)%13)/100;im.data[i*4]=col[0]*v;im.data[i*4+1]=col[1]*v;im.data[i*4+2]=col[2]*v;im.data[i*4+3]=255}
  ox.putImageData(im,0,0);x.imageSmoothingEnabled=false;x.drawImage(o,0,0,c.width,c.height);const s=c.width/MW;
  x.fillStyle='#f2b33d';for(const p of mapPiles){x.beginPath();x.arc((p[0]+.5)*s,(p[1]+.5)*s,s*.9,0,TAU);x.fill()}
  const MD=MODES[CFG.mode],sides=[[0,CFG.pc,'YOU']].concat(MD.cn.map((cn,k)=>[cn,CFG.ai[k].c,MD.al[k]===0?'ALLY':'']));
  for(const[cn,col,lb]of sides){const p=IMG[cn].f(BASEC[0],BASEC[1]),X=(p[0]+.5)*s,Y=(p[1]+.5)*s;x.fillStyle='rgba(0,0,0,.55)';x.beginPath();x.arc(X,Y,s*7,0,TAU);x.fill();x.fillStyle=MMC[col];x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.arc(X,Y,s*4.6,0,TAU);x.fill();x.stroke();
   if(lb){x.font=`700 ${s*5|0}px system-ui`;x.textAlign='center';const ty=Y+(p[1]<MH/2?s*12:-s*9);x.fillStyle='rgba(0,0,0,.7)';x.fillRect(X-s*9,ty-s*4.6,s*18,s*6.4);x.fillStyle='#fff';x.fillText(lb,X,ty+s*.8)}}}
 function maps(){const el=$('sMaps');el.innerHTML='';MAPS.forEach((m,i)=>{const T_=THEMES[m.th],b=el.appendChild(document.createElement('button'));b.className=i===CFG.map?'sel':'';const sw=document.createElement('i');
   sw.style.background=`linear-gradient(135deg,${T_.mc[0]} 0 50%,${m.fill===4||m.id==='coast'?T_.mc[4]:T_.mc[m.fill===3?3:6]} 50%)`;b.appendChild(sw);b.appendChild(document.createTextNode((m.custom?'★ ':'')+m.n.toUpperCase()));{const z=b.appendChild(document.createElement('small'));z.textContent=' '+SZN(m.sz||128);z.style.opacity=.6}    b.onclick=()=>{CFG.map=i;sfx('ui');maps();info();preview()}});const m=MAPS[CFG.map];$('sMapN').textContent=m.n.toUpperCase()}
 function info(){const m=MAPS[CFG.map];$('sMapN').textContent=m.n.toUpperCase()+' · '+({M:'MEDIUM',L:'LARGE',XL:'EXTRA LARGE'})[SZN(m.sz||128)];$('sMapD').textContent=m.d}
 function modes(){const el=$('sMode');el.innerHTML='';MODES.forEach((M,i)=>{const b=el.appendChild(document.createElement('button'));b.textContent=M.n==='Free for all'?'FFA':M.n.toUpperCase();b.className=i===CFG.mode?'sel':'';
   b.onclick=()=>{if(CFG.mode===i)return;CFG.mode=i;DEF[i].forEach((c,k)=>{CFG.ai[k].c=c===CFG.pc?0:c});sfx('ui');modes();slots();preview()}});$('sModeSub').textContent=MODES[CFG.mode].sub}
 function used(){const MD=MODES[CFG.mode];return[CFG.pc].concat(MD.cn.map((_,k)=>CFG.ai[k].c))}
 function cyc(cur){const u=used();for(let k=1;k<=PAL.length;k++){const c=(cur+k)%PAL.length;if(!u.includes(c))return c}return cur}
 function slots(){const MD=MODES[CFG.mode],el=$('sSlots');el.innerHTML='';
  const row=(col,name,role,cls,onSw,d,onD)=>{const r=el.appendChild(document.createElement('div'));r.className='slot';const sw=r.appendChild(document.createElement('button'));sw.className='sw';sw.style.background=PAL[col].m;sw.setAttribute('aria-label','Change colour');sw.onclick=onSw;
   const nm=r.appendChild(document.createElement('div'));nm.className='nm';nm.innerHTML=`${name}<small class="${cls}">${role}</small>`;
   if(onD){const df=r.appendChild(document.createElement('div'));df.className='df';DN.forEach((n,k)=>{const b=df.appendChild(document.createElement('button'));b.textContent=n==='NORMAL'?'NORM':n==='VICIOUS'?'VICIOUS':n;b.className=k===d?'sel':'';b.onclick=()=>{onD(k);sfx('ui');slots()}})}};
  row(CFG.pc,'YOU','COMMANDER','me',()=>{CFG.pc=cyc(CFG.pc);sfx('ui');slots();draw()});
  MD.al.forEach((al,k)=>{const sl=CFG.ai[k];row(sl.c,CNAME[sl.c].toUpperCase()+' AI',al===0?'ALLY':MD.al.length===3&&CFG.mode===3?'ENEMY · EVERY SIDE FOR ITSELF':'ENEMY',al===0?'ally':'foe',()=>{sl.c=cyc(sl.c);sfx('ui');slots();draw()},sl.d,v=>{sl.d=v})})}
 function open(){maps();info();modes();slots();preview()}
 function init(){$('sBack').innerHTML=IC.undo;$('tutClose').innerHTML=IC.x;
  $('sBack').onclick=()=>{$('setup').classList.add('hide');$('menu').classList.remove('hide')};
  $('sGo').onclick=()=>{const z=MAPS[CFG.map].sz||128;if(z!==SZ){CFG.go=1;CFG.fs=document.fullscreenElement?1:0;$('setup').classList.add('hide');$('loadS').classList.remove('hide');setTimeout(()=>goSize(z),30);return}initAudio();try{AC&&AC.resume()}catch(e){}$('setup').classList.add('hide');newGame()}}
 return{open,init,preview,draw}})();
const fmt=t=>String(t/60|0).padStart(2,'0')+':'+String(t%60|0).padStart(2,'0');

