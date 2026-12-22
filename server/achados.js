// Gerado a partir do index.html (mesmas regras do painel). Lê ofertas e cupons
// do texto das publicações: nada é inventado, preço e cupom saem do próprio texto.
var ACH_LINK_RE = /https?:\/\/[^\s*_~<>"']+/g;
var ACH_NAO_E_CUPOM = /^(ATIVE|ATIVAR|ATIVO|APLIQUE|APLICAR|DESCONTO|CUPOM|CUPONS|RESGATE|RESGATAR|PAGINA|LIMITADO|SHOPEE|MERCADO|LIVRE|AMAZON|MAGALU|EXCLUSIVO|LIBERADO|OFERTA|FRETE|GRATIS|TODOS|AQUI|LINK|SITE|VALIDO|PRIMEIRA|COMPRA|ABAIXO|ACIMA|ANUNCIO|PRODUTO|CARRINHO|NOVO|HOJE|CORRE)$/;
function achLojaDoLink(link, texto) {
      var host = '';
      try { host = new URL(link).hostname.toLowerCase().replace(/^www\./, ''); } catch (e) { return ''; }
      if (/(^|\.)(meli\.la|mercadolivre\.com|mercadolivre\.com\.br)$/.test(host)) return 'Mercado Livre';
      if (/(^|\.)(shopee\.com\.br|shope\.ee|shp\.ee)$/.test(host)) return 'Shopee';
      if (/(^|\.)(amazon\.com\.br|amzn\.to|a\.co)$/.test(host)) return 'Amazon';
      if (/(^|\.)(magazineluiza\.com\.br|magazinevoce\.com\.br|magalu\.com|magalu\.com\.br)$/.test(host)) return 'Magalu';
      if (/(^|\.)(aliexpress\.com|s\.click\.aliexpress\.com)$/.test(host)) return 'AliExpress';
      if (/(^|\.)(whatsapp\.com|wa\.me|instagram\.com|t\.me|youtube\.com)$/.test(host)) return '';
      if (/mercado\s*livre/i.test(texto)) return 'Mercado Livre';
      if (/shopee/i.test(texto)) return 'Shopee';
      if (/amazon/i.test(texto)) return 'Amazon';
      if (/magalu|magazine\s*luiza/i.test(texto)) return 'Magalu';
      if (/aliexpress/i.test(texto)) return 'AliExpress';
      return '';
    }
function achNumeroBr(t) { return Number(t.replace(/\./g, '').replace(',', '.')); }
function achLerPrecos(texto) {
      var preco = null, original = null, soltos = [];
      var m, re = /R\$\s*(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?)/g;
      while ((m = re.exec(texto))) {
        var inicio = m.index || 0;
        var antes = texto.slice(texto.lastIndexOf('\n', inicio) + 1, inicio);
        var depois = texto.slice(inicio + m[0].length, inicio + m[0].length + 20);
        var valor = achNumeroBr(m[1]);
        if (!valor) continue;
        if (/\d+\s*x\s*(de\s*)?[*_]*$/i.test(antes)) continue;
        if (/^\s*[*_]*\s*(off\b|de desconto)/i.test(depois) || /cupom[^|]{0,15}$/i.test(antes)) continue;
        var riscado = ((antes.split('~').length - 1) % 2) === 1;
        if (riscado || /\bde[\s:*_]*$/i.test(antes)) { if (original === null) original = valor; }
        else if (/(por|agora|apenas|saindo|sai|fica|pix|💰|🔥|✅)[^\d]{0,12}$/i.test(antes)) { if (preco === null) preco = valor; }
        else soltos.push(valor);
      }
      if (preco === null) preco = soltos.length ? soltos[0] : null;
      if (original !== null && preco !== null && original <= preco) original = null;
      return { preco: preco, original: original };
    }
function achLimparLinha(linha) { return linha.replace(/[*_~`]/g, '').replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F\u200D]/gu, '').replace(/\s+/g, ' ').replace(/^[\s\-–—•|:>]+/, '').trim(); }
function achLerTitulo(texto) {
      var linhas = texto.split('\n').map(achLimparLinha).filter(function(l) { return l.length >= 8 && /[a-zà-ú]{3}/i.test(l) && !/https?:|R\$|cupom|link|compre|grupo|canal/i.test(l); }).slice(0, 5);
      if (!linhas.length) return '';
      return linhas.sort(function(a, b) { return b.length - a.length; })[0].slice(0, 200);
    }
function achLerCupons(texto) {
      var linhas = texto.replace(ACH_LINK_RE, ' ').split('\n').filter(function(l) { return l.trim(); });
      var achados = [];
      for (var i = 0; i < linhas.length; i++) {
        var linha = linhas[i];
        var palavra = /cup(om|ons)/i.exec(linha);
        if (!palavra) continue;
        var resto = linha.slice((palavra.index || 0) + palavra[0].length);
        var temMinuscula = /\p{Ll}/u.test(linha);
        var naLinha = 0, m, re = /(?<![\p{L}\p{N}])[A-Z0-9]{4,20}(?![\p{L}\p{N}])/gu;
        while ((m = re.exec(resto))) {
          var codigo = m[0];
          if (!/[A-Z]/.test(codigo) || ACH_NAO_E_CUPOM.test(codigo) || /^\d+(OFF|REAIS|X)?$/.test(codigo)) continue;
          var antes = resto.slice(0, m.index);
          if (/\d/.test(codigo) || /[:`]\s*[*_`]*\s*$/.test(antes) || (temMinuscula && /^[\s*_`]*$/.test(antes))) { achados.push(codigo); naLinha++; }
        }
        if (naLinha) continue;
        var abaixo = achLimparLinha(linhas[i + 1] || '').replace(/[^\p{L}\p{N} ]/gu, '').trim();
        if (/^[A-Z0-9]{5,20}$/.test(abaixo) && /[A-Z]/.test(abaixo) && !ACH_NAO_E_CUPOM.test(abaixo)) achados.push(abaixo);
      }
      return achados.filter(function(v, i) { return achados.indexOf(v) === i; });
    }
