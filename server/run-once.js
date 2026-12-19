// Rodado pelo GitHub Actions (agendado de hora em hora + acionado na hora que
// alguém clica "Conectar"/"Enviar" no painel). Não fica no ar -- processa o
// que estiver pendente, espera um pouco pra pegar QR/eventos rápidos, salva
// o status real no Supabase (appexx_store: wa_jobs / wa_status / wa_results)
// e termina. A sessão do WhatsApp (pasta sessions/) é restaurada e salva de
// novo pelo cache do workflow, por isso não precisa escanear o QR toda hora.
var fs = require('fs');
var wa = require('./wa-core');
var supa = require('./supa');

function esperar(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

function statusDeSessao(id) {
  var s = wa.sessions[id];
  if (!s) return null;
  return { status: s.status, qr: s.qr, pairingCode: s.pairingCode, numero: s.numero, error: s.error, grupos: s.grupos || [], canais: Object.keys(s.canais || {}).map(function (jid) { return { jid: jid, nome: s.canais[jid].nome, membros: s.canais[jid].membros }; }), atualizadoEm: Date.now() };
}

function main() {
  return Promise.all([supa.ler('wa_jobs', []), supa.ler('wa_status', {}), supa.ler('wa_results', {})]).then(function (vals) {
    var jobs = vals[0] || [], status = vals[1] || {}, resultados = vals[2] || {};
    var pendentes = jobs.filter(function (j) { return j.status !== 'feito'; });
    var idsConhecidos = {};
    pendentes.forEach(function (j) { idsConhecidos[j.empresaId] = true; });
    try { fs.readdirSync(wa.SESSIONS_DIR).forEach(function (d) { idsConhecidos[d] = true; }); } catch (e) {}

    // Reconecta quem já tinha sessão salva (credenciais no disco restauradas
    // pelo cache do workflow), sem precisar de job pra isso.
    var reconectar = Object.keys(idsConhecidos).filter(function (id) { return !wa.sessions[id]; });
    return Promise.all(reconectar.map(function (id) { return wa.startSession(id).catch(function () {}); }))
      .then(function () {
        // Processa os jobs em ordem.
        return pendentes.reduce(function (prev, job) {
          return prev.then(function () {
            var tarefa;
            if (job.tipo === 'start') tarefa = wa.startSession(job.empresaId, job.body && job.body.phone);
            else if (job.tipo === 'disconnect') tarefa = wa.disconnectSession(job.empresaId);
            else if (job.tipo === 'send') tarefa = wa.sendTo(job.empresaId, job.body);
            else if (job.tipo === 'canal-ler') tarefa = wa.lerCanal(job.empresaId, job.body && job.body.jid);
            else tarefa = Promise.resolve({ ok: false, error: 'tipo de job desconhecido' });
            return tarefa.then(function (res) {
              resultados[job.id] = Object.assign({ ok: true }, res);
              job.status = 'feito';
            }).catch(function (e) {
              resultados[job.id] = { ok: false, error: e.message || 'Falha ao processar.' };
              job.status = 'feito';
            });
          });
        }, Promise.resolve());
      })
      .then(function () {
        // Espera um pouco pra pegar QR/pairing code/conexões rápidas que
        // aconteceram em paralelo (connection.update é assíncrono).
        return esperar(15000);
      })
      .then(function () {
        Object.keys(idsConhecidos).forEach(function (id) {
          var st = statusDeSessao(id);
          if (st) status[id] = st;
        });
        // Mantém só os últimos 300 resultados/jobs pra não crescer sem limite.
        var idsResultados = Object.keys(resultados);
        if (idsResultados.length > 300) idsResultados.slice(0, idsResultados.length - 300).forEach(function (id) { delete resultados[id]; });
        var jobsRestantes = jobs.filter(function (j) { return j.status !== 'feito'; }).slice(-300);
        return Promise.all([
          supa.escrever('wa_jobs', jobsRestantes),
          supa.escrever('wa_status', status),
          supa.escrever('wa_results', resultados)
        ]);
      });
  });
}

main().then(function () { console.log('wa run-once: ok'); process.exit(0); })
  .catch(function (e) { console.error('wa run-once: erro', e); process.exit(0); });
