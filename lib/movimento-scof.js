/* SCOF · Movimento novo (simulação)
   Montra: GSAP (palavras do topo letra a letra, revelar ao descer) + Three.js só no PC (caderno e moedas em 3D).
   Caderno e fábrica: Motion (toque nos botões, linhas novas a entrar) + Anime.js (números a contar, barras a crescer).
   Desligado = a página fica exactamente como estava. */
(function(){
var S=document.currentScript,PAG=S.getAttribute('data-pagina'),BASE=S.src.replace(/movimento-scof\.js.*$/,'');
var H=document.documentElement,KEY='scof-mov';
var on=true;try{on=localStorage.getItem(KEY)!=='nao'}catch(e){}
var AMBOS=true;try{AMBOS=localStorage.getItem('scof-rev-sentido')!=='descer'}catch(e){}
function guarda(v){try{localStorage.setItem(KEY,v?'sim':'nao')}catch(e){}}
function carrega(fs,cb){var i=0;(function prox(){if(i>=fs.length)return cb();var s=document.createElement('script');s.src=BASE+fs[i++];s.onload=prox;s.onerror=prox;document.head.appendChild(s)})()}

/* ---------- interruptor (no mesmo painel/estilo das simulações) ---------- */
var css=document.createElement('style');css.textContent=
'.mov-sw{display:inline-flex;align-items:center;gap:6px;font:600 12.5px Archivo,Inter,system-ui,sans-serif}'+
'.mov-sw .seg{display:inline-flex;border:2px solid #F4C21B;border-radius:10px;overflow:hidden}'+
'.mov-sw button{min-height:34px;padding:5px 11px;border:0;background:transparent;color:inherit;font:700 12.5px Archivo,Inter,system-ui,sans-serif;cursor:pointer}'+
'.mov-sw button[aria-pressed="true"]{background:#F4C21B;color:#141210}'+
'#mov-pill{position:fixed;right:12px;z-index:9998;background:#141210;color:#F3EEE2;border:2px solid #F4C21B;border-radius:10px;padding:4px 6px 4px 12px;box-shadow:0 6px 20px rgba(0,0,0,.25)}'+
'.mov-nova{box-shadow:inset 4px 0 0 #F4C21B;background-image:linear-gradient(90deg,rgba(244,194,27,.22),transparent 70%)!important}'+
'html.mov[data-trans="A"] .rv,html.mov[data-trans="A"] .rv.visto{opacity:1;translate:none;transition:none}'+
'html.mov .rodar.troca,html.mov .rodar.troca+em{animation:none}'+
'.mov-3d{position:relative;width:100%;aspect-ratio:3/2;border-radius:inherit;overflow:hidden;background:radial-gradient(circle at 50% 35%,#3A3226,#141210)}'+
'.mov-3d canvas{display:block;width:100%!important;height:100%!important;cursor:grab;touch-action:pan-y}'+
'.mov-3d span{position:absolute;left:12px;bottom:10px;font:600 12px Inter,sans-serif;color:#CFC8B8}';
document.head.appendChild(css);
function poeInterruptor(){
 if(!document.getElementById('pv-barra'))return; /* no site real não há interruptor: o movimento fica ligado */
 var w=document.createElement('span');w.className='mov-sw';
 w.innerHTML='<span>Movimento novo:</span><span class="seg" role="group" aria-label="Movimento novo"><button type="button" data-m="nao">Desligado</button><button type="button" data-m="sim">Ligado</button></span>';
 w.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String((b.dataset.m==='sim')===on));b.onclick=function(){var v=b.dataset.m==='sim';if(v===on)return;guarda(v);location.reload()}});
 var painel=document.getElementById('pv-anim');
 if(PAG==='montra'&&painel){var sep=document.createElement('span');sep.className='sep';sep.textContent='·';painel.appendChild(sep);painel.appendChild(w);
  if(on){var w2=document.createElement('span');w2.className='mov-sw';w2.innerHTML='<span>Revelar:</span><span class="seg" role="group" aria-label="Quando revelar"><button type="button" data-r="descer">Só ao descer</button><button type="button" data-r="ambos">Ao descer e ao subir</button></span>';
   w2.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String((b.dataset.r==='ambos')===AMBOS));b.onclick=function(){var v=b.dataset.r==='ambos';if(v===AMBOS)return;try{localStorage.setItem('scof-rev-sentido',v?'ambos':'descer')}catch(e){}location.reload()}});
   var sep2=document.createElement('span');sep2.className='sep';sep2.textContent='·';painel.appendChild(sep2);painel.appendChild(w2)}}
 else{var p=document.createElement('div');p.id='mov-pill';p.appendChild(w);document.body.appendChild(p);
  var pos=function(){var bar=document.getElementById('pv-barra');p.style.bottom=((bar?bar.offsetHeight:0)+10)+'px'};pos();addEventListener('resize',pos);addEventListener('load',pos)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',poeInterruptor);else poeInterruptor();
if(!on)return;
H.classList.add('mov');

/* =================== MONTRA =================== */
if(PAG==='montra'){
 carrega(['gsap.min.js','ScrollTrigger.min.js','SplitText.min.js'],function(){
  var g=window.gsap;if(!g)return;g.registerPlugin(ScrollTrigger,SplitText);
  // 1) palavras que mudam: letras entram uma a uma
  var h1=document.getElementById('h1'),ult='',ocup=false;
  function rodou(){if(ocup)return;var r=document.getElementById('rodar');if(!r)return;var t=r.textContent.trim();if(!t||t===ult)return;var antes=ult;ult=t;if(!antes)return;
   ocup=true;var em=h1.querySelector('em');var a=SplitText.create(r,{type:'words,chars'}),b=em?SplitText.create(em,{type:'words'}):null;ocup=false;
   g.from(a.chars,{yPercent:100,opacity:0,stagger:.02,duration:.35,ease:'power3.out',onComplete:function(){ocup=true;a.revert();ocup=false}});
   if(b)g.from(b.words,{y:8,opacity:0,stagger:.04,duration:.35,delay:.1,ease:'power2.out',onComplete:function(){ocup=true;b.revert();ocup=false}})}
  if(h1){new MutationObserver(function(){setTimeout(rodou,0)}).observe(h1,{childList:true,subtree:true,characterData:true});var r0=document.getElementById('rodar');ult=r0?r0.textContent.trim():''}
  // 2) revelar ao descer (substitui o surgir simples pelo da GSAP)
  var rv=[].slice.call(document.querySelectorAll('main .rv'));
  rv.forEach(function(e){if(e.getBoundingClientRect().top>innerHeight*.92)g.set(e,{opacity:0,y:18})});
  function mostra(b,de,tr){var v=Math.abs(tr&&tr[0]?tr[0].getVelocity():0);if(v>2500){g.set(b,{opacity:1,y:0,overwrite:true});return}/* salto ou rolagem muito rápida: aparece logo */
   g.fromTo(b,{opacity:0,y:de},{opacity:1,y:0,stagger:Math.min(.06,.3/b.length),duration:.45,ease:'power2.out',overwrite:true})}
  if(AMBOS){/* revela ao descer (entra por baixo) e ao subir (entra por cima); fora do ecrã volta a esconder-se */
   ScrollTrigger.batch(rv,{start:'top 92%',end:'bottom 8%',
    onEnter:function(b,t){mostra(b,18,t)},onEnterBack:function(b,t){mostra(b,-18,t)},
    onLeave:function(b){g.set(b,{opacity:0,y:-18,overwrite:true})},onLeaveBack:function(b){g.set(b,{opacity:0,y:18,overwrite:true})}})}
  else ScrollTrigger.batch(rv,{start:'top 92%',once:true,onEnter:function(b,t){mostra(b,18,t)}});
  // segurança: um salto (menu, link #pacotes) não pode deixar blocos escondidos
  var feitos=new WeakSet();function vigia(){var hv=innerHeight;var vis=rv.filter(function(e){if(feitos.has(e)||g.isTweening(e))return false;var r=e.getBoundingClientRect();return r.top<hv*.9&&r.bottom>hv*.1&&+getComputedStyle(e).opacity<.05});
   if(!AMBOS)vis.forEach(function(e){feitos.add(e)});if(vis.length)g.to(vis,{opacity:1,y:0,stagger:.05,duration:.45,ease:'power2.out',overwrite:true})}
  setInterval(vigia,400);addEventListener('hashchange',function(){setTimeout(vigia,60)});
  // números das secções contam uma vez
  [].slice.call(document.querySelectorAll('main .valores b, main .valores strong, main .talao b')).forEach(function(e){var m=e.textContent.match(/\d[\d  ]*/);if(!m)return;var v=+m[0].replace(/\D/g,'');if(!v||v>1e9)return;var pre=e.textContent.slice(0,m.index),pos=e.textContent.slice(m.index+m[0].length),o={v:0};
   ScrollTrigger.create({trigger:e,start:'top 90%',once:true,onEnter:function(){g.to(o,{v:v,duration:1.1,ease:'power2.out',onUpdate:function(){e.textContent=pre+fmt(o.v,0,' ')+pos}})}})});
  addEventListener('load',function(){ScrollTrigger.refresh()});
 });
 // 3) Três dimensões só no PC: troca o desenho do caderno (secção "conta") por caderno e moedas em 3D
 if(matchMedia('(min-width:1000px) and (pointer:fine)').matches){
  var alvo=document.querySelector('#conta img.foto[src*="caderno"]')||document.querySelector('main img.foto[src*="caderno"]');
  if(alvo)import(BASE+'three-scof.min.js').then(function(T){tres(T,alvo)}).catch(function(){});
 }
}
function tres(T,img){
 var box=document.createElement('div');box.className='mov-3d';box.style.borderRadius=getComputedStyle(img).borderRadius;
 box.innerHTML='<span>Arraste para rodar</span>';img.replaceWith(box);
 var W=box.clientWidth,Hh=box.clientHeight,sc=new T.Scene(),cam=new T.PerspectiveCamera(36,W/Hh,.1,100);cam.position.set(0,4.4,8);cam.lookAt(.1,.5,0);
 var rd=new T.WebGLRenderer({antialias:true,alpha:true});rd.setPixelRatio(Math.min(devicePixelRatio,2));rd.setSize(W,Hh);box.insertBefore(rd.domElement,box.firstChild);
 sc.add(new T.AmbientLight(0xffffff,1.1));var dl=new T.DirectionalLight(0xffffff,1.7);dl.position.set(4,7,5);sc.add(dl);
 var g=new T.Group();sc.add(g);var ouro=new T.MeshStandardMaterial({color:0xF4C21B,metalness:.55,roughness:.32});
 for(var k=0;k<7;k++){var m=new T.Mesh(new T.CylinderGeometry(.9,.9,.2,48),ouro);m.position.set(-1.5+(k%2)*.05,k*.22,.2);g.add(m)}
 var cad=new T.Mesh(new T.BoxGeometry(2.2,.3,2.8),new T.MeshStandardMaterial({color:0xF3EEE2,roughness:.85}));cad.position.set(1.2,.16,0);cad.rotation.y=-.4;g.add(cad);
 var lom=new T.Mesh(new T.BoxGeometry(.28,.32,2.82),new T.MeshStandardMaterial({color:0xF4C21B}));lom.position.set(.18,.16,.43);lom.rotation.y=-.4;g.add(lom);
 var ry=.5,rx=0,arr=false,px=0,py=0,vis=true,t0=0;
 new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&!t0)t0=performance.now()}).observe(box);
 rd.domElement.addEventListener('pointerdown',function(e){arr=true;px=e.clientX;py=e.clientY});
 addEventListener('pointermove',function(e){if(!arr)return;ry+=(e.clientX-px)*.01;rx=Math.max(-.45,Math.min(.45,rx+(e.clientY-py)*.006));px=e.clientX;py=e.clientY});
 addEventListener('pointerup',function(){arr=false});
 addEventListener('resize',function(){W=box.clientWidth;Hh=box.clientHeight;cam.aspect=W/Hh;cam.updateProjectionMatrix();rd.setSize(W,Hh)});
 (function loop(t){requestAnimationFrame(loop);if(!vis)return;/* sem rotação automática: só roda quando a pessoa arrasta */var e=t0?Math.min(1,(t-t0)/900):0;g.position.y=(1-e)*(1-e)*-.5;g.rotation.y=ry;g.rotation.x=rx;rd.render(sc,cam)})(0);
}

