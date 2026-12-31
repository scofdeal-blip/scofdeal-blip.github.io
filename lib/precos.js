/* SCOF: um só lugar para preços e contactos (montra, termos, fábrica e calculadora leem daqui). */
(function(){
var TABELAS={
 /* Proposta de 20-Nov-2026: cobre gastos, salário e reservas com cerca de 18 clientes */
 ant:{completo:1890,armazem:990,diag_unico:3900,diag_trim:2900,anual_paga:10,versao:"Proposta de 20 de Novembro de 2026"},
 /* Proposta de 18-Dez-2026 (lançamento): cobre gastos, salário e reservas com os 25 clientes da 1.ª fase;
    sem o salário, os gastos ficam cobertos a partir de cerca de 9 clientes */
 lanc:{completo:1290,armazem:690,diag_unico:2500,diag_trim:1900,anual_paga:10,versao:"Preços de lançamento, 18 de Dezembro de 2026"}
};
var K="scof-precos",v="lanc";   /* no site real vale sempre a tabela de lançamento */
if(document.getElementById("pv-barra")){try{v=localStorage.getItem(K)||"lanc"}catch(e){}if(!TABELAS[v])v="lanc";}
window.SCOF_PRECOS=TABELAS[v];
/* Piloto gratuito (Dez-2026): enquanto "ligado" for true, o site não mostra preços.
   Os preços continuam guardados acima; para voltar a mostrá-los, pôr ligado:false. */
var F="scof-fase",fase="piloto";   /* no site real: piloto ligado */
if(document.getElementById("pv-barra")){try{fase=localStorage.getItem(F)||"piloto"}catch(e){}}
window.SCOF_PILOTO={ligado:fase==="piloto",ate:"31 de março de 2027"};  /* piloto aberto a todos (31-Dez-2026) */
window.SCOF_PRECOS_TABELAS=TABELAS;

/* Botão da pré-visualização: compara as duas tabelas em todas as páginas */
function poe(){
 var bar=document.querySelector("#pv-barra .pvn-top");
 if(!bar||document.getElementById("pv-precos"))return;
 var s=document.createElement("div");s.id="pv-precos";s.className="pv-marca";s.style.padding="0";
 s.innerHTML='<span>Preços:</span><span class="sg" role="group" aria-label="Preços"><button type="button" data-pp="ant">20-Nov</button><button type="button" data-pp="lanc">Lançamento</button></span>';
 bar.appendChild(s);
 var g=document.createElement("div");g.className="pv-marca";g.style.padding="0";
 g.innerHTML='<span>Fase:</span><span class="sg" role="group" aria-label="Fase"><button type="button" data-fase="precos">Com preços (antes)</button><button type="button" data-fase="piloto">Piloto grátis (depois)</button></span>';
 bar.appendChild(g);
 g.querySelectorAll("button").forEach(function(b){
  b.setAttribute("aria-pressed",String(b.getAttribute("data-fase")===fase));
  b.addEventListener("click",function(){try{localStorage.setItem(F,b.getAttribute("data-fase"))}catch(e){}location.reload()});
 });
 s.querySelectorAll("button").forEach(function(b){
  b.setAttribute("aria-pressed",String(b.getAttribute("data-pp")===v));
  b.addEventListener("click",function(){try{localStorage.setItem(K,b.getAttribute("data-pp"))}catch(e){}location.reload()});
 });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",poe);else poe();
})();
window.SCOF_CONTACTO={
 whatsapp:"258847006174", /* WhatsApp do Atanásio (18-Dez-2026) */
 mpesa:"84 700 6174",
 emola:"86 056 4861",
 nome:"Atanásio Rai Júnior"
};
window.scofMT=function(v){return Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")+" MT"};
