// Conversas: o robô mantém ligado o WhatsApp de atendimento de cada cliente e espelha as
// conversas privadas no banco por 7 dias. O painel lê e responde por aqui.
//   cv_cfg:<sessão>            quem atende por este número (gravado pelo painel)
//   cv_c:<emp>:<cli>:<número>  a conversa (mensagens dos últimos 7 dias)
//   cv_f:<emp>:<cli>:<msg>     foto/áudio/vídeo comprimidos (apagados com a mensagem)
//   cv_p:<emp>:<cli>:<número>  foto do contato
var fs = require('fs');
var os = require('os');
var path = require('path');
var cp = require('child_process');
var baileys = require('@whiskeysockets/baileys');
var pino = require('pino');
var supa = require('./supa');
var wa = require('./wa-core');

var SETE_DIAS = 7 * 864e5;
var MAX_MSGS = 500;
var BRASILIA = -3 * 3600 * 1000;
var cfgs = {};        // sessão -> { emp, cli, fora }
var chats = {};       // id da conversa -> payload (cache do turno)
var nossos = {};      // ids de mensagens que o painel mandou (não duplicar)
var fila = {};        // gravações em série por conversa
var fotoVista = {};
var temFfmpeg = null;
var silencioso = pino({ level: 'silent' });

function log() { console.log.apply(console, [new Date().toISOString().slice(11, 19), 'conversas:'].concat([].slice.call(arguments))); }
function numDe(jid) { return String(jid || '').split('@')[0].split(':')[0]; }
function ehPrivado(jid) { return /@(s\.whatsapp\.net|lid)$/.test(String(jid || '')); }
function idConversa(cfg, num) { return 'cv_c:' + cfg.emp + ':' + cfg.cli + ':' + num; }
function b64(u8) { return u8 && u8.length ? Buffer.from(u8).toString('base64') : ''; }

