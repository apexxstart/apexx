// Gera variações visuais (mesma base, composição/fundo diferentes) a partir de UMA imagem
// enviada. Usa o modelo de imagem do Gemini (gemini-2.0-flash-preview-image-generation) —
// ao contrário do texto, geração de imagem tem cota grátis bem menor e pode gerar custo
// com uso maior: por isso fica atrás da mesma GEMINI_API_KEY, e cada chamada aqui conta
// como uma chamada de imagem de verdade, não é gratuita na mesma escala do texto.
// Só aceita chamadas feitas pela própria página do Apexx (bloqueia outros sites gastando a cota).
function mesmaOrigem(req) {
  var host = String(req.headers.host || '').toLowerCase(), o = String(req.headers.origin || req.headers.referer || '');
  try { return !!o && new URL(o).host.toLowerCase() === host; } catch (e) { return false; }
}
module.exports = async function (req, res) {
  if (req.method !== 'POST') { res.status(405).json({ ok: false, error: 'Método não permitido.' }); return; }
  if (!mesmaOrigem(req)) { res.status(403).json({ ok: false, error: 'Origem não permitida.' }); return; }
  var key = process.env.GEMINI_API_KEY;
  if (!key) { res.status(500).json({ ok: false, error: 'GEMINI_API_KEY não configurada na Vercel.' }); return; }
  var body = req.body || {};
  var imagemBase64 = String(body.imagemBase64 || '');
  var mimeType = String(body.mimeType || 'image/jpeg');
  var n = Math.min(6, Math.max(1, parseInt(body.n, 10) || 3));
  if (!imagemBase64) { res.status(400).json({ ok: false, error: 'Faltou a imagem base.' }); return; }
  var prompt = 'Crie uma variação dessa arte de oferta promocional: mesmo produto e mesma mensagem central, ' +
    'mas com composição, cores de fundo ou moldura diferentes, pra não parecer sempre a mesma imagem. Mantenha o produto reconhecível.';
  try {
    var saidas = [];
    for (var i = 0; i < n; i++) {
      var r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-preview-image-generation:generateContent?key=' + encodeURIComponent(key), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }, { inlineData: { mimeType: mimeType, data: imagemBase64 } }] }],
          generationConfig: { responseModalities: ['TEXT', 'IMAGE'] }
        })
      });
      var data = await r.json();
      if (!r.ok) { res.status(502).json({ ok: false, error: (data && data.error && data.error.message) || 'A IA não respondeu numa das variações.' }); return; }
      var partes = ((((data.candidates || [])[0] || {}).content || {}).parts) || [];
      var imgParte = partes.filter(function (p) { return p.inlineData; })[0];
      if (imgParte) saidas.push('data:' + imgParte.inlineData.mimeType + ';base64,' + imgParte.inlineData.data);
    }
    if (!saidas.length) { res.status(502).json({ ok: false, error: 'A IA não devolveu nenhuma imagem.' }); return; }
    res.status(200).json({ ok: true, imagens: saidas });
  } catch (e) {
    res.status(502).json({ ok: false, error: 'Não foi possível falar com a IA agora.' });
  }
};
