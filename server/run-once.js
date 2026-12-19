// Rodado pelo GitHub Actions (agendado + acordado a cada clique no painel).
// Fica vivo enquanto houver QR/código esperando leitura: o QR só vale com a
// conexão que o gerou aberta. A pasta sessions/ persiste pelo cache do workflow.
var fs = require('fs');
var wa = require('./wa-core');
var supa = require('./supa');

var JANELA_PAREAMENTO = 3 * 60 * 1000;
var LIMITE_TOTAL = 8 * 60 * 1000;
var OCIOSO = 12 * 1000;

var inicio = Date.now();
var ultimaAtividade = Date.now();
var pareando = {};
var publicado = {};

function esperar(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

function statusDeSessao(id) {
  var s = wa.sessions[id];
  if (!s) return { status: 'disconnected', qr: null, pairingCode: null, numero: null, error: null, grupos: [], canais: [] };
  return {
    status: s.status, qr: s.qr, pairingCode: s.pairingCode, numero: s.numero || null, error: s.error, grupos: s.grupos || [],
    canais: Object.keys(s.canais || {}).map(function (jid) { return { jid: jid, nome: s.canais[jid].nome, membros: s.canais[jid].membros }; })
  };
}

async function publicar(ids) {
  var mudou = ids.filter(function (id) { return JSON.stringify(statusDeSessao(id)) !== publicado[id]; });
  if (!mudou.length) return;
  // Relê antes de gravar: a Vercel também escreve nesse mapa. Sem leitura boa, não grava.
  var mapa = await supa.ler('wa_status', null);
  if (!mapa) return;
  mudou.forEach(function (id) {
    var st = statusDeSessao(id);
    publicado[id] = JSON.stringify(st);
    mapa[id] = Object.assign(st, { atualizadoEm: Date.now() });
  });
  await supa.escrever('wa_status', mapa);
}

async function pegarJobs() {
  var jobs = await supa.ler('wa_jobs', []);
  if (!jobs.length) return [];
  await supa.escrever('wa_jobs', []);
  return jobs.filter(function (j) { return j.status !== 'feito'; });
}

async function executar(job) {
  var id = job.empresaId, body = job.body || {};
  if (job.tipo === 'start') {
    delete publicado[id];
    await wa.iniciarPareamento(id, body.phone);
    pareando[id] = Date.now() + JANELA_PAREAMENTO;
    return { ok: true };
  }
  if (job.tipo === 'disconnect') {
    delete pareando[id]; delete publicado[id];
    await wa.esperarConectar(id, 15000);
    return wa.disconnectSession(id);
  }
  if (job.tipo === 'send' || job.tipo === 'canal-ler') {
    await wa.esperarConectar(id, 20000);
    return job.tipo === 'send' ? wa.sendTo(id, body) : wa.lerCanal(id, body.jid);
  }
  return { ok: false, error: 'tipo de job desconhecido' };
}

async function main() {
  var ids = {};
  fs.readdirSync(wa.SESSIONS_DIR).forEach(function (id) {
    if (wa.estaPareado(id)) ids[id] = true;
    else fs.rmSync(wa.authDir(id), { recursive: true, force: true });
  });
  await Promise.all(Object.keys(ids).map(function (id) { return wa.startSession(id).catch(function (e) { console.error('reconectar', e.message); }); }));

  while (Date.now() - inicio < LIMITE_TOTAL) {
    var jobs = await pegarJobs();
    var novos = {};
    for (var i = 0; i < jobs.length; i++) {
      var job = jobs[i];
      ids[job.empresaId] = true;
      try { novos[job.id] = Object.assign({ ok: true }, await executar(job)); }
      catch (e) { novos[job.id] = { ok: false, error: e.message || 'Falha ao processar.' }; }
      console.log('job', job.tipo, novos[job.id].ok ? 'ok' : 'falhou: ' + novos[job.id].error);
    }
    if (jobs.length) {
      var resultados = Object.assign(await supa.ler('wa_results', {}), novos);
      var chaves = Object.keys(resultados);
      chaves.slice(0, Math.max(0, chaves.length - 300)).forEach(function (k) { delete resultados[k]; });
      await supa.escrever('wa_results', resultados);
      ultimaAtividade = Date.now();
    }
    Object.keys(pareando).forEach(function (id) {
      var s = wa.sessions[id];
      if (s && s.status === 'connected') { delete pareando[id]; ultimaAtividade = Date.now(); console.log('pareado com sucesso'); }
      else if (!s || s.status === 'erro' || s.status === 'disconnected') delete pareando[id];
      else if (Date.now() > pareando[id]) { wa.expirar(id); delete pareando[id]; }
    });
    await publicar(Object.keys(ids));
    if (!Object.keys(pareando).length && Date.now() - ultimaAtividade > OCIOSO) break;
    await esperar(2000);
  }
  Object.keys(pareando).forEach(function (id) { wa.expirar(id); });
  await publicar(Object.keys(ids));
  wa.encerrarTudo();
  await esperar(2000);
}

main().then(function () { console.log('wa run-once: ok'); process.exit(0); })
  .catch(function (e) { console.error('wa run-once: erro', e); process.exit(1); });
