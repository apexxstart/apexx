// Lê canais PÚBLICOS do Telegram pela página aberta t.me/s/<canal>: sem conta,
// sem login e sem risco de bloqueio. Traz as últimas ~20 publicações de cada canal.
function limparHtml(h) {
  return h.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, function (_, n) { return String.fromCodePoint(+n); }).replace(/&amp;/g, '&').trim();
}
function nomeDoCanal(c) { return String(c || '').trim().replace(/^https?:\/\/t\.me\/(s\/)?/i, '').replace(/^@/, '').split(/[/?#]/)[0]; }

async function lerCanalTelegram(canal) {
  var nome = nomeDoCanal(canal);
  if (!/^[A-Za-z0-9_]{4,64}$/.test(nome)) throw new Error('Nome de canal inválido: ' + canal);
  var r = await fetch('https://t.me/s/' + nome, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; leitor-de-ofertas)' }, redirect: 'follow' });
  if (!r.ok) throw new Error('Telegram respondeu ' + r.status + ' para @' + nome);
  var html = await r.text();
  if (html.indexOf('tgme_widget_message') < 0) throw new Error('@' + nome + ' não é um canal público com prévia aberta.');
  var titulo = (/<meta property="og:title" content="([^"]*)"/.exec(html) || [])[1];
  var posts = html.split('data-post="').slice(1).map(function (bloco) {
    var corpo = /<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/.exec(bloco);
    if (!corpo) return null;
    var links = [], m, re = /href="(https?:\/\/[^"]+)"/g;
    while ((m = re.exec(corpo[1]))) links.push(m[1].replace(/&amp;/g, '&'));
    var data = /<time datetime="([^"]+)"/.exec(bloco);
    return { texto: limparHtml(corpo[1]), links: links, quando: data ? Math.floor(Date.parse(data[1]) / 1000) : 0 };
  }).filter(Boolean);
  return { nome: titulo ? limparHtml(titulo) : '@' + nome, posts: posts };
}

module.exports = { lerCanalTelegram: lerCanalTelegram, nomeDoCanal: nomeDoCanal };
