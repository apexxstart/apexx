// Rodado pelo GitHub Actions: de hora em hora varre as fontes de todos os
// clientes; acordado por um clique, atende só o pedido. Fica vivo enquanto houver
// QR/código esperando leitura: o QR só vale com a conexão que o gerou aberta.
var fs = require('fs');
var wa = require('./wa-core');
var supa = require('./supa');

var JANELA_PAREAMENTO = 3 * 60 * 1000;
var LIMITE_TOTAL = 25 * 60 * 1000;
var OCIOSO = 12 * 1000;
var LOTE = 15;
var MAX_POSTS = 120;

var inicio = Date.now();
var ultimaAtividade = Date.now();
var pareando = {};
var publicado = {};
var emUso = {};
var varrendo = false;

function esperar(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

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
  // Cliente já pareado só reconectando não é novidade: evita piscar "desconectado" na tela.
  if (!emUso[id] && st.status !== 'connected' && st.status !== 'disconnected') return;
  if (txt === publicado[id]) return;
  await supa.escrever('wa_s:' + id, Object.assign(st, { atualizadoEm: Date.now() }));
  publicado[id] = txt;
}

async function conectar(id, ms) {
  if (!wa.sessions[id] && wa.estaPareado(id)) await wa.startSession(id);
  return wa.esperarConectar(id, ms);
}

async function lerFontes(id) {
  var cfg = await supa.ler('wa_c:' + id);
  var fontes = (cfg && cfg.fontes) || [];
  if (!fontes.length) return 0;
  var posts = ((await supa.ler('wa_p:' + id)) || {}).posts || [];
  var vistos = {}, novos = 0;
  posts.forEach(function (p) { vistos[p.jid + p.texto] = true; });
  for (var i = 0; i < fontes.length; i++) {
    try {
      (await wa.lerCanal(id, fontes[i].jid)).posts.forEach(function (p) {
        var chave = fontes[i].jid + p.texto;
        if (vistos[chave]) return;
        vistos[chave] = true; novos++;
        posts.push({ jid: fontes[i].jid, canal: fontes[i].nome, texto: p.texto, quando: p.quando });
      });
    } catch (e) { console.error('fonte não lida:', e.message); }
  }
  posts.sort(function (a, b) { return b.quando - a.quando; });
  await supa.escrever('wa_p:' + id, { posts: posts.slice(0, MAX_POSTS), lidoEm: Date.now() });
  return novos;
}

async function executar(job) {
  var id = job.empresaId, body = job.body || {};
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
  // Os nomes dos grupos só existem depois da primeira busca.
  await wa.esperarGrupos(id, 10000);
  if (job.tipo === 'send') return wa.sendTo(id, body);
  if (job.tipo === 'varrer') { await esperar(6000); return { ok: true, novos: await lerFontes(id) }; }
  throw new Error('Tipo de pedido desconhecido.');
}

async function atenderPedidos() {
  var linhas = await supa.listar('id=like.wa_j:*&payload->>status=eq.pendente&order=atualizado_em.asc&limit=40');
  for (var i = 0; i < linhas.length; i++) {
    var job = linhas[i].payload, resultado;
    // Marca antes de executar: se o robô cair no meio, a mensagem não sai duas vezes.
    await supa.escrever(linhas[i].id, { tipo: job.tipo, empresaId: job.empresaId, status: 'rodando' });
    if (Date.now() - (job.criadoEm || 0) > 60 * 60 * 1000) resultado = { ok: false, error: 'O pedido venceu antes de ser atendido.' };
    else { try { resultado = Object.assign({ ok: true }, await executar(job)); } catch (e) { resultado = { ok: false, error: e.message || 'Falha ao processar.' }; } }
    await supa.escrever(linhas[i].id, { tipo: job.tipo, empresaId: job.empresaId, status: 'feito', resultado: resultado });
    console.log('pedido', job.tipo, resultado.ok ? 'ok' : 'falhou: ' + resultado.error);
  }
  if (linhas.length) ultimaAtividade = Date.now();
}

// Em lotes: com muitos clientes, abrir todas as conexões de uma vez estoura a máquina.
async function varrerTodos(ids) {
  varrendo = true;
  for (var i = 0; i < ids.length; i += LOTE) {
    await Promise.all(ids.slice(i, i + LOTE).map(async function (id) {
      try {
        var ok = await conectar(id, 30000);
        if (ok) { await wa.esperarGrupos(id, 10000); await esperar(6000); await lerFontes(id); }
        await publicar(id);
      } catch (e) { console.error('varredura:', e.message); }
      if (!emUso[id]) wa.encerrar(id);
    }));
  }
  varrendo = false; ultimaAtividade = Date.now();
}

async function main() {
  var pareados = fs.readdirSync(wa.SESSIONS_DIR).filter(function (id) {
    if (wa.estaPareado(id)) return true;
    fs.rmSync(wa.authDir(id), { recursive: true, force: true });
    return false;
  });
  console.log('clientes pareados:', pareados.length);
  if (process.env.GITHUB_EVENT_NAME !== 'repository_dispatch') varrerTodos(pareados);

  while (Date.now() - inicio < LIMITE_TOTAL) {
    try {
      await atenderPedidos();
      Object.keys(pareando).forEach(function (id) {
        var s = wa.sessions[id];
        if (s && s.status === 'connected') { delete pareando[id]; ultimaAtividade = Date.now(); console.log('pareado com sucesso'); }
        else if (!s || s.status === 'erro' || s.status === 'disconnected') delete pareando[id];
        else if (Date.now() > pareando[id]) { wa.expirar(id); delete pareando[id]; }
      });
      await Promise.all(Object.keys(emUso).map(publicar));
    } catch (e) { console.error('ciclo:', e.message); }
    if (!varrendo && !Object.keys(pareando).length && Date.now() - ultimaAtividade > OCIOSO) break;
    await esperar(2000);
  }
  Object.keys(pareando).forEach(function (id) { wa.expirar(id); });
  await Promise.all(Object.keys(emUso).map(publicar));
  Object.keys(wa.sessions).forEach(wa.encerrar);
  await esperar(2000);
}

main().then(function () { console.log('robô: ok'); process.exit(0); })
  .catch(function (e) { console.error('robô: erro', e); process.exit(1); });