function achHashTexto(s) { var h = 0; for (var i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; } return String(h); }

// Categoria pelo título (mesma lista do Achadinhos da Nexxus, com os nomes do Apexx).
// Nicho de cada oferta, sem chute: palavras inteiras, expressões valem mais que palavras soltas,
// e as expressões ambíguas são resolvidas antes ("creme de leite" é Mercado, não Beleza).
var EXPRESSOES = [
  ['Mercado', /\b(creme de leite|leite condensado|leite em po|cafe em (po|graos|capsula)|capsulas? de cafe|caixa de (cerveja|leite)|papel toalha)\b/],
  ['Ferramentas', /\b(lavadora de alta pressao|lavadora alta pressao|wap|kit de (ferramentas|brocas|chaves)|jogo de chaves|maleta de ferramentas)\b/],
  ['Pet', /\b(bebedouro (pet|para (caes|gatos|cachorro|gato))|fonte para gatos|cama pet|caixa de areia|areia (higienica|sanitaria)|tapete higienico|arranhador|coleira|peitoral|petisco)\b/],
  ['Jogos', /\b(cadeira gamer|mouse gamer|teclado gamer|headset gamer|controle (ps5|ps4|xbox|dualsense|sem fio)|jogo (ps5|ps4|xbox|nintendo|switch)|gift ?card (playstation|xbox|nintendo|steam))\b/],
  ['Cozinha', /\b(air ?fryer|fritadeira eletrica|jogo de panelas|panela de pressao|garrafa termica|potes? hermeticos?|kit de potes|processador de alimentos|forno eletrico)\b/],
  ['Eletrodomésticos', /\b(robo aspirador|aspirador de po|maquina de lavar|lava e seca|ar[ -]condicionado|micro-?ondas|ferro de passar|lava-?loucas)\b/],
  ['Beleza', /\b(secador de cabelo|protetor solar|kit de maquiagem|base liquida|creme (facial|hidratante|para (pele|maos|o rosto))|escova secadora|prancha alisadora)\b/],
  ['Casa e decoração', /\b(jogo de (cama|lencol|toalhas)|organizador de (gaveta|armario)|cortina blackout|guarda-?roupa)\b/],
  ['Automotivo', /\b(suporte veicular|carregador veicular|aspirador (automotivo|veicular)|camera veicular|som automotivo|tapete automotivo)\b/],
  ['Bebê', /\b(fralda descartavel|carrinho de bebe|cadeirinha (para carro|auto)|baba eletronica|lenco umedecido)\b/]
];
var PALAVRAS = {
  'Bebê': 'bebe bebes fralda fraldas mamadeira chupeta berco enxoval pampers huggies mamypoko',
  'Pet': 'pet pets cachorro cachorros caes gato gatos racao golden whiskas pedigree',
  'Eletrodomésticos': 'geladeira refrigerador freezer fogao cooktop microondas lavadora secadora aspirador ventilador climatizador purificador umidificador vaporizador adega frigobar',
  'Limpeza': 'sabao detergente amaciante desinfetante sanitaria alvejante vassoura rodo mop esponja limpador multiuso lava-roupas omo ype veja',
  'Cozinha': 'panela panelas fritadeira liquidificador cafeteira batedeira sanduicheira faqueiro frigideira mixer chaleira talher talheres forno torradeira espremedor',
  'Tecnologia': 'celular smartphone iphone galaxy capinha carregador powerbank notebook monitor teclado mouse ssd roteador impressora tablet pendrive computador webcam tv televisao televisor fone fones headset soundbar smartwatch camera projetor alexa echo kindle microfone airpods',
  'Jogos': 'ps5 ps4 playstation xbox nintendo switch console gamer games dualsense',
  'Beleza': 'perfume perfumes maquiagem chapinha barbeador shampoo condicionador hidratante batom rimel esmalte depilador skincare serum',
  'Esporte': 'bicicleta bike esteira halter halteres whey creatina academia suplemento bola barraca patins skate',
  'Ferramentas': 'furadeira parafusadeira ferramenta ferramentas serra esmerilhadeira compressor solda trena alicate',
  'Automotivo': 'pneu pneus automotivo carro moto capacete veicular calota',
  'Casa e decoração': 'sofa cama colchao lencol toalha toalhas travesseiro cadeira mesa luminaria organizador cortina tapete edredom cobertor estante armario rack prateleira espelho varal lixeira chuveiro abajur',
  'Moda': 'tenis camiseta camisa calca bolsa mochila relogio oculos sandalia chinelo vestido jaqueta bota bermuda moletom',
  'Mercado': 'cafe cerveja chocolate azeite leite arroz feijao refrigerante biscoito'
};
var PALAVRA = {}; Object.keys(PALAVRAS).forEach(function (c) { PALAVRAS[c].split(' ').forEach(function (p) { PALAVRA[p] = c; }); });
function categoriaDe(titulo) {
  var t = String(titulo || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/micro-ondas/g, 'microondas');
  var pontos = {};
  EXPRESSOES.forEach(function (e) { if (e[1].test(t)) pontos[e[0]] = (pontos[e[0]] || 0) + 3; });
  (t.match(/[a-z0-9-]+/g) || []).forEach(function (p) { var c = PALAVRA[p]; if (c) pontos[c] = (pontos[c] || 0) + 1; });
  var melhor = 'Outros', max = 0, empate = false;
  Object.keys(pontos).forEach(function (c) { if (pontos[c] > max) { max = pontos[c]; melhor = c; empate = false; } else if (pontos[c] === max) empate = true; });
  return empate ? 'Outros' : melhor; // na dúvida não arrisca: "Outros" não entra em nicho nenhum
}
function precoBr(v) { return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

// Uma publicação vira oferta (com link de loja, título e preço) e/ou cupons soltos.
function lerPublicacao(post) {
  var texto = String(post.texto || '').slice(0, 3000);
  var links = (texto.match(ACH_LINK_RE) || []).concat(post.links || []);
  var link = '', loja = '';
  for (var i = 0; i < links.length; i++) {
    var achou = achLojaDoLink(links[i], texto);
    if (achou) { link = links[i].replace(/[).,!]+$/, ''); loja = achou; break; }
  }
  var cupons = achLerCupons(texto);
  var precos = achLerPrecos(texto), titulo = achLerTitulo(texto);
  var oferta = null;
  if (link && titulo && precos.preco !== null) {
    oferta = {
      id: achHashTexto(titulo.toLowerCase() + '|' + precos.preco), titulo: titulo, loja: loja, categoria: categoriaDe(titulo),
      preco: precos.preco, precoTxt: precoBr(precos.preco), precoAntes: precos.original,
      desconto: precos.original ? Math.round((1 - precos.preco / precos.original) * 100) : null,
      cupom: cupons[0] || '', linkReferencia: link, texto: texto.slice(0, 400), fonte: post.fonte || '', quando: post.quando || 0
    };
  }
  var soltos = oferta ? [] : cupons.map(function (c) { return { id: achHashTexto('cupom|' + c), codigo: c, loja: loja || achLojaDoLink('', texto), categoria: categoriaDe(texto), texto: texto.slice(0, 300), fonte: post.fonte || '', quando: post.quando || 0 }; });
  return { oferta: oferta, cupons: soltos };
}

module.exports = { lerPublicacao: lerPublicacao, categoriaDe: categoriaDe };
