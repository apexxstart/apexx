// Proxy único pro servidor Baileys (server/) -- junta start/status/disconnect/
// send/destinos/canal-ler num arquivo só porque a Vercel (plano Hobby) limita
// a 12 Serverless Functions por deploy, e cada arquivo em api/ conta uma.
var ROTAS = {
  start: { path: 'start', method: 'POST', body: function (b) { return { phone: b.phone || undefined }; } },
  status: { path: 'status', method: 'GET' },
  disconnect: { path: 'disconnect', method: 'POST' },
  send: { path: 'send', method: 'POST', body: function (b) { return { jids: b.jids || b.numbers || [], message: b.message || '', file: b.file || null, poll: b.poll || null }; } },
  destinos: { path: 'destinos', method: 'GET' },
  'canal-ler': { path: 'canal/ler', method: 'POST', body: function (b) { return { jid: b.jid || '' }; } }
};
module.exports = async function (req, res) {
  var base = process.env.WA_SERVER_URL, key = process.env.WA_SERVER_KEY;
  if (!base || !key) { res.status(500).json({ ok: false, error: 'WA_SERVER_URL/WA_SERVER_KEY não configurados na Vercel.' }); return; }
  var body = req.body || {};
  var action = String((req.query && req.query.action) || body.action || '');
  var rota = ROTAS[action];
  if (!rota) { res.status(400).json({ ok: false, error: 'Ação inválida.' }); return; }
  if (req.method !== rota.method) { res.status(405).json({ ok: false, error: 'Método não permitido.' }); return; }
  var empresaId = String(body.empresaId || (req.query && req.query.empresaId) || '');
  if (!empresaId) { res.status(400).json({ ok: false, error: 'Faltou empresaId.' }); return; }
  try {
    var opts = { headers: { 'x-api-key': key } };
    if (rota.method === 'POST') {
      opts.method = 'POST';
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(rota.body ? rota.body(body) : {});
    }
    var r = await fetch(base.replace(/\/$/, '') + '/sessions/' + encodeURIComponent(empresaId) + '/' + rota.path, opts);
    var data = await r.json();
    res.status(r.status).json(data);
  } catch (e) {
    res.status(502).json({ ok: false, error: 'Não foi possível falar com o servidor do WhatsApp.' });
  }
};
