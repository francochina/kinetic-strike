/* ---------- teams / fog ---------- */
function calcTeams(){for(const t of teams){t.has={};t.mk=0;t.use=0;t.units=0;t.blds=0}
 for(const e of ents){if(e.dead||e.team<0)continue;const t=teams[e.team];if(e.b){if(!e.d.gar)t.blds++;if(e.done&&!(e.sabT>time)){t.has[e.type]=(t.has[e.type]||0)+1;if(e.sabT>time){}else if(e.d.pw>0)t.mk+=e.d.pw;else t.use-=e.d.pw}t.units+=e.queue.length}else if(e.life===undefined){t.units++;if(e.cargoU)t.units+=e.cargoU.length}}
 for(const t of teams)t.low=t.use>t.mk}
function calcDet(){if(NETC)for(const p of projs)if(p.k==='torp'){const s=byId.get(p.src);if(s)s.revealT=time+5}/* online players are not told when a submarine fires: its torpedo shows it */
 for(const s of ents){if(s.dead||!(s.d.sub||s.camo))continue;s.det=[0,0,0,0];if(s.revealT>time){s.det=[1,1,1,1];continue}
  /* Isaac's rule: a submarine is only found while it moves or fires. One lying still is silent: no ship, aircraft, building or satellite finds it. */
  if(s.d.sub){if(s.qx!==undefined&&hyp(s.x-s.qx,s.y-s.qy)>1.2)s.loudT=time+1.5;s.qx=s.x;s.qy=s.y;if(!(s.loudT>time))continue}
  for(const e of ents){if(e.dead||!foe(e.team,s.team)||e.pile)continue;const r=s.camo?90:e.d.asw?290:e.b?150:170;if(Math.abs(e.x-s.x)<r&&Math.abs(e.y-s.y)<r&&hyp(e.x-s.x,e.y-s.y)<r){const al=teams[e.team].al;for(let j=0;j<teams.length;j++)if(teams[j].al===al)s.det[j]=1}}
  if(foe(0,s.team))for(const c of scans)if(hyp(c.x-s.x,c.y-s.y)<c.r*TS){for(let j=0;j<teams.length;j++)if(ally0(j))s.det[j]=1}}}
function stampVis(x,y,r,cap,A){A=A||vis;r=Math.round(r);/* whole tiles: a fractional radius (hill sight bonus) used to stamp nothing */const cx=tile(x),cy=tile(y),r2=r*r+r;for(let dy=-r;dy<=r;dy++){const yy=cy+dy;if(yy<0||yy>=MH)continue;for(let dx=-r;dx<=r;dx++){const xx=cx+dx;if(xx<0||xx>=MW||dx*dx+dy*dy>r2)continue;const j=yy*MW+xx;if(cap!==undefined&&LV[j]>cap)continue;A[j]=1}}}
function cargoSight(e){let m=0;for(const p of e.cargoU)if(p.d.sight>m)m=p.d.sight;return e.d.gar?Math.min(16,Math.ceil(m*1.5)):m}
const capOf=e=>e.d.air?99:LV[tile(e.y)*MW+tile(e.x)]+.5,sightOf=e=>(e.cargoU&&e.cargoU.length?Math.max(e.d.sight,cargoSight(e)):e.d.sight)+(e.camo?3:0)+(HMAX&&!e.d.air?2*lvlOf(e):0);let HV=[];
function calcHV(){if(!HMAX){HV=[];return}if(HV.length!==teams.length)HV=teams.map(()=>new Uint8Array(NT));for(const A of HV)A.fill(0);for(const e of ents){if(e.dead||e.pile||e.team<0||!HV[e.team])continue;stampVis(e.x,e.y,sightOf(e),capOf(e),HV[e.team])}for(const f of FLS)if(HV[f.tm])stampVis(f.x,f.y,1,undefined,HV[f.tm])}
const upOK=(u,e)=>!HMAX||u.d.air||e.d.air||e.d.nav||LV[tile(e.y)*MW+tile(e.x)]<=capOf(u)||!!(HV[u.team]&&HV[u.team][tile(e.y)*MW+tile(e.x)]);
function calcVis(){vis.fill(0);calcHV();for(const e of ents)if(!e.dead&&ally0(e.team))stampVis(e.x,e.y,sightOf(e),HMAX?capOf(e):undefined);for(const s of scans)stampVis(s.x,s.y,s.r);for(const f of FLS)if(ally0(f.tm))stampVis(f.x,f.y,1);
 if(swT)for(let i=0;i<NT;i++)if(swT[i]>time)vis[i]=1;
 if(!mapRev&&teams&&teams[0]&&teams[0].has&&teams[0].has.stc){mapRev=true;expl.fill(1);toast('Space Command online · whole map revealed')}
 const d=fogI.data;for(let i=0;i<NT;i++){if(vis[i])expl[i]=1;const j=i*4;d[j]=4;d[j+1]=7;d[j+2]=9;d[j+3]=vis[i]?0:expl[i]?118:255}fogX.putImageData(fogI,0,0)}

