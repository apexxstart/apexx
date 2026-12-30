module.exports = async function (req, res) {
  if (req.method !== 'POST') { res.status(405).json({ ok: false, error: 'Método não permitido.' }); return; }
  var body = req.body || {};
  var accessToken = String(body.access_token || '');
  var title = String(body.title || 'Design Vempex');
  if (!accessToken) { res.status(400).json({ ok: false, error: 'Faltou o token de acesso do Canva.' }); return; }

  try {
    var createRes = await fetch('https://api.canva.com/rest/v1/designs', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + accessToken,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        design_type: { type: 'preset', name: 'instagram_post' },
        title: title
      })
    });
    var data = await createRes.json();
    if (!createRes.ok) { res.status(400).json({ ok: false, error: (data.error && data.error.message) || data.message || 'Falha ao criar o design.' }); return; }

    res.status(200).json({
      ok: true,
      editUrl: data.design && data.design.urls && data.design.urls.edit_url,
      designId: data.design && data.design.id
    });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Erro inesperado: ' + e.message });
  }
};
