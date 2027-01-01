// Caderno SCOF - código da página (separado do caderno_scof.html)
// O construir_site.py publica este ficheiro como caderno/caderno.js

// Contra "clickjacking": o Caderno nunca abre dentro de outro site (o GitHub Pages não deixa pôr o cabeçalho X-Frame-Options).
(function(){try{if(window.top!==window.self&&window.top.location.origin!==location.origin)throw 0}catch(e){document.documentElement.style.display="none";try{window.top.location.href=location.href}catch(e2){}}})();

(function(){
  var CHAVE="caderno-scof-v1";
  var N=window.SCOF_NUVEM||null,conta=null;
  // lista única de ramos: montra/lib/ramos.js (a posição de cada ramo nunca muda: os Cadernos guardam o número)
  var RD=window.SCOF_RAMOS||[];
  var RAMOS0=[["Mercearia, loja ou banca de mercado","com",0],["Grossista ou distribuidor","com",0],["Salão, barbearia ou estética","ser",1],
    ["Oficina (auto, motas, electrónica)","ser",1],["Alfaiataria, costura ou calçado","ser",1],["Restaurante, barraca de comida ou take-away","res",1],
    ["Alojamento, hotelaria ou turismo","res",1],["Machamba, criação de animais ou pesca","agr",0],["Moagem e agro-processamento","agr",0],
    ["Construção, serralharia ou carpintaria","con",1],["Transporte (chapa, txopela, mota-táxi, carga)","tra",0],["Explicações, escolinha ou formação","ser",1],
    ["Clínica, consultório ou farmácia","ser",1],["Papelaria, cópias e serviços digitais","ser",0],["Indústria ou fábrica","ind",0],["Outro","out",0]];
  var RAMOS=RD.length?RD.map(function(r){return[r.n,r.cod,r.ag]}):RAMOS0;
  var CATS={venda:["Produtos","Serviços","Encomendas","Revenda a outros comerciantes","Outras vendas"],
    despesa:["Compras de mercadoria","Matéria-prima","Renda","Energia (EDM/Credelec) e água","Combustível e transporte","Salários e ajudantes","INSS",
      "Comunicações e internet","Impostos (ISPC, IVA, IRPS)","Taxas municipais e licenças","Comissões M-Pesa, e-Mola e banco","Manutenção e reparações",
      "Embalagens","Publicidade","Seguros","Juros de empréstimo","Outras despesas",
      "Levantamento do dono (uso pessoal)","Xitique / poupança","Pagamento de empréstimo (capital)","Compra de equipamento"],
    fiado:["Produtos","Serviços","Encomendas"]};
  // saídas de dinheiro que NÃO são custo do mês (vão para casa, poupança, dívida ou património)
  var NAO_CUSTO=["Levantamento do dono (uso pessoal)","Xitique / poupança","Pagamento de empréstimo (capital)","Compra de equipamento"];
  // sugestões por ramo (vêm de montra/lib/ramos.js): v = para vender, u = para usar no trabalho, s = serviços, d = despesas habituais
  var SUG=RD.map(function(r){return{v:r.v||[],u:r.u||[],s:r.s||[],d:r.d||[],nota:r.nota||"",sub:r.sub||null}});
  // sugestões do ramo, ajustadas às respostas do perfil (ex.: transporte: que vertentes e se é dono ou motorista)
  function sugRamo(){
    var b=SUG[ramoIdx()]||{v:[],u:[],s:[],d:[],nota:""},t=dados.perfil&&dados.perfil.trans;
    if(!b.sub||!t||!t.v||!t.v.length)return b;
    var S=[],D=[],N=[],vs={},vd={};
    t.v.forEach(function(k){var o=b.sub.sug[k];if(!o)return;
      var partes=o.todos?[o.todos]:t.papel==="os-dois"?[o.motorista,o.dono]:[o[t.papel]||o.motorista];
      partes.forEach(function(x){if(!x)return;(x.s||[]).forEach(function(n){if(!vs[n]){vs[n]=1;S.push(n)}});(x.d||[]).forEach(function(d){if(!vd[d[0]]){vd[d[0]]=1;D.push(d)}})});
      if(o.nota)N.push(o.nota)});
    return{v:b.v,u:b.u,s:S,d:D,nota:N.join(" "),sub:b.sub};
  }
  var RAMOS_SERV=[];RAMOS.forEach(function(r,k){if(["ser","res","con","tra"].indexOf(r[1])>=0)RAMOS_SERV.push(k)});
  var PAG=["Dinheiro","M-Pesa","e-Mola","mKesh","POS / cartão","Transferência bancária","Cheque","Troca de produtos"];
  function hojeISO(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
  function addDias(iso,n){var d=new Date(iso+"T12:00:00");d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)}
  function mzn(v){var s=(Math.round(v*100)/100).toFixed(2).split(".");return s[0].replace(/\B(?=(\d{3})+(?!\d))/g," ")+","+s[1]+" MZN"}
  function curto(v){var n=Math.round(v),neg=n<0;return(neg?"-":"")+String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g," ")}
  // palavras-passe muito usadas (aparecem nas listas de fugas de dados): recusadas mesmo tendo letras e números
  var FRACAS=["password1","password123","passw0rd","qwerty123","qwerty12","abc12345","abcd1234","a1234567","12345678a","1234567a","123456789a","1q2w3e4r","1qaz2wsx","iloveyou1","admin123","welcome1","senha123","senha1234","mocambique1","mocambique123","maputo123","maputo2026","maputo2027","scof1234","scof2026","scof2027","benfica1","benfica123","jesus123","deus1234","teste123","test1234"];
  function fracaConhecida(p){var q=String(p).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");return FRACAS.indexOf(q)>=0||/^(.)\1+\d*$/.test(q)||/^(.{1,3})\1{2,}$/.test(q)}
  function dataPT(iso){var d=new Date(iso+"T12:00:00");return d.toLocaleDateString("pt-PT",{weekday:"long",day:"numeric",month:"long"})}
  function el(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e}
  function id(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
  function limpo(s,n){return String(s||"").replace(/[;\n\r\t]/g," ").trim().slice(0,n)}
  var HOJE=hojeISO(),MES=HOJE.slice(0,7);

  function exemplos(ri){
    var h=HOJE,o=addDias(h,-1),a=addDias(h,-3),b=addDias(h,-8);
    return{mov:[
      {id:id(),data:h,tipo:"venda",valor:1850,desc:"Arroz, óleo e açúcar",cat:"Produtos",pag:"M-Pesa",fact:true,nfact:"FR 0041",ex:true},
      {id:id(),data:h,tipo:"venda",valor:640,desc:"Refrescos e pão",cat:"Produtos",pag:"Dinheiro",ex:true},
      {id:id(),data:h,tipo:"despesa",valor:350,desc:"Chapa para o grossista",cat:"Combustível e transporte",pag:"Dinheiro",ex:true},
      {id:id(),data:o,tipo:"fiado",valor:1200,desc:"Cesta do mês",cat:"Produtos",pag:"Por receber",cliente:"Dona Luísa",pago:false,ex:true},
      {id:id(),data:o,tipo:"venda",valor:2300,desc:"Vendas do dia",cat:"Produtos",pag:"Dinheiro",ex:true},
      {id:id(),data:o,tipo:"despesa",valor:1500,desc:"Para casa",cat:"Levantamento do dono (uso pessoal)",pag:"Dinheiro",ex:true},
      {id:id(),data:a,tipo:"despesa",valor:9800,desc:"Reposição de mercadoria",cat:"Compras de mercadoria",pag:"Por pagar (fornecedor)",fornecedor:"Grossista Central",pago:false,fact:true,ex:true},
      {id:id(),data:a,tipo:"fiado",valor:750,desc:"Carvão e velas",cat:"Produtos",pag:"Por receber",cliente:"Sr. Matsinhe",pago:true,dataPago:o,ex:true},
      {id:id(),data:b,tipo:"despesa",valor:4500,desc:"Renda da banca",cat:"Renda",pag:"M-Pesa",ex:true},
      {id:id(),data:b,tipo:"venda",valor:5200,desc:"Vendas do fim-de-semana",cat:"Produtos",pag:"e-Mola",ex:true}],
    ag:[
      {id:id(),data:h,hora:"10:00",cliente:"Ana",tel:"",serv:"Tranças",valor:800,estado:"marcado",ex:true},
      {id:id(),data:h,hora:"14:30",cliente:"Celina",tel:"",serv:"Manicure",valor:350,estado:"marcado",ex:true},
      {id:id(),data:o,hora:"11:00",cliente:"Rosa",tel:"",serv:"Tranças",valor:800,estado:"feito",ex:true},
      {id:id(),data:a,hora:"09:00",cliente:"Joana",tel:"",serv:"Corte",valor:250,estado:"faltou",ex:true}],
    prod:ri===2?[
      {id:id(),para:"vender",nome:"Gel",marca:"",variacao:"",base:"unidade",compra:{nome:"Caixa",fac:12,preco:1440},venda:[{nome:"Unidade",fac:1,preco:200}],stock:8,minimo:3,ex:true},
      {id:id(),para:"usar",nome:"Lâminas",marca:"",variacao:"",base:"unidade",compra:{nome:"Caixa",fac:100,preco:450},venda:[],stock:60,minimo:20,ex:true}]:[
      {id:id(),nome:"Arroz",marca:"Tio Lucas",variacao:"agulha",base:"kg",compra:{nome:"Saco",fac:25,preco:1350},venda:[{nome:"kg",fac:1,preco:70},{nome:"Chávena",fac:0.25,preco:20}],stock:75,minimo:25,ex:true},
      {id:id(),nome:"Óleo",marca:"Fula",variacao:"1 litro",base:"unidade",compra:{nome:"Caixa",fac:12,preco:1500},venda:[{nome:"Unidade",fac:1,preco:145}],stock:18,minimo:6,ex:true},
      {id:id(),nome:"Açúcar",marca:"",variacao:"castanho",base:"kg",compra:{nome:"Saco",fac:10,preco:780},venda:[{nome:"kg",fac:1,preco:90}],stock:8,minimo:10,ex:true}],
    serv:ri===2?[{id:id(),nome:"Corte adulto",preco:200,ex:true},{id:id(),nome:"Barba",preco:100,ex:true},{id:id(),nome:"Tranças",preco:800,ex:true}]:[]};
  }

  function prepararDados(d){
    if(!d||!Array.isArray(d.mov))d={mov:[],ag:[]};
    d.ag=d.ag||[];d.prod=d.prod||[];d.serv=d.serv||[];d.stock=d.stock||{};d.log=d.log||[];d.pend=d.pend||[];d.recusados=d.recusados||[];
    d.mov.forEach(function(m){if(m.pag==="Fiado"||m.pag==="A crédito")m.pag="Por receber";if(m.cat==="Transporte")m.cat="Combustível e transporte"});
    return d;
  }
  var dados=prepararDados(null);

  // ---------- PIN e cifragem ----------
  // O PIN nunca é guardado. Dele deriva-se uma chave (PBKDF2, 250 000 voltas) que cifra os dados com AES-GCM.
  // PIN errado = a decifragem falha. Sem o PIN, os dados no aparelho são ilegíveis.
  var ITER=250000,CHAVE_T=CHAVE+"-tentativas",chave=null,sal=null,fila=Promise.resolve(),soTeste=false,modoPin="entrar";
  var temCripto=!!(window.crypto&&crypto.subtle&&window.TextEncoder);
  function b64(u){var s="";for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)}
  function deB64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
  function derivar(pin,s,it){return crypto.subtle.importKey("raw",new TextEncoder().encode(pin),"PBKDF2",false,["deriveKey"]).then(function(k){
    return crypto.subtle.deriveKey({name:"PBKDF2",salt:s,iterations:it||ITER,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])})}
  function lerGuardado(){try{return JSON.parse(localStorage.getItem(CHAVE)||"null")}catch(e){return null}}
  function decifrar(pin,r){return derivar(pin,deB64(r.sal),r.iter).then(function(k){
    return crypto.subtle.decrypt({name:"AES-GCM",iv:deB64(r.iv)},k,deB64(r.ct)).then(function(pt){return{chave:k,dados:JSON.parse(new TextDecoder().decode(pt))}})})}
  function cifrar(){
    if(!chave||soTeste)return Promise.resolve();
    var iv=crypto.getRandomValues(new Uint8Array(12));
    return crypto.subtle.encrypt({name:"AES-GCM",iv:iv},chave,new TextEncoder().encode(JSON.stringify(dados))).then(function(ct){
      localStorage.setItem(CHAVE,JSON.stringify({v:2,sal:b64(sal),iter:ITER,iv:b64(iv),ct:b64(new Uint8Array(ct))}))});
  }
  function guardar(){fila=fila.then(cifrar).catch(function(){var a=document.getElementById("pin-erro");a.textContent="Não foi possível guardar neste aparelho.";a.hidden=false});return fila}
  function pinFraco(p){return /^(\d)\1+$/.test(p)||/^(\d\d)\1\1$/.test(p)||/^(\d{3})\1$/.test(p)||"01234567890".indexOf(p)>=0||"09876543210".indexOf(p)>=0}
  function tentativas(){try{return JSON.parse(localStorage.getItem(CHAVE_T)||"null")||{n:0,ate:0}}catch(e){return{n:0,ate:0}}}
  function gravarTent(t){try{localStorage.setItem(CHAVE_T,JSON.stringify(t))}catch(e){}}
  var relogio=null;
  function erroPin(t){var e=document.getElementById("pin-erro");e.textContent=t;e.hidden=!t}
  function esperaRestante(){var t=tentativas(),s=Math.ceil((t.ate-Date.now())/1000);return s>0?s:0}
  function contarEspera(){
    clearInterval(relogio);var ok=document.getElementById("pin-ok");
    function tique(){var s=esperaRestante();ok.disabled=s>0;
      if(s>0)erroPin("Muitas tentativas erradas. Espere "+(s>=60?Math.ceil(s/60)+" min":s+" s")+" e tente outra vez.");
      else{clearInterval(relogio);if(ok.disabled===false&&document.getElementById("pin-erro").textContent.indexOf("Espere")>=0)erroPin("")}}
    tique();relogio=setInterval(tique,1000);
  }
  function mostrarPin(modo,nota){
    modoPin=modo;esconderNuvem();document.getElementById("boas").hidden=true;document.getElementById("app").hidden=true;
    document.getElementById("pin").hidden=false;document.getElementById("trancar").hidden=true;
    ["pin-0","pin-1","pin-2"].forEach(function(x){document.getElementById(x).value=""});
    var criar=modo!=="entrar",temEx=dados.mov.some(function(m){return m.ex});
    document.getElementById("pin-titulo").textContent=modo==="entrar"?"Entrar no caderno":modo==="mudar"?"Mudar o PIN":"Crie o seu PIN";
    document.getElementById("pin-nota").textContent=nota||(criar?"Escolha 6 números. O PIN tranca o caderno neste aparelho. Não o diga a ninguém: nem o SCOF o conhece, por isso não o conseguimos recuperar.":"Escreva o seu PIN para abrir o caderno.");
    var esc=document.getElementById("pin-escolha");if(esc){esc.hidden=!(modo==="criar"&&N&&conta&&conta.empresa);
      esc.open=false;esc.querySelectorAll("input").forEach(function(r){r.checked=false});
      document.getElementById("pin-conselho").textContent="Os seus registos estão na conta da empresa: voltam a aparecer seja qual for o PIN."}
    document.getElementById("pin-1-txt").textContent=modo==="mudar"?"PIN novo":"PIN";
    document.getElementById("pin-0-l").hidden=modo!=="mudar";document.getElementById("pin-2-l").hidden=!criar;
    document.getElementById("pin-ok").textContent=modo==="entrar"?"Entrar":"Guardar PIN";
    document.getElementById("pin-saltar").hidden=!(modo==="criar"&&temEx&&!lerGuardado());
    document.getElementById("pin-cancelar").hidden=modo!=="mudar"&&!(modo==="criar"&&soTeste);
    document.getElementById("pin-esqueci").hidden=modo!=="entrar";document.getElementById("esqueci-caixa").hidden=true;
    erroPin(temCripto?"":"Este navegador não permite guardar o caderno com segurança. Abra-o num navegador actualizado (Chrome, Edge, Safari ou Firefox).");
    document.getElementById("pin-ok").disabled=!temCripto;
    if(modo==="entrar")contarEspera();
    document.getElementById(modo==="mudar"?"pin-0":"pin-1").focus();
  }
  document.getElementById("pin").addEventListener("submit",function(e){
    e.preventDefault();if(!temCripto)return;
    var p0=document.getElementById("pin-0").value.trim(),p1=document.getElementById("pin-1").value.trim(),p2=document.getElementById("pin-2").value.trim(),ok=document.getElementById("pin-ok");
    if(modoPin==="entrar"){
      if(esperaRestante()>0)return;
      if(!/^\d{6}$/.test(p1)){erroPin("O PIN tem 6 números.");return}
      ok.disabled=true;erroPin("A abrir...");
      decifrar(p1,lerGuardado()).then(function(r){
        chave=r.chave;sal=deB64(lerGuardado().sal);dados=prepararDados(r.dados);gravarTent({n:0,ate:0});erroPin("");ok.disabled=false;
        if(lerGuardado().iter!==ITER)guardar();
        iniciar();
      }).catch(function(){
        var t=tentativas();t.n++;if(t.n>=5)t.ate=Date.now()+Math.min(3600,30*Math.pow(2,t.n-5))*1000;gravarTent(t);ok.disabled=false;
        erroPin("PIN errado."+(t.n<5?" Restam "+(5-t.n)+" tentativa(s) antes de uma espera.":""));if(t.n>=5)contarEspera();
        document.getElementById("pin-1").value="";document.getElementById("pin-1").focus();
      });
      return;
    }
    if(!/^\d{6}$/.test(p1)){erroPin("O PIN tem de ter exactamente 6 números.");return}
    if(pinFraco(p1)){erroPin("Esse PIN é fácil de adivinhar (repetido, sequência ou padrão como 121212). Escolha outro.");return}
    if(p1!==p2){erroPin("Os dois PIN não são iguais.");return}
    ok.disabled=true;erroPin("A guardar...");
    var verificar=modoPin==="mudar"?decifrar(p0,lerGuardado()):Promise.resolve();
    verificar.then(function(){
      var novoSal=crypto.getRandomValues(new Uint8Array(16));
      return derivar(p1,novoSal).then(function(k){chave=k;sal=novoSal;soTeste=false;return guardar()});
    }).then(function(){ok.disabled=false;erroPin("");iniciar()})
      .catch(function(){ok.disabled=false;erroPin(modoPin==="mudar"?"O PIN actual está errado.":"Não foi possível guardar neste aparelho.")});
  });
  document.querySelectorAll('#pin-escolha input[name="pin-tipo"]').forEach(function(r){r.addEventListener("change",function(){
    document.getElementById("pin-conselho").textContent=r.value==="mesmo"
      ?"Mais fácil de lembrar. Mas, se alguém descobrir este PIN, abre o Caderno em todos os seus aparelhos. Não use datas de nascimento nem 123456."
      :"Mais seguro. Anote os PINs num lugar só seu, como um papel guardado em casa, e nunca no telemóvel junto do Caderno. Nem o SCOF consegue recuperar um PIN."})});
  document.getElementById("pin-saltar").addEventListener("click",function(){soTeste=true;chave=null;iniciar()});
  document.getElementById("pin-cancelar").addEventListener("click",function(){iniciar()});
  ["pin-0","pin-1","pin-2"].forEach(function(x){var c=document.getElementById(x);c.addEventListener("input",function(){var v=c.value.replace(/\D/g,"").slice(0,6);if(v!==c.value)c.value=v})});
  document.getElementById("pin-esqueci").addEventListener("click",function(){document.getElementById("esqueci-caixa").hidden=false});
  document.getElementById("apagar-tudo").addEventListener("click",function(){
    try{localStorage.removeItem(CHAVE);localStorage.removeItem(CHAVE_T)}catch(e){}
    chave=null;sal=null;dados=prepararDados(null);document.getElementById("pin").hidden=true;
    if(N&&conta&&conta.empresa){aplicarPerfilNuvem();mostrarPin("criar","Crie um PIN novo. Os registos já enviados para a sua conta voltam a aparecer.");return}
    mostrarBoas(false);
  });
  function trancar(){fila.then(function(){chave=null;sal=null;dados=prepararDados(null);
    // recarregar apaga da memória e do ecrã tudo o que estava aberto
    try{location.reload()}catch(e){mostrarPin("entrar")}})}
  document.getElementById("trancar").addEventListener("click",trancar);
  document.getElementById("mudar-pin").addEventListener("click",function(){mostrarPin("mudar")});
  document.getElementById("criar-pin-ja").addEventListener("click",function(){mostrarPin("criar","Crie um PIN para guardar o caderno neste aparelho. Os exemplos ficam; pode apagá-los depois.")});
  // tranca sozinho: 10 minutos sem mexer, ou 5 minutos noutra aplicação
  var ultimo=Date.now(),saiu=0;
  ["pointerdown","keydown","touchstart"].forEach(function(ev){document.addEventListener(ev,function(){ultimo=Date.now()},{passive:true})});
  document.addEventListener("visibilitychange",function(){if(document.hidden)saiu=Date.now();else if(chave&&saiu&&Date.now()-saiu>5*60000)trancar()});
  setInterval(function(){if(chave&&Date.now()-ultimo>10*60000)trancar()},30000);
  function activos(){return dados.mov.filter(function(m){return!m.anulado&&!m.porConfirmar})}

  // ---------- primeira vez ----------
  var selRamo=document.getElementById("p-ramo");
  (window.SCOF_RAMOS_ORDEM&&RD.length?window.SCOF_RAMOS_ORDEM:[[null,RAMOS.map(function(r,i){return i})]]).forEach(function(g){
    var dono=selRamo;if(g[0]){dono=el("optgroup");dono.label=g[0];selRamo.appendChild(dono)}
    g[1].forEach(function(i){var o=el("option",null,RAMOS[i][0]);o.value=i;dono.appendChild(o)})});
  var NOMES_EX=["Mercearia Boa Esperança","Armazém Nkomati Comercial","Salão Mamana Beleza","Oficina Auto Mabote","Alfaiataria Capulana Chic","Restaurante Sabor a Matapa","Condomínio Xiluva","Machamba Ntsako","Moagem Kanimambo","Serralharia Força Unida","Transportes Tsakane","Centro de Explicações Saber Mais","Farmácia Vida Nova","Reprografia Luz Digital","Fábrica de Blocos Unidade","O nome do seu negócio","Bar Esquina do Bairro","Ferragem Construir Bem","Revenda Mamã Rosa","Loja Virtual Xirico","Tech Maputo Soluções","Estúdio Criativo Mavalane","Eventos Kanimambo","Ana Muianga, tradutora","Lavandaria Limpeza Total","Funerária Paz e Respeito","Gás e Água do Bairro","Ginásio Força Total"];
  function exNome(){var n=NOMES_EX[+selRamo.value]||NOMES_EX[0];document.getElementById("p-nome").placeholder=/^O nome/.test(n)?n:"Ex.: "+n}
  selRamo.addEventListener("change",function(){document.getElementById("pf-agenda").checked=!!RAMOS[selRamo.value][2];exNome()});
  function mostrarBoas(editar){
    esconderNuvem();document.getElementById("boas").hidden=false;document.getElementById("app").hidden=true;document.getElementById("pin").hidden=true;
    selRamo.disabled=!!(N&&conta);
    var p=dados.perfil;if(p){document.getElementById("p-nome").value=p.nome;selRamo.value=p.ramoIdx;document.getElementById("pf-agenda").checked=p.agenda}
    else{selRamo.value=0;document.getElementById("pf-agenda").checked=false}
    document.querySelector('#boas [data-ex="1"]').hidden=!!editar;exNome();
  }
  var exClicado="0";
  document.querySelectorAll("#boas button[type=submit]").forEach(function(b){b.addEventListener("click",function(){exClicado=b.dataset.ex})});
  document.getElementById("boas").addEventListener("submit",function(e){
    e.preventDefault();var nome=limpo(document.getElementById("p-nome").value,50),er=document.getElementById("p-erro");
    if(!nome&&exClicado!=="1"){er.textContent="Escreva o nome do negócio.";er.hidden=false;return}
    if(N&&conta&&conta.empresa){
      var agN=document.getElementById("pf-agenda").checked;
      N.actualizarPerfil(conta.empresa.id,nome,agN).then(function(){conta.empresa.nome=nome;conta.empresa.usa_agenda=agN;guardar();iniciar()})
        .catch(function(x){er.textContent=N.erroPT(x);er.hidden=false});
      return;
    }
    var i=+selRamo.value;
    dados.perfil={nome:nome||"Negócio de exemplo",ramoIdx:i,ramo:RAMOS[i][0],codigo:RAMOS[i][1],agenda:document.getElementById("pf-agenda").checked,criado:dados.perfil?dados.perfil.criado:HOJE};
    if(exClicado==="1"&&!dados.mov.length){var x=exemplos(i);dados.mov=x.mov;dados.ag=x.ag;dados.prod=x.prod;dados.serv=x.serv;dados.perfil.agenda=true}
    if(chave){guardar();iniciar()}else mostrarPin("criar");
  });
  document.getElementById("editar-perfil").addEventListener("click",function(){mostrarBoas(true)});

  // ---------- abas ----------
  var abas=["inicio","hoje","dinheiro","produtos","agenda","servicos","resumo"];
  var GRUPO={inicio:"inicio",hoje:"hoje",dinheiro:"dinheiro",produtos:"stock",agenda:"negocio",servicos:"negocio",resumo:"plano"},ultNeg="servicos";
  function abrir(n,semTopo){abas.forEach(function(a){document.getElementById("p-"+a).hidden=a!==n});if(GRUPO[n]==="negocio")ultNeg=n;
    document.querySelectorAll("#nav-baixo button").forEach(function(b){if(b.dataset.nav===GRUPO[n])b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
    ["agenda","servicos"].forEach(function(a){document.getElementById("t-"+a).setAttribute("aria-pressed",String(a===n))});
    document.getElementById("sub-neg").hidden=GRUPO[n]!=="negocio";desenhar();if(!semTopo)window.scrollTo(0,0)}
  document.querySelectorAll("#nav-baixo button").forEach(function(b){b.addEventListener("click",function(){var g=b.dataset.nav;abrir(g==="negocio"?ultNeg:g==="stock"?"produtos":g==="plano"?"resumo":g)})});
  ["agenda","servicos"].forEach(function(a){document.getElementById("t-"+a).addEventListener("click",function(){abrir(a)})});
  document.querySelectorAll("#p-inicio [data-ir]").forEach(function(b){b.addEventListener("click",function(){abrir("hoje");mudarTipo(b.dataset.ir);document.getElementById("m-valor").focus()})});

  // ---------- registo ----------
  var tipo="venda";
  function opcoes(sel,lista){sel.textContent="";lista.forEach(function(c){sel.appendChild(el("option",null,c))})}
  function mudarTipo(t){
    tipo=t;
    document.querySelectorAll(".registar button").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.tipo===t))});
    opcoes(document.getElementById("m-cat"),CATS[t]);
    opcoes(document.getElementById("m-pag"),t==="despesa"?PAG.concat(["Por pagar (fornecedor)"]):PAG);
    document.getElementById("l-cliente").hidden=t!=="fiado";
    document.getElementById("l-pag").hidden=t==="fiado";
    document.getElementById("l-forn").hidden=true;
    prazoSel="sem";mostrarPrazo();
    document.getElementById("t-fact").textContent=t==="despesa"?"Tenho a factura do fornecedor":"Emiti factura ou recibo";
    rapidoSel=null;desenharRapidos();aoEscolherRapido();
    document.getElementById("m-gravar").textContent=t==="venda"?"Registar venda":t==="despesa"?"Registar despesa":"Registar venda por receber";
  }
  document.getElementById("m-pag").addEventListener("change",function(){document.getElementById("l-forn").hidden=this.value!=="Por pagar (fornecedor)";mostrarPrazo()});
  // prazo do por receber e do por pagar (opcional): o Caderno escreve "Vence amanhã" e avisa
  var prazoSel="sem",PRAZOS=[["sem","Sem data"],["hoje","Hoje"],["amanha","Amanhã"],["semana","Daqui a 1 semana"],["fim","No fim do mês"],["outra","Outra data"]];
  function maisDias(iso,n){var d=new Date(iso+"T12:00:00");d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)}
  function fimDoMes(iso){var d=new Date(iso+"T12:00:00");return new Date(Date.UTC(d.getFullYear(),d.getMonth()+1,0,12)).toISOString().slice(0,10)}
  function comPrazo(){return tipo==="fiado"||(tipo==="despesa"&&document.getElementById("m-pag").value==="Por pagar (fornecedor)")}
  function mostrarPrazo(){var bx=document.getElementById("l-prazo");if(!bx)return;var on=comPrazo();bx.hidden=!on;if(!on)return;
    document.getElementById("m-prazo-t").textContent=tipo==="fiado"?"Até quando o cliente paga?":"Até quando tem de pagar?";
    var c=document.getElementById("m-prazo-chips");c.textContent="";
    PRAZOS.forEach(function(p){var b=el("button",null,p[1]);b.type="button";b.setAttribute("aria-pressed",String(p[0]===prazoSel));b.addEventListener("click",function(){prazoSel=p[0];mostrarPrazo()});c.appendChild(b)});
    var ld=document.getElementById("l-prazo-d");ld.hidden=prazoSel!=="outra";document.getElementById("m-prazo").min=HOJE}
  function prazoEscolhido(){return{sem:null,hoje:HOJE,amanha:maisDias(HOJE,1),semana:maisDias(HOJE,7),fim:fimDoMes(HOJE),outra:document.getElementById("m-prazo").value||null}[prazoSel]}
  function textoPrazo(p){if(!p)return null;var n=Math.round((new Date(p+"T12:00")-new Date(HOJE+"T12:00"))/864e5);
    if(n<0)return["v","Venceu há "+(-n)+(n===-1?" dia":" dias")];if(n===0)return["h","Vence hoje"];if(n===1)return["h","Vence amanhã"];return["f","Vence em "+n+" dias · "+dataPT(p)]}
  document.querySelectorAll(".registar button").forEach(function(b){b.addEventListener("click",function(){mudarTipo(b.dataset.tipo)})});

  document.getElementById("f-mov").addEventListener("submit",function(e){
    e.preventDefault();var er=document.getElementById("m-erro");er.hidden=true;
    var v=parseFloat(document.getElementById("m-valor").value),d=document.getElementById("m-data").value,ds=limpo(document.getElementById("m-desc").value,60);
    var cl=limpo(document.getElementById("m-cliente").value,40),pag=tipo==="fiado"?"Por receber":document.getElementById("m-pag").value,fo=limpo(document.getElementById("m-forn").value,40);
    if(!(v>0)){er.textContent="Escreva um valor maior que zero.";er.hidden=false;return}
    if(!d){er.textContent="Escolha a data.";er.hidden=false;return}
    if(d>HOJE){er.textContent="A data não pode ser no futuro.";er.hidden=false;return}
    if(tipo==="fiado"&&!cl){er.textContent="Escreva o nome do cliente que fica a dever.";er.hidden=false;return}
    if(pag==="Por pagar (fornecedor)"&&!fo){er.textContent="Escreva o nome do fornecedor.";er.hidden=false;return}
    var porPagar=pag==="Por pagar (fornecedor)";
    var prz=(tipo==="fiado"||porPagar)?prazoEscolhido():null;
    if((tipo==="fiado"||porPagar)&&prazoSel==="outra"&&!prz){er.textContent="Escolha a data do prazo.";er.hidden=false;return}
    if(prz&&prz<d){er.textContent="O prazo não pode ser antes da data do registo.";er.hidden=false;return}
    dados.mov.push({id:id(),data:d,tipo:tipo,valor:v,desc:ds||(tipo==="despesa"?"Despesa":"Venda"),cat:document.getElementById("m-cat").value,pag:pag,
      cliente:tipo==="fiado"?cl:undefined,fornecedor:porPagar?fo:undefined,pago:(tipo==="fiado"||porPagar)?false:undefined,
      fact:document.getElementById("m-fact").checked,nfact:limpo(document.getElementById("m-nfact").value,20),prazo:prz||undefined,criado:new Date().toISOString()});
    Object.assign(dados.mov[dados.mov.length-1],extraRegisto(tipo,pag));
    pendente("mov+",dados.mov[dados.mov.length-1].id);
    rapidoSel=null;aoEscolherRapido();guardar();["m-valor","m-desc","m-cliente","m-forn","m-nfact","m-prazo"].forEach(function(x){document.getElementById(x).value=""});prazoSel="sem";mostrarPrazo();document.getElementById("m-fact").checked=false;desenhar();verificarRegisto();
    picoFim(tipo,d);
  });
  // "pico e fim": cada registo termina com uma frase curta sobre o dia, para dar vontade de voltar
  var picoT=null;
  function picoFim(t,d){
    var el2=document.getElementById("m-pico");if(!el2)return;
    var act=activos(),soma=function(l){return l.reduce(function(s,m){return s+m.valor},0)},txt;
    if(d!==HOJE){txt="Registado em "+d.split("-").reverse().join("/")+"."}
    else if(t==="venda"){var vs=act.filter(function(m){return m.data===HOJE&&m.tipo==="venda"});
      txt="Registado. Hoje já entraram <b>"+mzn(soma(vs))+"</b> em "+vs.length+(vs.length===1?" venda.":" vendas.")}
    else if(t==="despesa"){var ds=act.filter(function(m){return m.data===HOJE&&m.tipo==="despesa"&&NAO_CUSTO.indexOf(m.cat)<0});
      txt="Registado. Hoje saíram <b>"+mzn(soma(ds))+"</b> em despesas."}
    else{var pr=act.filter(function(m){return m.tipo==="fiado"&&!m.pago});
      var cls={};pr.forEach(function(m){cls[(m.cliente||"").toLowerCase()]=1});var nc=Object.keys(cls).length;
      txt="Registado. Tem <b>"+mzn(soma(pr))+"</b> por receber de "+nc+(nc===1?" cliente.":" clientes.")}
    el2.innerHTML=txt;el2.hidden=false;clearTimeout(picoT);picoT=setTimeout(function(){el2.hidden=true},8000);
  }

  document.getElementById("f-ag").addEventListener("submit",function(e){
    e.preventDefault();var er=document.getElementById("a-erro");er.hidden=true;
    var c=limpo(document.getElementById("a-cliente").value,40),d=document.getElementById("a-data").value,h=document.getElementById("a-hora").value;
    if(!c||!d||!h){er.textContent="Preencha o dia, a hora e o nome do cliente.";er.hidden=false;return}
    dados.ag.push({id:id(),data:d,hora:h,cliente:c,tel:document.getElementById("a-tel").value.replace(/[^\d+]/g,"").slice(0,16),
      serv:limpo(document.getElementById("a-serv").value,40)||"Serviço",valor:parseFloat(document.getElementById("a-valor").value)||0,estado:"marcado"});
    pendente("ag+",dados.ag[dados.ag.length-1].id);
    guardar();["a-cliente","a-tel","a-serv","a-valor"].forEach(function(x){document.getElementById(x).value=""});desenhar();
  });

  document.getElementById("limpar-ex").addEventListener("click",function(){
    dados.mov=dados.mov.filter(function(m){return!m.ex});dados.ag=dados.ag.filter(function(a){return!a.ex});dados.prod=dados.prod.filter(function(p){return!p.ex});dados.serv=dados.serv.filter(function(x){return!x.ex});guardar();desenhar();
  });

  function tres(alvo,itens){var c=document.getElementById(alvo);c.textContent="";itens.forEach(function(i){var d=el("div","num "+(i[2]||""));d.appendChild(el("span",null,i[0]));d.appendChild(el("b",null,i[1]));c.appendChild(d)})}

  // ---------- anular (nada se apaga: fica no registo de alterações) ----------
  function caixaAnular(li,m){
    if(li.querySelector(".anular"))return;
    var box=el("div","anular");box.appendChild(el("b",null,"Porque anula este registo?"));
    var sel=el("select");["Enganei-me no valor ou na data","Registo repetido","Devolução ou venda cancelada","Outro motivo"].forEach(function(o){sel.appendChild(el("option",null,o))});
    sel.setAttribute("aria-label","Motivo");box.appendChild(sel);
    var ac=el("div","acoes"),ok=el("button","btn","Anular"),no=el("button","btn claro","Cancelar");ok.type="button";no.type="button";
    ok.addEventListener("click",function(){m.anulado={data:HOJE,motivo:sel.value};dados.log.push({quando:new Date().toISOString(),acao:"anulado",id:m.id,data:m.data,tipo:m.tipo,valor:m.valor,desc:m.desc,motivo:sel.value});pendente("mov~",m.id);guardar();desenhar()});
    no.addEventListener("click",function(){box.remove()});
    ac.appendChild(ok);ac.appendChild(no);box.appendChild(ac);li.appendChild(box);
  }

  function desenharCaderno(){
    var act=activos(),hoje=act.filter(function(m){return m.data===HOJE});
    var vend=hoje.filter(function(m){return m.tipo==="venda"}).reduce(function(s,m){return s+m.valor},0);
    var desp=hoje.filter(function(m){return m.tipo==="despesa"&&m.pag!=="Por pagar (fornecedor)"}).reduce(function(s,m){return s+m.valor},0);
    var porRec=act.filter(function(m){return m.tipo==="fiado"&&!m.pago}).reduce(function(s,m){return s+m.valor},0);
    tres("tres-hoje",[["Entrou hoje",curto(vend),"bom"],["Saiu hoje",curto(desp),"mau"],["Por receber de clientes",curto(porRec),porRec>0?"mau":""]]);
    var cont=document.getElementById("lista-mov");cont.textContent="";
    var ord=dados.mov.slice().sort(function(a,b){return b.data.localeCompare(a.data)});
    if(!ord.length){cont.appendChild(el("p","vazio","Ainda não há registos. Toque em + Venda e escreva o primeiro valor do dia."));return}
    var dia=null,ul=null;
    ord.slice(0,60).forEach(function(m){
      if(m.data!==dia){dia=m.data;cont.appendChild(el("h3","dia",m.data===HOJE?"Hoje":dataPT(m.data)));ul=el("ul","lista");cont.appendChild(ul)}
      var li=el("li",m.anulado?"riscado":null);
      var naoCusto=m.tipo==="despesa"&&NAO_CUSTO.indexOf(m.cat)>=0;
      li.appendChild(el("span","tag "+m.tipo,m.tipo==="fiado"?(m.pago?"recebido":"por receber"):m.tipo==="transferencia"?"passar":naoCusto?"saída":m.tipo));
      var d=el("div","desc");d.appendChild(el("b",null,m.desc));
      var quem=m.cliente||m.fornecedor;
      d.appendChild(el("small",null,(quem?quem+" · ":"")+m.cat+(m.tipo!=="fiado"?" · "+m.pag:"")));li.appendChild(d);
      li.appendChild(el("span","valor "+(m.tipo==="despesa"||m.tipo==="perda"?"mau":m.tipo==="venda"?"bom":""),(m.tipo==="despesa"||m.tipo==="perda"?"− ":"")+mzn(m.valor)));
      var mini=el("div","mini");
      if(m.ex)mini.appendChild(el("span","tag ex","exemplo"));
      if(m.anulado){mini.appendChild(el("span","tag anul","anulado: "+m.anulado.motivo));li.appendChild(mini);ul.appendChild(li);return}
      if(m.fact)mini.appendChild(el("span","tag",m.nfact?"factura "+m.nfact:"com factura"));
      else if(m.tipo==="venda"||m.tipo==="fiado")mini.appendChild(el("span","tag semf","sem factura"));
      if(m.pag==="Por pagar (fornecedor)")mini.appendChild(el("span","tag pp",m.pago?"pago ao fornecedor":"por pagar"));
      if(m.pago===false){var bp=el("button",null,m.tipo==="fiado"?"Recebi":"Paguei");bp.type="button";bp.addEventListener("click",function(){m.pago=true;m.dataPago=HOJE;pendente("mov~",m.id);guardar();desenhar()});mini.appendChild(bp)}
      var bx=el("button",null,"Anular");bx.type="button";bx.addEventListener("click",function(){caixaAnular(li,m)});
      mini.appendChild(bx);li.appendChild(mini);ul.appendChild(li);
    });
  }

  function desenharAgenda(){
    var cont=document.getElementById("lista-ag");cont.textContent="";
    var ord=dados.ag.filter(function(a){return a.estado!=="cancelado"}).sort(function(a,b){return(a.data+a.hora).localeCompare(b.data+b.hora)});
    var futuras=ord.filter(function(a){return a.data>=HOJE}),passadas=ord.filter(function(a){return a.data<HOJE}).reverse();
    if(!ord.length){cont.appendChild(el("p","vazio","Sem marcações. Escreva o dia, a hora e o cliente acima."));return}
    [["Próximas",futuras],["Anteriores",passadas]].forEach(function(g){
      if(!g[1].length)return;cont.appendChild(el("h3","dia",g[0]));var ul=el("ul","lista");cont.appendChild(ul);
      g[1].forEach(function(a){
        var li=el("li");li.appendChild(el("span","hora",a.hora));
        var d=el("div","desc");d.appendChild(el("b",null,a.cliente+" · "+a.serv));d.appendChild(el("small",null,(a.data===HOJE?"Hoje":dataPT(a.data))+(a.valor?" · "+mzn(a.valor):"")));li.appendChild(d);
        li.appendChild(el("span","estado "+a.estado,a.estado));
        var mini=el("div","mini");if(a.ex)mini.appendChild(el("span","tag ex","exemplo"));
        if(a.estado==="marcado"){
          var bf=el("button",null,"Feito → venda");bf.type="button";
          bf.addEventListener("click",function(){a.estado="feito";pendente("ag~",a.id);if(a.valor>0){dados.mov.push({id:id(),data:a.data>HOJE?HOJE:a.data,tipo:"venda",valor:a.valor,desc:a.serv+" ("+a.cliente+")",cat:"Serviços",pag:"Dinheiro",ex:a.ex,criado:new Date().toISOString()});pendente("mov+",dados.mov[dados.mov.length-1].id)}guardar();desenhar()});
          var bn=el("button",null,"Faltou");bn.type="button";bn.addEventListener("click",function(){a.estado="faltou";pendente("ag~",a.id);guardar();desenhar()});
          mini.appendChild(bf);mini.appendChild(bn);
          if(a.tel&&a.tel.replace(/\D/g,"").length>=9){
            var num=a.tel.replace(/\D/g,"");if(num.length===9)num="258"+num;
            var w=el("a",null,"Lembrar no WhatsApp");w.target="_blank";w.rel="noopener";
            w.href="https://wa.me/"+num+"?text="+encodeURIComponent("Olá "+a.cliente+"! Lembramos a sua marcação ("+a.serv+") "+(a.data===HOJE?"hoje":"no dia "+a.data.split("-").reverse().join("/"))+" às "+a.hora+".");
            mini.appendChild(w);
          }
          var bx=el("button",null,"Desmarcar");bx.type="button";bx.addEventListener("click",function(){if(N&&conta){a.estado="cancelado";pendente("ag~",a.id)}else dados.ag=dados.ag.filter(function(x){return x.id!==a.id});guardar();desenhar()});
          mini.appendChild(bx);
        }
        li.appendChild(mini);ul.appendChild(li);
      });
    });
  }

  // ---------- produtos (Caderno v2, passo 1: registo rápido) ----------
  var BASE={unidade:["unidade","unidades"],kg:["kg","kg"],litro:["litro","litros"],metro:["metro","metros"]};
  function num(x){var v=parseFloat(String(x).replace(",","."));return isFinite(v)&&v>=0?v:null}
  function quantos(b){return(b==="unidade"?"Quantas ":"Quantos ")+(BASE[b]||BASE.unidade)[1]}
  function qtdTxt(v,b){var n=Math.round(v*100)/100,s=String(n).replace(".",",");return s+" "+(BASE[b]||BASE.unidade)[n===1?0:1]}
  // plural do nome da embalagem: grade -> grades, saco de 25kg -> sacos de 25kg
  function plEmb(nome,n){var t=String(nome||"").toLowerCase(),p=t.split(" ");if(n===1)return t;var w=p[0];p[0]=/[aeiou]$/.test(w)?w+"s":/[rzl]$/.test(w)?w+"es":w;return p.join(" ")}
  // o stock em embalagens cheias e o que sobra solto: 77 unidades = 3 grades e 5 unidades
  function emEmb(q,p){var c=p&&p.compra;if(!c||!(c.fac>1)||q==null||q<0)return"";var f=Math.floor(q/c.fac+1e-9),r=Math.round((q-f*c.fac)*1000)/1000;
    if(!f)return"";return f+" "+plEmb(c.nome,f)+(r>0?" e "+qtdTxt(r,p.base):"")}
  // como se calcula o custo do stock: custo médio ponderado (CMP) ou FIFO. LIFO não é aceite em Moçambique.
  function metodoCusto(){var e=conta&&conta.empresa&&conta.empresa.perfil;return(dados.perfil&&dados.perfil.metodo)||(e&&e.metodo)||"cmp"}
  function linhaVenda(v){
    var cx=document.getElementById("pr-vendas"),r=el("div","venda-f"),k=cx.children.length,u=document.getElementById("pr-base").value;
    function campo(rot,cls,tipoI,ph,val){var l=el("label");var s=el("span",cls+"-l",rot);l.appendChild(s);var i=el("input",cls);i.type=tipoI;i.setAttribute("aria-label",rot);
      if(tipoI==="number"){i.inputMode="decimal";i.min="0";i.step="any"}else{i.maxLength=40;i.autocomplete="off"}i.placeholder=ph;if(val!=null)i.value=val;l.appendChild(i);return l}
    r.appendChild(campo("Vende ao/à","vf-nome","text",k?"Ex.: Chávena":"Ex.: "+BASE[u][0],v&&v.nome));
    r.appendChild(campo(quantos(u),"vf-fac","number","1",v?v.fac:(k?"":1)));
    r.appendChild(campo("Preço (MZN)","vf-preco","number","0,00",v&&v.preco));
    var b=el("button","tirar","×");b.type="button";b.setAttribute("aria-label","Tirar esta forma de vender");b.hidden=!k;
    b.addEventListener("click",function(){r.remove();previaProd()});r.appendChild(b);
    r.querySelectorAll("input").forEach(function(i){i.addEventListener("input",previaProd)});
    cx.appendChild(r);
  }
  var prPara="vender";
  function paraUI(){
    document.querySelectorAll("#f-prod [data-para]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.para===prPara))});
    document.getElementById("pr-vende").hidden=prPara==="usar";sugestoes();
  }
  document.querySelectorAll("#f-prod [data-para]").forEach(function(b){b.addEventListener("click",function(){prPara=b.dataset.para;paraUI();previaProd()})});
  function ramoIdx(){var p=dados.perfil;return p&&p.ramoIdx!=null?+p.ramoIdx:RAMOS.length-1}
  function temServicos(){return RAMOS_SERV.indexOf(ramoIdx())>=0||dados.serv.some(function(x){return!x.inactivo})}
  function chipsSug(alvo,lista,campo,seguinte){
    var c=document.getElementById(alvo);c.textContent="";
    lista.forEach(function(n){var b=el("button",null,n);b.type="button";b.addEventListener("click",function(){var i=document.getElementById(campo);i.value=n;i.dispatchEvent(new Event("input"));document.getElementById(seguinte).focus()});c.appendChild(b)});
  }
  function sugestoes(){
    var g=sugRamo();
    var jaP={};dados.prod.forEach(function(p){if(!p.inactivo)jaP[p.nome.toLowerCase()+"|"+(p.para||"vender")]=1});
    chipsSug("pr-sug",(prPara==="usar"?g.u:g.v).filter(function(n){return!jaP[n.toLowerCase()+"|"+prPara]}),"pr-nome","pr-cnome");
    var jaS={};dados.serv.forEach(function(x){if(!x.inactivo)jaS[x.nome.toLowerCase()]=1});
    chipsSug("sv-sug",(g.s||[]).filter(function(n){return!jaS[n.toLowerCase()]}),"sv-nome","sv-preco");
  }
  function lerProd(){
    var g=function(i){return document.getElementById(i).value},b=g("pr-base");
    var c={nome:limpo(g("pr-cnome"),40),fac:num(g("pr-cfac")),preco:num(g("pr-cpreco"))};
    var vs=[];document.querySelectorAll("#pr-vendas .venda-f").forEach(function(r){
      var v={nome:limpo(r.querySelector(".vf-nome").value,40)||BASE[b][0],fac:num(r.querySelector(".vf-fac").value),preco:num(r.querySelector(".vf-preco").value)};
      if(v.fac&&v.preco!=null)vs.push(v)});
    var q=num(g("pr-qtd")),fc=c.nome&&c.fac?c.fac:1;
    if(prPara==="usar")vs=[];
    return{para:prPara,nome:limpo(g("pr-nome"),80),marca:limpo(g("pr-marca"),60),variacao:limpo(g("pr-var"),60),base:b,
      compra:c.nome&&c.fac?c:null,venda:vs,stock:q==null?null:q*fc,minimo:num(g("pr-min")),codigo:limpo(g("pr-cod"),32).replace(/[^0-9A-Za-z-]/g,"")};
  }
  function rotulosProd(){
    var b=document.getElementById("pr-base").value,c=limpo(document.getElementById("pr-cnome").value,40);
    var ce=c?c.toLowerCase():"embalagem";document.getElementById("pr-cfac-l").textContent=quantos(b)+" tem 1 "+ce;
    document.getElementById("pr-cpreco-l").textContent="Quanto paga por 1 "+ce+" (MZN)";
    document.getElementById("pr-qtd-l").textContent="Quanto tem hoje (em "+(c&&num(document.getElementById("pr-cfac").value)?c.toLowerCase()+"s":BASE[b][1])+")";
    document.getElementById("pr-min-l").textContent="Avisar abaixo de ("+BASE[b][1]+")";
    document.querySelectorAll("#pr-vendas .vf-fac-l").forEach(function(s){s.textContent=quantos(b)});
    var pv=document.querySelector("#pr-vendas .vf-nome");if(pv)pv.placeholder="Ex.: "+BASE[b][0];
  }
  function previaProd(){
    rotulosProd();
    var p=lerProd(),box=document.getElementById("pr-previa"),C=window.SCOF_CEREBRO;box.textContent="";
    var custo=p.compra&&p.compra.preco!=null&&p.compra.fac?p.compra.preco/p.compra.fac:null;
    if(!p.nome||(!p.compra&&!p.venda.length)){box.hidden=true;return}
    box.hidden=false;box.appendChild(el("h3","dia","Antes de guardar, confira"));
    function linha(a,b){var l=el("div","l");l.appendChild(el("b",null,a));l.appendChild(el("span",null,b));box.appendChild(l)}
    if(p.compra&&!(p.compra.fac===1&&p.compra.nome.toLowerCase()===BASE[p.base][0])){var eq=p.venda.filter(function(v){return v.fac!==1}).map(function(v){return qtdTxt(p.compra.fac/v.fac,"unidade").replace(/ unidades?$/,"")+" "+v.nome.toLowerCase()+(p.compra.fac/v.fac===1?"":"s")});
      linha("1 "+p.compra.nome.toLowerCase(),"= "+qtdTxt(p.compra.fac,p.base)+(eq.length?" = "+eq.join(" = "):""))}
    if(custo!=null)linha("1 "+BASE[p.base][0],"Custa-lhe "+mzn(custo)+".");
    p.venda.forEach(function(v){
      if(custo==null){linha(mzn(v.preco),v.nome+": preço de venda.");return}
      var m=C?C.margens(v.preco,custo*v.fac):{margem_bruta:v.preco-custo*v.fac,margem_bruta_pct:v.preco?(v.preco-custo*v.fac)/v.preco:0};
      linha(Math.round(m.margem_bruta_pct*100)+"%",Math.abs(m.margem_bruta)<0.005?v.nome+" a "+mzn(v.preco)+": não ganha nada, o preço é igual ao custo.":m.margem_bruta<0?v.nome+" a "+mzn(v.preco)+": vende ABAIXO do custo, perde "+mzn(-m.margem_bruta)+" em cada.":v.nome+" a "+mzn(v.preco)+": ficam "+mzn(m.margem_bruta)+" depois de pagar a mercadoria.");
    });
    if(p.stock!=null)linha(qtdTxt(p.stock,p.base),"Tem hoje"+(custo!=null?", que lhe custaram "+mzn(p.stock*custo)+".":"."));
  }
  ["pr-nome","pr-base","pr-cnome","pr-cfac","pr-cpreco","pr-qtd","pr-min"].forEach(function(k){var e=document.getElementById(k);e.addEventListener(k==="pr-base"?"change":"input",previaProd)});
  document.getElementById("pr-mais").addEventListener("click",function(){linhaVenda(null);rotulosProd();var r=document.querySelectorAll("#pr-vendas .vf-nome");r[r.length-1].focus()});
  function limparProd(){document.getElementById("f-prod").reset();document.getElementById("pr-vendas").textContent="";linhaVenda(null);document.getElementById("pr-mais-det").open=false;previaProd()}
  document.getElementById("f-prod").addEventListener("submit",function(e){
    e.preventDefault();var p=lerProd(),er=document.getElementById("pr-erro");er.hidden=true;
    function falha(t,f){er.textContent=t;er.hidden=false;if(f)document.getElementById(f).focus()}
    if(!p.nome)return falha("Escreva o nome do produto.","pr-nome");
    if(p.para==="vender"&&!p.venda.length)return falha("Diga por quanto vende: pelo menos uma forma, com a quantidade e o preço.",null);
    if(p.para==="usar"&&!p.compra)return falha("Diga como compra (ex.: caixa de 100) para sabermos quanto custa cada um.","pr-cnome");
    var igual=dados.prod.some(function(x){return(x.para||"vender")===p.para&&x.nome.toLowerCase()===p.nome.toLowerCase()&&(x.marca||"").toLowerCase()===p.marca.toLowerCase()&&(x.variacao||"").toLowerCase()===p.variacao.toLowerCase()});
    if(igual)return falha("Esse produto já está registado. Mude a marca ou o tipo, se for outro.","pr-marca");
    if(p.codigo&&p.codigo.length<4)return falha("O código de barras parece incompleto.","pr-cod");
    p.id=id();p.criado=new Date().toISOString();dados.prod.push(p);
    pendente("prod+",p.id);guardar();limparProd();desenhar();
    var s=document.getElementById("lista-prod");if(s)s.scrollIntoView({block:"start",behavior:"smooth"});
  });
  linhaVenda(null);
  // embalagens mais comuns: um toque preenche o nome; "Unidade" quer dizer que compra solto
  (function(){var c=document.getElementById("pr-emb");if(!c)return;["Unidade","Grade","Caixa","Fardo","Saco","Pacote","Dúzia"].forEach(function(n){var b=el("button",null,n);b.type="button";
    b.addEventListener("click",function(){var i=document.getElementById("pr-cnome"),f=document.getElementById("pr-cfac");i.value=n;
      if(n==="Unidade"){f.value=1;f.dataset.mexido="1"}else if(n==="Dúzia"){f.value=12;f.dataset.mexido="1"}else{delete f.dataset.mexido;f.value=""}
      i.dispatchEvent(new Event("input",{bubbles:true}));previaProd();(n==="Unidade"||n==="Dúzia"?document.getElementById("pr-cpreco"):f).focus()});c.appendChild(b)})})();
  function desenharProdutos(){
    var cont=document.getElementById("lista-prod");if(!cont)return;cont.textContent="";
    var lista=dados.prod.filter(function(p){return!p.inactivo})
      .sort(function(a,b){return((a.para==="usar")-(b.para==="usar"))||a.nome.localeCompare(b.nome,"pt")});
    if(!lista.length){cont.appendChild(el("p","vazio","Ainda não há produtos. Comece pelos que vende mais e pelos que gasta mais no trabalho."));return}
    var baixos=lista.filter(function(p){var q=stockDe(p);if(q==null)q=p.stock;return p.minimo!=null&&q!=null&&q<=p.minimo});
    cont.appendChild(el("h3","dia",lista.length+" produto"+(lista.length===1?"":"s")+(baixos.length?" · "+baixos.length+" a encomendar":"")));
    if(abertaOk()){var mt=el("label","metodo","Custo do stock ");var ms=el("select");ms.id="pr-metodo";
      [["cmp","Custo médio (CMP)"],["fifo","FIFO (1.º a entrar, 1.º a sair)"]].forEach(function(x){var o=el("option",null,x[1]);o.value=x[0];ms.appendChild(o)});
      ms.value=metodoCusto();ms.addEventListener("change",function(){dados.perfil=dados.perfil||{};dados.perfil.metodo=ms.value;guardar();desenhar()});
      mt.appendChild(ms);cont.appendChild(mt);cont.appendChild(el("p","nota","O LIFO (último a entrar, primeiro a sair) não é aceite em Moçambique."))}
    var ul=el("ul","lista");cont.appendChild(ul);
    lista.forEach(function(p){
      var li=el("li","prod"),d=el("div","desc");
      d.appendChild(el("b",null,p.nome+(p.marca?" "+p.marca:"")+(p.variacao?" · "+p.variacao:"")));
      d.appendChild(el("small",null,(p.para==="usar"?"para usar no trabalho"+(p.compra&&p.compra.preco!=null&&p.compra.fac?" · "+mzn(p.compra.preco/p.compra.fac)+" cada":""):p.venda.map(function(v){return v.nome+" "+curto(v.preco)+" MZN"}).join(" · "))+(p.compra?" · compra: "+p.compra.nome.toLowerCase()+(/\d/.test(p.compra.nome)&&p.compra.fac>1?"":" de "+qtdTxt(p.compra.fac,p.base))+(p.compra.preco!=null?" a "+curto(p.compra.preco)+" MZN":""):"")));
      li.appendChild(d);
      var sq=stockDe(p),st=el("div","stk",qtdTxt(sq,p.base));
      var ee=emEmb(sq,p),cs0=contaStock(p);if(ee){st.appendChild(el("small",null,ee))}
      if(cs0.q>0){st.appendChild(el("small",null,"vale "+curto(cs0.valor)+" MZN"))}else if(p.para!=="usar"){st.appendChild(el("small",null,"registe a compra"))}
      li.appendChild(st);
      var mini=el("div","mini");
      var sq2=sq!=null?sq:p.stock;if(p.minimo!=null&&sq2!=null&&sq2<=p.minimo)mini.appendChild(el("span","tag pp","encomendar"));
      if(sq!=null&&sq>0){var bpd=el("button",null,"Perda");bpd.type="button";bpd.setAttribute("aria-label","Registar perda de "+p.nome);bpd.addEventListener("click",function(){caixaPerda(li,p)});mini.appendChild(bpd)}
      if(p.ex)mini.appendChild(el("span","tag ex","exemplo"));
      if(!p.nuvem){var bx=el("button",null,"Apagar");bx.type="button";bx.addEventListener("click",function(){
        if(bx.dataset.conf){dados.prod=dados.prod.filter(function(x){return x.id!==p.id});dados.pend=dados.pend.filter(function(x){return x.id!==p.id});guardar();desenhar()}
        else{bx.dataset.conf="1";bx.textContent="Tocar outra vez para apagar"}});mini.appendChild(bx)}
      li.appendChild(mini);ul.appendChild(li);
    });
  }

  // ---------- serviços (lista de preços) ----------
  document.getElementById("f-serv").addEventListener("submit",function(e){
    e.preventDefault();var er=document.getElementById("sv-erro");er.hidden=true;
    var n=limpo(document.getElementById("sv-nome").value,50),pr=num(document.getElementById("sv-preco").value);
    function falha(t,f){er.textContent=t;er.hidden=false;document.getElementById(f).focus()}
    if(!n)return falha("Escreva o nome do serviço.","sv-nome");
    if(pr==null||!(pr>0))return falha("Escreva o preço, maior que zero.","sv-preco");
    if(dados.serv.some(function(x){return!x.inactivo&&x.nome.toLowerCase()===n.toLowerCase()}))return falha("Esse serviço já está na lista.","sv-nome");
    var x={id:id(),nome:n,preco:Math.round(pr*100)/100,criado:new Date().toISOString()};dados.serv.push(x);
    pendente("serv+",x.id);guardar();document.getElementById("f-serv").reset();desenhar();
  });
  function desenharServicos(){
    var cont=document.getElementById("lista-serv");if(!cont)return;cont.textContent="";
    var lista=dados.serv.filter(function(x){return!x.inactivo}).sort(function(a,b){return a.nome.localeCompare(b.nome,"pt")});
    if(!lista.length){cont.appendChild(el("p","vazio","Ainda não há serviços. Escreva os que faz mais: aparecem como botões no Caderno."));return}
    cont.appendChild(el("h3","dia",lista.length+" serviço"+(lista.length===1?"":"s")));
    var ul=el("ul","lista");cont.appendChild(ul);
    lista.forEach(function(x){
      var li=el("li","prod"),d=el("div","desc");d.appendChild(el("b",null,x.nome));li.appendChild(d);
      li.appendChild(el("div","stk",mzn(x.preco)));
      var mini=el("div","mini");if(x.ex)mini.appendChild(el("span","tag ex","exemplo"));
      if(!x.nuvem){var bx=el("button",null,"Apagar");bx.type="button";bx.addEventListener("click",function(){
        if(bx.dataset.conf){dados.serv=dados.serv.filter(function(y){return y.id!==x.id});dados.pend=dados.pend.filter(function(y){return y.id!==x.id});guardar();desenhar()}
        else{bx.dataset.conf="1";bx.textContent="Tocar outra vez para apagar"}});mini.appendChild(bx)}
      li.appendChild(mini);ul.appendChild(li);
    });
  }
  // ---------- botões rápidos no Caderno: um toque preenche a venda ----------
  var rapidoSel=null;
  function opcoesRapidas(){
    var o=[];
    dados.serv.filter(function(x){return!x.inactivo}).sort(function(a,b){return a.nome.localeCompare(b.nome,"pt")}).forEach(function(x){o.push({k:"s"+x.id,nome:x.nome,preco:x.preco,cat:"Serviços"})});
    dados.prod.filter(function(p){return!p.inactivo&&(p.para||"vender")==="vender"&&p.venda&&p.venda.length}).sort(function(a,b){return a.nome.localeCompare(b.nome,"pt")}).forEach(function(p){
      p.venda.forEach(function(v,k){o.push({k:"p"+p.id+"-"+k,nome:p.nome+(p.venda.length>1||v.nome.toLowerCase()!=="unidade"?" ("+v.nome.toLowerCase()+")":""),preco:v.preco,cat:"Produtos",prod:p,fac:v.fac,forma:v.nome})})});
    // sem produtos nem serviços registados: o que o ramo costuma vender (o valor escreve-se)
    if(!o.length){var g=sugRamo();(g.s||[]).forEach(function(n,k){o.push({k:"ds"+k,nome:n,preco:null,cat:"Serviços"})});(g.v||[]).forEach(function(n,k){o.push({k:"dv"+k,nome:n,preco:null,cat:"Produtos"})})}
    return o.slice(0,24);
  }
  // na despesa: o que costuma comprar (o preço da última compra registada no produto)
  // despesas habituais com o valor contado na conversa (perfil preparado pela equipa)
  function habituais(){var p=(conta&&conta.empresa&&conta.empresa.perfil)||{},o=[];
    function h(k,nome,v,cat){if(v>0)o.push({k:"h-"+k,nome:nome,preco:+v,cat:cat})}
    h("renda","Renda do mês",p.renda,"Renda");h("energia","Energia (EDM/Credelec)",p.energia,"Energia (EDM/Credelec) e água");h("agua","Água",p.agua,"Energia (EDM/Credelec) e água");
    (p.salarios||[]).forEach(function(x,i){h("sal"+i,"Salário: "+x.nome,x.valor,"Salários e ajudantes")});
    h("chapa","Chapa para a mercadoria",p.transporte_viagem,"Combustível e transporte");h("casa","Levar para casa (combinado)",p.para_casa,"Levantamento do dono (uso pessoal)");
    return o}
  function opcoesCompra(){
    return habituais().concat(dados.prod.filter(function(p){return!p.inactivo&&p.compra&&p.compra.preco>0})
      .sort(function(a,b){return((a.para==="usar")-(b.para==="usar"))||a.nome.localeCompare(b.nome,"pt")})
      .map(function(p){var emb=(p.compra.nome||"unidade").toLowerCase();
        return{k:"c"+p.id,nome:p.nome+" ("+emb+")",preco:p.compra.preco,cat:p.para==="usar"?"Matéria-prima":"Compras de mercadoria",prod:p,fac:p.compra.fac,forma:p.compra.nome}}))
      .concat((sugRamo().d||[]).map(function(x,k){return{k:"d"+k,nome:x[0],preco:null,cat:x[1]}})).slice(0,30);
  }
  // ---------- perguntas do ramo (transporte): vertentes e papel ----------
  var transEditar=false;
  function desenharTrans(){
    var b=SUG[ramoIdx()]||{},c=document.getElementById("trans-cfg"),m=document.getElementById("trans-mudar");if(!c)return;
    var t=dados.perfil&&dados.perfil.trans,abrir=!!b.sub&&(!t||transEditar);
    c.hidden=!abrir;m.hidden=!b.sub||abrir;if(!abrir)return;
    document.getElementById("trans-q1").textContent=b.sub.pergunta+" (pode escolher vários)";
    var o=document.getElementById("trans-ops"),pp=document.getElementById("trans-pap");o.textContent="";pp.textContent="";
    b.sub.ops.forEach(function(x){var l=el("label"),i=el("input");i.type="checkbox";i.value=x[0];i.checked=!!(t&&t.v.indexOf(x[0])>=0);l.appendChild(i);l.appendChild(document.createTextNode(x[1]));o.appendChild(l)});
    b.sub.papeis.forEach(function(x){var l=el("label"),i=el("input");i.type="radio";i.name="trans-papel";i.value=x[0];i.checked=t?t.papel===x[0]:x[0]==="motorista";l.appendChild(i);l.appendChild(document.createTextNode(x[1]));pp.appendChild(l)});
  }
  document.getElementById("trans-ok").addEventListener("click",function(){
    var v=[].slice.call(document.querySelectorAll("#trans-ops input:checked")).map(function(i){return i.value}),pa=document.querySelector('#trans-pap input:checked'),er=document.getElementById("trans-erro");
    if(!v.length){er.textContent="Escolha pelo menos um tipo de transporte.";er.hidden=false;return}
    er.hidden=true;dados.perfil.trans={v:v,papel:pa?pa.value:"motorista"};transEditar=false;guardar();desenhar();
  });
  document.getElementById("trans-mudar").addEventListener("click",function(){transEditar=true;desenharTrans();var c=document.getElementById("trans-cfg");c.scrollIntoView({block:"start"});var i=c.querySelector("input");if(i)i.focus()});

  function desenharRapidos(){
    var box=document.getElementById("rapidos"),c=document.getElementById("rapidos-b");if(!box)return;
    var o=tipo==="despesa"?opcoesCompra():opcoesRapidas();c.textContent="";box.hidden=!o.length;
    document.getElementById("rapidos-t").textContent=tipo==="despesa"?"Toque no que pagou: o nome e a categoria entram sozinhos":"Toque no que vendeu: o preço entra sozinho";
    var nr=document.getElementById("nota-ramo"),nt=sugRamo().nota;if(nr){nr.hidden=!nt;nr.textContent=nt||""}
    var g=sugRamo(),ex=tipo==="despesa"?(g.u&&g.u[0]?"compra de "+g.u[0].toLowerCase():"compra de mercadoria"):(g.s&&g.s[0]?g.s[0]:g.v&&g.v[0]?"2 "+g.v[0].toLowerCase():"2 sacos de arroz");
    document.getElementById("m-desc").placeholder="Ex.: "+ex;
    OPC={};o.forEach(function(x){OPC[x.k]=x});o.forEach(function(x){var b=el("button");b.type="button";b.setAttribute("aria-pressed",String(rapidoSel===x.k));
      b.appendChild(document.createTextNode(x.nome));if(x.preco!=null)b.appendChild(el("span","pr",curto(x.preco)));
      b.addEventListener("click",function(){
        rapidoSel=rapidoSel===x.k?null:x.k;
        document.getElementById("m-valor").value=rapidoSel&&x.preco!=null?x.preco:"";document.getElementById("m-desc").value=rapidoSel?x.nome.slice(0,60):"";
        if(rapidoSel){var cs=document.getElementById("m-cat");for(var i=0;i<cs.options.length;i++)if(cs.options[i].value===x.cat)cs.selectedIndex=i}
        desenharRapidos();aoEscolherRapido();if(rapidoSel&&x.preco==null){document.getElementById("m-valor").focus();return}var f=c.querySelector('[aria-pressed="true"]');if(f)f.focus()});
      c.appendChild(b)});
  }
  // escrever à mão desliga o botão; o valor só desliga se o botão trazia preço (as despesas habituais não trazem)
  ["m-valor","m-desc"].forEach(function(k){document.getElementById(k).addEventListener("input",function(){if(rapidoSel&&(k==="m-desc"||rapidoSel.charAt(0)!=="d")){rapidoSel=null;desenharRapidos()}})});

  function barras(alvo,pares,cor){
    var c=document.getElementById(alvo);c.textContent="";
    if(!pares.length){c.appendChild(el("p","nota","Nada este mês."));return}
    var max=Math.max.apply(null,pares.map(function(p){return p[1]}).concat([1]));
    pares.forEach(function(p){var d=el("div","barra");d.appendChild(el("span",null,p[0]));var tr=el("div","tr"),en=el("div","en");en.style.width=(p[1]/max*100)+"%";en.style.background=p[2]||cor;tr.appendChild(en);d.appendChild(tr);d.appendChild(el("b",null,p[3]||curto(p[1])));c.appendChild(d)});
  }
  function agrupar(lista,chave){var o={};lista.forEach(function(m){o[m[chave]]=(o[m[chave]]||0)+m.valor});return Object.keys(o).map(function(k){return[k,o[k]]}).sort(function(a,b){return b[1]-a[1]})}

  ["s-ei","s-ef"].forEach(function(k){document.getElementById(k).addEventListener("input",function(){
    var st=dados.stock[MES]||{},v=document.getElementById(k).value;st[k==="s-ei"?"ei":"ef"]=v===""?null:Math.max(0,parseFloat(v)||0);
    dados.stock[MES]=st;pendente("stock",MES);guardar();desenharResumo()})});

  // ISPC (Lei 9/2025), venda de bens: escalões do volume anual (resumo RSM, Out. 2026). Confirmar sempre na AT.
  function taxaISPC(anual){return anual<=1000000?0.03:anual<=2500000?0.04:anual<=4000000?0.05:null}
  function proximoPrazoISPC(){var N=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
    var m=new Date(HOJE+"T12:00:00").getMonth();return m%3===0?"este mês ("+N[m]+")":N[(m+3-m%3)%12]}

  var verProvisorio=false;
  document.getElementById("r-ver").addEventListener("click",function(){verProvisorio=true;desenharResumo()});

  /* Números que mandam: fórmulas do cérebro do SCOF (js/cerebro.js = core/cerebro.py da fábrica) */
  function numerosDoMes(d){
    var C=window.SCOF_CEREBRO,box=document.getElementById("numeros");if(!box)return;box.textContent="";
    if(!C||!(d.tv>0)){box.hidden=true;return}
    box.hidden=false;box.appendChild(el("h3","dia","Números que mandam"));
    function linha(valor,texto){var l=el("div","l");l.appendChild(el("b",null,valor));l.appendChild(el("span",null,texto));box.appendChild(l)}
    var dStock=null,pmr=C.prazoMedio(d.aberto,d.tv,d.dias),pmp=d.compras>0?C.prazoMedio(d.devo,d.compras,d.dias):0;
    if(d.temStock&&d.cmv>0){
      var mg=C.margens(d.tv,d.cmv).margem_bruta_pct;
      linha(Math.round(mg*100)+" MZN","De cada 100 MZN vendidos, ficam "+Math.round(mg*100)+" MZN depois de pagar a mercadoria.");
      dStock=C.rotacaoStockDias((d.ei+d.ef)/2,d.cmv,d.dias);
      linha(Math.round(dStock)+" dias","A mercadoria fica, em média, "+Math.round(dStock)+" dias na prateleira antes de ser vendida. Enquanto lá está, é dinheiro parado.");
    }
    if(d.aberto>0)linha(Math.round(pmr)+" dias","O que os clientes ainda devem equivale a "+Math.round(pmr)+" dias de vendas.");
    if(dStock!=null){var cic=C.cicloDeCaixa(dStock,pmr,pmp);
      linha(Math.round(cic)+" dias",cic>0?"Entre pagar a mercadoria e receber o dinheiro das vendas passam cerca de "+Math.round(cic)+" dias: é o tempo que o negócio aguenta com o seu dinheiro.":"Recebe das vendas antes de pagar aos fornecedores.")}
    else box.appendChild(el("p","nota","Escreva o stock no início e no fim do mês, acima, para ver também a margem e os dias de stock."));
    box.appendChild(el("p","fonte","Contas feitas pelo SCOF com os seus registos."));
  }

  function desenharResumo(){
    var act=activos(),mes=act.filter(function(m){return m.data.slice(0,7)===MES});
    var dias={};mes.forEach(function(m){dias[m.data]=1});var nd=Object.keys(dias).length;
    var diaMes=+HOJE.slice(8,10),pronto=nd>=7||(diaMes>=25&&nd>=3);
    document.getElementById("r-bloq").hidden=pronto||verProvisorio;
    document.getElementById("r-conteudo").hidden=!(pronto||verProvisorio);
    document.getElementById("r-prog").style.width=Math.min(100,nd/7*100)+"%";
    document.getElementById("r-dias").textContent=nd+" de 7 dias com registos este mês.";
    if(!(pronto||verProvisorio))return;
    var vend=mes.filter(function(m){return m.tipo==="venda"}),porRec=mes.filter(function(m){return m.tipo==="fiado"});
    var desp=mes.filter(function(m){return m.tipo==="despesa"});
    var custo=desp.filter(function(m){return NAO_CUSTO.indexOf(m.cat)<0}),nao=desp.filter(function(m){return NAO_CUSTO.indexOf(m.cat)>=0});
    var tv=vend.concat(porRec).reduce(function(s,m){return s+m.valor},0);
    var compras=custo.filter(function(m){return m.cat==="Compras de mercadoria"}).reduce(function(s,m){return s+m.valor},0);
    var func=custo.filter(function(m){return m.cat!=="Compras de mercadoria"}).reduce(function(s,m){return s+m.valor},0);
    var tnao=nao.reduce(function(s,m){return s+m.valor},0);
    var levant=nao.filter(function(m){return m.cat==="Levantamento do dono (uso pessoal)"}).reduce(function(s,m){return s+m.valor},0);
    var noMes=function(x){return(x||"").slice(0,7)===MES};
    var entradas=vend.reduce(function(s,m){return s+m.valor},0)+act.filter(function(m){return m.tipo==="fiado"&&m.pago&&noMes(m.dataPago)}).reduce(function(s,m){return s+m.valor},0);
    var saidas=desp.filter(function(m){return m.pag!=="Por pagar (fornecedor)"}).reduce(function(s,m){return s+m.valor},0)+act.filter(function(m){return m.pag==="Por pagar (fornecedor)"&&m.pago&&noMes(m.dataPago)}).reduce(function(s,m){return s+m.valor},0);
    var caixa=entradas-saidas;
    var aberto=act.filter(function(m){return m.tipo==="fiado"&&!m.pago}).reduce(function(s,m){return s+m.valor},0);
    var devo=act.filter(function(m){return m.pag==="Por pagar (fornecedor)"&&!m.pago}).reduce(function(s,m){return s+m.valor},0);
    var st=dados.stock[MES]||{};
    document.getElementById("s-ei").value=st.ei==null?"":st.ei;document.getElementById("s-ef").value=st.ef==null?"":st.ef;
    var temStock=st.ei!=null&&st.ef!=null,cmv=temStock?st.ei+compras-st.ef:null,res=temStock?tv-cmv-func:null;
    if(temStock)tres("tres-mes",[["Vendas (incl. por receber)",curto(tv),"bom"],["Custo das vendas + despesas",curto(cmv+func),"mau"],["Resultado do mês",curto(res),res>=0?"bom":"mau"]]);
    else tres("tres-mes",[["Vendas (incl. por receber)",curto(tv),"bom"],["Dinheiro que saiu",curto(saidas),"mau"],["Saldo de caixa do mês",curto(caixa),caixa>=0?"bom":"mau"]]);
    numerosDoMes({tv:tv,cmv:cmv,ei:st.ei,ef:st.ef,compras:compras,aberto:aberto,devo:devo,temStock:temStock,dias:Math.max(1,diaMes)});
    var agM=dados.ag.filter(function(a){return a.data.slice(0,7)===MES&&a.estado!=="marcado"}),falt=agM.filter(function(a){return a.estado==="faltou"}).length;
    var tom,tit,frase;
    if(temStock&&res<0){tom="mau";tit="O mês está a dar prejuízo";frase="Os custos passam as vendas em "+mzn(-res)+". Veja as maiores despesas abaixo."}
    else if(tv>0&&levant/tv>=0.3){tom="mau";tit="Muito dinheiro do negócio vai para casa";frase=mzn(levant)+" em levantamentos do dono, "+Math.round(levant/tv*100)+"% das vendas. Combine um valor fixo por mês para si."}
    else if(!temStock&&caixa<0&&compras>0){tom="";tit="Saiu mais dinheiro do que entrou";frase="Pode ser só reposição de stock ("+mzn(compras)+" em compras). Escreva a contagem do stock acima para saber se houve lucro ou prejuízo."}
    else if(!temStock&&caixa<0){tom="mau";tit="Saiu mais dinheiro do que entrou";frase="As saídas passam as entradas em "+mzn(-caixa)+"."}
    else if(tv>0&&aberto/tv>=0.2){tom="mau";tit="Muito dinheiro por receber de clientes";frase=mzn(aberto)+" em vendas ainda por receber, "+Math.round(aberto/tv*100)+"% das vendas do mês."}
    else if(agM.length>=3&&falt/agM.length>=0.2){tom="";tit="Clientes a faltar às marcações";frase=Math.round(falt/agM.length*100)+"% das marcações falharam. Lembretes no WhatsApp ajudam."}
    else{tom="bom";tit="O mês está equilibrado";frase="Vendas acima dos custos e valores por receber controlados. Continue a registar todos os dias."}
    var m=document.getElementById("manchete");m.textContent="";
    var c=el("div","manchete "+tom);c.appendChild(el("div","rot",verProvisorio&&!pronto?"Provisório · poucos dias":"O mais importante"));c.appendChild(el("h3",null,tit));c.appendChild(el("p",null,frase));m.appendChild(c);
    barras("b-pag",agrupar(vend.concat(porRec),"pag"),"var(--ok)");
    barras("b-cat",agrupar(custo,"cat"),"var(--perda)");
    barras("b-nao",agrupar(nao,"cat"),"var(--azul)");
    document.getElementById("bloco-ag").hidden=!(dados.perfil&&dados.perfil.agenda);
    var feitos=dados.ag.filter(function(a){return a.data.slice(0,7)===MES&&a.estado==="feito"}).length,marc=dados.ag.filter(function(a){return a.data.slice(0,7)===MES&&a.estado==="marcado"}).length;
    barras("b-ag",[["Feitas",feitos,"var(--ok)",String(feitos)],["Faltaram",falt,"var(--perda)",String(falt)],["Por fazer",marc,"var(--amarelo)",String(marc)]]);
    // obrigações e sinais
    var semF=vend.concat(porRec).filter(function(x){return!x.fact}).length,anul=dados.log.filter(function(l){return(l.quando||"").slice(0,7)===MES}).length;
    var anual=tv*12,tx=taxaISPC(anual),ob=document.getElementById("obrig");ob.textContent="";
    ob.appendChild(el("h3",null,"Obrigações e avisos"));
    ob.appendChild(el("p","nota",semF?semF+" venda(s) deste mês sem factura ou recibo. No ISPC, cada venda deve ter factura ou documento equivalente, registada e comunicada à Autoridade Tributária.":"Todas as vendas do mês têm factura ou recibo registado."));
    if(devo>0)ob.appendChild(el("p","nota","Deve "+mzn(devo)+" a fornecedores."));
    if(anul)ob.appendChild(el("p","nota",anul+" registo(s) anulado(s) este mês. Ficam no registo de alterações enviado ao SCOF."));
    ob.appendChild(el("p","nota",tx?"Se a empresa está no ISPC e vende bens: com vendas de cerca de "+mzn(anual)+" por ano, a taxa indicativa é "+(tx*100)+"% do volume de negócios (cerca de "+mzn(tv*3*tx)+" por trimestre a este ritmo). Próxima declaração e pagamento: "+proximoPrazoISPC()+".":"A este ritmo as vendas anuais passam 4 000 000 MT, o limite do ISPC: a empresa deve estar no regime geral."));
    ob.appendChild(el("p","nota","Valores indicativos (Lei 9/2025, resumo RSM de Outubro de 2026). Serviços técnicos e profissões liberais têm taxas próprias. Confirme sempre na AT."));
    // dados para a fábrica
    var L=["tipo;entidade;factura;data_emissao;data_vencimento;valor_total;valor_pago;data_pagamento;moeda"];
    function seg(t){t=limpo(t,40);return/^[=+\-@]/.test(t)?"'"+t:t}
    act.filter(function(x){return x.tipo==="fiado"||x.pag==="Por pagar (fornecedor)"}).forEach(function(x){
      var f=x.tipo==="fiado";
      L.push([f?"cliente":"fornecedor",seg(f?x.cliente:x.fornecedor),(x.nfact?seg(x.nfact):"CAD-"+x.id.slice(-6).toUpperCase()),x.data,addDias(x.data,30),
        x.valor.toFixed(2).replace(".",","),(x.pago?x.valor:0).toFixed(2).replace(".",","),x.pago?(x.dataPago||""):"","MZN"].join(";"));
    });
    document.getElementById("csv").value=L.join("\n");
    document.getElementById("log").value=["quando;accao;data_registo;tipo;valor;descricao;motivo"].concat(dados.log.map(function(l){return[l.quando.slice(0,16).replace("T"," "),l.acao,l.data,l.tipo,String(l.valor).replace(".",","),seg(l.desc),seg(l.motivo)].join(";")})).join("\n");
  }

  document.getElementById("copiar").addEventListener("click",function(){
    var t=document.getElementById("csv").value+"\n\n"+document.getElementById("log").value,b=this;
    try{navigator.clipboard.writeText(t).then(function(){b.textContent="Copiado";setTimeout(function(){b.textContent="Copiar dados"},2000)},function(){document.getElementById("csv").select()})}catch(e){document.getElementById("csv").select()}
  });

  function desenhar(){
    var p=dados.perfil;
    document.getElementById("nome-negocio").textContent=p?p.nome:"Caderno SCOF";
    document.getElementById("sub-negocio").textContent=p?"Caderno SCOF · "+p.ramo:"o caderno do negócio";
    var ag=!!(p&&p.agenda),sv=temServicos();document.getElementById("t-agenda").hidden=!ag;document.getElementById("t-servicos").hidden=!sv;
    // Stock só aparece em negócios com produtos; Negócio só com serviços ou agenda
    var g0=sugRamo(),stk=dados.prod.some(function(x){return!x.inactivo})||!!((g0.v||[]).length||(g0.u||[]).length);
    document.querySelector('#nav-baixo [data-nav=stock]').hidden=!stk;document.querySelector('#nav-baixo [data-nav=negocio]').hidden=!(ag||sv);
    if(ultNeg==="agenda"&&!ag||ultNeg==="servicos"&&!sv)ultNeg=sv?"servicos":"agenda";
    document.getElementById("sub-neg").classList.toggle("so",!(ag&&sv));
    if((!ag&&!document.getElementById("p-agenda").hidden)||(!sv&&!document.getElementById("p-servicos").hidden)){abrir(ag||sv?ultNeg:"inicio");return}
    if(!stk&&!document.getElementById("p-produtos").hidden){abrir("inicio");return}
    var temEx=dados.mov.some(function(m){return m.ex})||dados.ag.some(function(a){return a.ex})||dados.prod.some(function(p){return p.ex})||dados.serv.some(function(x){return x.ex});
    document.getElementById("limpar-ex").hidden=!temEx;
    document.getElementById("aviso-txt").innerHTML=soTeste?"<b>Modo experiência.</b> Nada fica guardado: ao fechar a página, tudo desaparece.":"<b>Protótipo.</b> Os registos marcados \"exemplo\" são inventados. O que escrever fica só neste aparelho, cifrado com o seu PIN.";
    document.getElementById("aviso-exemplo").hidden=!(soTeste||dados.mov.some(function(m){return m.ex})||dados.ag.some(function(a){return a.ex}));
    desenharTrans();desenharRapidos();desenharCaderno();desenharAgenda();desenharServicos();desenharProdutos();sugestoes();desenharResumo();desenharParteA();
  }

  function iniciar(){
    esconderNuvem();document.getElementById("boas").hidden=true;document.getElementById("pin").hidden=true;document.getElementById("app").hidden=false;
    if(N&&conta&&conta.empresa)aplicarPerfilNuvem();
    document.getElementById("sair-conta").hidden=!(N&&conta);
    document.getElementById("trancar").hidden=!chave;document.getElementById("mudar-pin").hidden=!chave;
    document.getElementById("criar-pin-ja").hidden=!soTeste;
    document.getElementById("mes-actual").textContent=new Date(HOJE+"T12:00:00").toLocaleDateString("pt-PT",{month:"long",year:"numeric"});
    document.getElementById("hoje-data").textContent=dataPT(HOJE);
    document.getElementById("m-data").value=HOJE;document.getElementById("m-data").max=HOJE;document.getElementById("a-data").value=HOJE;
    document.getElementById("ajuda").open=activos().filter(function(m){return!m.ex}).length<3;
    mudarTipo("venda");desenhar();caixasConvite();
    if(N&&conta&&chave)sincronizar();
  }
  // =====================================================================
  // NUVEM: conta de cada empresa (só quando o site tem a ligação SCOF_NUVEM)
  // Os registos ficam cifrados no aparelho com o PIN e são enviados para a conta da empresa.
  // Sem internet, ficam numa fila e seguem sozinhos quando a rede voltar.
  // =====================================================================
  function esconderNuvem(){["conta","espera"].forEach(function(x){var e=document.getElementById(x);if(e)e.hidden=true})}
  function pendente(op,ident){
    if(!N||!conta||soTeste)return;
    if(op==="stock"&&dados.pend.some(function(p){return p.op==="stock"&&p.id===ident}))return;
    dados.pend.push({op:op,id:ident});agendarSinc();
  }
  function usarChave(uid){CHAVE="caderno-scof-n-"+uid;CHAVE_T=CHAVE+"-tentativas"}
  function aplicarPerfilNuvem(){
    var e=conta.empresa,i=-1;
    RAMOS.forEach(function(r,k){if(i<0&&r[0]===e.ramo)i=k});
    if(i<0)RD.forEach(function(r,k){if(i<0&&(r.m||[]).indexOf(e.ramo)>=0)i=k});
    if(i<0)RAMOS.forEach(function(r,k){if(i<0&&r[1]===e.ramo_codigo)i=k});
    if(i<0)i=RAMOS.length-1;
    var tr=dados.perfil&&dados.perfil.ramoIdx===i?dados.perfil.trans:undefined;
    dados.perfil={nome:e.nome,ramoIdx:i,ramo:RAMOS[i][0],codigo:e.ramo_codigo,agenda:!!e.usa_agenda,criado:String(e.criado_em||HOJE).slice(0,10)};
    if(tr)dados.perfil.trans=tr;
  }

  // ---------- conversões caderno <-> base de dados ----------
  function linhaMov(m,E){return{empresa_id:E,id_local:m.id,data:m.data,tipo:m.tipo==="fiado"?"por_receber":m.tipo,valor:Math.round(m.valor*100)/100,
    descricao:String(m.desc||"Registo").slice(0,120),categoria:String(m.cat||"Outros").slice(0,60),pagamento:String(m.pag||"Dinheiro").slice(0,40),
    com_factura:!!m.fact,n_factura:m.nfact?String(m.nfact).slice(0,30):null,cliente:m.cliente||null,fornecedor:m.fornecedor||null,
    pago:m.pago==null?null:!!m.pago,data_pago:m.pago?(m.dataPago||null):null,conta_id:m.conta||null,conta_destino_id:m.contaDest||null,produto_id:m.prodUuid||null,quantidade:m.qtd||null,custo_unitario:m.custoUn==null?null:Math.round(m.custoUn*10000)/10000,prazo:m.prazo||null}}
  function mudancasMov(m){
    if(m.anulado)return{anulado:true,motivo_anulacao:String(m.anulado.motivo||"Outro motivo").slice(0,120)};
    if(m.pago==null)return null;
    return{pago:!!m.pago,data_pago:m.pago?(m.dataPago||HOJE):null};
  }
  function movDeLinha(r){return{id:r.id_local,data:r.data,tipo:r.tipo==="por_receber"?"fiado":r.tipo,valor:+r.valor,desc:r.descricao,cat:r.categoria,pag:r.pagamento,
    fact:!!r.com_factura,nfact:r.n_factura||"",cliente:r.cliente||undefined,fornecedor:r.fornecedor||undefined,pago:r.pago==null?undefined:!!r.pago,
    dataPago:r.data_pago||undefined,criado:r.criado_em,conta:r.conta_id||undefined,contaDest:r.conta_destino_id||undefined,prodUuid:r.produto_id||undefined,qtd:r.quantidade==null?undefined:+r.quantidade,custoUn:r.custo_unitario==null?undefined:+r.custo_unitario,porConfirmar:r.por_confirmar===true&&!r.anulado?true:undefined,prazo:r.prazo||undefined,anulado:r.anulado?{data:String(r.anulado_em||"").slice(0,10),motivo:r.motivo_anulacao}:undefined,nuvem:true}}
  function linhaAg(a,E){return{empresa_id:E,id_local:a.id,data:a.data,hora:a.hora,cliente:String(a.cliente).slice(0,60),telefone:a.tel||null,
    servico:String(a.serv||"Serviço").slice(0,40),valor:+a.valor||0,estado:a.estado}}
  function uuid(){if(window.crypto&&crypto.randomUUID)return crypto.randomUUID();
    var b=new Uint8Array(16);crypto.getRandomValues(b);b[6]=b[6]&15|64;b[8]=b[8]&63|128;
    var h=Array.prototype.map.call(b,function(x){return(x+256).toString(16).slice(1)}).join("");
    return h.slice(0,8)+"-"+h.slice(8,12)+"-"+h.slice(12,16)+"-"+h.slice(16,20)+"-"+h.slice(20)}
  function linhaProd(p,E){return{id:p.uuid,empresa_id:E,nome:p.nome.slice(0,80),marca:p.marca||null,variacao:p.variacao||null,unidade_base:p.base,
    finalidade:p.para==="usar"?"usar":"vender",codigo_barras:p.codigo&&p.codigo.length>=4?p.codigo:null,minimo:p.minimo==null?null:p.minimo}}
  function linhasFormas(p,E){var f=[];
    if(p.compra)f.push({empresa_id:E,produto_id:p.uuid,tipo:"compra",nome:p.compra.nome.slice(0,40),factor_para_base:p.compra.fac,preco:p.compra.preco==null?null:p.compra.preco});
    p.venda.forEach(function(v){f.push({empresa_id:E,produto_id:p.uuid,tipo:"venda",nome:v.nome.slice(0,40),factor_para_base:v.fac,preco:v.preco})});
    return f}
  function prodDeLinha(r,formas){var c=null,v=[];
    formas.forEach(function(f){if(f.produto_id!==r.id||f.activo===false)return;var x={nome:f.nome,fac:+f.factor_para_base,preco:f.preco==null?null:+f.preco};
      if(f.tipo==="compra"){if(!c)c=x}else v.push(x)});
    return{id:"p-"+r.id,uuid:r.id,para:r.finalidade==="usar"?"usar":"vender",nome:r.nome,marca:r.marca||"",variacao:r.variacao||"",base:r.unidade_base,compra:c,venda:v,stock:null,
      minimo:r.minimo==null?null:+r.minimo,codigo:r.codigo_barras||"",inactivo:r.activo===false,criado:r.criado_em,nuvem:true}}
  function linhaServ(x,E){return{id:x.uuid,empresa_id:E,nome:x.nome.slice(0,50),preco:Math.round(x.preco*100)/100}}
  function servDeLinha(r){return{id:"s-"+r.id,uuid:r.id,nome:r.nome,preco:+r.preco,inactivo:r.activo===false,criado:r.criado_em,nuvem:true}}
  function agDeLinha(r){return{id:r.id_local,data:r.data,hora:String(r.hora).slice(0,5),cliente:r.cliente,tel:r.telefone||"",serv:r.servico,valor:+r.valor,estado:r.estado,nuvem:true}}

  function juntar(s){
    var esperam={};dados.pend.forEach(function(p){esperam[p.id]=1});
    function fundir(locais,remotos,conv){
      var porId={},ordem=[];
      locais.forEach(function(x){if(x.ex)return;porId[x.id]=x;ordem.push(x.id)});
      remotos.forEach(function(r){var x=conv(r);if(esperam[x.id]&&porId[x.id])return;if(!porId[x.id])ordem.push(x.id);porId[x.id]=x});
      return ordem.map(function(k){return porId[k]});
    }
    dados.mov=fundir(dados.mov,s.mov,movDeLinha);
    dados.ag=fundir(dados.ag,s.ag,agDeLinha);
    // produtos: a conta manda no nome, nas formas e nos preços; a contagem (stock) fica a do aparelho
    if(s.prod){var porU={};dados.prod.forEach(function(p){if(p.uuid)porU[p.uuid]=p});
      s.prod.forEach(function(r){var x=prodDeLinha(r,s.formas||[]),l=porU[r.id];
        if(l){if(esperam[l.id])return;x.id=l.id;x.stock=l.stock;Object.keys(x).forEach(function(k){l[k]=x[k]})}
        else dados.prod.push(x)})}
    if(s.serv){var porS={};dados.serv.forEach(function(x){if(x.uuid)porS[x.uuid]=x});
      s.serv.forEach(function(r){var x=servDeLinha(r),l=porS[r.id];
        if(l){if(esperam[l.id])return;x.id=l.id;Object.keys(x).forEach(function(k){l[k]=x[k]})}
        else dados.serv.push(x)})}
    s.stock.forEach(function(r){if(esperam[r.mes])return;dados.stock[r.mes]={ei:r.ei==null?null:+r.ei,ef:r.ef==null?null:+r.ef}});
  }

  // ---------- envio ----------
  var sincAtiva=false,sincTimer=null,ultimaSinc=null,estadoSinc="";
  function agendarSinc(){clearTimeout(sincTimer);sincTimer=setTimeout(sincronizar,600)}
  function semRede(e){return!navigator.onLine||/fetch|network|load failed|internet/i.test(String(e&&e.message||e))}
  function mostrarSinc(estado,e){
    estadoSinc=estado;var s=document.getElementById("sinc");if(!s)return;
    if(!(N&&conta)){s.hidden=true;return}
    s.hidden=false;s.textContent="";var n=dados.pend.length,rec=dados.recusados.length;
    s.className="sinc "+(estado==="ok"&&!n?"ok":estado==="a enviar"?"":"aviso");
    var t=estado==="a enviar"?"A guardar na sua conta...":
      estado==="ok"?(n?n+" registo(s) por enviar.":"✓ Guardado na sua conta SCOF"+(ultimaSinc?" às "+ultimaSinc:"")+"."):
      estado==="offline"?"Sem internet: "+n+" registo(s) por enviar. Seguem sozinhos quando a rede voltar.":
      "Não foi possível guardar na conta: "+N.erroPT(e);
    s.appendChild(document.createTextNode(t));
    if(estado!=="a enviar"){var b=el("button",null,"Tentar agora");b.type="button";b.addEventListener("click",function(){sincronizar()});if(n||estado!=="ok")s.appendChild(b)}
    if(rec){s.appendChild(document.createTextNode(" "+rec+" registo(s) não foram aceites: "+dados.recusados[rec-1].erro))}
  }
  function sincronizar(){
    if(!N||!conta||!conta.empresa||!chave||soTeste)return Promise.resolve();
    if(sincAtiva){agendarSinc();return Promise.resolve()}
    sincAtiva=true;mostrarSinc("a enviar");
    var E=conta.empresa.id;
    function procurar(lista,ident){for(var i=0;i<lista.length;i++)if(lista[i].id===ident)return lista[i];return null}
    function proximo(){
      var p=dados.pend[0];if(!p)return Promise.resolve();
      var t;
      if(p.op==="mov+"||p.op==="mov~"){
        var m=procurar(dados.mov,p.id);
        if(!m||m.ex)t=Promise.resolve();
        else if(p.op==="mov+")t=N.inserir("movimentos",linhaMov(m,E));
        else{var mud=mudancasMov(m);t=mud?N.actualizar("movimentos",E,m.id,mud):Promise.resolve()}
      }else if(p.op==="ag+"||p.op==="ag~"){
        var a=procurar(dados.ag,p.id);
        if(!a||a.ex)t=Promise.resolve();
        else t=p.op==="ag+"?N.inserir("agenda",linhaAg(a,E)):N.actualizar("agenda",E,a.id,{estado:a.estado});
      }else if(p.op==="prod+"){
        var pr=procurar(dados.prod,p.id);
        if(!pr||pr.ex)t=Promise.resolve();
        else{if(!pr.uuid){pr.uuid=uuid();guardar()}
          t=N.inserir("produtos",linhaProd(pr,E)).then(function(){
            return linhasFormas(pr,E).reduce(function(c,f){return c.then(function(){return N.inserir("produto_formas",f)})},Promise.resolve())
          }).then(function(){pr.nuvem=true})}
      }else if(p.op==="serv+"){
        var sv=procurar(dados.serv,p.id);
        if(!sv||sv.ex)t=Promise.resolve();
        else{if(!sv.uuid){sv.uuid=uuid();guardar()}
          t=N.inserir("servicos",linhaServ(sv,E)).then(function(){sv.nuvem=true})}
      }else if(p.op==="stock"){
        var st=dados.stock[p.id]||{};t=N.gravarStock(E,p.id,st.ei==null?null:st.ei,st.ef==null?null:st.ef);
      }else t=Promise.resolve();
      return t.then(function(){dados.pend.shift();return proximo()},function(e){
        if(semRede(e))throw e;
        // recusado pelas regras da base de dados: guarda o motivo e segue com os outros
        dados.recusados.push({op:p.op,id:p.id,erro:N.erroPT(e),quando:new Date().toISOString()});dados.pend.shift();return proximo();
      });
    }
    return proximo().then(function(){return N.puxar(E)}).then(function(s){
      juntar(s);ultimaSinc=new Date().toLocaleTimeString("pt-PT",{hour:"2-digit",minute:"2-digit"});
      return guardar();
    }).then(function(){return carregarParteA()}).then(function(){sincAtiva=false;desenhar();mostrarSinc("ok");caixasConvite()},function(e){
      sincAtiva=false;guardar();mostrarSinc(semRede(e)?"offline":"erro",e);
    });
  }
  if(N){
    window.addEventListener("online",function(){if(conta&&chave)sincronizar()});
    setInterval(function(){if(conta&&chave&&!sincAtiva&&dados.pend.length)sincronizar()},60000);
  }

  // ---------- Parte A: abertura do ano, dinheiro de cada sítio e stock automático ----------
  var OPC={},PAG_CONTA={"Dinheiro":"caixa","M-Pesa":"mpesa","e-Mola":"emola","mKesh":"mkesh","POS / cartão":"banco","Transferência bancária":"banco","Cheque":"banco"};
  var NOME_TIPO={caixa:"Caixa",mpesa:"M-Pesa",emola:"e-Mola",mkesh:"mKesh",banco:"Banco",outra:"Outra"};
  function contasAct(){return(dados.contas||[]).filter(function(c){return c.activa!==false})}
  function contaDePag(pag){var t=PAG_CONTA[pag];if(!t)return null;return contasAct().filter(function(c){return c.tipo===t})[0]||null}
  function abertaOk(){var a=dados.abertura;return!!(a&&a.confirmada)}
  function depoisAbertura(m){var a=dados.abertura;return a&&m.data>=a.data}
  function custoBase(p){return p.compra&&p.compra.preco!=null&&p.compra.fac?p.compra.preco/p.compra.fac:null}
  // stock e custo médio de um produto, desde a abertura confirmada
  // cada saída (venda, por receber, perda) conta unidade a unidade, mesmo que a embalagem tenha 1000
  // o stock nasce dos registos: entra com a compra (− Despesa), sai com a venda, o por receber e a perda.
  // sem ponto de partida nem compra registada, o stock é 0: quem não registou a entrada não pode registar a saída.
  function contaStock(p){var a=dados.abertura,ok=abertaOk(),ini=ok&&p.uuid&&a.stock[p.uuid];
    var fifo=metodoCusto()==="fifo",q=ini?+ini.q:0,c=ini?+ini.c:(custoBase(p)||0),lotes=q>0?[{q:q,c:c}]:[],cmv=0;
    if(!p.uuid)return{q:0,c:c,valor:0,cmv:0};
    activos().filter(function(m){return m.prodUuid===p.uuid&&(!ok||depoisAbertura(m))}).sort(function(x,y){return x.data.localeCompare(y.data)||String(x.criado).localeCompare(String(y.criado))}).forEach(function(m){
      if(m.tipo==="despesa"||m.tipo==="compra"){var cu=m.custoUn!=null?m.custoUn:c;c=q+m.qtd>0?(q*c+m.qtd*cu)/(q+m.qtd):cu;q+=m.qtd;lotes.push({q:m.qtd,c:cu})}
      else if(m.tipo==="venda"||m.tipo==="fiado"||m.tipo==="perda"){var r=m.qtd;q-=m.qtd;
        if(!fifo){cmv+=r*c;return}
        while(r>1e-9&&lotes.length){var l=lotes[0],t=Math.min(l.q,r);cmv+=t*l.c;l.q-=t;r-=t;if(l.q<=1e-9)lotes.shift()}
        if(r>1e-9)cmv+=r*c}});
    var val=fifo?lotes.reduce(function(s,l){return s+l.q*l.c},0):q*c;
    return{q:Math.round(q*1000)/1000,c:q>0?val/q:c,valor:Math.max(0,val),cmv:cmv}}
  function stockDe(p){var r=contaStock(p);return r?r.q:null}
  // saldo de cada sítio, desde a abertura confirmada
  function saldos(){var a=dados.abertura,s={};if(!abertaOk())return null;
    contasAct().forEach(function(c){s[c.id]=+(a.saldos[c.id]||0)});
    var caixa=(contasAct().filter(function(c){return c.tipo==="caixa"})[0]||{}).id;
    function mexe(id,v){if(id&&s.hasOwnProperty(id))s[id]+=v}
    activos().forEach(function(m){if(!depoisAbertura(m))return;var c=m.conta||(contaDePag(m.pag)||{}).id;
      if(m.tipo==="venda")mexe(c,m.valor);
      else if(m.tipo==="despesa"&&m.pag!=="Por pagar (fornecedor)")mexe(c,-m.valor);
      else if(m.tipo==="despesa"&&m.pago&&m.dataPago>=a.data)mexe(m.contaPago||caixa,-m.valor);
      else if(m.tipo==="fiado"&&m.pago&&m.dataPago>=a.data)mexe(m.contaPago||caixa,m.valor);
      else if(m.tipo==="transferencia"){mexe(m.conta,-m.valor);mexe(m.contaDest,m.valor)}});
    return s}
  function nomeConta(id){var c=contasAct().filter(function(x){return x.id===id})[0];return c?c.nome:"?"}
  // o que vai com cada registo: conta, produto, quantidade e custo
  function extraRegisto(t,pag){var x={},c=contaDePag(pag),o=rapidoSel&&OPC[rapidoSel];
    if(c&&pag!=="Por pagar (fornecedor)")x.conta=c.id;
    if(o&&o.prod&&(t==="venda"||t==="fiado"||t==="despesa")){var q=num(document.getElementById("m-qtd").value)||1;
      if(!o.prod.uuid){o.prod.uuid=uuid()}
      x.prodUuid=o.prod.uuid;x.qtd=Math.round(q*o.fac*1000)/1000;
      if(t==="despesa"){var v=parseFloat(document.getElementById("m-valor").value);x.custoUn=v>0&&x.qtd?v/x.qtd:custoBase(o.prod)}
      else{var cs=contaStock(o.prod);x.custoUn=cs?cs.c:custoBase(o.prod)}}
    return x}
  function aoEscolherRapido(){var o=rapidoSel&&OPC[rapidoSel],l=document.getElementById("l-qtd");
    if(!o||!o.prod){l.hidden=true;document.getElementById("m-qtd").value="1";verificarRegisto();return}
    l.hidden=false;document.getElementById("m-qtd-t").textContent="Quantos ("+(o.forma||"unidade").toLowerCase()+")";
    var q=document.getElementById("m-qtd");if(!(num(q.value)>0))q.value="1";
    if(o.preco!=null)document.getElementById("m-valor").value=Math.round(num(q.value)*o.preco*100)/100;verificarRegisto()}
  document.getElementById("m-qtd").addEventListener("input",function(){var o=rapidoSel&&OPC[rapidoSel],q=num(this.value);
    if(o&&o.preco!=null&&q!=null)document.getElementById("m-valor").value=Math.round(q*o.preco*100)/100;verificarRegisto()});
  ["m-valor","m-pag"].forEach(function(k){document.getElementById(k).addEventListener("input",verificarRegisto);document.getElementById(k).addEventListener("change",verificarRegisto)});
  // avisos ao vivo e recusa do que não existe
  function verificarRegisto(){var d=document.getElementById("m-dica");if(!d)return null;var err=null,txt="",cls="",irCompra=null;
    var o=rapidoSel&&OPC[rapidoSel],v=parseFloat(document.getElementById("m-valor").value),pag=tipo==="fiado"?"Por receber":document.getElementById("m-pag").value;
    if(o&&o.prod&&(tipo==="venda"||tipo==="fiado")){var cs=contaStock(o.prod),q=(num(document.getElementById("m-qtd").value)||0)*o.fac;
      if(cs){if(q>cs.q+1e-9){err=cs.q>0?"Só há "+qtdTxt(cs.q,o.prod.base)+" de "+o.prod.nome+" no stock. Se chegou mercadoria, registe primeiro a compra.":"Não há "+o.prod.nome+" no stock do Caderno. Registe primeiro a compra: o que entra é o que se pode vender.";irCompra=o.prod}
        else{var e1=emEmb(cs.q,o.prod),e2=emEmb(cs.q-q,o.prod);txt="Há "+qtdTxt(cs.q,o.prod.base)+(e1?" ("+e1+")":"")+" em stock; depois desta venda ficam "+qtdTxt(cs.q-q,o.prod.base)+(e2?" ("+e2+")":"")+".";
          if(v>0&&q>0&&v<cs.c*q){txt+=" Atenção: vende abaixo do custo ("+mzn(cs.c*q)+").";cls="mau"}}}}
    if(!err&&tipo==="despesa"&&pag!=="Por pagar (fornecedor)"&&v>0){var s=saldos(),c=contaDePag(pag);
      if(s&&c){if(v>s[c.id]+1e-9){var outras=contasAct().filter(function(k){return k.id!==c.id&&s[k.id]>=v});
          err="Em "+c.nome+" só há "+mzn(s[c.id])+". Para "+mzn(v)+", faltam "+mzn(v-s[c.id])+" em "+c.nome+"."+(outras.length?" Pode pagar de: "+outras.map(function(k){return k.nome+" ("+mzn(s[k.id])+")"}).join(", ")+".":" Passe dinheiro de outro sítio primeiro, ou marque como por pagar.")}
        else if(!txt)txt="Disponível em "+c.nome+": "+mzn(s[c.id])+". Depois fica com "+mzn(s[c.id]-v)+"."}}
    d.hidden=!(err||txt);d.textContent=err||txt;d.className="dica-reg"+(err?" mau":cls?" "+cls:"");
    // atalho: registar a compra desse produto
    if(irCompra){var b=el("button","btn claro","Registar a compra de "+irCompra.nome);b.type="button";var pn=irCompra.nome;d.appendChild(document.createTextNode(" "));d.appendChild(b);
      b.addEventListener("click",function(){var x=document.querySelector('.registar [data-tipo=despesa]');if(x)x.click();
        var c=[].filter.call(document.querySelectorAll("#rapidos-b button"),function(k){return k.textContent.indexOf(pn)===0})[0];if(c){c.click();document.getElementById("m-qtd").focus()}})}
    return err}
  document.getElementById("f-mov").addEventListener("submit",function(e){var err=verificarRegisto();
    if(err){e.preventDefault();e.stopImmediatePropagation();var er=document.getElementById("m-erro");er.textContent=err;er.hidden=false}},true);
  // perda de stock
  function caixaPerda(li,p){if(li.querySelector(".perda-box"))return;var cs=contaStock(p);if(!cs)return;
    var box=el("div","anular perda-box");box.appendChild(el("b",null,"Perda de "+p.nome+" (há "+qtdTxt(cs.q,p.base)+")"));
    var lq=el("label",null,"Quantos ("+BASE[p.base][1]+")"),iq=el("input");iq.type="number";iq.inputMode="decimal";iq.min="0";iq.step="any";iq.value="1";lq.appendChild(iq);box.appendChild(lq);
    var lm=el("label",null,"Motivo"),sm=el("select");["Estragado","Fora de validade","Partido","Desapareceu","Consumo da casa"].forEach(function(x){sm.appendChild(el("option",null,x))});lm.appendChild(sm);box.appendChild(lm);
    var er=el("p","erro");er.hidden=true;box.appendChild(er);
    var ok=el("button","btn","Registar perda");ok.type="button";var no=el("button","link","Cancelar");no.type="button";
    ok.addEventListener("click",function(){var q=num(iq.value);if(!(q>0)){er.textContent="Escreva a quantidade.";er.hidden=false;return}
      if(q>cs.q+1e-9){er.textContent="Só há "+qtdTxt(cs.q,p.base)+".";er.hidden=false;return}
      var val=Math.max(0.01,Math.round(q*cs.c*100)/100);
      var m={id:id(),data:HOJE,tipo:"perda",valor:val,desc:"Perda: "+p.nome,cat:sm.value,pag:"Sem dinheiro",prodUuid:p.uuid,qtd:q,custoUn:cs.c,criado:new Date().toISOString()};
      dados.mov.push(m);pendente("mov+",m.id);guardar();desenhar()});
    no.addEventListener("click",function(){box.remove()});
    var ac=el("div","acoes");ac.appendChild(ok);ac.appendChild(no);box.appendChild(ac);li.appendChild(box);iq.focus()}
  // carregar da nuvem
  function carregarParteA(){if(!N||!conta||!conta.empresa)return Promise.resolve();var E=conta.empresa.id,sb=N.sb;
    sb.from("taxas").select("*").then(function(r){if(!r.error&&r.data&&r.data.length){dados.taxas=r.data;guardar()}},function(){});
    return sb.from("contas_dinheiro").select("*").eq("empresa_id",E).then(function(r){if(r.error)throw r.error;
      dados.contas=r.data.map(function(c){return{id:c.id,tipo:c.tipo,nome:c.nome,activa:c.activa,titular:c.titular||"particular"}});
      return sb.from("aberturas").select("*").eq("empresa_id",E).order("ano",{ascending:false}).limit(1)}).then(function(r){if(r.error)throw r.error;
      var a=r.data[0];if(!a){if(!(dados.abertura&&!dados.abertura.id))dados.abertura=null;return null}
      var ab={id:a.id,ano:a.ano,data:a.data,confirmada:!!a.confirmada_em,saldos:{},stock:{}};
      return Promise.all([sb.from("abertura_saldos").select("*").eq("abertura_id",a.id),sb.from("abertura_stock").select("*").eq("abertura_id",a.id)]).then(function(rr){
        if(rr[0].error)throw rr[0].error;if(rr[1].error)throw rr[1].error;
        rr[0].data.forEach(function(x){ab.saldos[x.conta_id]=+x.valor});rr[1].data.forEach(function(x){ab.stock[x.produto_id]={q:+x.quantidade,c:+x.custo_unitario}});
        dados.abertura=ab;return juntarStockNovos()})}).catch(function(e){if(window.console)console.warn("Parte A",e)})}
  // produto criado depois do ponto de partida: o "quanto tem hoje" passa a ser o seu ponto de partida (uma vez, antes de qualquer registo)
  function juntarStockNovos(){var a=dados.abertura;if(!a||!a.confirmada||!N||!conta||!conta.empresa)return Promise.resolve();var E=conta.empresa.id,sb=N.sb,c=Promise.resolve();
    dados.prod.forEach(function(p){if(p.inactivo||p.ex||!p.uuid||p.stock==null||a.stock[p.uuid])return;if(activos().some(function(m){return m.prodUuid===p.uuid}))return;
      var cu=custoBase(p)||0;c=c.then(function(){return sb.from("abertura_stock").insert({empresa_id:E,abertura_id:a.id,produto_id:p.uuid,quantidade:p.stock,custo_unitario:cu})}).then(function(r){if(r&&r.error)throw r.error;a.stock[p.uuid]={q:+p.stock,c:cu}})});
    return c.catch(function(e){if(window.console)console.warn("stock novo",e)})}
  // abertura: cartão, formulário e gravação
  function anoAbertura(){var d=new Date(HOJE+"T12:00");return d.getMonth()===11?d.getFullYear()+1:d.getFullYear()}
  function desenharParteA(){var cc=document.getElementById("ab-cartao"),dc=document.getElementById("din-cartao");if(!cc)return;
    var on=!!(N&&conta&&conta.empresa&&!soTeste),a=dados.abertura,ano=anoAbertura();
    cc.hidden=!on||abertaOk()||!document.getElementById("f-abertura").hidden;
    if(!cc.hidden){document.getElementById("ab-ct").textContent=a&&!a.confirmada?"Ponto de partida por confirmar":"Ponto de partida";
      document.getElementById("ab-cp").textContent=a&&!a.confirmada?"Já está preenchido com o que nos contou na conversa. Confira o dinheiro e o stock e confirme.":"Diga ao Caderno o que o negócio tem hoje: o dinheiro de cada sítio e o stock de cada produto. Faz-se uma vez.";
      document.getElementById("ab-abrir").textContent=a&&!a.confirmada?"Ver e confirmar":"Começar"}
    var s=saldos();dc.hidden=!on||!s;document.getElementById("din-sem").hidden=!on||!!s;desenharInicio(s);desenharDividas();if(!s)return;
    var l=document.getElementById("din-lista");l.textContent="";var tot=0;
    contasAct().forEach(function(c){tot+=s[c.id];var r=el("div","din-l");r.appendChild(el("span",null,c.nome));r.appendChild(el("b",s[c.id]<0?"mau":null,mzn(s[c.id])));l.appendChild(r)});
    var t=el("div","din-tot");t.appendChild(el("span",null,"Total"));t.appendChild(el("b",null,mzn(tot)));l.appendChild(t);
    if(Object.keys(s).some(function(k){return s[k]<0}))l.appendChild(el("p","nota","Um saldo negativo quer dizer que falta registar alguma entrada ou um passar dinheiro."))}
  function desenharInicio(s){var hr=new Date().getHours();document.getElementById("ini-t").textContent=hr<12?"Bom dia":hr<18?"Boa tarde":"Boa noite";
    document.getElementById("ini-data").textContent=dataPT(HOJE);
    var id0=document.getElementById("ini-din");id0.hidden=!s;
    if(s){var tot=0;contasAct().forEach(function(c){tot+=s[c.id]});document.getElementById("ini-total").textContent=mzn(tot);
      document.getElementById("ini-onde").textContent=contasAct().map(function(c){return c.nome+" "+mzn(s[c.id])}).join(" · ")}
    var al=[],act=activos();
    // stock: um aviso por produto a acabar; os que estão a zero juntam-se num só
    var zero=[];dados.prod.filter(function(p){return!p.inactivo&&!p.ex&&p.para!=="usar"}).forEach(function(p){var q=stockDe(p);if(q==null)q=p.stock;if(q!=null&&q<=0){zero.push(p.nome);return}if(p.minimo!=null&&q!=null&&q<=p.minimo)al.push(["","Encomendar "+p.nome+": só restam "+qtdTxt(q,p.base)+".","produtos"])});
    if(zero.length)al.push(["",zero.length===1?zero[0]+" está a zero no stock: registe a compra quando chegar.":zero.length+" produtos estão a zero no stock: registe a compra quando chegarem.","produtos"]);
    act.filter(function(m){return m.tipo==="fiado"&&!m.pago}).forEach(function(m){var q=m.cliente||"Um cliente",tp=textoPrazo(m.prazo);
      if(tp){if(tp[0]==="v")al.push(["mau",q+" passou do prazo: deve "+mzn(m.valor)+" ("+tp[1].toLowerCase()+").","dinheiro"]);else if(tp[1]==="Vence hoje")al.push(["",q+" paga hoje "+mzn(m.valor)+".","dinheiro"]);else if(tp[1]==="Vence amanhã")al.push(["",q+" paga amanhã "+mzn(m.valor)+".","dinheiro"]);return}
      var d=Math.round((new Date(HOJE+"T12:00")-new Date(m.data+"T12:00"))/864e5);if(d>=7)al.push(["mau",q+" deve "+mzn(m.valor)+" há "+d+" dias, sem prazo combinado.","dinheiro"])});
    var pp=act.filter(function(m){return m.pag==="Por pagar (fornecedor)"&&!m.pago});
    pp.forEach(function(m){var tp=textoPrazo(m.prazo);if(!tp)return;var n=Math.round((new Date(m.prazo+"T12:00")-new Date(HOJE+"T12:00"))/864e5);if(n<=3)al.push([n<0?"mau":"","Pagar "+mzn(m.valor)+" a "+(m.fornecedor||"um fornecedor")+": "+tp[1].toLowerCase().replace(/ · .*/,"")+".","dinheiro"])});
    if(pp.length)al.push(["","Tem "+mzn(pp.reduce(function(a,m){return a+m.valor},0))+" por pagar a fornecedores.","dinheiro"]);
    if(s&&contasAct().some(function(c){return s[c.id]<0}))al.push(["mau","Há um saldo negativo: falta registar alguma entrada ou um passar dinheiro.","dinheiro"]);
    if(!act.some(function(m){return m.data===HOJE}))al.push(["","Ainda não registou nada hoje.","hoje"]);
    var box=document.getElementById("ini-alertas");box.textContent="";
    if(!al.length){box.appendChild(el("div","ini-al ok","Está tudo em ordem."))}
    al.forEach(function(x){var b=el("button","ini-al "+x[0]);b.type="button";b.appendChild(el("span",null,x[1]));b.appendChild(el("span","seta","Ver"));b.addEventListener("click",function(){abrir(x[2])});box.appendChild(b)});
    var pt=document.getElementById("nav-alertas"),n=al.length;pt.hidden=!n;pt.textContent=n;pt.setAttribute("aria-label",n+(n===1?" alerta":" alertas"))}
  function desenharDividas(){var act=activos();
    function lista(id,arr,vazio,rot){var b=document.getElementById(id);b.textContent="";if(!arr.length){b.appendChild(el("p","nota",vazio));return}
      arr.sort(function(a,c){return(a.prazo||"9999")===(c.prazo||"9999")?a.data.localeCompare(c.data):(a.prazo||"9999").localeCompare(c.prazo||"9999")}).forEach(function(m){var r=el("div","dv-l"),a=el("span",null,(m.cliente||m.fornecedor||m.desc)+" · "+mzn(m.valor));
        var d=Math.round((new Date(HOJE+"T12:00")-new Date(m.data+"T12:00"))/864e5);a.appendChild(el("small",null,"Desde "+dataPT(m.data)+(d>0?" · há "+d+(d===1?" dia":" dias"):"")));
        var tp=textoPrazo(m.prazo);if(tp)a.appendChild(el("span","pz "+tp[0],tp[1]));r.appendChild(a);
        var bt=el("button","btn claro",rot);bt.type="button";bt.setAttribute("aria-label",rot+": "+(m.cliente||m.fornecedor||m.desc));bt.addEventListener("click",function(){m.pago=true;m.dataPago=HOJE;pendente("mov~",m.id);guardar();desenhar()});r.appendChild(bt);b.appendChild(r)})}
    lista("lista-receber",act.filter(function(m){return m.tipo==="fiado"&&!m.pago}),"Ninguém lhe deve.","Recebi");
    lista("lista-pagar",act.filter(function(m){return m.pag==="Por pagar (fornecedor)"&&!m.pago}),"Não deve nada a fornecedores.","Paguei")}
  var abRasc=null;
  function abrirAbertura(){var a=dados.abertura,ano=anoAbertura();
    if(!contasAct().length)dados.contas=[{tipo:"caixa",nome:"Caixa"},{tipo:"mpesa",nome:"M-Pesa"},{tipo:"emola",nome:"e-Mola"}];
    abRasc={saldos:{},stock:{}};if(a&&!a.confirmada){abRasc.saldos=Object.assign({},a.saldos);abRasc.stock=JSON.parse(JSON.stringify(a.stock))}
    var ad=document.getElementById("ab-data");ad.max=HOJE;ad.value=a&&!a.confirmada?a.data:HOJE;
    document.getElementById("ab-t").textContent="Ponto de partida";
    desenharAbForm();document.getElementById("f-abertura").hidden=false;document.getElementById("ab-cartao").hidden=true;
    document.getElementById("ab-erro").hidden=true;document.getElementById("ab-ok").textContent="";document.getElementById("f-abertura").scrollIntoView({block:"start"});document.getElementById("ab-data").focus()}
  function desenharAbForm(){var bx=document.getElementById("ab-contas");bx.textContent="";
    (dados.contas||[]).forEach(function(c,i){var r=el("div","ab-linha"),l=el("label",null,c.nome);var inp=el("input");inp.type="number";inp.inputMode="decimal";inp.min="0";inp.step="0.01";inp.id="ab-c-"+i;l.setAttribute("for",inp.id);
      var k=c.id||("novo-"+i);inp.value=abRasc.saldos[k]!=null?abRasc.saldos[k]:"";inp.addEventListener("input",function(){abRasc.saldos[k]=num(inp.value);totaisAb()});
      r.appendChild(l);r.appendChild(inp);bx.appendChild(r)});
    var st=document.getElementById("ab-stock");st.textContent="";
    var ps=dados.prod.filter(function(p){return!p.inactivo&&!p.ex});
    if(!ps.length)st.appendChild(el("p","nota","Ainda não há produtos. Registe-os no separador Produtos e volte aqui."));
    else{var hd=el("div","ab-linha st");hd.appendChild(el("small",null,"Produto"));hd.appendChild(el("small",null,"Quantos"));hd.appendChild(el("small",null,"Custo de cada"));st.appendChild(hd)}
    ps.forEach(function(p,i){if(!p.uuid)p.uuid=uuid();var cur=abRasc.stock[p.uuid]||{},r=el("div","ab-linha st");
      var nm=el("label",null,p.nome+(p.marca?" "+p.marca:""));nm.appendChild(el("small",null,"em "+BASE[p.base][1]));
      var iq=el("input");iq.type="number";iq.inputMode="decimal";iq.min="0";iq.step="any";iq.id="ab-q-"+i;nm.setAttribute("for",iq.id);iq.value=cur.q!=null?cur.q:"";
      var ic=el("input");ic.type="number";ic.inputMode="decimal";ic.min="0";ic.step="0.01";ic.setAttribute("aria-label","Custo de cada "+BASE[p.base][0]+" de "+p.nome);
      var cb=custoBase(p);ic.value=cur.c!=null?Math.round(cur.c*100)/100:cb!=null?Math.round(cb*100)/100:"";
      function up(){var q=num(iq.value),c=num(ic.value);if(q==null&&iq.value==="")delete abRasc.stock[p.uuid];else abRasc.stock[p.uuid]={q:q,c:c};totaisAb()}
      iq.addEventListener("input",up);ic.addEventListener("input",up);r.appendChild(nm);r.appendChild(iq);r.appendChild(ic);st.appendChild(r)});
    totaisAb()}
  function totaisAb(){var d=0,v=0;Object.keys(abRasc.saldos).forEach(function(k){d+=abRasc.saldos[k]||0});Object.keys(abRasc.stock).forEach(function(k){var x=abRasc.stock[k];v+=(x.q||0)*(x.c||0)});
    document.getElementById("ab-total").textContent="Dinheiro: "+mzn(d)+" · Stock (a custo): "+mzn(v)+" · Total: "+mzn(d+v)}
  document.getElementById("ab-abrir").addEventListener("click",abrirAbertura);
  document.getElementById("ab-fechar").addEventListener("click",function(){document.getElementById("f-abertura").hidden=true;desenhar()});
  document.getElementById("ab-banco-b").addEventListener("click",function(){var n=limpo(document.getElementById("ab-banco-n").value,40);if(!n)return;
    if((dados.contas||[]).some(function(c){return c.nome.toLowerCase()===n.toLowerCase()}))return;
    var t=/m-?pesa/i.test(n)?"mpesa":/e-?mola/i.test(n)?"emola":/m-?kesh/i.test(n)?"mkesh":"banco";
    dados.contas.push({tipo:t,nome:n});document.getElementById("ab-banco-n").value="";desenharAbForm()});
  function gravarAbertura(confirmar){var er=document.getElementById("ab-erro"),ok=document.getElementById("ab-ok");er.hidden=true;ok.textContent="";
    if(!N||!conta||!conta.empresa)return;if(!navigator.onLine){er.textContent="O ponto de partida precisa de internet. Ligue os dados e tente outra vez.";er.hidden=false;return}
    var data=document.getElementById("ab-data").value;if(!data){er.textContent="Escolha o dia do ponto de partida.";er.hidden=false;return}
    if(data>HOJE){er.textContent="O dia do ponto de partida não pode ser no futuro: conte o dinheiro e o stock no próprio dia.";er.hidden=false;return}
    var a=dados.abertura&&!dados.abertura.confirmada?dados.abertura:null,ano=a?a.ano:anoAbertura(),E=conta.empresa.id,sb=N.sb;
    if(confirmar){var faltam=(dados.contas||[]).filter(function(c,i){var k=c.id||("novo-"+i);return abRasc.saldos[k]==null});
      if(faltam.length){er.textContent="Escreva o dinheiro de "+faltam.map(function(c){return c.nome}).join(", ")+" (0 se não tiver).";er.hidden=false;return}
      var semCusto=Object.keys(abRasc.stock).filter(function(k){var x=abRasc.stock[k];return x.q>0&&!(x.c>0)});
      if(semCusto.length){er.textContent="Há produtos com quantidade mas sem custo de cada. Escreva o custo.";er.hidden=false;return}}
    var bts=document.querySelectorAll("#f-abertura .acoes button");bts.forEach(function(b){b.disabled=true});ok.textContent="A gravar...";
    // 1. contas novas
    var cs=dados.contas||[],cadeia=Promise.resolve();
    cs.forEach(function(c,i){if(c.id)return;cadeia=cadeia.then(function(){return sb.from("contas_dinheiro").insert({empresa_id:E,tipo:c.tipo,nome:c.nome}).select("id").single()}).then(function(r){if(r.error)throw r.error;
      var k="novo-"+i;if(abRasc.saldos.hasOwnProperty(k)){abRasc.saldos[r.data.id]=abRasc.saldos[k];delete abRasc.saldos[k]}c.id=r.data.id})});
    // 2. a abertura
    cadeia=cadeia.then(function(){if(a&&a.ano===ano)return sb.from("aberturas").update({data:data}).eq("id",a.id).select("id").single();
      return sb.from("aberturas").insert({empresa_id:E,ano:ano,data:data}).select("id").single()}).then(function(r){if(r.error)throw r.error;var aid=r.data.id;
      var ls=Object.keys(abRasc.saldos).filter(function(k){return abRasc.saldos[k]!=null&&!/^novo-/.test(k)}).map(function(k){return{empresa_id:E,abertura_id:aid,conta_id:k,valor:Math.round(abRasc.saldos[k]*100)/100}});
      var lp=Object.keys(abRasc.stock).filter(function(k){var x=abRasc.stock[k];return x.q!=null&&x.c!=null}).map(function(k){var x=abRasc.stock[k];return{empresa_id:E,abertura_id:aid,produto_id:k,quantidade:x.q,custo_unitario:x.c}});
      // os produtos têm de existir na nuvem antes do stock
      return sincronizar().then(function(){return ls.length?sb.from("abertura_saldos").upsert(ls,{onConflict:"abertura_id,conta_id"}):{}})
        .then(function(r){if(r&&r.error)throw r.error;return lp.length?sb.from("abertura_stock").upsert(lp,{onConflict:"abertura_id,produto_id"}):{}})
        .then(function(r){if(r&&r.error)throw r.error;return confirmar?sb.rpc("confirmar_abertura",{p_empresa:E,p_ano:ano}):{}})})
    .then(function(r){if(r&&r.error)throw r.error;return carregarParteA()}).then(function(){guardar();
      bts.forEach(function(b){b.disabled=false});
      if(confirmar){document.getElementById("f-abertura").hidden=true;desenhar();var c=document.getElementById("din-cartao");if(c){c.scrollIntoView({block:"start"})}}
      else{ok.textContent="Guardado. Pode continuar depois.";desenhar()}})
    .catch(function(e){bts.forEach(function(b){b.disabled=false});ok.textContent="";er.textContent=N.erroPT(e);er.hidden=false})}
  document.getElementById("ab-guardar").addEventListener("click",function(){gravarAbertura(false)});
  document.getElementById("ab-confirmar").addEventListener("click",function(){var b=this;
    if(!b.dataset.conf){b.dataset.conf="1";b.textContent="Tocar outra vez: depois de confirmada, não muda";return}
    delete b.dataset.conf;b.textContent="Confirmar";gravarAbertura(true)});
  // passar dinheiro entre sítios
  // juntar outra conta depois do ponto de partida (um banco novo, outra carteira)
  var NC=[["M-Pesa","mpesa"],["e-Mola","emola"],["mKesh","mkesh"],["BCI","banco"],["Millennium bim","banco"],["Standard Bank","banco"],["Absa","banco"],["Nedbank","banco"],["Moza Banco","banco"],["FNB","banco"],["Access Bank","banco"],["Letshego","banco"]];
  function tipoNC(n){var x=NC.filter(function(c){return c[0].toLowerCase()===String(n).trim().toLowerCase()})[0];return x?x[1]:/banco|bank|bim|bci/i.test(n)?"banco":"outra"}
  function desenharNC(){var c=document.getElementById("nc-sug");c.textContent="";var ja={};(dados.contas||[]).forEach(function(x){ja[x.nome.toLowerCase()]=1});
    NC.filter(function(x){return!ja[x[0].toLowerCase()]}).forEach(function(x){var b=el("button",null,x[0]);b.type="button";b.addEventListener("click",function(){document.getElementById("nc-nome").value=x[0];document.getElementById("nc-valor").focus()});c.appendChild(b)})}
  document.getElementById("din-conta-b").addEventListener("click",function(){var f=document.getElementById("f-conta"),ab=f.hidden;f.hidden=!ab;this.setAttribute("aria-expanded",String(ab));if(ab){desenharNC();document.getElementById("nc-nome").focus()}});
  document.getElementById("f-conta").addEventListener("submit",function(e){e.preventDefault();var er=document.getElementById("nc-erro");er.hidden=true;
    function falha(t,f){er.textContent=t;er.hidden=false;if(f)document.getElementById(f).focus()}
    var nome=limpo(document.getElementById("nc-nome").value,40),v=num(document.getElementById("nc-valor").value),a=dados.abertura;if(v==null)v=0;
    if(!nome)return falha("Escreva o nome da conta ou toque numa acima.","nc-nome");
    if(v<0)return falha("O saldo de hoje não pode ser negativo.","nc-valor");
    if((dados.contas||[]).some(function(c){return c.nome.toLowerCase()===nome.toLowerCase()}))return falha("Essa conta já está no Caderno.","nc-nome");
    if(!N||!conta||!conta.empresa||!a||!a.confirmada)return falha("Primeiro confirme o ponto de partida, no Início.",null);
    if(!navigator.onLine)return falha("Juntar uma conta precisa de internet. Ligue os dados e tente outra vez.",null);
    var E=conta.empresa.id,sb=N.sb,bt=this.querySelector("button[type=submit]");bt.disabled=true;
    sb.from("contas_dinheiro").insert({empresa_id:E,tipo:tipoNC(nome),nome:nome,titular:document.getElementById("nc-empresa").checked?"empresa":"particular"}).select("id").single().then(function(r){if(r.error)throw r.error;
      return sb.from("abertura_saldos").insert({empresa_id:E,abertura_id:a.id,conta_id:r.data.id,valor:Math.round(v*100)/100})}).then(function(r){if(r&&r.error)throw r.error;return carregarParteA()})
      .then(function(){bt.disabled=false;document.getElementById("f-conta").reset();document.getElementById("f-conta").hidden=true;document.getElementById("din-conta-b").setAttribute("aria-expanded","false");desenhar()})
      .catch(function(x){bt.disabled=false;carregarParteA().then(desenhar);falha("Não foi possível juntar a conta: "+((x&&x.message)||"tente outra vez")+".",null)})});
  document.getElementById("din-passar-b").addEventListener("click",function(){var f=document.getElementById("f-passar"),ab=f.hidden;f.hidden=!ab;this.setAttribute("aria-expanded",String(ab));
    if(ab){["ps-de","ps-para"].forEach(function(i,j){var s=document.getElementById(i),sd=saldos();s.textContent="";contasAct().forEach(function(c){var o=el("option",null,c.nome+" · "+mzn(sd[c.id]));o.value=c.id;s.appendChild(o)});if(j===1&&s.options.length>1)s.selectedIndex=1});verPassar();document.getElementById("ps-valor").focus()}});
  // a taxa sai da tabela de preçários guardada na nuvem (tabela "taxas"), nunca do código: os preços mudam
  function servicoDe(c){var n=(c.nome||"").toLowerCase();if(c.tipo==="mpesa")return"M-Pesa";if(c.tipo==="emola")return"e-Mola";if(c.tipo==="mkesh")return"mKesh";
    var B=[[/bim|millennium/,"Millennium bim"],[/\bbci\b/,"BCI"],[/standard/,"Standard Bank"],[/absa/,"Absa"],[/moza/,"Moza Banco"],[/nedbank/,"Nedbank"],[/access/,"Access Bank"],[/fnb/,"FNB"],[/letshego/,"Letshego"]];
    for(var i=0;i<B.length;i++)if(B[i][0].test(n))return B[i][1];return c.nome}
  var CARTEIRA={mpesa:1,emola:1,mkesh:1};
  function sugerirTaxa(deId,paId,v){var cs=contasAct(),de=cs.filter(function(c){return c.id===deId})[0],pa=cs.filter(function(c){return c.id===paId})[0];if(!de||!pa||de===pa||!(v>0))return null;
    if(de.tipo==="caixa")return{t:0,n:"Depositar dinheiro vivo normalmente não paga taxa."};
    var sv=servicoDe(de),op=null;
    if(CARTEIRA[de.tipo])op=pa.tipo===de.tipo?"mesma_rede":CARTEIRA[pa.tipo]?"outra_carteira":pa.tipo==="banco"?"para_banco":"levantamento";
    else if(de.tipo==="banco")op=CARTEIRA[pa.tipo]?"para_carteira":pa.tipo==="banco"?(servicoDe(pa)===sv?"mesmo":"interbancaria"):"levantamento_atm";
    if(!op)return null;if(op==="mesmo")return{t:0,n:"Entre contas do mesmo banco ou da mesma carteira normalmente não há taxa."};
    var tit=de.titular==="empresa"?"empresa":"particular";
    function procura(serv){return(dados.taxas||[]).filter(function(x){return x.servico===serv&&x.operacao===op&&x.activa!==false&&(!x.titular||x.titular===tit)&&(x.de_mzn==null||v>=+x.de_mzn)&&(x.ate_mzn==null||v<=+x.ate_mzn)})[0]}
    // entre bancos: o METIX do Banco de Moçambique vem primeiro (grátis para particulares)
    var r=(op==="interbancaria"&&procura("METIX"))||procura(sv),lim="";if(r&&r.servico==="METIX")sv="METIX";
    if(r&&r.limite_dia_mzn&&v>+r.limite_dia_mzn)lim=" Atenção: o limite por dia é "+mzn(+r.limite_dia_mzn)+".";
    if(!r&&op==="mesma_rede")return{t:0,n:"Entre contas da mesma carteira normalmente não há taxa."};
    if(r&&op==="mesma_rede"&&+r.taxa_mzn>0&&/promo/i.test(r.nota||""))return{t:0,n:"Grátis enquanto durar a promoção da "+sv+" (sem ela, "+mzn(+r.taxa_mzn)+"). Fonte: "+r.fonte+". Se a mensagem mostrar uma taxa, corrija."};
    if(!r)return{t:null,n:"Ainda não temos o preçário de "+sv+" para esta operação e este valor. Escreva a taxa que aparece na mensagem ou no talão."};
    var t=+r.taxa_mzn,g="";
    if(r.gratis_por_mes>0){var mes=HOJE.slice(0,7),feitos=activos().filter(function(m){return m.tipo==="transferencia"&&m.conta===deId&&m.data.slice(0,7)===mes&&(cs.filter(function(c){return c.id===m.contaDest})[0]||{}).tipo==="caixa"}).length;
      if(feitos<r.gratis_por_mes){t=0;g=" Este é o "+(feitos+1)+".º do mês: grátis."}}
    return{t:t,n:"Taxa de "+sv+": "+mzn(t)+(r.nota?" ("+r.nota+")":"")+"."+g+lim+" Fonte: "+r.fonte+(r.data_vigor?", "+(r.confianca==="oficial"?"em vigor desde ":"consultada em ")+r.data_vigor.split("-").reverse().join("/"):"")+(r.confianca!=="oficial"?" (não é o preçário oficial: confirme na mensagem)":"")+". Se a mensagem disser outro valor, corrija."}}
  var taxaMexida=false;
  function porTaxa(){var tn=document.getElementById("ps-taxa-nota"),f=document.getElementById("ps-taxa");
    var r=sugerirTaxa(document.getElementById("ps-de").value,document.getElementById("ps-para").value,num(document.getElementById("ps-valor").value)||0);
    tn.hidden=!r;if(!r)return;tn.textContent=r.n;if(!taxaMexida)f.value=r.t==null?"":String(r.t)}
  document.getElementById("ps-taxa").addEventListener("input",function(){taxaMexida=this.value!==""});
  ["ps-de","ps-para","ps-valor"].forEach(function(i){document.getElementById(i).addEventListener("input",porTaxa);document.getElementById(i).addEventListener("change",porTaxa)});
  function verPassar(){var s=saldos(),de=document.getElementById("ps-de").value,pa=document.getElementById("ps-para").value,v=num(document.getElementById("ps-valor").value)||0,t=num(document.getElementById("ps-taxa").value)||0,d=document.getElementById("ps-dica"),err=null,txt="";
    if(!s)return null;if(de===pa)err="Escolha dois sítios diferentes.";
    else if(v>0&&v+t>s[de]+1e-9)err="Em "+nomeConta(de)+" só há "+mzn(s[de])+". Para "+mzn(v+t)+" (valor e taxa), faltam "+mzn(v+t-s[de])+".";
    else if(v>0)txt="Depois: "+nomeConta(de)+" fica com "+mzn(s[de]-v-t)+" e "+nomeConta(pa)+" com "+mzn(s[pa]+v)+".";
    d.hidden=!(err||txt);d.textContent=err||txt;d.className="dica-reg"+(err?" mau":"");return err}
  document.getElementById("din-passar-b").addEventListener("click",function(){taxaMexida=false;porTaxa();verPassar()});
  ["ps-de","ps-para","ps-valor","ps-taxa"].forEach(function(i){document.getElementById(i).addEventListener("input",verPassar);document.getElementById(i).addEventListener("change",verPassar)});
  document.getElementById("f-passar").addEventListener("submit",function(e){e.preventDefault();var er=document.getElementById("ps-erro");er.hidden=true;
    var v=num(document.getElementById("ps-valor").value),t=num(document.getElementById("ps-taxa").value)||0,de=document.getElementById("ps-de").value,pa=document.getElementById("ps-para").value;
    if(!(v>0)){er.textContent="Escreva o valor.";er.hidden=false;return}var x=verPassar();if(x){er.textContent=x;er.hidden=false;return}
    var m={id:id(),data:HOJE,tipo:"transferencia",valor:Math.round(v*100)/100,desc:"Passar de "+nomeConta(de)+" para "+nomeConta(pa),cat:"Passar dinheiro",pag:nomeConta(de).slice(0,40),conta:de,contaDest:pa,criado:new Date().toISOString()};
    dados.mov.push(m);pendente("mov+",m.id);
    if(t>0){var mt={id:id(),data:HOJE,tipo:"despesa",valor:Math.round(t*100)/100,desc:"Taxa: "+m.desc,cat:"Comissões M-Pesa, e-Mola e banco",pag:nomeConta(de).slice(0,40),conta:de,criado:new Date().toISOString()};dados.mov.push(mt);pendente("mov+",mt.id)}
    guardar();taxaMexida=false;document.getElementById("ps-taxa-nota").hidden=true;document.getElementById("ps-valor").value="";document.getElementById("ps-taxa").value="0";document.getElementById("f-passar").hidden=true;document.getElementById("din-passar-b").setAttribute("aria-expanded","false");desenhar()});

  (function(){var f=document.getElementById("f-prod");if(!f)return;
    function tamanho(nome,base){var m=String(nome||"").toLowerCase().replace(",",".").match(/(\d+(?:\.\d+)?)\s*(kg|quilos?|g|gramas?|l|litros?|ml|un|unidades?|x)?\b/);if(!m)return null;var n=parseFloat(m[1]),u=m[2]||"";
      if(base==="kg"){if(/^(kg|quilo)/.test(u))return n;if(/^(g|grama)/.test(u))return n/1000;return null}
      if(base==="litro"){if(/^(l|litro)/.test(u))return n;if(u==="ml")return n/1000;return null}
      if(base==="unidade"){if(!u||/^(un|unidade|x)/.test(u))return n;return null}return null}
    f.addEventListener("input",function(e){var t=e.target,base=(document.getElementById("pr-base")||{}).value;
      if(t.classList.contains("vf-fac")||t.id==="pr-cfac"){t.dataset.mexido="1";return}
      var alvo=t.id==="pr-cnome"?document.getElementById("pr-cfac"):t.classList.contains("vf-nome")?t.closest(".venda-f").querySelector(".vf-fac"):null;
      if(!alvo||alvo.dataset.mexido)return;var n=tamanho(t.value,base);if(n!=null&&n>0)alvo.value=n})})();

  // ---------- Caderno preparado pela equipa: confirmar registos e escolher acompanhamento ----------
  function caixasConvite(){
    var cc=document.getElementById("conf-caixa"),ac=document.getElementById("acomp-caixa");if(!cc||!ac)return;
    var pc=dados.mov.filter(function(m){return m.porConfirmar&&!m.anulado});
    cc.hidden=!(N&&conta&&pc.length);
    if(pc.length){
      var tot=pc.reduce(function(a,m){return a+(m.tipo==="despesa"?-m.valor:m.valor)},0);
      document.getElementById("conf-titulo").textContent="A equipa SCOF preparou "+pc.length+(pc.length>1?" registos":" registo")+" com o que nos mandou.";
      var ul=document.getElementById("conf-lista");ul.textContent="";
      pc.slice().sort(function(a,b){return a.data<b.data?-1:1}).forEach(function(m){
        var li=el("li",null),t=el("span",null,dataPT(m.data).replace(/ de \d{4}$/,"")+" · "+m.desc),v=el("span","v "+(m.tipo==="despesa"?"sai":"ent"),(m.tipo==="despesa"?"-":"+")+mzn(m.valor));
        li.appendChild(t);li.appendChild(v);
        if(cc.classList.contains("a-corrigir")){var b=el("button","link","Está errado");b.type="button";b.setAttribute("aria-label","Está errado: "+m.desc);
          b.addEventListener("click",function(){
            m.anulado={data:HOJE,motivo:"Corrigido pelo dono: leitura errada"};m.porConfirmar=undefined;
            dados.log.push({quando:new Date().toISOString(),acao:"anulado",id:m.id,data:m.data,tipo:m.tipo,valor:m.valor,desc:m.desc,motivo:m.anulado.motivo});
            pendente("mov~",m.id);guardar();desenhar();caixasConvite();
            document.getElementById("conf-erro").hidden=false;document.getElementById("conf-erro").textContent="Anulado. Registe o valor certo em + Venda ou − Despesa.";});
          li.appendChild(b)}
        ul.appendChild(li)});
      document.getElementById("conf-total").textContent=mzn(tot);
    }
    var e=conta&&conta.empresa;
    ac.hidden=!(N&&ultimaSinc&&e&&e.perfil&&e.perfil.convite&&!e.acompanhamento&&!pc.length);
  }
  (function(){
    var ok=document.getElementById("conf-ok"),ver=document.getElementById("conf-ver");if(!ok)return;
    ok.addEventListener("click",function(){
      if(!N||!conta)return;ok.disabled=true;var er=document.getElementById("conf-erro");er.hidden=true;
      N.sb.rpc("confirmar_registos",{p_empresa:conta.empresa.id}).then(function(r){if(r.error)throw r.error;
        dados.mov.forEach(function(m){if(m.porConfirmar)m.porConfirmar=undefined});guardar();desenhar();ok.disabled=false;caixasConvite();
      }).catch(function(e){ok.disabled=false;er.hidden=false;er.textContent=N.erroPT(e)});
    });
    ver.addEventListener("click",function(){var cc=document.getElementById("conf-caixa");cc.classList.toggle("a-corrigir");
      ver.textContent=cc.classList.contains("a-corrigir")?"Terminar correcção":"Ver e corrigir";caixasConvite()});
    [].forEach.call(document.querySelectorAll("#acomp-caixa [data-canal]"),function(b){b.addEventListener("click",function(){
      if(!N||!conta)return;var canal=b.getAttribute("data-canal"),er=document.getElementById("acomp-erro");er.hidden=true;
      N.sb.rpc("escolher_acompanhamento",{p_empresa:conta.empresa.id,p_canal:canal}).then(function(r){if(r.error)throw r.error;
        conta.empresa.acompanhamento=canal;var m=document.getElementById("acomp-feito");m.hidden=false;
        m.textContent=canal==="nenhum"?"Anotado: sem acompanhamento. Se mudar de ideia, fale connosco.":"Anotado. A primeira mensagem chega daqui a 2 dias.";
        document.getElementById("acomp-ops").hidden=true;
      }).catch(function(e){er.hidden=false;er.textContent=N.erroPT(e)})})});
  })();

  // ---------- ecrãs da conta ----------
  function erroContaPT(e){
    var m=String((e&&(e.message||e.msg))||e||""),c=String((e&&(e.code||e.error_code))||"");
    if(/otp_expired|token has expired or is invalid|invalid.*otp/i.test(m+" "+c))return "O código está errado ou já expirou. Confira o último email do SCOF ou peça um código novo.";
    if(/bad_jwt|malformed/i.test(m+" "+c))return "A ligação à sua conta foi recusada neste aparelho. Saia da conta e tente outra vez; se continuar, fale connosco pelo WhatsApp.";
    if(/same_password|should be different/i.test(m+" "+c))return "A palavra-passe nova tem de ser diferente da antiga.";
    return N.erroPT(e);
  }
  var modoConta="entrar",negocioConvite="",CONVITE=((location.search||"").match(/[?&]activar=([A-Za-z0-9]{4}-[A-Za-z0-9]{4})/)||[])[1];if(CONVITE)CONVITE=CONVITE.toUpperCase();
  var bG=document.getElementById("c-google");if(bG)bG.addEventListener("click",function(){
    if(!N||!N.entrarGoogle)return;bG.disabled=true;erroConta("A abrir a Google...");
    N.entrarGoogle().catch(function(e){bG.disabled=false;erroConta(N.erroPT?N.erroPT(e):"Não foi possível entrar com a Google.")})});
  function mostrarConta(modo,nota){
    modoConta=modo;["boas","pin","app","espera"].forEach(function(x){document.getElementById(x).hidden=true});
    document.getElementById("conta").hidden=false;document.getElementById("trancar").hidden=true;
    var act=modo==="act-email"||modo==="act-codigo";
    var tit={entrar:"Entrar no Caderno",recuperar:"Recuperar a palavra-passe",codigo:"Escreva o código do email",nova:"Escolha uma palavra-passe nova","act-email":"Activar o seu Caderno","act-codigo":"Escreva o código do email"}[modo];
    document.getElementById("conta-titulo").textContent=tit;
    document.getElementById("conta-nota").textContent=nota||(modo==="entrar"?"Use o email e a palavra-passe que criou ao fazer o pedido na montra.":
      modo==="recuperar"?"Escreva o email da sua conta. Enviamos um código de 6 números para escolher uma palavra-passe nova.":
      modo==="codigo"?"Abra o email do SCOF (veja também o spam), escreva o código e escolha a palavra-passe nova: pelo menos 8 caracteres, com letras e números.":
      modo==="act-email"?"O Caderno de "+(negocioConvite||"o seu negócio")+" já está preparado. Primeiro, confirme o seu email: tem de ser o que deu ao atendente.":
      modo==="act-codigo"?"Mandámos um código para o seu email (veja também o spam). Escreva-o e crie a sua palavra-passe: pelo menos 8 caracteres, com letras e números.":
      "Pelo menos 8 caracteres, com letras e números.");
    document.getElementById("c-email-l").hidden=modo==="nova";
    var novaSenha=modo==="nova"||modo==="codigo"||modo==="act-codigo";
    document.getElementById("c-codigo-l").hidden=modo!=="codigo"&&modo!=="act-codigo";
    document.getElementById("c-senha-l").hidden=modo==="recuperar"||modo==="act-email";
    document.getElementById("c-senha2-l").hidden=!novaSenha;
    document.getElementById("c-senha-txt").textContent=act?"Crie a sua palavra-passe":novaSenha?"Palavra-passe nova":"Palavra-passe";
    document.getElementById("c-senha").autocomplete=novaSenha?"new-password":"current-password";
    document.getElementById("c-ok").textContent=modo==="entrar"?"Entrar":modo==="recuperar"||modo==="act-email"?"Enviar código para o email":modo==="act-codigo"?"Activar o meu Caderno":"Guardar palavra-passe";
    document.getElementById("c-google-box").hidden=!(modo==="entrar"&&N&&N.google);
    document.getElementById("c-esqueci").hidden=modo!=="entrar";document.getElementById("c-voltar").hidden=modo!=="recuperar"&&modo!=="codigo"&&modo!=="act-codigo";
    document.getElementById("c-tenho-codigo").hidden=modo!=="recuperar";
    document.getElementById("c-sem-conta").hidden=modo!=="entrar";
    document.getElementById("c-ok").disabled=false;erroConta("");
    ["c-senha","c-senha2","c-codigo"].forEach(function(x){document.getElementById(x).value=""});
  }
  function erroConta(t){var e=document.getElementById("c-erro");e.textContent=t;e.hidden=!t}
  function mostrarEspera(titulo,texto,comBotoes){
    ["boas","pin","app","conta"].forEach(function(x){document.getElementById(x).hidden=true});
    document.getElementById("espera").hidden=false;document.getElementById("trancar").hidden=true;
    document.getElementById("espera-titulo").textContent=titulo;document.getElementById("espera-txt").textContent=texto||"";
    document.getElementById("espera-acoes").hidden=!comBotoes;
  }
  function depoisDeEntrar(u){
    conta={uid:u.id,email:u.email,user:u};
    mostrarEspera("A abrir a sua conta...","",false);
    return N.minhaEmpresa(u.id).then(function(me){
      if(me)return me;
      return N.criarEmpresaDoPedido(u).then(function(r){return r?N.minhaEmpresa(u.id):null});
    }).then(function(me){
      if(!me)return mostrarEspera("Esta conta ainda não tem negócio","Faça o pedido na montra do SCOF com este email ("+u.email+"), ou fale connosco pelo WhatsApp.",true);
      conta.empresa=me.empresa;conta.papel=me.papel;
      if(me.empresa.estado==="pendente")return mostrarEspera("Pedido recebido","O pedido de "+me.empresa.nome+" (código "+me.empresa.codigo+") está registado. O SCOF vai confirmar e activar o seu Caderno; avisamos por email ou WhatsApp. Depois, volte a esta página.",true);
      if(me.empresa.estado==="suspensa")return mostrarEspera("Caderno suspenso","O Caderno de "+me.empresa.nome+" está suspenso. Fale com o SCOF.",true);
      usarChave(u.id);
      var g=lerGuardado();
      if(g&&g.ct)mostrarPin("entrar");
      else{dados=prepararDados(null);aplicarPerfilNuvem();mostrarPin("criar","Este aparelho ainda não tem PIN. Crie um de 6 números para trancar o Caderno aqui.")}
    }).catch(function(e){mostrarEspera("Não foi possível abrir a conta",N.erroPT(e),true)});
  }
  if(N){
    document.getElementById("conta").addEventListener("submit",function(ev){
      ev.preventDefault();var ok=document.getElementById("c-ok");
      var email=document.getElementById("c-email").value.trim(),s1=document.getElementById("c-senha").value,s2=document.getElementById("c-senha2").value;
      if(modoConta!=="nova"&&!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email))return erroConta("Escreva o email da sua conta.");
      if(modoConta==="entrar"&&!s1)return erroConta("Escreva a palavra-passe.");
      var codigo=document.getElementById("c-codigo").value.replace(/\D/g,"");
      if((modoConta==="codigo"||modoConta==="act-codigo")&&!/^\d{6,10}$/.test(codigo))return erroConta("Escreva o código de 6 números que recebeu no email.");
      if(modoConta==="nova"||modoConta==="codigo"||modoConta==="act-codigo"){
        if(s1.length<8||!/[A-Za-z]/.test(s1)||!/\d/.test(s1))return erroConta("Pelo menos 8 caracteres, com letras e números.");
        if(fracaConhecida(s1))return erroConta("Essa palavra-passe é muito usada e fácil de adivinhar. Escolha outra.");
        if(s1!==s2)return erroConta("As duas palavras-passe não são iguais.");
      }
      ok.disabled=true;erroConta(modoConta==="entrar"?"A entrar...":"Um momento...");
      var accao=modoConta==="act-email"?N.sb.auth.signInWithOtp({email:email,options:{shouldCreateUser:true}}).then(function(r){if(r.error)throw r.error;mostrarConta("act-codigo");document.getElementById("c-email").value=email}):
        modoConta==="act-codigo"?N.sb.auth.verifyOtp({email:email,token:codigo,type:"email"}).then(function(r){
          if(r.error)throw r.error;var u=r.data.user||r.data.session.user;
          return N.novaSenha(s1).then(function(){return N.sb.rpc("activar_convite",{p_codigo:CONVITE})}).then(function(a){
            if(a.error)throw a.error;try{history.replaceState(null,"",location.pathname)}catch(e){}CONVITE=null;return depoisDeEntrar(u)})}):
        modoConta==="entrar"?N.entrar(email,s1).then(function(s){return depoisDeEntrar(s.user)}):
        modoConta==="recuperar"?N.recuperar(email,location.href.split("#")[0]).then(function(){mostrarConta("codigo");document.getElementById("c-email").value=email}):
        modoConta==="codigo"?N.sb.auth.verifyOtp({email:email,token:codigo,type:"recovery"}).then(function(r){
          if(r.error)throw r.error;
          return N.novaSenha(s1).then(function(){return depoisDeEntrar(r.data.user||r.data.session.user)});
        }):
        N.novaSenha(s1).then(function(){return N.sessao()}).then(function(s){return s?depoisDeEntrar(s.user):mostrarConta("entrar","Palavra-passe guardada. Entre com ela.")});
      accao.catch(function(e){ok.disabled=false;erroConta(erroContaPT(e))});
    });
    document.getElementById("c-esqueci").addEventListener("click",function(){mostrarConta("recuperar")});
    document.getElementById("c-voltar").addEventListener("click",function(){mostrarConta(modoConta==="act-codigo"?"act-email":"entrar")});
    document.getElementById("c-tenho-codigo").addEventListener("click",function(){var e=document.getElementById("c-email").value;mostrarConta("codigo");document.getElementById("c-email").value=e});
    document.getElementById("c-codigo").addEventListener("input",function(){var c=this,v=c.value.replace(/\D/g,"").slice(0,10);if(v!==c.value)c.value=v});
    document.getElementById("espera-ver").addEventListener("click",function(){N.sessao().then(function(s){s?depoisDeEntrar(s.user):mostrarConta("entrar")})});
    // Sair tem de funcionar sempre, mesmo que a Supabase recuse a sessão (ex.: sessão estragada ou expirada).
    function limparSessaoLocal(){try{Object.keys(localStorage).forEach(function(k){if(k.indexOf("scof-sessao")===0)localStorage.removeItem(k)})}catch(e){}}
    function sairConta(){
      fila.catch(function(){}).then(function(){return N.sair()}).catch(function(){}).then(function(){
        limparSessaoLocal();conta=null;chave=null;dados=prepararDados(null);
        try{location.reload()}catch(e){mostrarConta("entrar")}
      });
    }
    document.getElementById("espera-sair").addEventListener("click",sairConta);
    document.getElementById("sair-conta").addEventListener("click",sairConta);
    document.getElementById("envio-nota").textContent="Os seus registos já seguem sozinhos para a sua conta SCOF. Estes dados servem só se precisar de os copiar.";
    var rodape=document.querySelector("footer .wrap");if(rodape)rodape.textContent="Caderno SCOF · Sistema de Controlo Operacional e Financeiro. Os registos ficam cifrados neste aparelho com o seu PIN e guardados na conta da sua empresa. Registo de gestão do próprio negócio; não substitui a contabilidade organizada nem as obrigações fiscais.";
  }

  // ---------- arranque ----------
  if(N){
    var recuperacao=!!N.veioRecuperar;
    var erroLink=/error_code=|error=/.test(location.hash||"")?decodeURIComponent((location.hash.match(/error_description=([^&]*)/)||[,""])[1].replace(/\+/g," ")):"";
    N.aoMudarConta(function(ev){if(ev==="PASSWORD_RECOVERY")mostrarConta("nova")});
    mostrarEspera("A abrir...","",false);
    if(CONVITE){
      N.sb.rpc("ver_convite",{p_codigo:CONVITE}).then(function(r){if(r.error)throw r.error;var d=r.data||{};
        if(d.estado==="valido"){negocioConvite=d.negocio||"";
          return N.sb.auth.signOut({scope:"local"}).catch(function(){}).then(function(){mostrarConta("act-email")})}
        try{history.replaceState(null,"",location.pathname)}catch(e){}
        if(d.estado==="usado")return mostrarConta("entrar","Este Caderno já foi activado. Entre com o seu email e a palavra-passe que criou.");
        mostrarEspera(d.estado==="expirado"?"Este link expirou":"Este link não é válido",
          (d.estado==="expirado"?"Os links de activação valem 14 dias. ":"")+"Fale com o atendente do SCOF no WhatsApp e peça um link novo.",false);
      }).catch(function(e){mostrarEspera("Não foi possível abrir o convite",N.erroPT(e),false)});
    }else
    N.sessao().then(function(s){
      if(location.hash&&/access_token|type=/.test(location.hash))try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
      if(erroLink){var veioDeLink=/otp|expired|expirou|link/i.test(erroLink+" "+(location.hash||""));try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
        if(!veioDeLink)return mostrarConta("entrar","A entrada com Google não funcionou desta vez. Tente outra vez ou entre com o email e a palavra-passe.");
        return mostrarConta("recuperar","Este link já foi usado ou expirou. Escreva o seu email e peça um código novo.")}
      if(recuperacao&&s)return mostrarConta("nova");
      if(recuperacao&&!s)return mostrarConta("recuperar","O link não funcionou neste aparelho. Escreva o seu email e peça um código novo.");
      return s?depoisDeEntrar(s.user):mostrarConta("entrar");
    }).catch(function(){mostrarConta("entrar")});
  }else{
    var guardado=lerGuardado();
    if(guardado&&guardado.ct)mostrarPin("entrar");
    else{dados=prepararDados(guardado);
      if(dados.perfil)mostrarPin("criar","O caderno agora tem PIN. Crie o seu para trancar os registos que já tem neste aparelho.");
      else mostrarBoas(false)}
  }
})();
