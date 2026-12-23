// Só aceita chamadas feitas pela própria página do Apexx (bloqueia outros sites gastando a cota).
function mesmaOrigem(req) {
  var host = String(req.headers.host || '').toLowerCase(), o = String(req.headers.origin || req.headers.referer || '');
  try { return !!o && new URL(o).host.toLowerCase() === host; } catch (e) { return false; }
}
module.exports = async function (req, res) {
  if (req.method !== 'POST') { res.status(405).json({ ok: false, error: 'Método não permitido.' }); return; }
  if (!mesmaOrigem(req)) { res.status(403).json({ ok: false, error: 'Origem não permitida.' }); return; }
  var key = process.env.GEMINI_API_KEY;
  if (!key) { res.status(500).json({ ok: false, error: 'GEMINI_API_KEY não configurada na Vercel. Pegue uma chave grátis em aistudio.google.com/apikey e cole nas variáveis de ambiente do projeto.' }); return; }
  var body = req.body || {};
  var texto = String(body.texto || '').trim();
  var n = Math.min(30, Math.max(1, parseInt(body.n, 10) || 20));
  if (!texto) { res.status(400).json({ ok: false, error: 'Faltou o texto modelo.' }); return; }
  var prompt = 'Você escreve mensagens de oferta/achadinho pra grupos de WhatsApp. ' +
    'Gere ' + n + ' variações da mensagem abaixo: mesmo sentido e mesmas informações (mantenha qualquer trecho entre chaves tipo {titulo} {preco} {cupom} {link} EXATAMENTE como está, sem traduzir nem remover), mas com frases, emojis e chamada pra ação diferentes em cada uma, pra não parecer mensagem repetida/spam. ' +
    'Responda só com um array JSON de strings, nada mais, sem markdown.\n\nMensagem modelo:\n' + texto;
  try {
    var r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + encodeURIComponent(key), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    var data = await r.json();
    if (!r.ok) { res.status(502).json({ ok: false, error: (data && data.error && data.error.message) || 'A IA não respondeu.' }); return; }
    var saida = ((data.candidates || [])[0] || {}).content;
    var raw = saida && saida.parts && saida.parts[0] ? saida.parts[0].text : '';
    raw = raw.replace(/^```json\s*|^```\s*|```\s*$/g, '').trim();
    var variacoes;
    try { variacoes = JSON.parse(raw); } catch (e) { variacoes = null; }
    if (!Array.isArray(variacoes) || !variacoes.length) { res.status(502).json({ ok: false, error: 'A IA respondeu num formato inesperado. Tenta de novo.' }); return; }
    res.status(200).json({ ok: true, variacoes: variacoes.map(String) });
  } catch (e) {
    res.status(502).json({ ok: false, error: 'Não foi possível falar com a IA agora.' });
  }
};
