// Servidor real de WhatsApp (Baileys) — processo que fica rodando o tempo todo,
// mantendo a sessão aberta. Não roda na Vercel (funções lá são sem estado e
// morrem a cada chamada); implanta em qualquer host que mantenha processo vivo
// (Railway, Fly.io, Render, uma VPS). As rotas abaixo são exatamente as que
// api/whatsapp-start.js, api/whatsapp-status.js e api/whatsapp-disconnect.js
// (na Vercel) já chamam via WA_SERVER_URL/WA_SERVER_KEY.
require('dotenv').config();
var express = require('express');
var fs = require('fs');
var path = require('path');
var QRCode = require('qrcode');
var baileys = require('@whiskeysockets/baileys');
var makeWASocket = baileys.default;
var useMultiFileAuthState = baileys.useMultiFileAuthState;
var DisconnectReason = baileys.DisconnectReason;

var app = express();
app.use(express.json());

var API_KEY = process.env.WA_SERVER_KEY;
var PORT = process.env.PORT || 3000;
var SESSIONS_DIR = path.join(__dirname, 'sessions');
if (!fs.existsSync(SESSIONS_DIR)) fs.mkdirSync(SESSIONS_DIR);

// id -> { sock, status, qr, pairingCode, numero, error }
// status: 'gerando' | 'qr' | 'connecting' | 'connected' | 'disconnected' | 'erro'
var sessions = {};

function authDir(id) { return path.join(SESSIONS_DIR, id.replace(/[^a-zA-Z0-9_-]/g, '_')); }

app.use(function (req, res, next) {
  if (!API_KEY) { res.status(500).json({ ok: false, error: 'WA_SERVER_KEY não configurada no servidor.' }); return; }
  if (req.get('x-api-key') !== API_KEY) { res.status(401).json({ ok: false, error: 'Chave inválida.' }); return; }
  next();
});

function startSession(id, phone) {
  var dir = authDir(id);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  sessions[id] = sessions[id] || {};
  var s = sessions[id];
  s.status = 'gerando'; s.error = null; s.qr = null; s.pairingCode = null;
  return useMultiFileAuthState(dir).then(function (authState) {
    var state = authState.state, saveCreds = authState.saveCreds;
    var sock = makeWASocket({ auth: state, printQRInTerminal: false });
    s.sock = sock;
    sock.ev.on('creds.update', saveCreds);
    sock.ev.on('connection.update', function (update) {
      var connection = update.connection, qr = update.qr, lastDisconnect = update.lastDisconnect;
      if (qr) {
        QRCode.toDataURL(qr).then(function (dataUrl) { s.qr = dataUrl; s.status = 'qr'; }).catch(function () {});
      }
      if (connection === 'open') {
        s.status = 'connected';
        s.numero = (sock.user && sock.user.id) ? sock.user.id.split(':')[0] : null;
        s.qr = null; s.pairingCode = null; s.error = null;
      }
      if (connection === 'close') {
        var code = lastDisconnect && lastDisconnect.error && lastDisconnect.error.output && lastDisconnect.error.output.statusCode;
        var deslogado = code === DisconnectReason.loggedOut;
        s.status = deslogado ? 'disconnected' : 'erro';
        if (deslogado) s.numero = null;
      }
    });
    if (phone) {
      s.status = 'connecting';
      return sock.requestPairingCode(String(phone).replace(/\D/g, '')).then(function (pairCode) {
        s.pairingCode = pairCode;
      }).catch(function (e) {
        s.status = 'erro'; s.error = e.message || 'Não consegui gerar o código.';
      });
    }
  });
}

app.post('/sessions/:id/start', function (req, res) {
  var id = req.params.id;
  var phone = req.body && req.body.phone;
  startSession(id, phone).then(function () {
    res.json({ ok: true });
  }).catch(function (e) {
    res.status(500).json({ ok: false, error: e.message || 'Falha ao iniciar a sessão.' });
  });
});

app.get('/sessions/:id/status', function (req, res) {
  var s = sessions[req.params.id];
  if (!s) { res.json({ ok: true, status: 'disconnected' }); return; }
  res.json({ ok: true, status: s.status, qr: s.qr, pairingCode: s.pairingCode, numero: s.numero, error: s.error });
});

// Resolve nome de grupo (como cadastrado na Apexx) pro JID real do WhatsApp
// consultando os grupos que esse número participa, e manda a mensagem (com
// imagem opcional, em base64) pra cada um que bater o nome.
app.post('/sessions/:id/send', function (req, res) {
  var s = sessions[req.params.id];
  if (!s || !s.sock || s.status !== 'connected') { res.status(409).json({ ok: false, error: 'Esse WhatsApp não está conectado.' }); return; }
  var numbers = (req.body && req.body.numbers) || [];
  var message = (req.body && req.body.message) || '';
  var file = req.body && req.body.file;
  if (!numbers.length) { res.status(400).json({ ok: false, error: 'Nenhum grupo de destino informado.' }); return; }
  s.sock.groupFetchAllParticipating().then(function (grupos) {
    var porNome = {};
    Object.keys(grupos).forEach(function (jid) { porNome[(grupos[jid].subject || '').trim().toLowerCase()] = jid; });
    var jids = numbers.map(function (nome) { return porNome[String(nome).trim().toLowerCase()]; }).filter(Boolean);
    if (!jids.length) { res.status(404).json({ ok: false, error: 'Não achei nenhum desses grupos nesse WhatsApp (confira o nome exato do grupo).' }); return; }
    var conteudo = file && file.dataBase64 ? { image: Buffer.from(file.dataBase64, 'base64'), caption: message } : { text: message };
    Promise.all(jids.map(function (jid) { return s.sock.sendMessage(jid, conteudo); }))
      .then(function () { res.json({ ok: true, enviados: jids.length }); })
      .catch(function (e) { res.status(502).json({ ok: false, error: e.message || 'Falha ao enviar pro WhatsApp.' }); });
  }).catch(function (e) {
    res.status(502).json({ ok: false, error: e.message || 'Não consegui listar os grupos desse WhatsApp.' });
  });
});

app.post('/sessions/:id/disconnect', function (req, res) {
  var id = req.params.id;
  var s = sessions[id];
  var done = function () {
    delete sessions[id];
    fs.rmSync(authDir(id), { recursive: true, force: true });
    res.json({ ok: true });
  };
  if (s && s.sock) { s.sock.logout().then(done).catch(done); } else { done(); }
});

app.listen(PORT, function () { console.log('Servidor WhatsApp (Baileys) rodando na porta ' + PORT); });
