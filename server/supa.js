// Tabela appexx_store, uma linha por item (não um mapa único), pra clientes
// diferentes nunca sobrescreverem um ao outro:
//   wa_j:<id> pedido e resultado · wa_s:<sessão> status · wa_c:<sessão> fontes · wa_p:<sessão> publicações lidas
var SUPA_URL = process.env.SUPA_URL || 'https://avfoowmhgaphopjbpdkr.supabase.co';
var SUPA_KEY = process.env.SUPA_ANON_KEY || 'sb_publishable_S8ZOFVHNjmI4j6r-nddY0g_1bpXXzhE';
var BASE = SUPA_URL + '/rest/v1/appexx_store';
var HEADERS = { apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY };

async function listar(filtro) {
  var r = await fetch(BASE + '?select=id,payload&' + filtro, { headers: HEADERS });
  if (!r.ok) throw new Error('Supabase respondeu ' + r.status);
  return r.json();
}
async function ler(id) {
  var linhas = await listar('id=eq.' + encodeURIComponent(id));
  return linhas[0] ? linhas[0].payload : null;
}
async function escrever(id, payload) {
  var r = await fetch(BASE, {
    method: 'POST',
    headers: Object.assign({ 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates' }, HEADERS),
    body: JSON.stringify([{ id: id, payload: payload, atualizado_em: new Date().toISOString() }])
  });
  if (!r.ok) throw new Error('Supabase recusou a gravação (' + r.status + ')');
}
module.exports = { listar: listar, ler: ler, escrever: escrever };
