/* ---------- flag picker: in Settings and in Battle setup (each row) ---------- */
const flCss=(i,w)=>{const k=w/64;return i===undefined||i<0?'background:repeating-linear-gradient(45deg,rgba(255,255,255,.06) 0 5px,transparent 5px 10px)':`background-image:url(${FLAGS.img});background-size:${FLAGS.w*k}px ${FLAGS.h*k}px;background-position:${-(i%FLAGS.n)*w}px ${-((i/FLAGS.n)|0)*48*k}px`};
/* the 20 strongest armies come first (Isaac, 2 Jan 2027), in the order of the Global Firepower ranking 2026; update once a year */
const FLTOP='us ru cn in kr fr jp gb tr it br de id pk il ir au es eg ua'.split(' ');
let flDone=null;
function flOpen(title,cur,any,done){flDone=done;$('flT').textContent=title;$('flQ').value='';const G=$('flG');G.innerHTML='';const add=(code,name,i,tag)=>{const b=document.createElement('button');b.className='flb'+(code===cur?' on':'');b.dataset.n=(name+' '+code).toLowerCase();b.innerHTML=`<i style="${flCss(i,64)}">${tag||''}</i><span>${name}</span>`;b.onclick=()=>{sfx('ok');flShut();done(code)};G.appendChild(b);return b};
 add('','No flag',-1,'✕');if(any)add('*','Random',-1,'?');const head=t=>{const h=document.createElement('h4');h.textContent=t;G.appendChild(h)};head('TOP 20 ARMIES');FLTOP.forEach((c,i)=>{const b=add(c,FLAGS.L[FLI[c]][1],FLI[c]);b.insertAdjacentHTML('beforeend','<em>'+(i+1)+'</em>')});head('ALL OTHER COUNTRIES');for(const[c,n]of FLAGS.L)if(!FLTOP.includes(c))add(c,n,FLI[c]);$('flagS').classList.remove('hide');const o=G.querySelector('.on');if(o)o.scrollIntoView({block:'center'});else G.scrollTop=0}
function flShut(){$('flagS').classList.add('hide')}
$('flX').innerHTML=IC.x;$('flX').onclick=flShut;$('flagS').addEventListener('pointerdown',e=>{if(e.target===$('flagS'))flShut()});
$('flQ').addEventListener('input',()=>{const q=$('flQ').value.trim().toLowerCase();for(const b of $('flG').children)b.style.display=!q||b.dataset.n&&b.dataset.n.includes(q)?'':'none'});$('flQ').addEventListener('keydown',e=>e.stopPropagation());
const flName=c=>c&&FLI[c]!==undefined?FLAGS.L[FLI[c]][1]:'No flag';
function flShow(){$('flMine').innerHTML=`<i style="${flCss(FLI[SET.flag],44)}"></i><span>${flName(SET.flag)}</span>`}flShow();
function flSetMine(c){SET.flag=c;saveSet();flShow();if(running&&teams&&!NETC&&!XR&&!RP){teams[0].fl=c?FLI[c]:-1}}
$('flMine').onclick=()=>flOpen('YOUR FLAG',SET.flag,false,flSetMine);
