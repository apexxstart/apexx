// O repositório é público e o cache do GitHub não é segredo: as sessões do WhatsApp só saem
// da máquina do robô trancadas (AES-256-GCM) com uma chave tirada do segredo SUPA_SERVICE_KEY.
//   node cofre.js trancar <pasta> <arquivo>   ·   node cofre.js abrir <pasta> <arquivo>
var fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');

function chave(sal) { return crypto.scryptSync(process.env.SUPA_SERVICE_KEY, sal, 32); }

function listar(pasta, base, saida) {
  fs.readdirSync(path.join(pasta, base), { withFileTypes: true }).forEach(function (d) {
    var rel = base ? base + '/' + d.name : d.name;
    if (d.isDirectory()) listar(pasta, rel, saida);
    else if (d.isFile()) saida[rel] = fs.readFileSync(path.join(pasta, rel)).toString('base64');
  });
  return saida;
}

function trancar(pasta, arquivo) {
  var sal = crypto.randomBytes(16), iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', chave(sal), iv);
  var corpo = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(listar(pasta, '', {})))), c.final()]);
  fs.writeFileSync(arquivo, Buffer.concat([sal, iv, c.getAuthTag(), corpo]));
}

function abrir(pasta, arquivo) {
  var b = fs.readFileSync(arquivo), d = crypto.createDecipheriv('aes-256-gcm', chave(b.subarray(0, 16)), b.subarray(16, 28));
  d.setAuthTag(b.subarray(28, 44));
  var itens = JSON.parse(zlib.gunzipSync(Buffer.concat([d.update(b.subarray(44)), d.final()])).toString('utf8'));
  Object.keys(itens).forEach(function (rel) {
    var alvo = path.join(pasta, rel);
    fs.mkdirSync(path.dirname(alvo), { recursive: true });
    fs.writeFileSync(alvo, Buffer.from(itens[rel], 'base64'));
  });
  return Object.keys(itens).length;
}

var modo = process.argv[2], pasta = process.argv[3], arquivo = process.argv[4];
if (!process.env.SUPA_SERVICE_KEY) { console.log('::error::Falta o segredo SUPA_SERVICE_KEY.'); process.exit(1); }
if (modo === 'trancar') { trancar(pasta, arquivo); console.log('sessões trancadas'); }
else if (modo === 'abrir') {
  if (!fs.existsSync(arquivo)) { console.log('nada para abrir'); process.exit(0); }
  try { abrir(pasta, arquivo); console.log('sessões abertas'); }
  catch (e) { console.log('::warning::As sessões não abriram com a chave atual. Será preciso conectar os WhatsApps de novo.'); }
  fs.unlinkSync(arquivo);
}
