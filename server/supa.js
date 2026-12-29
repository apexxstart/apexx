// Tabela appexx_store, uma linha por item (não um mapa único), pra clientes
// diferentes nunca sobrescreverem um ao outro:
//   wa_j:<id> pedido e resultado · wa_s:<sessão> status do WhatsApp
//   ach_cfg fontes e regras da Apexx · ach_estoque ofertas mineradas · ach_vistos repetidas
//   ach_envio:<empresa>:<cliente> fila do cliente · ach_item:<empresa>:<cliente>:<id> cada envio
var SUPA_URL = process.env.SUPA_URL || 'https://avfoowmhgaphopjbpdkr.supabase.co';
// Com o banco fechado, só a chave própria do robô (segredo do GitHub) lê e grava.
var SUPA_KEY = process.env.SUPA_SERVICE_KEY || process.env.SUPA_ANON_KEY || 'sb_publishable_S8ZOFVHNjmI4j6r-nddY0g_1bpXXzhE';
var BASE = SUPA_URL + '/rest/v1/appexx_store';
var HEADERS = { apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY };

async function consultar(query) {
  var r = await fetch(BASE + '?' + query, { headers: HEADERS });
  if (!r.ok) throw new Error('Supabase respondeu ' + r.status);
  return r.json();
}
function listar(filtro) { return consultar('select=id,payload&' + filtro); }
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
module.exports = { consultar: consultar, listar: listar, ler: ler, escrever: escrever };
