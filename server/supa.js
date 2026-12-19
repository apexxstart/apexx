// Mesma tabela appexx_store já usada pelo index.html (payload jsonb por id) --
// aqui só pra troca de recados entre a Vercel (api/whatsapp.js) e este runner
// (GitHub Actions), sem precisar de servidor nenhum no meio.
var SUPA_URL = process.env.SUPA_URL || 'https://avfoowmhgaphopjbpdkr.supabase.co';
var SUPA_KEY = process.env.SUPA_ANON_KEY || 'sb_publishable_S8ZOFVHNjmI4j6r-nddY0g_1bpXXzhE';
var TABLE = 'appexx_store';

function ler(id, padrao) {
  return fetch(SUPA_URL + '/rest/v1/' + TABLE + '?id=eq.' + encodeURIComponent(id) + '&select=payload', {
    headers: { apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY }
  }).then(function (r) { return r.json(); }).then(function (linhas) {
    return (linhas && linhas[0] && linhas[0].payload) || padrao;
  }).catch(function () { return padrao; });
}
function escrever(id, payload) {
  return fetch(SUPA_URL + '/rest/v1/' + TABLE, {
    method: 'POST',
    headers: { apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify([{ id: id, payload: payload, atualizado_em: new Date().toISOString() }])
  }).catch(function () {});
}
module.exports = { ler: ler, escrever: escrever };
