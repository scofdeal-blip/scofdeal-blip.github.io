/* SCOF: aplica a marca nova (Dezembro 2026) e deixa comparar com a anterior. Simulação. */
(function(){
var K='scof-marca',D=document,H=D.documentElement;
var base=(function(){var s=D.currentScript&&D.currentScript.getAttribute('src')||'lib/marca.js';return s.replace(/lib\/marca\.js.*$/,'')})();
var F={am:base+'marca/scof-nome-amarelo.png',ti:base+'marca/scof-nome-tinta.png',ic:base+'marca/scof-icone-64.png',ic180:base+'marca/scof-icone-180.png'};
function modo(){try{return localStorage.getItem(K)||'nova'}catch(e){return 'nova'}}
function guarda(v){try{localStorage.setItem(K,v)}catch(e){}}
function lum(c){var m=(c||'').match(/\d+(\.\d+)?/g);if(!m)return 1;if(m.length>3&&+m[3]===0)return -1;return (0.299*m[0]+0.587*m[1]+0.114*m[2])/255}
function fundo(e){while(e&&e!==D.documentElement){var l=lum(getComputedStyle(e).backgroundColor);if(l>=0)return l;e=e.parentElement}return 1}
var orig=[];
/* favicon */
function favicon(nova){var ls=D.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]');ls.forEach(function(l){if(!l.dataset.orig)l.dataset.orig=l.href});
 if(nova){if(!ls.length){var l=D.createElement('link');l.rel='icon';l.dataset.orig='';D.head.appendChild(l);ls=[l]}ls.forEach(function(l){l.href=l.rel==='apple-touch-icon'?F.ic180:F.ic;l.type='image/png'});
  if(!D.querySelector('link[rel="apple-touch-icon"]')){var a=D.createElement('link');a.rel='apple-touch-icon';a.href=F.ic180;a.dataset.novo='1';D.head.appendChild(a)}}
 else ls.forEach(function(l){if(l.dataset.novo){l.remove();return}if(l.dataset.orig)l.href=l.dataset.orig})}
/* textos "SCOF" que fazem de logótipo */
function alvos(){var o=[];D.querySelectorAll('a.marca,div.marca,footer b,.rodape b,header b,nav a,.topo a,.cab a').forEach(function(e){if(e.closest('#pv-barra'))return;[].forEach.call(e.childNodes,function(n){if(n.nodeType===3&&n.textContent.trim()==='SCOF')o.push(n)})});return o}
function aplica(nova){
 H.classList.toggle('marca-nova',nova);favicon(nova);
 if(nova){alvos().forEach(function(n){var e=n.parentElement,fs=parseFloat(getComputedStyle(e).fontSize)||20,h=Math.max(24,Math.round(fs*1.05)),img=D.createElement('img');
   img.src=fundo(e)<.55?F.am:F.ti;img.alt='SCOF';img.className='marca-img';img.style.cssText='height:'+h+'px;width:auto;display:inline-block;vertical-align:middle';
   e.replaceChild(img,n);orig.push([img,n])});
  D.querySelectorAll('.s[aria-hidden="true"]').forEach(function(s){if(s.textContent.trim()==='S'&&!s.dataset.m){s.dataset.m=s.innerHTML;s.innerHTML='<img src="'+F.ic+'" alt="" style="width:100%;height:100%;border-radius:inherit;display:block">';s.style.background='none'}});
  navs()}
 else{orig.forEach(function(p){if(p[0].parentNode)p[0].parentNode.replaceChild(p[1],p[0])});orig=[];
  D.querySelectorAll('.s[data-m]').forEach(function(s){s.innerHTML=s.dataset.m;delete s.dataset.m;s.style.background=''})}
 D.querySelectorAll('[data-marca]').forEach(function(b){b.setAttribute('aria-pressed',String((b.getAttribute('data-marca')==='nova')===nova))})}
/* Caderno: o "SCOF" da barra lateral é feito em CSS */
function navs(){D.querySelectorAll('.nav').forEach(function(n){n.classList.remove('mk-nome','mk-icone');if(!H.classList.contains('marca-nova'))return;
 var c=getComputedStyle(n,'::before').content;if(c==='"SCOF"'){n.classList.add('mk-nome');n.style.setProperty('--marca-nav','url("'+(fundo(n)<.55?F.am:F.ti)+'")')}else if(c==='"S"')n.classList.add('mk-icone')})}
window.addEventListener('resize',function(){H.classList.contains('marca-nova')&&(D.querySelectorAll('.nav').forEach(function(n){n.classList.remove('mk-nome','mk-icone')}),navs())});
var st=D.createElement('style');st.textContent='html.marca-nova .nav.mk-nome::before{content:""!important;display:block;height:28px;padding:0!important;margin:2px 10px 18px;background:var(--marca-nav) no-repeat left center/contain}'
 +'html.marca-nova .nav.mk-icone::before{content:""!important;display:block;width:36px;height:36px;margin:0 auto 12px;padding:0!important;background:url("'+F.ic+'") no-repeat center/contain}'
 +'.pv-marca{display:flex;align-items:center;gap:8px;justify-content:center;flex-wrap:wrap;font:600 12px/1 Inter,system-ui,sans-serif;color:#F3EEE2;padding:6px 8px 0}'
 +'.pv-marca .sg{display:inline-flex;border:1.5px solid #F4C21B;border-radius:10px;overflow:hidden}'
 +'.pv-marca button{border:0;background:#141210;color:#F3EEE2;font:700 12px/1 Inter,system-ui,sans-serif;padding:8px 12px;min-height:34px;cursor:pointer}'
 +'.pv-marca button[aria-pressed="true"]{background:#F4C21B;color:#141210}';
D.head.appendChild(st);
function controlo(){var b=D.getElementById('pv-barra');var c=D.createElement('div');c.className='pv-marca';c.innerHTML='<span>Marca:</span><span class="sg" role="group" aria-label="Marca"><button type="button" data-marca="antes">Antes</button><button type="button" data-marca="nova">Nova (Dez. 2026)</button></span>';
 if(!b)return;var t=b.querySelector('.pvn-top');if(t){c.style.padding='0';t.appendChild(c)}else b.insertBefore(c,b.firstChild);
 c.addEventListener('click',function(e){var x=e.target.closest('[data-marca]');if(!x)return;var v=x.getAttribute('data-marca');guarda(v);aplica(v==='nova')})}
function arranca(){controlo();aplica(modo()==='nova');D.addEventListener('click',function(){if(H.classList.contains('marca-nova'))setTimeout(navs,60)})}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',arranca);else arranca();
})();
