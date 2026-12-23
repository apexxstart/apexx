// Só acorda o robô do WhatsApp (GitHub Actions). Fila, status e resultados vão
// direto do navegador pro Supabase, pra gastar o mínimo de função na Vercel.
// Só aceita chamadas feitas pela própria página do Apexx (bloqueia outros sites gastando a cota).
function mesmaOrigem(req) {
  var host = String(req.headers.host || '').toLowerCase(), o = String(req.headers.origin || req.headers.referer || '');
  try { return !!o && new URL(o).host.toLowerCase() === host; } catch (e) { return false; }
}
module.exports = async function (req, res) {
  if (req.method !== 'POST') { res.status(405).json({ ok: false, error: 'Método não permitido.' }); return; }
  if (!mesmaOrigem(req)) { res.status(403).json({ ok: false, error: 'Origem não permitida.' }); return; }
  var token = process.env.GH_DISPATCH_TOKEN;
  if (!token) { res.status(500).json({ ok: false, error: 'GH_DISPATCH_TOKEN não configurado.' }); return; }
  try {
    var r = await fetch('https://api.github.com/repos/apexxstart/apexx/dispatches', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_type: 'wa-wake' })
    });
    res.status(r.ok ? 200 : 502).json(r.ok ? { ok: true } : { ok: false, error: 'O GitHub recusou o acionamento (' + r.status + ').' });
  } catch (e) { res.status(502).json({ ok: false, error: 'Não consegui acionar o GitHub.' }); }
};
