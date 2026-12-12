var crypto = require('crypto');

module.exports = function (req, res) {
  var clientId = process.env.GITHUB_OAUTH_CLIENT_ID;
  if (!clientId) { res.status(500).send('GITHUB_OAUTH_CLIENT_ID não configurado na Vercel.'); return; }

  var state = crypto.randomBytes(16).toString('hex');
  var proto = req.headers['x-forwarded-proto'] || 'https';
  var redirectUri = proto + '://' + req.headers.host + '/api/github-oauth-callback';

  res.setHeader('Set-Cookie', 'github_oauth_state=' + state + '; Path=/; Max-Age=300; HttpOnly; Secure; SameSite=Lax');

  var params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: 'repo',
    state: state,
    allow_signup: 'true'
  });

  res.writeHead(302, { Location: 'https://github.com/login/oauth/authorize?' + params.toString() });
  res.end();
};
