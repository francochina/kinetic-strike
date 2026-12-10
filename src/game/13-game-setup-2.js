{const e_=document.getElementById('edB');if(e_)e_.onclick=()=>{leaving=true;location.href='editor.html'}}
function goSize(z){leaving=true;try{location.replace(location.pathname+'?sz='+z+'#cfg='+encodeURIComponent(JSON.stringify(CFG)))}catch(e){toast('Could not switch map size')}}
