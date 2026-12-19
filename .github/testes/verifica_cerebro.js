/* Confirma que js/cerebro.js (Caderno) dá os mesmos resultados que core/cerebro.py (fábrica).
   Uso: node verifica_cerebro.js <caminho/cerebro.js> <caminho/casos_cerebro.json> */
var C = require(require("path").resolve(process.argv[2]));
var casos = JSON.parse(require("fs").readFileSync(process.argv[3], "utf8"));
function igual(a, b) {
  if (b === "inf") return a === Infinity;
  if (typeof b === "number") return typeof a === "number" && Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
  if (b && typeof b === "object") return Object.keys(b).every(function (k) { return igual(a[k], b[k]); });
  return a === b;
}
var falhas = 0;
casos.forEach(function (c) {
  var r = C[c.js].apply(null, c.args);
  if (!igual(r, c.esperado)) { falhas++; console.log("FALHA", c.js, JSON.stringify(c.args), "deu", JSON.stringify(r), "esperado", JSON.stringify(c.esperado)); }
});
console.log(casos.length - falhas + " de " + casos.length + " casos iguais ao Python.");
process.exit(falhas ? 1 : 0);
