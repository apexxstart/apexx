module.exports = async function (req, res) {
  if (req.method !== 'POST') { res.status(405).json({ ok: false, error: 'Método não permitido.' }); return; }
  var base = process.env.WA_SERVER_URL, key = process.env.WA_SERVER_KEY;
  if (!base || !key) { res.status(500).json({ ok: false, error: 'WA_SERVER_URL/WA_SERVER_KEY não configurados na Vercel.' }); return; }
  var body = req.body || {};
  var empresaId = String(body.empresaId || '');
  if (!empresaId) { res.status(400).json({ ok: false, error: 'Faltou empresaId.' }); return; }
  try {
    var r = await fetch(base.replace(/\/$/, '') + '/sessions/' + encodeURIComponent(empresaId) + '/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': key },
      body: JSON.stringify({ jids: body.jids || body.numbers || [], message: body.message || '', file: body.file || null, poll: body.poll || null })
    });
    var data = await r.json();
    res.status(r.status).json(data);
  } catch (e) {
    res.status(502).json({ ok: false, error: 'Não foi possível falar com o servidor do WhatsApp.' });
  }
};