// ---------- compressão (ffmpeg já vem no runner do GitHub) ----------
function ffmpegOk() {
  if (temFfmpeg === null) { try { cp.execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); temFfmpeg = true; } catch (e) { temFfmpeg = false; log('sem ffmpeg: vídeo fica só com a miniatura'); } }
  return temFfmpeg;
}
function ffmpeg(entrada, extEntrada, args, extSaida) {
  var base = path.join(os.tmpdir(), 'cv_' + Date.now() + '_' + Math.floor(Math.random() * 1e6));
  var ent = base + '.' + extEntrada, sai = base + '_o.' + extSaida;
  fs.writeFileSync(ent, entrada);
  return new Promise(function (res, rej) {
    cp.execFile('ffmpeg', ['-y', '-loglevel', 'error', '-i', ent].concat(args, [sai]), { timeout: 180000 }, function (err) {
      var out = null; try { if (!err) out = fs.readFileSync(sai); } catch (e) {}
      try { fs.unlinkSync(ent); } catch (e) {} try { fs.unlinkSync(sai); } catch (e) {}
      if (err || !out) rej(err || new Error('ffmpeg sem saída')); else res(out);
    });
  });
}
async function comprimir(buf, tipo, mime) {
  try {
    if (tipo === 'audio') return { buf: buf, mime: mime && /ogg/.test(mime) ? 'audio/ogg' : (mime || 'audio/ogg') }; // o áudio do WhatsApp já é pequeno
    if (tipo === 'imagem' || tipo === 'sticker') {
      if (tipo === 'sticker' || buf.length < 150 * 1024 || !ffmpegOk()) return { buf: buf, mime: mime || 'image/jpeg' };
      return { buf: await ffmpeg(buf, 'img', ['-vf', "scale='min(1280,iw)':-2", '-q:v', '6', '-frames:v', '1'], 'jpg'), mime: 'image/jpeg' };
    }
    if (tipo === 'video') {
      if (!ffmpegOk()) return null;
      return { buf: await ffmpeg(buf, 'mp4', ['-t', '180', '-vf', "scale=-2:'min(360,ih)'", '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '32', '-maxrate', '320k', '-bufsize', '640k', '-c:a', 'aac', '-b:a', '48k', '-ac', '1', '-movflags', '+faststart'], 'mp4'), mime: 'video/mp4' };
    }
    if (tipo === 'doc') return buf.length <= 2 * 1024 * 1024 ? { buf: buf, mime: mime || 'application/octet-stream' } : null;
  } catch (e) { log('compressão falhou:', e.message); }
  return tipo === 'imagem' ? { buf: buf, mime: mime || 'image/jpeg' } : null;
}

// ---------- leitura da mensagem ----------
function desembrulha(m) {
  if (!m) return null;
  if (m.ephemeralMessage) return desembrulha(m.ephemeralMessage.message);
  if (m.viewOnceMessage) return desembrulha(m.viewOnceMessage.message);
  if (m.viewOnceMessageV2) return desembrulha(m.viewOnceMessageV2.message);
  if (m.documentWithCaptionMessage) return desembrulha(m.documentWithCaptionMessage.message);
  if (m.editedMessage) return null;
  return m;
}
function conteudo(m) {
  m = desembrulha(m); if (!m) return null;
  if (m.conversation) return { tipo: 'texto', txt: m.conversation };
  if (m.extendedTextMessage) return { tipo: 'texto', txt: m.extendedTextMessage.text || '' };
  if (m.imageMessage) return { tipo: 'imagem', txt: m.imageMessage.caption || '', mini: b64(m.imageMessage.jpegThumbnail), mime: m.imageMessage.mimetype, midia: true };
  if (m.videoMessage) return { tipo: 'video', txt: m.videoMessage.caption || '', mini: b64(m.videoMessage.jpegThumbnail), mime: m.videoMessage.mimetype, dur: m.videoMessage.seconds, midia: true };
  if (m.audioMessage) return { tipo: 'audio', txt: '', mime: m.audioMessage.mimetype, dur: m.audioMessage.seconds, midia: true };
  if (m.documentMessage) return { tipo: 'doc', txt: m.documentMessage.caption || '', nome: m.documentMessage.fileName || 'arquivo', mime: m.documentMessage.mimetype, midia: true };
  if (m.stickerMessage) return { tipo: 'sticker', txt: '', mime: m.stickerMessage.mimetype || 'image/webp', midia: true };
  if (m.locationMessage) return { tipo: 'local', txt: m.locationMessage.name || '' };
  if (m.contactMessage) return { tipo: 'contato', txt: m.contactMessage.displayName || '' };
  if (m.buttonsResponseMessage) return { tipo: 'texto', txt: m.buttonsResponseMessage.selectedDisplayText || '' };
  if (m.listResponseMessage) return { tipo: 'texto', txt: m.listResponseMessage.title || '' };
  return null;
}
function previa(msg) {
  var r = { imagem: '📷 Foto', video: '🎬 Vídeo', audio: '🎤 Áudio', doc: '📄 ' + (msg.nome || 'Documento'), sticker: 'Figurinha', local: '📍 Localização', contato: '👤 Contato' }[msg.tipo];
  return (msg.txt ? (r ? r + ' · ' : '') + msg.txt : r || '').slice(0, 120);
}

// ---------- gravação ----------
function emSerie(id, fn) {
  var p = (fila[id] || Promise.resolve()).then(fn).catch(function (e) { log('gravar', e.message); });
  fila[id] = p; return p;
}
async function linha(id) {
  if (!(id in chats)) { try { chats[id] = await supa.ler(id); } catch (e) { chats[id] = null; throw e; } }
  return chats[id];
}
function anotar(cfg, jid, nome, msg, arquivo, tel) {
  var num = numDe(jid), id = idConversa(cfg, num);
  return emSerie(id, async function () {
    var c = (await linha(id)) || { jid: jid, num: num, nome: '', msgs: [], entradas: [] };
    chats[id] = c;
    c.msgs = c.msgs || [];
    if (c.msgs.some(function (x) { return x.id === msg.id; })) return;
    if (nome && !msg.eu) c.nome = nome;
    c.jid = jid; c.num = num;
    if (tel) c.tel = tel; // @lid: o WhatsApp esconde o número; guarda o telefone real quando ele vem junto
    if (arquivo && arquivo.buf) {
      var fid = 'cv_f:' + cfg.emp + ':' + cfg.cli + ':' + String(msg.id).replace(/[^\w-]/g, '');
      await supa.escrever(fid, { mime: arquivo.mime, b64: arquivo.buf.toString('base64'), t: msg.t });
      msg.arq = fid;
    }
    c.msgs.push(msg);
    c.msgs.sort(function (a, b) { return a.t - b.t; });
    var limite = Date.now() - SETE_DIAS, velhas = [];
    c.msgs = c.msgs.filter(function (x) { if (x.t < limite) { velhas.push(x); return false; } return true; });
    if (c.msgs.length > MAX_MSGS) velhas = velhas.concat(c.msgs.splice(0, c.msgs.length - MAX_MSGS));
    velhas.forEach(function (x) { if (x.arq) supa.escrever(x.arq, { apagado: true }).catch(function () {}); });
    if (!msg.eu) { c.entradas = (c.entradas || []).concat(msg.t).filter(function (t) { return t >= limite; }).slice(-50); c.ultContato = msg.t; }
    var ult = c.msgs[c.msgs.length - 1];
    c.ultima = previa(ult); c.ultimaEm = ult.t; c.ultimaEu = !!ult.eu; c.vazio = false;
    await supa.escrever(id, c);
    contato(cfg, c, msg);
  });
}
// Quem escreve pela primeira vez vira contato na hora, já com o atendente da vez, sem depender de ninguém com o painel aberto.
var contatos = {};
function contato(cfg, c, msg) {
  var base = cfg.emp + ':' + cfg.cli, id = 'cv_l:' + base + ':' + c.num;
  if (contatos[id]) return Promise.resolve();
  return emSerie('contato:' + base, async function () {
    if (contatos[id]) return;
    if (await supa.ler(id)) { contatos[id] = true; return; }
    var hoje = diaBr(Date.now()), quem = cfg.rodizio && cfg.equipe.length ? await daVez(base, cfg.equipe, hoje) : '';
    await supa.escrever(id, { id: c.num, num: c.num, nome: c.nome || '', tel: telBr(c.tel), proc: '', dataProc: '', hora: '', origem: 'WhatsApp', status: 'novo', atendente: quem, valor: 0, extras: {}, obs: '', criadoEm: Date.now(), data: diaBr(msg.t) });
    contatos[id] = true;
  });
}
function diaBr(t) { return new Date(t + BRASILIA).toISOString().slice(0, 10); }
function telBr(n) { var d = String(n || ''); if (d.length >= 12 && d.indexOf('55') === 0) d = d.slice(2); return d.length === 11 ? d.slice(0, 2) + ' ' + d.slice(2, 7) + '-' + d.slice(7) : d.length === 10 ? d.slice(0, 2) + ' ' + d.slice(2, 6) + '-' + d.slice(6) : n ? '+' + n : ''; }
// Rodízio: quem recebeu menos contatos hoje.
async function daVez(base, equipe, hoje) {
  var l = await supa.consultar('select=quem:payload->>atendente&id=like.' + encodeURIComponent('cv_l:' + base + ':') + '*&payload->>data=eq.' + hoje + '&limit=5000');
  var n = {}; equipe.forEach(function (q) { n[q] = 0; }); l.forEach(function (x) { if (x.quem in n) n[x.quem]++; });
  return equipe.slice().sort(function (a, b) { return n[a] - n[b]; })[0];
}
async function baixar(m, sock) {
  return baileys.downloadMediaMessage(m, 'buffer', {}, { logger: silencioso, reuploadRequest: sock.updateMediaMessage });
}
async function foto(cfg, sock, jid) {
  var num = numDe(jid), k = cfg.emp + ':' + cfg.cli + ':' + num;
  if (fotoVista[k]) return; fotoVista[k] = true;
  try {
    var atual = await supa.ler('cv_p:' + k);
    if (atual && Date.now() - (atual.em || 0) < 3 * 864e5) return;
    var url = await sock.profilePictureUrl(jid, 'preview').catch(function () { return null; });
    var dado = '';
    if (url) { var r = await fetch(url); if (r.ok) dado = 'data:image/jpeg;base64,' + Buffer.from(await r.arrayBuffer()).toString('base64'); }
    await supa.escrever('cv_p:' + k, { foto: dado, em: Date.now() });
  } catch (e) {}
}
function horaBr(t) { var d = new Date(t + BRASILIA); return { h: d.getUTCHours() + d.getUTCMinutes() / 60, dia: d.getUTCDay() }; }
function foraDoHorario(fora, t) {
  if (!fora || !fora.on) return false;
  var x = horaBr(t), ini = Number(fora.ini) || 0, fim = fora.fim == null ? 24 : Number(fora.fim);
  if (fora.uteis && (x.dia === 0 || x.dia === 6)) return true;
  return ini < fim ? (x.h < ini || x.h >= fim) : (x.h >= fim && x.h < ini);
}
async function respostaFora(cfg, sid, jid, t) {
  if (!foraDoHorario(cfg.fora, t) || !cfg.fora.texto) return;
  var id = idConversa(cfg, numDe(jid)), c = await linha(id).catch(function () { return null; });
  if (c && c.foraEm && Date.now() - c.foraEm < 12 * 3600e3) return;
  if (c) c.foraEm = Date.now();
  await enviar(sid, { jid: jid, texto: cfg.fora.texto, autor: 'Automático' }).catch(function (e) { log('fora do horário', e.message); });
  var c2 = chats[id]; if (c2) { c2.foraEm = Date.now(); supa.escrever(id, c2).catch(function () {}); }
}

// ---------- o que chega ----------
var inicio = Date.now();
wa.ouvintes.push(function (sid, sock, up) {
  var cfg = cfgs[sid]; if (!cfg) return;
  (up.messages || []).forEach(function (m) {
    var jid = m.key && m.key.remoteJid;
    if (!ehPrivado(jid) || !m.message) return;
    var t = (Number(m.messageTimestamp) || Math.floor(Date.now() / 1000)) * 1000;
    if (t < Date.now() - SETE_DIAS) return;
    var eu = !!m.key.fromMe, id = m.key.id;
    if (eu && nossos[id]) return;
    var c = conteudo(m.message); if (!c) return;
    var msg = { id: id, eu: eu, t: t, tipo: c.tipo, txt: c.txt || '' };
    if (c.mini) msg.mini = c.mini; if (c.dur) msg.dur = c.dur; if (c.nome) msg.nome = c.nome;
    if (eu) msg.autor = 'Celular';
    var nome = eu ? '' : (m.pushName || '');
    (async function () {
      var arq = null;
      if (c.midia) { try { arq = await comprimir(await baixar(m, sock), c.tipo, c.mime); } catch (e) { log('mídia não baixou', e.message); } }
      var pn = m.key.senderPn || m.key.remoteJidAlt || m.key.participantPn || '';
      await anotar(cfg, jid, nome, msg, arq, /@s\.whatsapp\.net$/.test(pn) ? numDe(pn) : (/@s\.whatsapp\.net$/.test(jid) ? numDe(jid) : ''));
      if (!eu) { foto(cfg, sock, jid); if (up.type === 'notify' && t > inicio - 60000) respostaFora(cfg, sid, jid, t); }
    })();
  });
});

// ---------- o que sai ----------
async function enviar(sid, body) {
  var s = wa.sessions[sid], cfg = cfgs[sid];
  if (!cfg) throw new Error('Este número não está configurado para atender.');
  if (!s || !s.sock || s.status !== 'connected') throw new Error('O WhatsApp de atendimento não está conectado.');
  var jid = body.jid, a = body.arquivo, tipo = 'texto', guardar = null, conteudoMsg, mini = '';
  if (a && a.b64) {
    var buf = Buffer.from(a.b64, 'base64'); tipo = a.tipo;
    if (tipo === 'audio') {
      var ogg = buf;
      if (!/ogg/.test(a.mime || '') && ffmpegOk()) { try { ogg = await ffmpeg(buf, 'webm', ['-vn', '-c:a', 'libopus', '-b:a', '24k', '-ac', '1'], 'ogg'); } catch (e) { log('áudio sem conversão', e.message); } }
      conteudoMsg = { audio: ogg, mimetype: 'audio/ogg; codecs=opus', ptt: true, seconds: Math.round(a.dur || 0) };
      guardar = { buf: ogg, mime: 'audio/ogg' };
    } else if (tipo === 'imagem') { conteudoMsg = { image: buf, caption: body.texto || '' }; guardar = await comprimir(buf, 'imagem', a.mime); }
    else if (tipo === 'video') { conteudoMsg = { video: buf, caption: body.texto || '' }; guardar = await comprimir(buf, 'video', a.mime); }
    else { conteudoMsg = { document: buf, mimetype: a.mime || 'application/octet-stream', fileName: a.nome || 'arquivo', caption: body.texto || '' }; guardar = await comprimir(buf, 'doc', a.mime); }
  } else conteudoMsg = { text: body.texto || '' };
  var r = await s.sock.sendMessage(jid, conteudoMsg);
  var id = (r && r.key && r.key.id) || ('x' + Date.now());
  nossos[id] = true;
  var msg = { id: id, eu: true, t: Date.now(), tipo: tipo, txt: body.texto || '', tmp: body.tmp || '', autor: body.autor || '' };
  if (a && a.nome && tipo === 'doc') msg.nome = a.nome; if (a && a.dur) msg.dur = a.dur; if (mini) msg.mini = mini;
  await anotar(cfg, jid, '', msg, guardar);
  return { ok: true, id: id };
}

// ---------- quem atende ----------
async function lerCfgs() {
  var linhas = await supa.listar('id=like.cv_cfg:*');
  var novo = {};
  linhas.forEach(function (l) { var p = l.payload || {}; if (p.atender && p.empresaId && p.clienteId) novo[l.id.slice(7)] = { emp: p.empresaId, cli: p.clienteId, fora: p.fora || null, rodizio: !!p.rodizio, equipe: Array.isArray(p.equipe) ? p.equipe : [] }; });
  cfgs = novo;
  return Object.keys(cfgs);
}
function atende(sid) { return !!cfgs[sid]; }

module.exports = { lerCfgs: lerCfgs, atende: atende, enviar: enviar, sids: function () { return Object.keys(cfgs); }, _foraDoHorario: foraDoHorario, _conteudo: conteudo, _contato: contato };
