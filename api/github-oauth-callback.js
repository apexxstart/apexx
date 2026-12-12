function parseCookies(req) {
  var out = {};
  var raw = req.headers.cookie || '';
  raw.split(';').forEach(function (p) {
    var i = p.indexOf('=');
    if (i < 0) return;
    out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}

function htmlClose(ok, payload) {
  return '<!DOCTYPE html><html><body><script>' +
    'window.opener && window.opener.postMessage(' + JSON.stringify({ source: 'apexx-github-oauth', ok: ok, data: payload }) + ', "*");' +
    'window.close();' +
    '</script>' + (ok ? 'Conectado! Pode fechar esta janela.' : 'Falha ao conectar: ' + (payload && payload.error ? payload.error : 'erro desconhecido') + '. Pode fechar esta janela.') +
    '</body></html>';
}

module.exports = async function (req, res) {
  var clientId = process.env.GITHUB_OAUTH_CLIENT_ID;
  var clientSecret = process.env.GITHUB_OAUTH_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    res.status(500).send(htmlClose(false, { error: 'GITHUB_OAUTH_CLIENT_ID/GITHUB_OAUTH_CLIENT_SECRET não configurados na Vercel.' }));
    return;
  }

  var query = req.query || {};
  var code = query.code;
  var state = query.state;
  var cookies = parseCookies(req);

  if (!code || !state || state !== cookies.github_oauth_state) {
    res.status(400).send(htmlClose(false, { error: 'Estado inválido ou autorização cancelada.' }));
    return;
  }

  try {
    var tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code: code })
    });
    var tokenData = await tokenRes.json();
    if (!tokenRes.ok || tokenData.error || !tokenData.access_token) {
      res.status(400).send(htmlClose(false, { error: tokenData.error_description || tokenData.error || 'Falha na troca do token.' }));
      return;
    }

    var meRes = await fetch('https://api.github.com/user', {
      headers: { 'Authorization': 'Bearer ' + tokenData.access_token, 'Accept': 'application/vnd.github+json', 'User-Agent': 'apexx-publish' }
    });
    var me = await meRes.json();

    res.setHeader('Set-Cookie', 'github_oauth_state=; Path=/; Max-Age=0');
    res.status(200).send(htmlClose(true, {
      access_token: tokenData.access_token,
      login: me && me.login
    }));
  } catch (e) {
    res.status(500).send(htmlClose(false, { error: 'Erro inesperado: ' + e.message }));
  }
};
