/* ---------- v9.3 map view extras: elevation grid (wireframe) and the editor's live 3D pane ----------
   Grid: lines along every tile edge that follow the ground, coloured by height (blue low, orange high), so the shape of
   the land is easy to read. Live pane: the editor opens index.html?embed=1 in a frame and posts the map after each edit;
   the map is rebuilt in place and the camera stays where it was. Looks only: map view runs no simulation. */
let WIRE=null,WIRE_ON=false;
function buildWire(){if(WIRE){SC.remove(WIRE);WIRE.geometry.dispose();WIRE=null}if(!WIRE_ON)return;
 const P=[],add=(a,b)=>{for(const v of[a,b]){const x=v%NV,y=(v/NV)|0;P.push(x*16,VH[v]+.8,y*16)}};
 for(let vy=0;vy<NV;vy+=2)for(let vx=0;vx<NV-1;vx++)add(vy*NV+vx,vy*NV+vx+1);
 for(let vx=0;vx<NV;vx+=2)for(let vy=0;vy<NV-1;vy++)add(vy*NV+vx,(vy+1)*NV+vx);
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));
 let lo=0,hi=0;for(let i=0;i<VH.length;i++){if(VH[i]<lo)lo=VH[i];if(VH[i]>hi)hi=VH[i]}
 const m=new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{lo:{value:Math.min(-10,lo)},hi:{value:Math.max(20,hi)}},
  vertexShader:'varying float h;void main(){h=position.y-.8;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float lo,hi;varying float h;void main(){float u=clamp(h/hi,0.,1.),d=clamp(h/lo,0.,1.);vec3 c=mix(mix(vec3(.85),vec3(1.,.5,.12),sqrt(u)),vec3(.2,.55,1.),sqrt(d));gl_FragColor=vec4(c,.16+.62*max(sqrt(u),sqrt(d)));}'});
 WIRE=new T3.LineSegments(g,m);WIRE.frustumCulled=false;WIRE.renderOrder=4;SC.add(WIRE)}
function setWire(on){WIRE_ON=!!on;buildWire();const b=document.getElementById('mvGrid');if(b)b.classList.toggle('on',WIRE_ON)}
/* the Grid button on the map view bar */
function mvGridBtn(){const b=document.getElementById('mvBar');if(!b||document.getElementById('mvGrid'))return;const g=document.createElement('button');g.id='mvGrid';g.textContent='Grid';g.title='Show the elevation grid';g.onclick=()=>setWire(!WIRE_ON);b.insertBefore(g,b.querySelector('#mvEd'))}
if(EMBED_){document.body.classList.add('embed');initAudio=function(){};/* the editor's pane stays silent */
 addEventListener('message',e=>{if(e.origin!==location.origin)return;const d=e.data||{};
  if(d.ks==='live'&&d.map){const rec=MAPS[CFG.map];if(!rec||rec.id!=='c___live')return;if(+d.map.sz!==SZ){try{localStorage.setItem('ks_livemap',JSON.stringify(d.map))}catch(_){}location.reload();return}
   const M=d.map;Object.assign(rec,{M,n:String(M.n||'Custom map').slice(0,28),th:THEMES[M.th]?M.th:'temperate',cs:M.sym===4?4:2,auto:(M.auto&&typeof M.auto==='object')?M.auto:{},pc:(M.ore||[]).filter(o=>Array.isArray(o)).map(o=>[o[0]|0,o[1]|0,+o[2]||20000]),_pv:null});
   if(rec.cs===2&&MODES[CFG.mode].sym===4)CFG.mode=0;const c={x:cam.x,y:cam.y,d:cam.d,a:cam.a},first=!running;newGame();if(!first)Object.assign(cam,c);clampCam();buildWire();parent.postMessage({ks:'built'},location.origin)}
  else if(d.ks==='wire')setWire(d.on);
  else if(d.ks==='look'){camStop();cam.x=(d.x+.5)*TS;cam.y=(d.y+.5)*TS;if(d.d)cam.d=d.d;clampCam()}
  else if(d.ks==='home'){camStop();cam.a=0;cam.x=cam.y=WORLD/2;cam.d=dMax();clampCam()}});
 setTimeout(()=>{try{parent.postMessage({ks:'ready'},location.origin)}catch(_){}},50)}
/* map view zooms out much further than play; push the distance haze back with the camera so the far map isn't dark */
if(VIEW_){const f=()=>{if(SC.fog){SC.fog.near=Math.max(2400,cam.d*1.15);SC.fog.far=Math.max(5600,cam.d*2.8)}requestAnimationFrame(f)};requestAnimationFrame(f)}