/* ---------- placement / powers ---------- */
function canPlace(team,type,tx,ty,m){const d=D[type],co=d.coastal;let land=0,wf=0,lv0=-1;for(let y=ty-m;y<ty+d.h+m;y++)for(let x=tx-m;x<tx+d.w+m;x++){const inF=x>=tx&&x<tx+d.w&&y>=ty&&y<ty+d.h;if(x<0||y<0||x>=MW||y>=MH){if(inF)return false;continue}const i=y*MW+x;
  if(co&&inF&&seaM[i]&&terr[i]!==5&&!blkA[i]&&!hgt[i]){if(team===0&&!expl[i])return false;wf++;continue}
  if(blk[i])return false;if(inF&&(hgt[i]>0||terr[i]===5))return false;if(team===0&&inF&&!expl[i])return false;if(inF){const l=LV[i];if(l%1)return false;if(lv0<0)lv0=l;else if(l!==lv0)return false;land++}}
 if(RHM&&!rhFlatOK(tx,ty,d.w,d.h))return false;/* v9.3: no buildings on steep hillsides */
 if(co){if(land<3)return false;let n=wf;for(let y=ty-1;y<=ty+d.h;y++)for(let x=tx-1;x<=tx+d.w;x++){if(x<0||y<0||x>=MW||y>=MH||(x>=tx&&x<tx+d.w&&y>=ty&&y<ty+d.h))continue;const i=y*MW+x;if(seaM[i]&&terr[i]!==5)n++}if(n<4)return false}
 if(d.shore&&seaD[ty*MW+tx]>4)return false;
 if(co){for(const e of ents){if(e.dead||!e.b||!foe(team,e.team))continue;const gx=Math.max(e.tx-(tx+d.w),tx-(e.tx+e.d.w),0),gy=Math.max(e.ty-(ty+d.h),ty-(e.ty+e.d.h),0);if(Math.max(gx,gy)<16)return false}}
 if(!co){let near=false;for(const P of pads){if(P.team!==team)continue;const gx=Math.max(P.tx-(tx+d.w),tx-(P.tx+3),0),gy=Math.max(P.ty-(ty+d.h),ty-(P.ty+3),0);if(Math.max(gx,gy)<=(d.shore?12:6)){near=true;break}}if(!near)for(const e of ents){if(e.dead||!e.b||e.team!==team||e.d.gar)continue;const gx=Math.max(e.tx-(tx+d.w),tx-(e.tx+e.d.w),0),gy=Math.max(e.ty-(ty+d.h),ty-(e.ty+e.d.h),0);if(Math.max(gx,gy)<=(d.shore?12:6)){near=true;break}}if(!near)return false}
 return true}
function placeB(team,type,tx,ty){const b=mk(type,team,tx,ty,{done:false});rebuildBlock();for(const u of ents){if(u.dead||u.b||u.pile)continue;const B=blkOf(u);if(B&&B[tile(u.y)*MW+tile(u.x)]){const f=nearFree(tile(u.x),tile(u.y),u.x,u.y,B);if(f){u.x=(f[0]+.5)*TS;u.y=(f[1]+.5)*TS;grdMoved(u);if(u.path){const p=u.path[u.path.length-1];setPath(u,p.x,p.y)}}}}return b}
function usePower(team,k,x,y){if(NETC&&!NETAPPLY){netCmd({c:'pw',k,x:Math.round(x),y:Math.round(y)});teams[0].pcd[k]=POW[k].cd;return}const tm=teams[team];tm.pcd[k]=POW[k].cd;if(team===0)say(k==='sweep'||k==='scan'?36:37);VO.pr[k]=false;
 if(k==='sweep'){sweeps.push({t:0});toast('Satellite sweep: enemy units show for 10 s as it passes');sfx('ok')}
 else if(k==='scan'){scans.push({x,y,r:9,t:16});calcVis()}
 else if(k==='strike'){strikes.push({x,y,t:3.2,team});if(foe(0,team)){toast('Enemy cruise missile inbound',1);sfx('bad');alertAt(x,y)}}
 else{const hq=nearestOf({x:teams[team].cx,y:teams[team].cy},e=>e.b&&e.team===team);const sx=hq?hq.x:teams[team].cx,sy=hq?hq.y:teams[team].cy;for(let i=0;i<8;i++){const u=mk('loiter',team,sx+(rnd()-.5)*80,sy+(rnd()-.5)*80);u.life=50;order(u,{t:'amove',x:x+(rnd()-.5)*90,y:y+(rnd()-.5)*90})}}
 if(team===0)sfx('ok')}
const SWD=8,SWB=10;
const sweepX=s=>(s.t/SWD*(MW+SWB*2)-SWB);
function updSweeps(dt){if(!sweeps.length)return;for(const s of sweeps){s.t+=dt;const x=sweepX(s),x0=Math.max(0,Math.floor(x-SWB)),x1=Math.min(MW-1,Math.ceil(x+SWB));for(let tx=x0;tx<=x1;tx++)for(let ty=0;ty<MH;ty++){const j=ty*MW+tx;swT[j]=time+10;vis[j]=1;expl[j]=1}}
 const n0=sweeps.length;sweeps=sweeps.filter(s=>s.t<SWD);if(sweeps.length<n0)tickT=0}
function updStrikes(dt){for(let i=strikes.length-1;i>=0;i--){const s=strikes[i];s.t-=dt;if(s.t<=0){boom(s.x,s.y,70,true);fxBoom(s.x+20,s.y-10,45,true,24);cam.sh=1;
   for(const e of ents){if(e.dead||!foe(e.team,s.team)||e.d.air)continue;const d=hyp(e.x-s.x,e.y-s.y)-(e.b?e.r*.7:0);if(d<105)hurt(e,(e.b?900:650)*(1-.6*Math.max(d,0)/105),{team:s.team,x:s.x,y:s.y,dead:true})}strikes.splice(i,1)}}}

