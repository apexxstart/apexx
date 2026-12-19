// WhatsApp sem servidor pago: a conexão real (Baileys) roda no GitHub Actions
// (.github/workflows/whatsapp-radar.yml) de hora em hora e também quando este
// arquivo "acorda" o workflow (repository_dispatch). A troca de recados entre
// a Vercel e o runner é pela mesma tabela appexx_store já usada pra sincronizar
// as empresas -- ids wa_jobs (fila), wa_status (status por empresa) e
// wa_results (resultado de send/canal-ler por job).
var SUPA_URL = 'https://avfoowmhgaphojbpdkr.supabase.co';
var SUPA_KEY = 'sb_publishable_S8ZOFVHNjmI4j6r-nddY0g_1bpXXzhE';
var TABLE = 'appexx_store';
var GH_REPO = 'apexxstart/apexx';

function supaLer(id, padrao) {
  return fetch(SUPA_URL + '/rest/v1/' + TABLE + '?id=eq.' + encodeURIComponent(id) + '&select=payload', {
    headers: { apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY }
  }).then(function (r) { return r.json(); }).then(function (linhas) {
    return (linhas && linhas[0] && linhas[0].payload) || padrao;
  }).catch(function () { return padrao; });
}
function supaEscrever(id, payload) {
  return fetch(SUPA_URL + '/rest/v1/' + TABLE, {
    method: 'POST',
    headers: { apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify([{ id: id, payload: payload, atualizado_em: new Date().toISOString() }])
  }).catch(function () {});
}
function acordarWorkflow() {
  var token = process.env.GH_DISPATCH_TOKEN;
  if (!token) return Promise.resolve();
  return fetch('https://api.github.com/repos/' + GH_REPO + '/dispatches', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ event_type: 'wa-wake' })
  }).catch(function () {});
}
function esperar(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function esperarResultado(jobId, tentativas) {
  return supaLer('wa_results', {}).then(function (resultados) {
    if (resultados[jobId]) return resultados[jobId];
    if (tentativas <= 0) return null;
    return esperar(2000).then(function () { return esperarResultado(jobId, tentativas - 1); });
  });
}

module.exports = async function (req, res) {
  var body = req.body || {};
  var action = String((req.query && req.query.action) || body.action || '');
  var empresaId = String(body.empresaId || (req.query && req.query.empresaId) || '');
  if (!empresaId) { res.status(400).json({ ok: false, error: 'Faltou empresaId.' }); return; }
  try {
    if (action === 'debug') {
      var rw = await fetch(SUPA_URL + '/rest/v1/' + TABLE, {
        method: 'POST',
        headers: { apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify([{ id: 'wa_debug', payload: { x: Date.now() }, atualizado_em: new Date().toISOString() }])
      });
      var wTxt = await rw.text();
      var rr = await fetch(SUPA_URL + '/rest/v1/' + TABLE + '?id=eq.wa_debug&select=payload', {
        headers: { apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY }
      });
      var rTxt = await rr.text();
      res.status(200).json({ writeStatus: rw.status, writeBody: wTxt, readStatus: rr.status, readBody: rTxt });
      return;
    }
    if (action === 'status') {
      var statusMap = await supaLer('wa_status', {});
      res.status(200).json(Object.assign({ ok: true, status: 'disconnected' }, statusMap[empresaId] || {}));
      return;
    }
    if (action === 'destinos') {
      var statusMap2 = await supaLer('wa_status', {});
      var st = statusMap2[empresaId] || {};
      res.status(200).json({ ok: true, grupos: st.grupos || [], canais: st.canais || [] });
      return;
    }
    if (action === 'start' || action === 'disconnect') {
      if (req.method !== 'POST') { res.status(405).json({ ok: false, error: 'Método não permitido.' }); return; }
      var jobsSD = await supaLer('wa_jobs', []);
      jobsSD.push({ id: 'j' + Date.now() + Math.floor(Math.random() * 999), tipo: action, empresaId: empresaId, body: body, criadoEm: Date.now() });
      await supaEscrever('wa_jobs', jobsSD);
      if (action === 'start') {
        var statusMap3 = await supaLer('wa_status', {});
        statusMap3[empresaId] = Object.assign({}, statusMap3[empresaId], { status: 'gerando', qr: null, pairingCode: null, error: null });
        await supaEscrever('wa_status', statusMap3);
      }
      await acordarWorkflow();
      res.status(200).json({ ok: true });
      return;
    }
    if (action === 'send' || action === 'canal-ler') {
      if (req.method !== 'POST') { res.status(405).json({ ok: false, error: 'Método não permitido.' }); return; }
      var jobId = 'j' + Date.now() + Math.floor(Math.random() * 999);
      var jobsSC = await supaLer('wa_jobs', []);
      jobsSC.push({ id: jobId, tipo: action, empresaId: empresaId, body: body, criadoEm: Date.now() });
      await supaEscrever('wa_jobs', jobsSC);
      await acordarWorkflow();
      var resultado = await esperarResultado(jobId, 3);
      if (resultado) { res.status(200).json(resultado); return; }
      res.status(200).json({ ok: true, pendente: true, posts: [] });
      return;
    }
    res.status(400).json({ ok: false, error: 'Ação inválida.' });
  } catch (e) {
    res.status(502).json({ ok: false, error: e.message || 'Falha ao falar com a fila do WhatsApp.' });
  }
};
