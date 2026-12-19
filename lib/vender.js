/* SCOF · Montra com as noções de «O Grande Tabuleiro II: A Arte de Vender» (Atanásio Rai Júnior).
   Pitch de 10 s (cap. 26), Vaca Roxa (cap. 7), STEPPS (cap. 9), Cialdini com ética (cap. 11),
   Venda Desafiadora em 6 passos (cap. 20), objecções (cap. 22). Simulação com Actual | Proposta. */
(function(){
var D=document,K='scof-montra-vender';
function modo(){try{return localStorage.getItem(K)||'nova'}catch(e){return 'nova'}}
function guarda(v){try{localStorage.setItem(K,v)}catch(e){}}
var C=window.SCOF_CONTACTO||{},P=window.SCOF_PRECOS||{},mt=window.scofMT||function(v){return v+' MT'};
var css=D.createElement('style');css.textContent=[
'.av-sec .wrap>div{grid-column:1/-1;min-width:0}',
'.av-sec .titulo{max-width:24ch}',
'.nr{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));margin-top:18px;align-items:start}',
'.nr-q{background:var(--sup,#fff);color:var(--texto,#141210);border:2px solid var(--traco,#141210);border-radius:18px;padding:16px;min-width:0}',
'.nr-q p{margin:0 0 10px;font-weight:700;font-size:1.02rem;line-height:1.3}',
'.nr-op{display:flex;flex-wrap:wrap;gap:6px}',
'.nr-op button{flex:1 1 auto;min-height:44px;border:2px solid var(--traco,#141210);background:var(--sup,#fff);color:var(--texto,#141210);border-radius:12px;font-weight:700;font-size:.92rem;line-height:1;font-family:inherit;padding:8px 10px;cursor:pointer}',
'.nr-op button[aria-pressed="true"]{background:#F4C21B;border-color:#F4C21B;color:#141210}',
'.nr-res{background:#141210;color:#F3EEE2;border:2px solid #F4C21B;border-radius:18px;padding:18px;min-width:0}',
'.nr-res .n{font-weight:800;font-size:clamp(2.6rem,9vw,3.6rem);line-height:1;letter-spacing:-.03em;color:#F4C21B}',
'.nr-res .n small{font-size:.45em;color:#F3EEE2}',
'.nr-res p{margin:10px 0 0;line-height:1.45}',
'.nr-res .acs{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}',
'.nr-res .acs a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:10px 14px;border-radius:12px;font-weight:800;text-decoration:none;flex:1 1 auto;text-align:center}',
'.nr-res .acs .a1{background:#F4C21B;color:#141210}.nr-res .acs .a2{border:2px solid #F3EEE2;color:#F3EEE2}',
'.nr-res .vazio{opacity:.8}',
'.ch{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));margin-top:18px;counter-reset:ch}',
'.ch li{list-style:none;background:var(--sup,#fff);color:var(--texto,#141210);border-radius:18px;padding:16px;border:1px solid var(--linha,rgba(20,18,16,.12));min-width:0}',
'.ch li::before{counter-increment:ch;content:counter(ch);display:inline-grid;place-items:center;width:30px;height:30px;border-radius:8px;background:#F4C21B;color:#141210;font-weight:800;font-size:1rem;line-height:1;margin-bottom:8px}',
'.ch h3{margin:0 0 6px;font-size:1.05rem}.ch p{margin:0;line-height:1.45}',
'.ch li.forte{background:#141210;color:#F3EEE2;border:2px solid #F4C21B}.ch li.forte h3{color:#F4C21B}',
'.ch .ir{display:inline-block;margin-top:8px;font-weight:800;color:inherit}',
'.ob{display:grid;gap:10px;margin-top:16px}',
'.ob details{background:var(--sup,#fff);color:var(--texto,#141210);border-radius:16px;border:1px solid var(--linha,rgba(20,18,16,.12));padding:0 16px}',
'.ob summary{cursor:pointer;font-weight:800;font-size:1.02rem;padding:16px 0;list-style:none;display:flex;justify-content:space-between;gap:10px}',
'.ob summary::after{content:"+";font-weight:800;font-size:1.3rem;line-height:1;color:var(--texto,#141210)}',
'.ob details[open] summary::after{content:"\\2212"}',
'.ob details p{margin:0 0 16px;line-height:1.5}',
'.fase{grid-column:1/-1;align-self:start;display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;background:#141210;color:#F3EEE2;border:2px solid #F4C21B;border-radius:16px;padding:14px 16px;margin:0 0 16px}',
'.fase b{color:#F4C21B;font-weight:800;font-size:1.6rem;line-height:1}',
'html.av-off .av-el{display:none!important}'
].join('');D.head.appendChild(css);

/* 1. Pitch de 10 segundos (cap. 26, variante de Boothman): quem + resultado + como */
var sub=null,subOrig='';
var subNovo='Ajudamos pequenos negócios a saber, todos os dias, <b>quanto ganham, quanto lhes devem e o que falta na prateleira</b>. No telemóvel, em meticais, sem contar à mão.';

/* 2. A nota em 30 segundos (Vaca Roxa + reciprocidade + moeda social e valor prático do STEPPS) */
var Q=[['Sabe, hoje, quanto os clientes lhe devem e desde quando?','receber'],['Sabe o que falta na prateleira sem ter de contar?','stock'],['O dinheiro do negócio está separado do seu dinheiro?','separar'],['Sabe se este mês deu lucro, antes de o mês acabar?','lucro']];
var DICA={receber:'Comece pelos valores por receber: anote quem deve, quanto e até quando. É o dinheiro mais fácil de recuperar.',stock:'Comece pelo stock: o que acaba sem aviso faz perder vendas, e o que sobra prende dinheiro.',separar:'Comece por separar o dinheiro: uma carteira (M-Pesa ou e-Mola) só para o negócio já muda a conta do mês.',lucro:'Comece por somar as despesas do mês: sem elas, vender muito pode esconder prejuízo.'};
var R={};
var sNota=D.createElement('section');sNota.id='nota-rapida';sNota.className='av-el av-sec';
sNota.innerHTML='<div class="wrap"><div><h2 class="titulo"><span class="sub-t">Grátis · 30 segundos</span>Que nota tem o seu negócio?</h2><p class="intro">Quatro perguntas. Responda com sinceridade: a nota é só para si e não fica guardada.</p><div class="nr"><div class="nr-qs" style="display:grid;gap:10px">'+
 Q.map(function(q,i){return '<div class="nr-q"><p>'+(i+1)+'. '+q[0]+'</p><div class="nr-op" role="group" aria-label="'+q[0]+'"><button type="button" data-nr="'+i+'" data-v="2" aria-pressed="false">Sim</button><button type="button" data-nr="'+i+'" data-v="1" aria-pressed="false">Mais ou menos</button><button type="button" data-nr="'+i+'" data-v="0" aria-pressed="false">Não</button></div></div>'}).join('')+
 '</div><div class="nr-res" id="nr-res" aria-live="polite"></div></div></div></div>';
function notaRes(){var n=Object.keys(R).length,el=D.getElementById('nr-res');if(!el)return;
 if(n<Q.length){el.innerHTML='<div class="n vazio">?<small> /20</small></div><p class="vazio">Faltam '+(Q.length-n)+' resposta'+(Q.length-n>1?'s':'')+'.</p><p class="vazio">Esta é uma nota rápida. A nota completa do SCOF usa 12 perguntas e as contas do seu negócio.</p>';return}
 var soma=0,pior=null;Q.forEach(function(q,i){soma+=R[i];if(pior===null||R[i]<R[pior])pior=i});
 var nota=Math.round(soma/(Q.length*2)*20),faixa=nota<10?'Há dinheiro a fugir sem ninguém ver.':nota<14?'Tem o básico. Falta ver os números a tempo.':nota<18?'Bom controlo. Dá para afinar.':'Excelente controlo.';
 var txt=encodeURIComponent('O meu negócio tirou '+nota+'/20 na nota rápida do SCOF. Faz a tua em 30 segundos: scof.co.mz');
 el.innerHTML='<div class="n">'+nota+'<small> /20</small></div><p><b>'+faixa+'</b></p><p>'+DICA[Q[pior][1]]+'</p><div class="acs"><a class="a1" href="#pedido">Quero a nota completa</a><a class="a2" href="https://wa.me/?text='+txt+'" target="_blank" rel="noopener">Partilhar no WhatsApp</a></div><p style="font-size:.82rem;opacity:.75">Nota indicativa, feita só com as suas 4 respostas.</p>'}
sNota.addEventListener('click',function(e){var b=e.target.closest('[data-nr]');if(!b)return;var i=+b.getAttribute('data-nr');R[i]=+b.getAttribute('data-v');
 sNota.querySelectorAll('[data-nr="'+i+'"]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});notaRes()});

/* 3. A Venda Desafiadora em 6 passos (cap. 20) */
var sCh=D.createElement('section');sCh.id='porque';sCh.className='av-el av-sec';
sCh.innerHTML='<div class="wrap"><div><h2 class="titulo"><span class="sub-t">Porque é que o dinheiro foge</span>O problema não é vender pouco. É não ver para onde vai o dinheiro.</h2><ol class="ch">'+
 '<li><h3>Ouvimos sempre o mesmo</h3><p>Em mercearias, bares, salões e ferragens: «vendo todos os dias e o dinheiro não aparece».</p></li>'+
 '<li><h3>Não é falta de vendas</h3><p>É dinheiro que sai sem registo: fiado esquecido, stock que estraga, despesas do negócio pagas com o dinheiro de casa.</p></li>'+
 '<li><h3>Faça a conta</h3><p>250 000 MZN por receber há 90 dias já perderam cerca de 2 700 MZN, só com a inflação. E ainda há o risco de nunca receber.</p><a class="ir" href="#conta">Fazer a conta com os seus números</a></li>'+
 '<li><h3>Lembra-se dele?</h3><p>O cliente que levou a crédito, prometeu pagar no fim do mês e nunca mais apareceu. Quantos há no seu caderno?</p></li>'+
 '<li><h3>Quem sabe os números, decide melhor</h3><p>Compra o que sai, cobra a tempo e guarda para os meses fracos. Não precisa de ser contabilista: precisa de ver os números todos os dias.</p></li>'+
 '<li class="forte"><h3>O SCOF faz isso por si</h3><p>Regista no telemóvel, avisa quem passou do prazo, mostra o que falta na prateleira e dá-lhe uma nota de 0 a 20 com o que fazer.</p><a class="ir" href="#pacotes">Ver os pacotes</a></li>'+
 '</ol></div></div>';

/* 4. Objecções (cap. 22): ouvir, reconhecer, perguntar, responder com valor */
var arm=P.armazem||990;
var PIL=window.SCOF_PILOTO||{},piloto=!!PIL.ligado,sem=PIL.semanas||4,vag=PIL.vagas||6;
var sOb=D.createElement('section');sOb.id='duvidas';sOb.className='av-el av-sec';
sOb.innerHTML='<div class="wrap"><div><h2 class="titulo"><span class="sub-t">Antes de decidir</span>As dúvidas que mais ouvimos</h2><div class="ob">'+
 (piloto?'<details><summary>«Deve ser caro.»</summary><p>No piloto não paga nada: são '+sem+' semanas grátis, sem cartão. No fim, se quiser continuar, dizemos-lhe o preço antes e decide. Nada passa a pago sem o seu acordo.</p></details>':'<details><summary>«Deve ser caro.»</summary><p>O Armazém custa '+mt(arm)+' por mês. Se o SCOF lhe lembrar um único cliente esquecido que deve 1 000 MZN, o mês já está pago. E pode desistir antes de pagar, sem custo.</p></details>')+
 '<details><summary>«Não tenho tempo.»</summary><p>Registar uma venda leva menos tempo do que escrever no caderno. E deixa de contar a prateleira todos os dias: o stock actualiza-se sozinho a cada venda e compra.</p></details>'+
 '<details><summary>«Não percebo de números.»</summary><p>Não precisa. O SCOF mostra em palavras simples quanto entrou, quanto lhe devem e o que fazer hoje. A nota de 0 a 20 diz-lhe logo como está.</p></details>'+
 '<details><summary>«Já uso caderno, Excel ou WhatsApp.»</summary><p>Continue a usar. Envie uma foto do caderno, o Excel ou os recibos: o SCOF lê e junta tudo, e só entra o que confirmar.</p></details>'+
 '<details><summary>«E os meus dados?»</summary><p>São seus. Pode descarregá-los ou apagar a conta quando quiser. A leitura por inteligência artificial só acontece com a sua autorização.</p></details>'+
 '<details><summary>«E se não for para mim?»</summary><p>Faça primeiro a nota grátis lá em cima. Se quiser mais, peça o Diagnóstico uma vez, sem mensalidade, e decida depois.</p></details>'+
 '</div></div></div>';

/* 5. Escassez verdadeira (cap. 11, só se for verdade): tecto de 25 clientes na 1.ª fase */
var fase=D.createElement('div');fase.className='fase av-el';fase.innerHTML=piloto?'<b>'+vag+'</b><span>Piloto gratuito: só '+vag+' negócios vão usar o SCOF de graça durante '+sem+' semanas e dizer-nos o que melhorar. Faça o pedido em baixo: escolhemos os '+vag+' e respondemos a todos.</span>':'<b>25</b><span>Primeira fase: aceitamos só 25 negócios, para responder a todos no mesmo dia'+(/lan/i.test(P.versao||'')?', e com preços de lançamento.':'.')+'</span>';

function monta(){var faixa=D.querySelector('#inicio + .faixa')||D.getElementById('inicio');faixa.parentNode.insertBefore(sNota,faixa.nextSibling);
 var conta=D.getElementById('conta');conta.parentNode.insertBefore(sCh,conta);
 var pac=D.getElementById('pacotes');pac.parentNode.insertBefore(sOb,pac);
 var grade=pac.querySelector('.pacotes');if(grade)grade.parentNode.insertBefore(fase,grade);else (pac.querySelector('.wrap')||pac).appendChild(fase);
 notaRes()}
function aplica(nova){D.documentElement.classList.toggle('av-off',!nova);if(sub)sub.innerHTML=nova?subNovo:subOrig;
 D.querySelectorAll('[data-montra]').forEach(function(b){b.setAttribute('aria-pressed',String((b.getAttribute('data-montra')==='nova')===nova))});
 window.dispatchEvent(new Event('resize'))}
function controlo(){var b=D.getElementById('pv-barra');if(!b)return;var t=b.querySelector('.pvn-top')||b;var c=D.createElement('div');c.className='pv-marca';c.style.padding='0';
 c.innerHTML='<span>Montra:</span><span class="sg" role="group" aria-label="Montra"><button type="button" data-montra="antes">Actual</button><button type="button" data-montra="nova">Com «A Arte de Vender»</button></span>';t.appendChild(c);
 c.addEventListener('click',function(e){var x=e.target.closest('[data-montra]');if(!x)return;var v=x.getAttribute('data-montra');guarda(v);aplica(v==='nova')})}
function arranca(){if(!D.getElementById('inicio')||!D.getElementById('pacotes'))return;sub=D.querySelector('#inicio .sub');subOrig=sub?sub.innerHTML:'';monta();controlo();aplica(modo()==='nova')}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',arranca);else arranca();
})();
