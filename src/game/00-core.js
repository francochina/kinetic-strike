
(()=>{'use strict';
const VERSION='@VERSION@';
const SZ=(()=>{try{const v=+new URLSearchParams(location.search).get('sz');return v===176||v===224?v:128}catch(e){return 128}})(),TEXW=SZ>128?3072:2048;
const TS=32,MW=SZ,MH=SZ,WORLD=TS*MW,NT=MW*MH,CAP=150,TSC=TEXW/WORLD;
const $=id=>document.getElementById(id);
const T3=window.THREE;if(T3&&T3.ColorManagement)T3.ColorManagement.enabled=false;if(!T3){const p=document.querySelector('#menu p');p.textContent='The 3D engine could not load. Check your connection and reload.';p.style.color='#ff9a8a';$('start').disabled=true;return}
const cv=$('g');
const clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,PI=Math.PI,TAU=PI*2;
const tile=v=>clamp((v/TS)|0,0,MW-1);
let rs=1;const rnd=()=>{rs|=0;rs=rs+0x6D2B79F5|0;let t=Math.imul(rs^rs>>>15,1|rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