/* =================== CADERNO e FÁBRICA =================== */
function fmt(v,dec,sep){var s=Math.abs(v).toFixed(dec||0).split('.');s[0]=s[0].replace(/\B(?=(\d{3})+(?!\d))/g,sep||' ');return (v<0?'-':'')+s.join(',')}
if(PAG==='caderno'||PAG==='fabrica'){
 var CFG=PAG==='caderno'?{raiz:'#corpo',nums:'.grande',linhas:'.linha, .lista li, tbody tr, .vendas li',barras:'.barra i',ecra:function(r){return (r.getAttribute('data-aba')||'')+sub(r)}}
  :{raiz:'#main',nums:'.grande, #nota-n, .v',linhas:'.lin, tbody tr, .tabela tr, li',barras:'.barra .tr i',ecra:function(r){return location.hash+sub(r)}};
 function sub(r){var x=r.querySelector('[role="tab"][aria-selected="true"],[role="tablist"] [aria-pressed="true"],.abas [aria-pressed="true"]');return x?':'+x.textContent.trim().slice(0,30):''}
 carrega(['motion.js','anime.umd.min.js'],function(){
  var M=window.Motion,A=window.anime;if(!M||!A)return;
  var raiz=document.querySelector(CFG.raiz);if(!raiz)return;
  var antes={ecra:null,nums:{},linhas:null},animando=new WeakSet(),t=null;
  function num(e){var m=e.textContent.match(/-?\d{1,3}(?:[   ]\d{3})+(?:,\d+)?|-?\d+(?:,\d+)?/);if(!m)return null;var sep=(m[0].match(/[   ]/)||[' '])[0],dec=(m[0].split(',')[1]||'').length;
   return {v:parseFloat(m[0].replace(/[   ]/g,'').replace(',','.')),pre:e.textContent.slice(0,m.index),pos:e.textContent.slice(m.index+m[0].length),sep:sep,dec:dec}}
  function chave(e,i){var c=e.closest('.card,.t,.kpi,section,div');var r=c&&c.querySelector('.rot,small,h3,h2,b');return (r?r.textContent.trim().slice(0,30):'')+'#'+i}
  function depois(){
   var ec=CFG.ecra(raiz),novoEcra=ec!==antes.ecra;
   // 1) números grandes contam (do zero ao abrir o ecrã; do valor anterior quando muda)
   var vistos={};
   [].slice.call(raiz.querySelectorAll(CFG.nums)).forEach(function(e,i){if(e.children.length)return;var k=chave(e,i);if(animando.has(e)){vistos[k]=e._alvo;return}var n=num(e);if(!n)return;
    if(e.hasAttribute('data-c')){/* a página já conta do zero: tomamos conta deste número */n.v=+e.getAttribute('data-c');var e2=e.cloneNode(true);e2.removeAttribute('data-c');e.replaceWith(e2);e=e2;if(!novoEcra&&antes.nums[k]===n.v){e.textContent=n.pre+fmt(n.v,n.dec,n.sep)+n.pos;vistos[k]=n.v;return}}
    vistos[k]=n.v;
    var de=novoEcra?0:antes.nums[k];if(de===undefined||de===n.v||!e.offsetParent)return;
    animando.add(e);e._alvo=n.v;var o={v:de};
    A.animate(o,{v:n.v,duration:novoEcra?900:750,ease:'outExpo',onUpdate:function(){e.textContent=n.pre+fmt(o.v,n.dec,n.sep)+n.pos},onComplete:function(){e.textContent=n.pre+fmt(n.v,n.dec,n.sep)+n.pos;setTimeout(function(){animando.delete(e)},60)}})});
   antes.nums=vistos;
   // 2) linhas novas entram e ficam marcadas
   var ls=[].slice.call(raiz.querySelectorAll(CFG.linhas)).filter(function(l){return l.offsetParent}),txt=ls.map(function(l){return l.textContent.replace(/\s+/g,' ').trim()});
   if(!novoEcra&&antes.linhas){var vel={};antes.linhas.forEach(function(x){vel[x]=(vel[x]||0)+1});
    ls.forEach(function(l,i){var x=txt[i];if(vel[x]){vel[x]--;return}if(ls.length-antes.linhas.length>6)return;
     l.classList.add('mov-nova');M.animate(l,{opacity:[0,1],y:[-6,0]},{duration:.28});setTimeout(function(){l.classList.remove('mov-nova')},1600)})}
   antes.linhas=txt;
   // 3) barras crescem ao abrir o ecrã
   if(novoEcra)[].slice.call(raiz.querySelectorAll(CFG.barras)).forEach(function(b,i){if(!b.offsetParent)return;M.animate(b,{clipPath:['inset(0 100% 0 0)','inset(0 0% 0 0)']},{duration:.8,delay:.15+i*.07,ease:[.2,.8,.2,1]})});
   // 4) cartões do ecrã novo entram em cascata
   if(novoEcra&&antes.ecra!==null){var cs=[].slice.call(raiz.querySelectorAll(PAG==='caderno'?'.card':'.t')).filter(function(c){var r=c.getBoundingClientRect();return c.offsetParent&&r.top<innerHeight}).slice(0,10);
    if(cs.length)A.animate(cs,{opacity:[0,1],y:[8,0],delay:A.stagger(35),duration:320,ease:'outCubic'})}
   antes.ecra=ec}
  new MutationObserver(function(ms){if(ms.every(function(m){return m.type==='characterData'||(m.target.nodeType===1&&(animando.has(m.target)||(m.type==='childList'&&m.target.hasAttribute('data-c'))))}))return;clearTimeout(t);t=setTimeout(depois,40)}).observe(raiz,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['data-aba']});
  addEventListener('hashchange',function(){clearTimeout(t);t=setTimeout(depois,60)});
  depois();
  // 5) toque: os botões respondem ao dedo
  document.addEventListener('pointerdown',function(e){var b=e.target.closest('button,.btn,label.btn,[role="tab"],a.chip,.chip');if(!b||b.closest('#pv-barra,#mov-pill'))return;
   M.animate(b,{scale:.97},{duration:.08});var solta=function(){M.animate(b,{scale:1},{type:'spring',stiffness:600,damping:30});removeEventListener('pointerup',solta);removeEventListener('pointercancel',solta)};addEventListener('pointerup',solta);addEventListener('pointercancel',solta)},true);
 });
}
})();
