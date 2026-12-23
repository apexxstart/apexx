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

// Fecha o popup e entrega o resultado SÓ para a própria página do Apexx (mesma origem):
// com "*" qualquer site que abrisse este popup receberia o token.
function htmlEsc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function htmlClose(req, ok, payload) {
  var proto = String(req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
  var origem = proto + '://' + req.headers.host;
  var dados = JSON.stringify({ source: 'apexx-canva-oauth', ok: ok, data: payload }).replace(/</g, '\\u003c');
  return '<!DOCTYPE html><html><body><script>' +
    'window.opener && window.opener.postMessage(' + dados + ', ' + JSON.stringify(origem).replace(/</g, '\\u003c') + ');' +
    'window.close();' +
    '</script>' + (ok ? 'Conectado! Pode fechar esta janela.' : 'Falha ao conectar: ' + htmlEsc(payload && payload.error ? payload.error : 'erro desconhecido') + '. Pode fechar esta janela.') +
    '</body></html>';
}

module.exports = async function (req, res) {
  var clientId = process.env.CANVA_CLIENT_ID;
  var clientSecret = process.env.CANVA_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    res.status(500).send(htmlClose(req, false, { error: 'CANVA_CLIENT_ID/CANVA_CLIENT_SECRET não configurados na Vercel.' }));
    return;
  }

  var query = req.query || {};
  var code = query.code;
  var state = query.state;
  var cookies = parseCookies(req);

  if (!code || !state || state !== cookies.canva_state) {
    res.status(400).send(htmlClose(req, false, { error: 'Estado inválido ou autorização cancelada.' }));
    return;
  }

  var proto = req.headers['x-forwarded-proto'] || 'https';
  var redirectUri = proto + '://' + req.headers.host + '/api/canva-oauth-callback';

  try {
    var body = new URLSearchParams({
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: redirectUri,
      code_verifier: cookies.canva_pkce || ''
    });

    var tokenRes = await fetch('https://api.canva.com/rest/v1/oauth/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': 'Basic ' + Buffer.from(clientId + ':' + clientSecret).toString('base64')
      },
      body: body.toString()
    });
    var tokenData = await tokenRes.json();
    if (!tokenRes.ok) {
      res.status(400).send(htmlClose(req, false, { error: tokenData.error_description || tokenData.error || 'Falha na troca do token.' }));
      return;
    }

    res.setHeader('Set-Cookie', [
      'canva_pkce=; Path=/; Max-Age=0',
      'canva_state=; Path=/; Max-Age=0'
    ]);
    res.status(200).send(htmlClose(req, true, {
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token,
      expires_in: tokenData.expires_in
    }));
  } catch (e) {
    res.status(500).send(htmlClose(req, false, { error: 'Erro inesperado: ' + e.message }));
  }
};
