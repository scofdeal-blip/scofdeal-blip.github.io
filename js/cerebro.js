/* Cérebro do SCOF em JavaScript: as mesmas fórmulas de core/cerebro.py (fábrica), para o Caderno.
   Não mudar uma fórmula só aqui: muda-se no Python, corre-se tests/test_cerebro.py e depois os casos
   comuns (casos_cerebro.json) garantem que as duas versões dão o mesmo resultado. */
(function (raiz) {
  "use strict";
  var LIMITES_MPME = [["micro", 10, 3000000], ["pequena", 30, 30000000], ["média", 100, 160000000]];
  var C = {
    consumoMaterias: function (ei, compras, ef) { return ei + compras - ef; },
    margens: function (vendas, custoVendas, gastosComerciais) {
      gastosComerciais = gastosComerciais || 0;
      var mb = vendas - custoVendas, ml = mb - gastosComerciais;
      return { margem_bruta: mb, margem_bruta_pct: vendas ? mb / vendas : 0,
               margem_liquida: ml, margem_liquida_pct: vendas ? ml / vendas : 0 };
    },
    prazoMedio: function (saldo, fluxo, dias) { dias = dias || 365; return fluxo ? saldo / fluxo * dias : 0; },
    cicloDeCaixa: function (pms, pmr, pmp) { return pms + pmr - pmp; },
    rotacaoStockDias: function (stockMedio, custoVendas, dias) { dias = dias || 365; return custoVendas ? stockMedio / custoVendas * dias : Infinity; },
    fundoDeManeio: function (ac, pc) { return ac - pc; },
    taxaDeQuebra: function (quebras, vendas) { return vendas ? quebras / vendas : 0; },
    perdaPorInflacao: function (valor, infl, dias) { return valor * infl * dias / 365; },
    diferencaDeCaixa: function (si, ent, sai, contado) {
      var esp = si + ent - sai, dif = contado - esp;
      return { esperado: esp, contado: contado, diferenca: dif, estado: Math.abs(dif) < 0.5 ? "certo" : (dif < 0 ? "falta" : "sobra") };
    },
    receitaReal: function (vendas, materiais) { return vendas - materiais; },
    classificacaoMpme: function (trab, volume) {
      function por(v, i) { if (v == null) return null; for (var k = 0; k < LIMITES_MPME.length; k++) if (v <= LIMITES_MPME[k][i]) return k; return LIMITES_MPME.length; }
      var v = por(volume, 2), t = por(trab, 1);
      if (v == null && t == null) return "sem dados";
      var i = v != null ? v : t;
      return i < LIMITES_MPME.length ? LIMITES_MPME[i][0] : "grande";
    }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = C; else raiz.SCOF_CEREBRO = C;
})(this);
