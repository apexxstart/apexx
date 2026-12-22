// Núcleo do Baileys, sem Express -- usado tanto pelo servidor local
// (index.js, pra rodar na sua máquina se quiser) quanto pelo runner que
// o GitHub Actions executa (run-once.js). Extraído de index.js sem mudar
// a lógica: só tirou as rotas HTTP de cima.
var crypto = require('crypto');
var fs = require('fs');
var path = require('path');
var QRCode = require('qrcode');
var baileys = require('@whiskeysockets/baileys');
// Os logs do Actions são públicos neste repositório: a biblioteca não pode registrar nada.
var pino = require('pino');
var makeWASocket = baileys.default;
var useMultiFileAuthState = baileys.useMultiFileAuthState;
var DisconnectReason = baileys.DisconnectReason;
var fetchLatestBaileysVersion = baileys.fetchLatestBaileysVersion;
var proto = baileys.proto;
// Sem isso o WhatsApp recusa a conexão na hora (versão do protocolo
// desatualizada) -- guarda em memória pelo tempo do processo, já que ele
// roda uma vez e termina (ver run-once.js).
var versaoCache = null;
// Quem mais quer ouvir as mensagens (ex.: Conversas): fn(sessão, socket, evento).
var ouvintes = [];
function versaoAtual() {
  if (versaoCache) return Promise.resolve(versaoCache);
  return fetchLatestBaileysVersion().then(function (r) { versaoCache = r.version; return versaoCache; }).catch(function () { return undefined; });
}

var SESSIONS_DIR = path.join(__dirname, 'sessions');
if (!fs.existsSync(SESSIONS_DIR)) fs.mkdirSync(SESSIONS_DIR);

// id -> { sock, status, qr, pairingCode, numero, error, grupos, canais, mensagensGrupo }
var sessions = {};

