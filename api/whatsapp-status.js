module.exports = async function (req, res) {
  var base = process.env.WA_SERVER_URL, key = process.env.WA_SERVER_KEY;
  if (!base || !key) { res.status(500).json({ ok: false, error: 'WA_SERVER_URL/WA_SERVER_KEY não configurados na Vercel.' }); return; }
  var empresaId = String((req.query || {}).empresaId || '');
  if (!empresaId) { res.status(400).json({ ok: false, error: 'Faltou empresaId.' }); return; }
  try {
    var r = await fetch(base.replace(/\/$/, '') + '/sessions/' + encodeURIComponent(empresaId) + '/status', {
      headers: { 'x-api-key': key }
    });
    var data = await r.json();
    res.status(r.status).json(data);
  } catch (e) {
    res.status(502).json({ ok: false, error: 'Não foi possível falar com o servidor do WhatsApp.' });
  }
};
