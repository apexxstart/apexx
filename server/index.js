// Servidor real de WhatsApp (Baileys) — processo que fica rodando o tempo todo,
// mantendo a sessão aberta. Não roda na Vercel (funções lá são sem estado e
// morrem a cada chamada); implanta em qualquer host que mantenha processo vivo
// (Railway, Fly.io, Render, uma VPS). As rotas abaixo são exatamente as que
// api/whatsapp-start.js, api/whatsapp-status.js e api/whatsapp-disconnect.js
// (na Vercel) já chamam via WA_SERVER_URL/WA_SERVER_KEY.
require('dotenv').config();
var crypto = require('crypto');
var express = require('express');
var fs = require('fs');
var path = require('path');
var QRCode = require('qrcode');
var baileys = require('@whiskeysockets/baileys');
var makeWASocket = baileys.default;
var useMultiFileAuthState = baileys.useMultiFileAuthState;
var DisconnectReason = baileys.DisconnectReason;
var proto = baileys.proto;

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

// Depois de conectar, descobre os grupos (marcando quais são de uma comunidade
// e se esse número pode postar neles) e os canais que esse número já segue —
// é dessa lista real que o painel escolhe destino, não de nome digitado à mão.
function buscarGrupos(s) {
  if (!s.sock || s.status !== 'connected') return Promise.resolve();
  return s.sock.groupFetchAllParticipating().then(function (todos) {
    var base = function (v) { return String(v || '').split(/[:@]/)[0]; };
    var meus = [s.sock.user && s.sock.user.id, s.sock.user && s.sock.user.lid].map(base).filter(Boolean);
    s.grupos = Object.keys(todos).map(function (jid) { return todos[jid]; }).filter(function (g) { return !g.isCommunity; }).map(function (g) {
      var eu = (g.participants || []).filter(function (p) { return [p.id, p.lid, p.phoneNumber].some(function (v) { return v && meus.indexOf(base(v)) >= 0; }); })[0];
      return {
        jid: g.id, nome: g.subject || 'Sem nome', membros: (g.participants || []).length,
        comunidade: g.isCommunityAnnounce ? 'avisos' : g.linkedParent ? 'grupo' : '',
        semEnvio: !!(g.announce && eu && !eu.admin)
      };
    });
  }).catch(function (e) { s.erroGrupos = e.message; });
}
function buscarCanais(s) {
  if (!s.sock || s.status !== 'connected') return Promise.resolve();
  return s.sock.query({
    tag: 'iq',
    attrs: { id: s.sock.generateMessageTag(), type: 'get', to: '@s.whatsapp.net', xmlns: 'w:mex' },
    content: [{ tag: 'query', attrs: { query_id: '6388546374527196' }, content: Buffer.from(JSON.stringify({ variables: {} }), 'utf-8') }]
  }).then(function (resposta) {
    var filhos = Array.isArray(resposta && resposta.content) ? resposta.content : [];
    var resultado = filhos.filter(function (c) { return c.tag === 'result'; })[0];
    var dados = JSON.parse(Buffer.from((resultado && resultado.content) || '{}').toString());
    var lista = dados && dados.data && dados.data.xwa2_newsletter_subscribed;
    if (!Array.isArray(lista)) throw new Error((dados && dados.errors && dados.errors[0] && dados.errors[0].message) || 'resposta inesperada');
    s.canais = s.canais || {};
    lista.forEach(function (c) {
      if (!c || !c.id) return;
      s.canais[c.id] = { nome: (c.thread_metadata && c.thread_metadata.name && c.thread_metadata.name.text) || 'Canal', membros: Number(c.thread_metadata && c.thread_metadata.subscribers_count) || 0 };
    });
  }).catch(function (e) { s.erroCanais = e.message; });
}

