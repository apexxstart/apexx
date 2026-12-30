// Carimba no index.html a lista de scripts que a página pode rodar. Qualquer código plantado num texto não roda.
//   node server/csp.js          grava o carimbo (rodar sempre que o index.html mudar)
//   node server/csp.js conferir só confere
var fs = require('fs'), path = require('path'), crypto = require('crypto');
function carimbar(html) {
  var t = html.replace(/\r\n/g, '\n'), hs = [], m, re = /<script>([\s\S]*?)<\/script>/g;
  var soma = function (c) { hs.push("'sha256-" + crypto.createHash('sha256').update(c, 'utf8').digest('base64') + "'"); };
  while ((m = re.exec(t))) soma(m[1]);
  // o motor da apresentação roda dentro de um quadro, que herda esta regra
  var a = t.indexOf('    function relMotor(cfg) {') + 4, b = t.indexOf('\n    }\n', a) + 6;
  if (a < 4) throw new Error('relMotor não encontrado');
  soma('(' + t.slice(a, b) + ')(JSON.parse(document.getElementById("cfg").textContent));');
  var regra = "script-src " + hs.join(' ') + " https://cdn.jsdelivr.net/npm/@supabase/ https://cdnjs.cloudflare.com/ajax/libs/ https://accounts.google.com/gsi/ https://connect.facebook.net/ 'self' file:; object-src 'none'; base-uri 'none'";
  var tag = '<meta http-equiv="Content-Security-Policy" content="' + regra + '">', nl = /\r\n/.test(html) ? '\r\n' : '\n';
  var velha = /<meta http-equiv="Content-Security-Policy"[^>]*>/;
  return velha.test(html) ? html.replace(velha, function () { return tag; }) : html.replace('<meta charset="utf-8">', function () { return '<meta charset="utf-8">' + nl + tag; });
}
module.exports = carimbar;
if (require.main === module) {
  var arq = path.join(__dirname, '..', 'index.html'), h = fs.readFileSync(arq, 'utf8'), n = carimbar(h);
  if (process.argv[2] === 'conferir') { console.log(h === n ? 'carimbo ok' : 'CARIMBO VELHO'); process.exit(h === n ? 0 : 1); }
  fs.writeFileSync(arq, n); console.log('carimbado');
}
