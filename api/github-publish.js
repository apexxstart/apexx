module.exports = async function (req, res) {
  if (req.method !== 'POST') { res.status(405).json({ ok: false, error: 'Método não permitido.' }); return; }
  var body = req.body || {};
  var token = String(body.access_token || '');
  if (!token) { res.status(400).json({ ok: false, error: 'Faltou o token de acesso do GitHub — conecte o GitHub primeiro.' }); return; }
  var repo = String(body.repo || '').trim().replace(/[^a-z0-9-]+/gi, '-').toLowerCase();
  var html = String(body.html || '');
  if (!repo || !html) { res.status(400).json({ ok: false, error: 'Faltou repositório ou conteúdo.' }); return; }

  var headers = {
    'Authorization': 'Bearer ' + token,
    'Accept': 'application/vnd.github+json',
    'User-Agent': 'apexx-publish'
  };

  try {
    var meRes = await fetch('https://api.github.com/user', { headers: headers });
    var me = await meRes.json();
    if (!meRes.ok) { res.status(400).json({ ok: false, error: me.message || 'Token inválido.' }); return; }
    var owner = me.login;

    var repoRes = await fetch('https://api.github.com/repos/' + owner + '/' + repo, { headers: headers });
    if (repoRes.status === 404) {
      var createRes = await fetch('https://api.github.com/user/repos', {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, headers),
        body: JSON.stringify({ name: repo, auto_init: true })
      });
      var created = await createRes.json();
      if (!createRes.ok) { res.status(400).json({ ok: false, error: created.message || 'Não deu pra criar o repositório.' }); return; }
    } else if (!repoRes.ok) {
      var repoErr = await repoRes.json();
      res.status(400).json({ ok: false, error: repoErr.message || 'Erro ao checar o repositório.' });
      return;
    }

    var contentB64 = Buffer.from(html, 'utf8').toString('base64');
    var existingRes = await fetch('https://api.github.com/repos/' + owner + '/' + repo + '/contents/index.html', { headers: headers });
    var sha = null;
    if (existingRes.ok) { var existing = await existingRes.json(); sha = existing.sha; }

    var putRes = await fetch('https://api.github.com/repos/' + owner + '/' + repo + '/contents/index.html', {
      method: 'PUT',
      headers: Object.assign({ 'Content-Type': 'application/json' }, headers),
      body: JSON.stringify(Object.assign({ message: 'Publica apresentação via Vempex', content: contentB64 }, sha ? { sha: sha } : {}))
    });
    var putData = await putRes.json();
    if (!putRes.ok) { res.status(400).json({ ok: false, error: putData.message || 'Falha ao enviar o arquivo.' }); return; }

    await fetch('https://api.github.com/repos/' + owner + '/' + repo + '/pages', {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json' }, headers),
      body: JSON.stringify({ source: { branch: 'main', path: '/' } })
    }).catch(function () {});

    res.status(200).json({ ok: true, url: 'https://' + owner + '.github.io/' + repo + '/' });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'Erro inesperado: ' + e.message });
  }
};