function startSession(id, phone) {
  var dir = authDir(id);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  sessions[id] = sessions[id] || {};
  var s = sessions[id];
  s.status = 'gerando'; s.error = null; s.qr = null; s.pairingCode = null; s.grupos = s.grupos || []; s.canais = s.canais || {};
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
        buscarGrupos(s).then(function () { return buscarCanais(s); });
      }
      if (connection === 'close') {
        var code = lastDisconnect && lastDisconnect.error && lastDisconnect.error.output && lastDisconnect.error.output.statusCode;
        var deslogado = code === DisconnectReason.loggedOut;
        s.status = deslogado ? 'disconnected' : 'erro';
        if (deslogado) s.numero = null;
      }
    });
    sock.ev.on('groups.upsert', function () { buscarGrupos(s); });
    // Grupo não tem "puxar histórico" como canal — só dá pra ler o que chegar
    // dali pra frente, então guarda um buffer das últimas mensagens de cada
    // grupo enquanto o número fica conectado.
    s.mensagensGrupo = s.mensagensGrupo || {};
    sock.ev.on('messages.upsert', function (up) {
      (up.messages || []).forEach(function (m) {
        var jid = m.key && m.key.remoteJid;
        if (!jid || !jid.endsWith('@g.us') || !m.message) return;
        var texto = textoDe(m.message);
        if (!texto) return;
        var buf = s.mensagensGrupo[jid] = s.mensagensGrupo[jid] || [];
        buf.push({ texto: texto, quando: Number(m.messageTimestamp) || Math.floor(Date.now() / 1000) });
        if (buf.length > 200) buf.splice(0, buf.length - 200);
      });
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

// Lista real: grupos (com a comunidade deles, se houver) e canais que esse
// número já segue — é daqui que o painel escolhe destino, nunca de nome digitado.
app.get('/sessions/:id/destinos', function (req, res) {
  var s = sessions[req.params.id];
  if (!s || s.status !== 'connected') { res.json({ ok: true, grupos: [], canais: [] }); return; }
  var canais = Object.keys(s.canais || {}).map(function (jid) { return { jid: jid, nome: s.canais[jid].nome, membros: s.canais[jid].membros }; });
  res.json({ ok: true, grupos: s.grupos || [], canais: canais });
});

// Passa a seguir um canal a partir do link whatsapp.com/channel/<codigo> ou do
// código já isolado (sem uso no painel hoje — ele lê de grupo/comunidade/canal
// já descoberto em /destinos, mas fica disponível se precisar seguir um canal
// que esse número ainda não segue).
app.post('/sessions/:id/canal/seguir', function (req, res) {
  var s = sessions[req.params.id];
  if (!s || !s.sock || s.status !== 'connected') { res.status(409).json({ ok: false, error: 'Esse WhatsApp não está conectado.' }); return; }
  var link = String((req.body && req.body.link) || '').trim();
  var m = /whatsapp\.com\/channel\/([A-Za-z0-9_-]{10,60})/.exec(link);
  var codigo = m ? m[1] : (/^[A-Za-z0-9_-]{10,60}$/.test(link) ? link : '');
  if (!codigo) { res.status(400).json({ ok: false, error: 'Cole o link do canal (whatsapp.com/channel/...).' }); return; }
  s.sock.newsletterMetadata('invite', codigo).then(function (dados) {
    if (!dados || !dados.id) throw new Error('Canal não encontrado.');
    var nome = dados.name || (dados.thread_metadata && dados.thread_metadata.name && dados.thread_metadata.name.text) || 'Canal';
    s.canais = s.canais || {};
    s.canais[dados.id] = { nome: nome, membros: Number(dados.subscribers || (dados.thread_metadata && dados.thread_metadata.subscribers_count)) || 0 };
    res.json({ ok: true, jid: dados.id, nome: nome });
  }).catch(function (e) { res.status(502).json({ ok: false, error: e.message || 'Não consegui seguir esse canal.' }); });
});

// Lê as últimas publicações de um grupo, comunidade ou canal (texto só — a
// foto da oferta vem da loja). Canal puxa histórico sob demanda; grupo não
// tem isso no WhatsApp, então devolve o que foi capturado ao vivo desde que
// esse número ficou conectado. Preço/cupom são extraídos no front.
function filhos(no) { return Array.isArray(no && no.content) ? no.content : []; }
function acharPublicacoes(no, saida) {
  saida = saida || [];
  var corpo = no && no.tag === 'message' && filhos(no).filter(function (f) { return f.tag === 'plaintext'; })[0];
  if (corpo && corpo.content) {
    try { saida.push({ mensagem: proto.Message.decode(corpo.content), quando: Number(no.attrs && no.attrs.t) || 0 }); } catch (e) { /* ilegível */ }
  }
  filhos(no).forEach(function (f) { acharPublicacoes(f, saida); });
  return saida;
}
function textoDe(m) { return (m && (m.conversation || (m.extendedTextMessage && m.extendedTextMessage.text) || (m.imageMessage && m.imageMessage.caption) || (m.videoMessage && m.videoMessage.caption))) || ''; }
app.post('/sessions/:id/canal/ler', function (req, res) {
  var s = sessions[req.params.id];
  if (!s || !s.sock || s.status !== 'connected') { res.status(409).json({ ok: false, error: 'Esse WhatsApp não está conectado.' }); return; }
  var jid = String((req.body && req.body.jid) || '');
  if (jid.endsWith('@g.us')) {
    // Grupo não tem busca retroativa: devolve o que já foi capturado ao vivo
    // desde que esse número ficou conectado (ver messages.upsert acima).
    var posts = ((s.mensagensGrupo && s.mensagensGrupo[jid]) || []).map(function (p) { return { texto: p.texto.slice(0, 3000), quando: p.quando }; });
    res.json({ ok: true, posts: posts });
    return;
  }
  if (!jid.endsWith('@newsletter')) { res.status(400).json({ ok: false, error: 'Só dá pra ler grupo ou canal.' }); return; }
  var pedir = function () { return s.sock.query({ tag: 'iq', attrs: { id: s.sock.generateMessageTag(), type: 'get', xmlns: 'newsletter', to: '@s.whatsapp.net' }, content: [{ tag: 'messages', attrs: { type: 'jid', jid: jid, count: '40' } }] }); };
  pedir().then(function (resposta) { return acharPublicacoes(resposta); }).catch(function () {
    return s.sock.newsletterFetchMessages(jid, 40).then(function (resposta) { return acharPublicacoes(resposta); });
  }).then(function (achadas) {
    var posts2 = achadas.map(function (p) { return { texto: textoDe(p.mensagem).slice(0, 3000), quando: p.quando }; }).filter(function (p) { return p.texto; });
    res.json({ ok: true, posts: posts2 });
  }).catch(function (e) { res.status(502).json({ ok: false, error: e.message || 'Não consegui ler esse canal.' }); });
});

// Foto com legenda em CANAL: a biblioteca sobe a foto no lugar errado pra
// canal e o WhatsApp não publica — sobe pro endereço certo "na mão".
function enviarFotoNoCanal(sock, jid, imagem, legenda) {
  var hash = crypto.createHash('sha256').update(imagem).digest();
  var token = hash.toString('base64url');
  return sock.refreshMediaConn(true).then(function (conexao) {
    var hosts = (conexao && conexao.hosts) || [];
    var tentar = function (i) {
      if (i >= hosts.length) throw new Error('a foto não subiu (sem servidor de mídia)');
      var host = hosts[i];
      return fetch('https://' + host.hostname + '/newsletter/newsletter-image/' + token + '?auth=' + encodeURIComponent(conexao.auth) + '&token=' + token, {
        method: 'POST', headers: { Origin: 'https://web.whatsapp.com', 'Content-Type': 'application/octet-stream' }, body: imagem
      }).then(function (resposta) { return resposta.json().catch(function () { return null; }).then(function (dados) {
        if (resposta.ok && dados && dados.direct_path) return dados;
        return tentar(i + 1);
      }); }).catch(function () { return tentar(i + 1); });
    };
    return tentar(0);
  }).then(function (subida) {
    var mensagem = proto.Message.fromObject({
      imageMessage: { url: subida.url, directPath: subida.direct_path, mimetype: 'image/jpeg', caption: legenda, fileSha256: hash, fileLength: imagem.length }
    });
    var id = baileys.generateMessageIDV2 ? baileys.generateMessageIDV2(sock.user && sock.user.id) : ('3EB0' + crypto.randomBytes(8).toString('hex').toUpperCase());
    return sock.sendNode({
      tag: 'message',
      attrs: Object.assign({ to: jid, id: id, type: 'media' }, subida.handle ? { media_id: String(subida.handle) } : {}),
      content: [{ tag: 'plaintext', attrs: { mediatype: 'image' }, content: proto.Message.encode(mensagem).finish() }]
    }).then(function () { return id; });
  });
}
// Enquete em CANAL: a biblioteca não marca a mensagem como criação de enquete,
// o que os canais exigem.
function enviarEnqueteNoCanal(sock, jid, pergunta, opcoes) {
  var mensagem = proto.Message.fromObject({ pollCreationMessageV3: { name: pergunta, options: opcoes.map(function (optionName) { return { optionName: optionName }; }), selectableOptionsCount: 1 } });
  var id = baileys.generateMessageIDV2 ? baileys.generateMessageIDV2(sock.user && sock.user.id) : ('3EB0' + crypto.randomBytes(8).toString('hex').toUpperCase());
  return sock.sendNode({
    tag: 'message',
    attrs: { to: jid, id: id, type: 'poll' },
    content: [{ tag: 'meta', attrs: { polltype: 'creation' } }, { tag: 'plaintext', attrs: {}, content: proto.Message.encode(mensagem).finish() }]
  }).then(function () { return id; });
}

// Manda pros destinos por JID real (grupo, comunidade ou canal — descobertos
// em /destinos). Canal usa o envio especial de foto/enquete; o resto é normal.
app.post('/sessions/:id/send', function (req, res) {
  var s = sessions[req.params.id];
  if (!s || !s.sock || s.status !== 'connected') { res.status(409).json({ ok: false, error: 'Esse WhatsApp não está conectado.' }); return; }
  var alvos = (req.body && req.body.jids) || (req.body && req.body.numbers) || [];
  var message = (req.body && req.body.message) || '';
  var file = req.body && req.body.file;
  var poll = req.body && req.body.poll;
  if (!alvos.length) { res.status(400).json({ ok: false, error: 'Nenhum destino informado.' }); return; }
  // compatibilidade: se vier nome em vez de jid, resolve pelos grupos já descobertos
  var porNome = {};
  (s.grupos || []).forEach(function (g) { porNome[g.nome.trim().toLowerCase()] = g.jid; });
  Object.keys(s.canais || {}).forEach(function (jid) { porNome[s.canais[jid].nome.trim().toLowerCase()] = jid; });
  var jids = alvos.map(function (a) { return a.indexOf('@') > 0 ? a : porNome[String(a).trim().toLowerCase()]; }).filter(Boolean);
  if (!jids.length) { res.status(404).json({ ok: false, error: 'Não achei nenhum desses destinos nesse WhatsApp.' }); return; }
  var enviarUm = function (jid) {
    if (jid.endsWith('@newsletter') && file && file.dataBase64) return enviarFotoNoCanal(s.sock, jid, Buffer.from(file.dataBase64, 'base64'), message);
    if (jid.endsWith('@newsletter') && poll) return enviarEnqueteNoCanal(s.sock, jid, poll.pergunta, poll.opcoes);
    var conteudo = poll ? { poll: { name: poll.pergunta, values: poll.opcoes, selectableCount: 1 } }
      : (file && file.dataBase64) ? { image: Buffer.from(file.dataBase64, 'base64'), caption: message } : { text: message };
    return s.sock.sendMessage(jid, conteudo);
  };
  Promise.all(jids.map(function (jid) { return enviarUm(jid); }))
    .then(function () { res.json({ ok: true, enviados: jids.length }); })
    .catch(function (e) { res.status(502).json({ ok: false, error: e.message || 'Falha ao enviar pro WhatsApp.' }); });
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
