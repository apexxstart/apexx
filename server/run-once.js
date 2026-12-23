// Robô do Achadinhos, rodando no GitHub Actions. Fica acordado ~5h40 por execução e
// sempre há outra esperando para entrar logo em seguida, então funciona sem parar:
//  - minera de hora em hora pelo WhatsApp da Apexx e pelos canais públicos do Telegram;
//  - envia a fila de cada cliente no horário certo, conectando o WhatsApp dele 2 min antes;
//  - cupom que aparece em 2+ grupos sai sozinho; enquete do nicho sai nos dias do plano do mês;
//  - atende os pedidos do painel (gerar QR/código, desconectar, minerar agora).
var fs = require('fs');
var wa = require('./wa-core');
var supa = require('./supa');
var telegram = require('./telegram');
var achados = require('./achados');
var enquetes = require('./enquetes');
var conversas = require('./conversas');
// Erro solto dentro da biblioteca do WhatsApp (ex.: pedido de reenvio recusado) não pode derrubar o robô inteiro.
process.on('unhandledRejection', function (e) { console.log(new Date().toISOString().slice(11, 19), 'erro ignorado:', (e && e.message) || e); });
process.on('uncaughtException', function (e) { console.log(new Date().toISOString().slice(11, 19), 'exceção ignorada:', (e && e.message) || e); });

var MINA = 'apexx_mina';                       // WhatsApp da própria Apexx, só lê
var DURACAO = Number(process.env.ROBO_DURACAO_MS) || 340 * 60 * 1000;                // sai sozinho antes do limite de 6h do GitHub
var ANTECIPA = 2 * 60 * 1000;                  // conecta o cliente 2 min antes do envio
var FECHA_OCIOSO = 6 * 60 * 1000;              // fecha o WhatsApp do cliente sem envio por perto
var JANELA_PAREAMENTO = 3 * 60 * 1000;
var BRASILIA = -3 * 3600 * 1000;               // sem horário de verão desde 2019
var VISTO_DIAS = 3;

var inicio = Date.now();
var pareando = {}, publicado = {}, emUso = {}, ocupado = {}, ultimoEnvio = {};
var mineradoEm = 0, atendendo = {}, envioCfg = {}, fila = [], filaLidaEm = 0, minerando = false, mineradoNaHora = -1;