function authDir(id) { return path.join(SESSIONS_DIR, id.replace(/[^a-zA-Z0-9_-]/g, '_')); }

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
    var filhos0 = Array.isArray(resposta && resposta.content) ? resposta.content : [];
    var resultado = filhos0.filter(function (c) { return c.tag === 'result'; })[0];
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
// Canal pelo link de convite (whatsapp.com/channel/XXXX): devolve o jid e o nome; segue se ainda não segue.
function canalPorLink(id, link) {
  var s = sessions[id];
  if (!s || !s.sock || s.status !== 'connected') return Promise.reject(new Error('Esse WhatsApp não está conectado.'));
  var cod = String(link || '').trim().replace(/^https?:\/\/(www\.)?whatsapp\.com\/channel\//i, '').split(/[/?#]/)[0];
  if (!cod) return Promise.reject(new Error('Link de canal inválido.'));
  return s.sock.newsletterMetadata('invite', cod).then(function (md) {
    if (!md || !md.id) throw new Error('Canal não encontrado.');
    var nome = md.name || (md.thread_metadata && md.thread_metadata.name && md.thread_metadata.name.text) || 'Canal';
    s.canais = s.canais || {}; s.canais[md.id] = { nome: nome, membros: Number(md.subscribers || 0) };
    var dono = md.viewer_metadata && /owner|admin/i.test(String(md.viewer_metadata.role || ''));
    return (dono || !s.sock.newsletterFollow ? Promise.resolve() : s.sock.newsletterFollow(md.id).catch(function () {})).then(function () { return { jid: md.id, nome: nome }; });
  });
}
function textoDe(m) { return (m && (m.conversation || (m.extendedTextMessage && m.extendedTextMessage.text) || (m.imageMessage && m.imageMessage.caption) || (m.videoMessage && m.videoMessage.caption))) || ''; }

function estaPareado(id) {
  try { return !!JSON.parse(fs.readFileSync(path.join(authDir(id), 'creds.json'), 'utf8')).account; } catch (e) { return false; }
}
function apagarCredenciais(id) { fs.rmSync(authDir(id), { recursive: true, force: true }); }

function startSession(id, phone) {
  var dir = authDir(id);
  fs.mkdirSync(dir, { recursive: true });
  var s = sessions[id] = sessions[id] || {};
  s.status = phone ? 'connecting' : 'gerando'; s.error = null; s.qr = null; s.pairingCode = null; s.grupos = s.grupos || []; s.canais = s.canais || {};
  s.tentativas = 0;
  return abrirSocket(id, s, phone);
}

function abrirSocket(id, s, phone) {
  return Promise.all([useMultiFileAuthState(authDir(id)), versaoAtual()]).then(function (res) {
    var state = res[0].state, saveCreds = res[0].saveCreds;
    var sock = makeWASocket({ auth: state, logger: pino({ level: 'silent' }), version: res[1], browser: baileys.Browsers.ubuntu('Chrome') });
    var codigoPedido = false;
    s.sock = sock;
    sock.ev.on('creds.update', saveCreds);
    sock.ev.on('connection.update', function (update) {
      if (s.sock !== sock) return;
      var connection = update.connection, qr = update.qr, lastDisconnect = update.lastDisconnect;
      if (qr && phone) {
        // O primeiro evento de QR é o sinal de que o WhatsApp já aceita pedir o código.
        if (codigoPedido) return;
        codigoPedido = true;
        sock.requestPairingCode(phone).then(function (codigo) { s.pairingCode = codigo; }).catch(function (e) {
          s.status = 'erro'; s.error = 'O WhatsApp não gerou o código: ' + (e.message || 'falha');
        });
      } else if (qr) {
        QRCode.toDataURL(qr).then(function (dataUrl) { if (s.sock === sock && s.status !== 'connected') { s.qr = dataUrl; s.status = 'qr'; } }).catch(function () {});
      }
      if (connection === 'open') {
        s.status = 'connected'; s.tentativas = 0;
        s.numero = (sock.user && sock.user.id) ? sock.user.id.split(/[:@]/)[0] : null;
        s.qr = null; s.pairingCode = null; s.error = null;
        buscarGrupos(s).then(function () { return buscarCanais(s); }).then(function () { s.gruposLidos = true; });
      }
      if (connection === 'close') {
        var erro = lastDisconnect && lastDisconnect.error;
        var code = erro && erro.output && erro.output.statusCode;
        if (code === DisconnectReason.loggedOut) {
          s.status = 'disconnected'; s.numero = null; s.qr = null; s.pairingCode = null; s.sock = null;
          apagarCredenciais(id);
          return;
        }
        // Logo após o pareamento o WhatsApp sempre derruba a conexão (515) e espera que ela volte.
        var pareado = !!(state.creds && state.creds.account);
        if ((code === DisconnectReason.restartRequired || pareado) && s.tentativas < 5) {
          s.tentativas++; s.status = 'connecting'; s.qr = null; s.pairingCode = null;
          setTimeout(function () {
            if (s.sock !== sock) return;
            abrirSocket(id, s).catch(function (e) { s.status = 'erro'; s.error = e.message; });
          }, 1000);
          return;
        }
        if (!pareado) { expirar(id); return; }
        s.status = 'erro'; s.error = (erro && erro.message) || 'Falha na conexão.';
      }
    });
    sock.ev.on('groups.upsert', function () { buscarGrupos(s); });
    s.mensagensGrupo = s.mensagensGrupo || {};
    sock.ev.on('messages.upsert', function (up) {
      ouvintes.forEach(function (f) { try { f(id, sock, up); } catch (e) {} });
      (up.messages || []).forEach(function (m) {
        var jid = m.key && m.key.remoteJid;
        if (!jid || !(jid.endsWith('@g.us') || jid.endsWith('@newsletter')) || !m.message) return;
        // Canal que este número publica (ou segue) entra na lista mesmo sem aparecer na busca de inscritos.
        if (jid.endsWith('@newsletter') && !(s.canais || {})[jid]) {
          s.canais = s.canais || {}; s.canais[jid] = { nome: 'Canal', membros: 0 };
          if (sock.newsletterMetadata) sock.newsletterMetadata('jid', jid).then(function (md) { if (md && s.canais[jid]) s.canais[jid].nome = md.name || (md.thread_metadata && md.thread_metadata.name && md.thread_metadata.name.text) || 'Canal'; }).catch(function () {});
        }
        var texto = textoDe(m.message);
        if (!texto) return;
        var buf = s.mensagensGrupo[jid] = s.mensagensGrupo[jid] || [];
        buf.push({ texto: texto, quando: Number(m.messageTimestamp) || Math.floor(Date.now() / 1000) });
        if (buf.length > 200) buf.splice(0, buf.length - 200);
      });
    });
  });
}

function fecharSocket(s) {
  var sock = s && s.sock;
  if (!sock) return;
  s.sock = null;
  try { sock.end(undefined); } catch (e) { /* já fechado */ }
}
function expirar(id) {
  var s = sessions[id];
  if (!s) return;
  fecharSocket(s);
  s.status = 'erro'; s.error = 'Expirou sem leitura. Gere de novo.'; s.qr = null; s.pairingCode = null;
  if (!estaPareado(id)) apagarCredenciais(id);
}
function encerrar(id) { fecharSocket(sessions[id]); delete sessions[id]; }
function esperarGrupos(id, ms) {
  var limite = Date.now() + ms;
  return new Promise(function (resolve) {
    (function ver() {
      var s = sessions[id];
      if (!s || s.gruposLidos || Date.now() > limite) return resolve();
      setTimeout(ver, 300);
    })();
  });
}

function esperarConectar(id, ms) {
  var limite = Date.now() + ms;
  return new Promise(function (resolve) {
    (function ver() {
      var s = sessions[id];
      if (!s || s.status === 'connected' || s.status === 'erro' || s.status === 'disconnected' || Date.now() > limite) return resolve(!!(s && s.status === 'connected'));
      setTimeout(ver, 500);
    })();
  });
}

function iniciarPareamento(id, phone) {
  var numero = phone ? String(phone).replace(/\D/g, '') : '';
  return (estaPareado(id) ? esperarConectar(id, 15000) : Promise.resolve(false)).then(function (conectado) {
    if (conectado) return;
    fecharSocket(sessions[id]);
    delete sessions[id];
    apagarCredenciais(id);
    return startSession(id, numero || null);
  });
}

function getStatus(id) {
  var s = sessions[id];
  if (!s) return { ok: true, status: 'disconnected' };
  return { ok: true, status: s.status, qr: s.qr, pairingCode: s.pairingCode, numero: s.numero, error: s.error };
}
function getDestinos(id) {
  var s = sessions[id];
  if (!s || s.status !== 'connected') return { ok: true, grupos: [], canais: [] };
  var canais = Object.keys(s.canais || {}).map(function (jid) { return { jid: jid, nome: s.canais[jid].nome, membros: s.canais[jid].membros }; });
  return { ok: true, grupos: s.grupos || [], canais: canais };
}
function disconnectSession(id) {
  var s = sessions[id];
  var done = function () {
    fecharSocket(s);
    delete sessions[id];
    fs.rmSync(authDir(id), { recursive: true, force: true });
    return { ok: true };
  };
  if (s && s.sock && s.status === 'connected') { return s.sock.logout().then(done).catch(done); }
  return Promise.resolve(done());
}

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
function enviarEnqueteNoCanal(sock, jid, pergunta, opcoes) {
  var mensagem = proto.Message.fromObject({ pollCreationMessageV3: { name: pergunta, options: opcoes.map(function (optionName) { return { optionName: optionName }; }), selectableOptionsCount: 1 } });
  var id = baileys.generateMessageIDV2 ? baileys.generateMessageIDV2(sock.user && sock.user.id) : ('3EB0' + crypto.randomBytes(8).toString('hex').toUpperCase());
  return sock.sendNode({
    tag: 'message',
    attrs: { to: jid, id: id, type: 'poll' },
    content: [{ tag: 'meta', attrs: { polltype: 'creation' } }, { tag: 'plaintext', attrs: {}, content: proto.Message.encode(mensagem).finish() }]
  }).then(function () { return id; });
}

function sendTo(id, body) {
  var s = sessions[id];
  if (!s || !s.sock || s.status !== 'connected') return Promise.reject(Object.assign(new Error('Esse WhatsApp não está conectado.'), { status: 409 }));
  var alvos = (body && body.jids) || (body && body.numbers) || [];
  var message = (body && body.message) || '';
  var file = body && body.file;
  var poll = body && body.poll;
  if (!alvos.length) return Promise.reject(Object.assign(new Error('Nenhum destino informado.'), { status: 400 }));
  var porNome = {};
  (s.grupos || []).forEach(function (g) { porNome[g.nome.trim().toLowerCase()] = g.jid; });
  Object.keys(s.canais || {}).forEach(function (jid) { porNome[s.canais[jid].nome.trim().toLowerCase()] = jid; });
  var jids = alvos.map(function (a) { return a.indexOf('@') > 0 ? a : porNome[String(a).trim().toLowerCase()]; }).filter(Boolean);
  if (!jids.length) return Promise.reject(Object.assign(new Error('Não achei nenhum desses destinos nesse WhatsApp.'), { status: 404 }));
  var enviarUm = function (jid) {
    if (jid.endsWith('@newsletter') && file && file.dataBase64) return enviarFotoNoCanal(s.sock, jid, Buffer.from(file.dataBase64, 'base64'), message);
    if (jid.endsWith('@newsletter') && poll) return enviarEnqueteNoCanal(s.sock, jid, poll.pergunta, poll.opcoes);
    var conteudo = poll ? { poll: { name: poll.pergunta, values: poll.opcoes, selectableCount: 1 } }
      : (file && file.dataBase64) ? { image: Buffer.from(file.dataBase64, 'base64'), caption: message } : { text: message };
    return s.sock.sendMessage(jid, conteudo);
  };
  return Promise.all(jids.map(function (jid) { return enviarUm(jid); })).then(function () { return { ok: true, enviados: jids.length }; });
}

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
function lerCanal(id, jid) {
  var s = sessions[id];
  if (!s || !s.sock || s.status !== 'connected') return Promise.reject(Object.assign(new Error('Esse WhatsApp não está conectado.'), { status: 409 }));
  if (jid.endsWith('@g.us')) {
    var posts = ((s.mensagensGrupo && s.mensagensGrupo[jid]) || []).map(function (p) { return { texto: p.texto.slice(0, 3000), quando: p.quando }; });
    return Promise.resolve({ ok: true, posts: posts });
  }
  if (!jid.endsWith('@newsletter')) return Promise.reject(Object.assign(new Error('Só dá pra ler grupo ou canal.'), { status: 400 }));
  var pedir = function () { return s.sock.query({ tag: 'iq', attrs: { id: s.sock.generateMessageTag(), type: 'get', xmlns: 'newsletter', to: '@s.whatsapp.net' }, content: [{ tag: 'messages', attrs: { type: 'jid', jid: jid, count: '40' } }] }); };
  return pedir().then(function (resposta) { return acharPublicacoes(resposta); }).catch(function () {
    return s.sock.newsletterFetchMessages(jid, 40).then(function (resposta) { return acharPublicacoes(resposta); });
  }).catch(function () { return []; }).then(function (achadas) {
    var posts2 = achadas.map(function (p) { return { texto: textoDe(p.mensagem).slice(0, 3000), quando: p.quando }; }).filter(function (p) { return p.texto; });
    // Junta o que chegou ao vivo neste turno (inclui posts do próprio dono do canal).
    ((s.mensagensGrupo && s.mensagensGrupo[jid]) || []).forEach(function (p) { if (!posts2.some(function (x) { return x.texto === p.texto; })) posts2.push({ texto: p.texto.slice(0, 3000), quando: p.quando }); });
    return { ok: true, posts: posts2 };
  });
}

module.exports = {
  sessions: sessions, SESSIONS_DIR: SESSIONS_DIR, ouvintes: ouvintes,
  authDir: authDir, estaPareado: estaPareado, iniciarPareamento: iniciarPareamento, esperarConectar: esperarConectar,
  expirar: expirar, encerrar: encerrar, esperarGrupos: esperarGrupos,
  startSession: startSession, getStatus: getStatus, getDestinos: getDestinos,
  disconnectSession: disconnectSession, sendTo: sendTo, lerCanal: lerCanal, canalPorLink: canalPorLink
};
