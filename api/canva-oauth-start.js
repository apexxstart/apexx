var crypto = require('crypto');

function base64url(buf) {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

module.exports = function (req, res) {
  var clientId = process.env.CANVA_CLIENT_ID;
  if (!clientId) { res.status(500).send('CANVA_CLIENT_ID não configurado na Vercel.'); return; }

  var verifier = base64url(crypto.randomBytes(64));
  var challenge = base64url(crypto.createHash('sha256').update(verifier).digest());
  var state = base64url(crypto.randomBytes(16));

  var proto = req.headers['x-forwarded-proto'] || 'https';
  var redirectUri = proto + '://' + req.headers.host + '/api/canva-oauth-callback';

  res.setHeader('Set-Cookie', [
    'canva_pkce=' + verifier + '; Path=/; Max-Age=300; HttpOnly; Secure; SameSite=Lax',
    'canva_state=' + state + '; Path=/; Max-Age=300; HttpOnly; Secure; SameSite=Lax'
  ]);

  var params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'design:content:write',
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state: state
  });

  res.writeHead(302, { Location: 'https://www.canva.com/api/oauth/authorize?' + params.toString() });
  res.end();
};