function esperar(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function log() { console.log.apply(console, [new Date().toISOString().slice(11, 19)].concat([].slice.call(arguments))); }

// ---------------- status das conexões ----------------
function statusDeSessao(id) {
  var s = wa.sessions[id];
  if (!s) return { status: 'disconnected', qr: null, pairingCode: null, numero: null, error: null, grupos: [], canais: [] };
  return {
    status: s.status, qr: s.qr, pairingCode: s.pairingCode, numero: s.numero || null, error: s.error, grupos: s.grupos || [],
    canais: Object.keys(s.canais || {}).map(function (jid) { return { jid: jid, nome: s.canais[jid].nome, membros: s.canais[jid].membros }; })
  };
}
async function publicar(id) {
  var st = statusDeSessao(id), txt = JSON.stringify(st);
  // Cliente pareado só reconectando para enviar não é novidade: não pisca "desconectado" no painel.
  if (!emUso[id] && st.status !== 'connected' && st.status !== 'disconnected') return;
  if (txt === publicado[id]) return;
  await supa.escrever('wa_s:' + id, Object.assign(st, { atualizadoEm: Date.now() }));
  publicado[id] = txt;
}
async function conectar(id, ms) {
  if (!wa.sessions[id] && wa.estaPareado(id)) await wa.startSession(id);
  return wa.esperarConectar(id, ms);
}

// ---------------- mineração central ----------------
function passaNasRegras(o, r) {
  if (r.descontoMin && o.desconto !== null && o.desconto < r.descontoMin) return false;
  if (r.precoMin && o.preco < r.precoMin) return false;
  if (r.precoMax && o.preco > r.precoMax) return false;
  return true;
}
async function minerar(motivo) {
  if (minerando) return { ok: false, error: 'Já estou minerando.' };
  minerando = true;
  mineradoEm = Date.now();
  try {
    var cfg = (await supa.ler('ach_cfg')) || {};
    var fontes = (cfg.fontes || []).filter(function (f) { return f.ofertas || f.cupons; });
    var r = cfg.regras || {}, quantidade = Math.max(5, Math.min(300, r.quantidade || 60));
    var posts = [], relatorio = [];
    var zap = fontes.filter(function (f) { return f.tipo === 'wa'; });
    if (wa.estaPareado(MINA) && await conectar(MINA, 30000)) {
      await wa.esperarGrupos(MINA, 10000);
      // Só lê o que a Apexx ligou no painel (ofertas e/ou cupons); o resto aparece na lista, desligado.
      for (var i = 0; i < zap.length; i++) {
        try {
          var lido = await wa.lerCanal(MINA, zap[i].id);
          lido.posts.forEach(function (p) { posts.push(Object.assign(p, { fonte: zap[i].nome, f: zap[i] })); });
          relatorio.push({ nome: zap[i].nome, tipo: 'wa', lidas: lido.posts.length });
        } catch (e) { relatorio.push({ nome: zap[i].nome, tipo: 'wa', lidas: 0, erro: e.message }); }
      }
    } else if (zap.length) relatorio.push({ nome: 'WhatsApp da Apexx', tipo: 'wa', lidas: 0, erro: 'não conectado' });
    var tg = fontes.filter(function (f) { return f.tipo === 'tg'; });
    await Promise.all(tg.map(async function (f) {
      try {
        var lido = await telegram.lerCanalTelegram(f.id);
        lido.posts.forEach(function (p) { posts.push(Object.assign(p, { fonte: f.nome || lido.nome, f: f })); });
        relatorio.push({ nome: f.nome || lido.nome, tipo: 'tg', lidas: lido.posts.length });
      } catch (e) { relatorio.push({ nome: f.nome || f.id, tipo: 'tg', lidas: 0, erro: e.message }); }
    }));

    var agora = Date.now(), dia = 864e5;
    var vistos = (await supa.ler('ach_vistos')) || {};
    Object.keys(vistos).forEach(function (k) { if (agora - vistos[k] > VISTO_DIAS * dia) delete vistos[k]; });
    var anterior = (await supa.ler('ach_estoque')) || {};
    var ofertas = [], cupons = (anterior.cupons || []).filter(function (c) { return agora - (c.lidoEm || 0) < dia; });
    var porCodigo = {}; cupons.forEach(function (c) { c.fontes = c.fontes || [c.fonte]; porCodigo[chaveCupom(c.codigo)] = c; });
    posts.sort(function (a, b) { return b.quando - a.quando; });
    posts.forEach(function (p) {
      if (p.quando && agora / 1000 - p.quando > dia / 1000) return; // só publicações das últimas 24h
      var lido = achados.lerPublicacao(p);
      if (lido.oferta && p.f.ofertas && !vistos[lido.oferta.id] && passaNasRegras(lido.oferta, r) && !ofertas.some(function (o) { return o.id === lido.oferta.id; })) ofertas.push(lido.oferta);
      if (p.f.cupons) {
        var novos = lido.cupons.slice();
        if (lido.oferta && lido.oferta.cupom) novos.push({ id: 'c' + lido.oferta.id, codigo: lido.oferta.cupom, loja: lido.oferta.loja, categoria: lido.oferta.categoria, texto: lido.oferta.texto, fonte: p.fonte, quando: p.quando });
        // O mesmo código em vários grupos/canais = cupom mais confiável (conta cada fonte uma vez).
        novos.forEach(function (c) {
          var k = chaveCupom(c.codigo), ja = porCodigo[k];
          if (ja) { if (ja.fontes.indexOf(p.fonte) < 0) ja.fontes.push(p.fonte); return; }
          c.fonte = p.fonte; c.fontes = [p.fonte]; c.lidoEm = agora; porCodigo[k] = c; cupons.push(c);
        });
      }
    });
    // As ofertas da busca anterior que ainda não fizeram 24h continuam na lista (a empresa
    // não perde o que não verificou); as novas entram no topo. Já enviadas somem no painel.
    ofertas.forEach(function (o) { o.lidoEm = agora; });
    (anterior.ofertas || []).forEach(function (o) {
      var t = o.lidoEm || anterior.geradoEm || 0;
      if (agora - t < dia && !ofertas.some(function (x) { return x.id === o.id; }) && passaNasRegras(o, r)) ofertas.push(Object.assign(o, { lidoEm: t }));
    });
    ofertas = ofertas.slice(0, quantidade);
    cupons.sort(function (a, b) { return b.fontes.length - a.fontes.length || (b.lidoEm || 0) - (a.lidoEm || 0); });
    ofertas.forEach(function (o) { vistos[o.id] = agora; });
    await supa.escrever('ach_estoque', { geradoEm: agora, motivo: motivo, ofertas: ofertas, cupons: cupons.slice(0, 150), fontes: relatorio });
    await supa.escrever('ach_vistos', vistos);
    log('mineração', motivo, '→', ofertas.length, 'ofertas,', cupons.length, 'cupons de', relatorio.length, 'fontes');
    try { await autoCupons(cupons); } catch (e) { log('cupons automáticos:', e.message); }
    return { ok: true, ofertas: ofertas.length, cupons: cupons.length };
  } finally { minerando = false; }
}

function chaveCupom(cod) { return String(cod || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
// Cupom de um nicho só vai para cliente desse nicho; cupom geral da loja (sem nicho) vale para todos.
function cupomNoNicho(c, nichos) { var cat = c.categoria || achados.categoriaDe(c.texto); return !nichos.length || !cat || cat === 'Outros' || nichos.indexOf(cat) >= 0; }
function hojeBr(t) { return new Date(t + BRASILIA).toISOString().slice(0, 10); }
function textoCupom(c) {
  var linha = String(c.texto || '').split('\n').map(function (l) { return l.replace(/https?:\/\/\S+|@\w+/g, '').replace(/\s+/g, ' ').trim(); })
    .filter(function (l) { return chaveCupom(l).indexOf(chaveCupom(c.codigo)) < 0 && l.replace(new RegExp('cupo(m|ns)|' + (c.loja || '-'), 'gi'), '').replace(/[^\p{L}\p{N}]/gu, '').length > 3; })[0] || '';
  return '🎟️ CUPOM' + (c.loja ? ' ' + c.loja.toUpperCase() : '') + '\n*' + c.codigo + '*' + (linha ? '\n' + linha.slice(0, 140) : '') + '\n⏳ Use antes que acabe!';
}
function alvosAuto() {
  return Object.keys(envioCfg).map(function (k) { var p = k.split(':'); return { k: k, emp: p[0], cli: p.slice(1).join(':'), cfg: envioCfg[k] }; })
    .filter(function (a) { return !a.cfg.pausado && (a.cfg.destinos || []).length && wa.estaPareado('ach_' + a.cli); });
}
// Cupom que apareceu em N fontes (padrão 2) entra sozinho na fila de cada cliente, até o limite do dia.
async function autoCupons(cupons) {
  await lerFila();
  var agora = Date.now(), hoje = hojeBr(agora);
  var feitos = await supa.consultar('select=id,cr:payload->>criadoEm&id=like.ach_item:*:ca_*&order=atualizado_em.desc&limit=5000');
  var ja = {}, noDia = {};
  feitos.forEach(function (l) { ja[l.id] = 1; var k = l.id.slice(9, l.id.lastIndexOf(':')); if (hojeBr(Number(l.cr) || 0) === hoje) noDia[k] = (noDia[k] || 0) + 1; });
  var novos = 0;
  for (var a of alvosAuto()) {
    if (a.cfg.cupomAuto === false) continue;
    var min = a.cfg.cupomMin || 2, max = a.cfg.cupomDia || 4, lojas = a.cfg.lojas || [], nichos = a.cfg.categorias || [];
    for (var c of cupons) {
      if ((noDia[a.k] || 0) >= max) break;
      if ((c.fontes || []).length < min || (lojas.length && c.loja && lojas.indexOf(c.loja) < 0)) continue;
      if (!cupomNoNicho(c, nichos)) continue;
      var ref = 'ca_' + chaveCupom(c.codigo), id = 'ach_item:' + a.k + ':' + ref;
      if (ja[id]) continue;
      ja[id] = 1; noDia[a.k] = (noDia[a.k] || 0) + 1; novos++;
      await supa.escrever(id, { status: 'fila', tipo: 'cupom', refId: ref, clienteId: a.cli, empresaId: a.emp, criadoEm: agora, titulo: 'Cupom ' + c.codigo, loja: c.loja || '',
        mensagem: textoCupom(c), destinos: a.cfg.destinos, prioridade: 2, auto: true, fontes: c.fontes.length });
    }
  }
  if (novos) { log('cupons automáticos na fila:', novos); filaLidaEm = 0; }
}
// Enquete do plano do mês: entra na fila no dia e hora marcados, se o calendário do cliente deixar.
async function autoEnquetes() {
  var agora = Date.now(), hoje = hojeBr(agora), h = horaBrasilia(agora);
  var alvos = alvosAuto().filter(function (a) { return a.cfg.enqAuto !== false && dentroDoHorario(a.cfg, agora); });
  if (!alvos.length) return;
  var feitos = await supa.consultar('select=id&id=like.ach_item:*:enq_' + hoje + '&limit=5000'), ja = {};
  feitos.forEach(function (l) { ja[l.id] = 1; });
  var novos = 0;
  for (var a of alvos) {
    var p = enquetes.planoEnquetes(a.cfg, hoje.slice(0, 7), a.cli).filter(function (x) { return x.data === hoje; })[0];
    var id = 'ach_item:' + a.k + ':enq_' + hoje;
    if (!p || p.pulada || h < p.hora || ja[id]) continue;
    novos++;
    await supa.escrever(id, { status: 'fila', tipo: 'enquete', refId: 'enq_' + hoje, clienteId: a.cli, empresaId: a.emp, criadoEm: agora, titulo: p.pergunta,
      poll: { pergunta: p.pergunta, opcoes: p.opcoes }, destinos: a.cfg.destinos, prioridade: 2, auto: true });
  }
  if (novos) { log('enquetes automáticas na fila:', novos); filaLidaEm = 0; }
}

// ---------------- fila de envio de cada cliente ----------------
function horaBrasilia(t) { var d = new Date(t + BRASILIA); return d.getUTCHours() + d.getUTCMinutes() / 60; }
// Mesma regra do painel: dias travados no calendário e grade semanal 7x24 (horário de Brasília).
function dentroDoHorario(cfg, t) {
  var d = new Date(t + BRASILIA);
  if ((cfg.datasOff || []).indexOf(d.toISOString().slice(0, 10)) >= 0) return false;
  if (cfg.grade && cfg.grade.length === 7) return String(cfg.grade[d.getUTCDay()]).charAt(d.getUTCHours()) === '1';
  var ini = cfg.horaIni || 0, fim = cfg.horaFim == null ? 24 : cfg.horaFim, h = horaBrasilia(t);
  if (ini === fim || (ini === 0 && fim === 24)) return true;
  return ini < fim ? (h >= ini && h < fim) : (h >= ini || h < fim);
}
// Horários fixos (:00/:30 com 30 min) a partir do último envio; se o robô estava trocando de execução, manda assim que volta.
function proximoHorario(cfg, ultimo, agora) {
  var iv = Math.max(5, cfg.intervaloMin || 30) * 60000;
  var t = ultimo ? (Math.floor(ultimo / iv) + 1) * iv : Math.floor(agora / iv) * iv;
  for (var n = 0; n < 6000 && !dentroDoHorario(cfg, t); n++) t += iv;
  return dentroDoHorario(cfg, t) ? t : Infinity; // tudo travado: não envia
}
// Urgente (cupom, enquete, "enviar agora") fura a fila, mas espera o calendário liberar.
function proximaJanela(cfg, agora) {
  if (dentroDoHorario(cfg, agora)) return agora;
  var t = Math.ceil(agora / 3600e3) * 3600e3;
  for (var n = 0; n < 24 * 62 && !dentroDoHorario(cfg, t); n++) t += 3600e3;
  return dentroDoHorario(cfg, t) ? t : Infinity;
}
async function lerFila() {
  var cfgs = await supa.listar('id=like.ach_envio:*');
  envioCfg = {}; cfgs.forEach(function (l) { envioCfg[l.id.slice(10)] = l.payload || {}; });
  fila = await supa.consultar('select=id,cli:payload->>clienteId,emp:payload->>empresaId,pr:payload->>prioridade,cr:payload->>criadoEm&id=like.ach_item:*&payload->>status=eq.fila&order=atualizado_em.asc&limit=2000');
  filaLidaEm = Date.now();
}
async function lerUltimosEnvios() {
  var linhas = await supa.consultar('select=id,cli:payload->>clienteId,emp:payload->>empresaId,em:payload->>enviadoEm&id=like.ach_item:*&payload->>status=eq.enviado&order=atualizado_em.desc&limit=3000');
  linhas.forEach(function (l) { var k = l.emp + ':' + l.cli; ultimoEnvio[k] = Math.max(ultimoEnvio[k] || 0, Number(l.em) || 0); });
}
function arquivoDaFoto(url) {
  var m = /^data:([^;]+);base64,([\s\S]*)$/.exec(url || '');
  return m ? { name: 'oferta.jpg', mimeType: m[1], dataBase64: m[2] } : null;
}
// Foto diária do tamanho dos grupos do cliente (para comparar semana a semana no painel dele).
var membrosEm = {};
async function guardarMembros(sid, cli) {
  if (Date.now() - (membrosEm[sid] || 0) < 3600e3) return;
  membrosEm[sid] = Date.now();
  var grupos = (statusDeSessao(sid).grupos || []).filter(function (g) { return g.membros; });
  if (!grupos.length) return;
  var id = 'ach_membros:' + cli, atual = (await supa.ler(id)) || {}, dias = atual.dias || {};
  var hoje = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10), g = {}, total = 0;
  grupos.forEach(function (x) { g[x.nome] = x.membros; total += x.membros; });
  dias[hoje] = { t: total, g: g };
  Object.keys(dias).sort().slice(0, -60).forEach(function (k) { delete dias[k]; });
  await supa.escrever(id, { dias: dias, em: Date.now() });
}
async function enviarItem(linha) {
  var item = await supa.ler(linha.id);
  if (!item || item.status !== 'fila') return;
  if (item.validaAte && Date.now() > item.validaAte) { // relâmpago que venceu antes de sair: descarta
    await supa.escrever(linha.id, { status: 'vencida', tipo: item.tipo, titulo: item.titulo || '', refId: item.refId || '', clienteId: item.clienteId, empresaId: item.empresaId, criadoEm: item.criadoEm || 0 });
    log('relâmpago vencido', item.clienteId); return;
  }
  var resumo = { tipo: item.tipo, titulo: item.titulo || '', preco: item.preco || '', loja: item.loja || '', categoria: item.categoria || '', refId: item.refId || '', prioridade: item.prioridade || 0, criadoEm: item.criadoEm || 0, clienteId: item.clienteId, empresaId: item.empresaId };
  // Marca antes de enviar: se o robô cair no meio, a mensagem não sai duas vezes.
  await supa.escrever(linha.id, Object.assign({ status: 'enviando' }, resumo, { mensagem: item.mensagem, foto: item.foto, destinos: item.destinos, poll: item.poll }));
  var sid = 'ach_' + item.clienteId;
  try {
    if (!(await conectar(sid, 30000))) throw new Error('O WhatsApp desse cliente não está conectado.');
    await wa.esperarGrupos(sid, 10000);
    await wa.sendTo(sid, { numbers: item.destinos || [], message: item.mensagem || '', file: arquivoDaFoto(item.foto), poll: item.poll || null });
    await supa.escrever(linha.id, Object.assign({ status: 'enviado', enviadoEm: Date.now() }, resumo, { destinos: item.destinos }));
    log('enviado', item.tipo, 'cliente', item.clienteId);
    guardarMembros(sid, item.clienteId).catch(function () {});
  } catch (e) {
    await supa.escrever(linha.id, Object.assign({ status: 'erro', erro: e.message || 'Falhou.', em: Date.now() }, resumo, { mensagem: item.mensagem, foto: item.foto, destinos: item.destinos, poll: item.poll }));
    log('falhou envio cliente', item.clienteId, e.message);
  }
}
async function cuidarDaFila() {
  if (Date.now() - filaLidaEm > 30000) await lerFila();
  var agora = Date.now(), porCliente = {};
  fila.forEach(function (l) { var k = l.emp + ':' + l.cli; (porCliente[k] = porCliente[k] || []).push(l); });
  var proximos = {};
  Object.keys(porCliente).forEach(function (k) {
    var cfg = envioCfg[k] || {}, itens = porCliente[k], sid = 'ach_' + itens[0].cli;
    if (cfg.pausado || ocupado[k] || !wa.estaPareado(sid)) return;
    itens.sort(function (a, b) { return (Number(b.pr) || 0) - (Number(a.pr) || 0) || (Number(a.cr) || 0) - (Number(b.cr) || 0); });
    var urgente = Number(itens[0].pr) >= 2;
    var quando = urgente ? proximaJanela(cfg, agora) : proximoHorario(cfg, ultimoEnvio[k], agora);
    proximos[sid] = quando;
    if (quando - agora <= ANTECIPA && !wa.sessions[sid]) { log('antecipando conexão do cliente', itens[0].cli); conectar(sid, 30000).catch(function () {}); }
    if (agora < quando) return;
    ocupado[k] = true;
    var linha = itens[0];
    fila = fila.filter(function (l) { return l !== linha; });
    enviarItem(linha).catch(function (e) { log('erro envio', e.message); }).then(function () { ultimoEnvio[k] = Date.now(); delete ocupado[k]; });
  });
  // Fecha o WhatsApp de quem não tem envio nos próximos minutos (economiza memória com muitos clientes).
  Object.keys(wa.sessions).forEach(function (sid) {
    if (sid === MINA || emUso[sid] || pareando[sid] || !/^ach_/.test(sid) || conversas.atende(sid)) return;
    var q = proximos[sid];
    if (Object.keys(ocupado).some(function (k) { return 'ach_' + k.split(':')[1] === sid; })) return;
    if (!q || q - Date.now() > FECHA_OCIOSO) wa.encerrar(sid);
  });
}

// ---------------- pedidos do painel ----------------
async function executar(job) {
  var id = job.empresaId, body = job.body || {};
  if (job.tipo === 'minerar') return minerar('pedido');
  emUso[id] = true;
  if (job.tipo === 'start') {
    delete publicado[id];
    await wa.iniciarPareamento(id, body.phone);
    pareando[id] = Date.now() + JANELA_PAREAMENTO;
    return { ok: true };
  }
  if (job.tipo === 'disconnect') {
    delete pareando[id]; delete publicado[id];
    await conectar(id, 15000);
    return wa.disconnectSession(id);
  }
  if (!(await conectar(id, 25000))) throw new Error('Esse WhatsApp não está conectado.');
  await wa.esperarGrupos(id, 10000);
  if (job.tipo === 'send') return wa.sendTo(id, body);
  if (job.tipo === 'canal') return wa.canalPorLink(id, body.link);
  if (job.tipo === 'cvsend') { if (!conversas.atende(id)) await atenderConversas(); return conversas.enviar(id, body); }
  throw new Error('Tipo de pedido desconhecido.');
}
async function atenderPedidos() {
  var linhas = await supa.listar('id=like.wa_j:*&payload->>status=eq.pendente&order=atualizado_em.asc&limit=40');
  linhas.forEach(function (l) {
    if (atendendo[l.id]) return;
    atendendo[l.id] = true;
    var job = l.payload;
    supa.escrever(l.id, { tipo: job.tipo, empresaId: job.empresaId, status: 'rodando' }).then(async function () {
      var resultado;
      if (Date.now() - (job.criadoEm || 0) > 60 * 60 * 1000) resultado = { ok: false, error: 'O pedido venceu antes de ser atendido.' };
      else { try { resultado = Object.assign({ ok: true }, await executar(job)); } catch (e) { resultado = { ok: false, error: e.message || 'Falha ao processar.' }; } }
      await supa.escrever(l.id, { tipo: job.tipo, empresaId: job.empresaId, status: 'feito', resultado: resultado });
      log('pedido', job.tipo, resultado.ok ? 'ok' : 'falhou: ' + resultado.error);
    }).catch(function (e) { log('pedido não atendido', e.message); });
  });
}

// ---------------- conversas: números de atendimento sempre ligados ----------------
async function atenderConversas() {
  var sids = await conversas.lerCfgs();
  await Promise.all(sids.map(async function (sid) {
    if (!wa.estaPareado(sid)) return;
    emUso[sid] = true;
    var s = wa.sessions[sid];
    if (!s || (!s.sock && s.status !== 'connecting')) { log('ligando atendimento', sid); await conectar(sid, 30000).catch(function () {}); }
  }));
}

// ---------------- laço principal ----------------
async function main() {
  fs.readdirSync(wa.SESSIONS_DIR).forEach(function (id) { if (!wa.estaPareado(id)) fs.rmSync(wa.authDir(id), { recursive: true, force: true }); });
  log('sessões pareadas:', fs.readdirSync(wa.SESSIONS_DIR).length);
  // O WhatsApp da Apexx fica ligado o tempo todo: grupos só entregam mensagens a quem está conectado.
  if (wa.estaPareado(MINA)) conectar(MINA, 30000).catch(function () {});
  try { await lerUltimosEnvios(); } catch (e) { log('últimos envios:', e.message); }
  try {
    var est = await supa.ler('ach_estoque');
    mineradoEm = (est && est.geradoEm) || 0;
    setTimeout(function () { if (Date.now() - mineradoEm > 55 * 60 * 1000) minerar('início').catch(function (e) { log('mineração:', e.message); }); }, 20000);
  } catch (e) { log('estoque:', e.message); }

  try { await atenderConversas(); } catch (e) { log('conversas:', e.message); }
  var volta = 0;
  while (Date.now() - inicio < DURACAO) {
    try {
      await atenderPedidos();
      if (volta % 5 === 0) await cuidarDaFila();
      if (volta % 150 === 10) await autoEnquetes(); // a cada ~5 min
      if (volta % 30 === 15) { atenderConversas().catch(function (e) { log('conversas:', e.message); }); supa.escrever('robo_vivo', { em: Date.now() }).catch(function () {}); } // ~1 min
      var hora = new Date().getUTCHours();
      if (new Date().getUTCMinutes() === 0 && mineradoNaHora !== hora && Date.now() - mineradoEm > 30 * 60 * 1000) { mineradoNaHora = hora; minerar('hora cheia').catch(function (e) { log('mineração:', e.message); }); }
      Object.keys(pareando).forEach(function (id) {
        var s = wa.sessions[id];
        if (s && s.status === 'connected') { delete pareando[id]; log('pareado com sucesso'); }
        else if (!s || s.status === 'erro' || s.status === 'disconnected') delete pareando[id];
        else if (Date.now() > pareando[id]) { wa.expirar(id); delete pareando[id]; }
      });
      var ids = Object.keys(emUso); if (wa.sessions[MINA] || emUso[MINA]) ids.push(MINA);
      await Promise.all(ids.filter(function (v, i) { return ids.indexOf(v) === i; }).map(publicar));
    } catch (e) { log('ciclo:', e.message); }
    volta++;
    await esperar(2000);
  }
  log('fim do turno; a próxima execução assume');
  Object.keys(pareando).forEach(function (id) { wa.expirar(id); });
  Object.keys(wa.sessions).forEach(wa.encerrar);
  await esperar(3000);
}

main().then(function () { process.exit(0); }).catch(function (e) { console.error('robô: erro', e); process.exit(0); });
