module.exports = function (req, res) {
  if (req.method !== 'POST') { res.status(405).json({ ok: false }); return; }
  var body = req.body || {};
  var email = String(body.email || '').trim().toLowerCase();
  var pass = String(body.pass || '');
  var adminEmail = String(process.env.APEXX_ADMIN_EMAIL || '').trim().toLowerCase();
  var adminPass = String(process.env.APEXX_ADMIN_PASS || '');
  var ok = !!adminEmail && !!adminPass && email === adminEmail && pass === adminPass;
  res.status(200).json({ ok: ok });
};
