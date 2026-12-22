// Enquetes automáticas do mês, por nicho. O MESMO código roda no robô e no painel
// (copiado para dentro do index.html entre os marcadores "enquetes-auto"), então o
// que a empresa vê agendado é exatamente o que o robô envia.
(function (raiz) {
  var GERAIS = [
    ['Qual dia você mais gosta de receber ofertas? 📅', ['Segunda', 'Quarta', 'Sexta', 'Fim de semana']],
    ['Que horário você mais olha o grupo? ⏰', ['Manhã', 'Almoço', 'Fim da tarde', 'Noite']],
    ['O que faz você comprar na hora? 🛒', ['Desconto alto', 'Frete grátis', 'Cupom extra', 'Parcelamento']],
    ['Onde você mais gosta de comprar? 🏬', ['Mercado Livre', 'Shopee', 'Amazon', 'Magalu']],
    ['Quanto você costuma gastar por compra online? 💸', ['Até R$ 50', 'R$ 50 a 150', 'R$ 150 a 500', 'Mais de R$ 500']],
    ['Você prefere mais ofertas ou só as melhores? 🎯', ['Quero muitas', 'Só as top', 'Meio a meio']],
    ['Já comprou alguma oferta daqui? 😍', ['Sim, várias', 'Uma vez', 'Ainda não', 'Tô de olho']],
    ['Cupom ou desconto direto? 🎟️', ['Cupom', 'Desconto direto', 'Tanto faz']],
    ['O que você quer ver mais por aqui? 👀', ['Casa', 'Tecnologia', 'Beleza', 'Mercado']],
    ['Frete grátis ou preço menor? 🚚', ['Frete grátis', 'Preço menor', 'Depende do produto']],
    ['Você indica o grupo pros amigos? 🤝', ['Sempre', 'Às vezes', 'Ainda não', 'Vou indicar']],
    ['Qual sua data favorita pra comprar? 🗓️', ['Black Friday', 'Dia do consumidor', '11.11', 'Qualquer dia com desconto']]
  ];
  var NICHO = {
    'Tecnologia': [
      ['Qual gadget você quer na próxima oferta? 📱', ['Fone bluetooth', 'Smartwatch', 'Carregador turbo', 'Caixinha de som']],
      ['Android ou iPhone? 🤳', ['Android', 'iPhone', 'Os dois']],
      ['Seu próximo upgrade vai ser… 💻', ['Celular', 'Notebook', 'Monitor', 'Tablet']],
      ['Quanto pagaria num fone bom? 🎧', ['Até R$ 100', 'R$ 100 a 300', 'Mais de R$ 300']],
      ['O que mais te irrita no celular? 🔋', ['Bateria', 'Pouca memória', 'Câmera', 'Lentidão']],
      ['Casa inteligente: o que você já tem? 🏠', ['Lâmpada smart', 'Assistente de voz', 'Tomada smart', 'Nada ainda']]
    ],
    'Jogos': [
      ['Qual sua plataforma? 🎮', ['PlayStation', 'Xbox', 'Nintendo', 'PC']],
      ['Que tipo de oferta gamer você quer? 🕹️', ['Jogos', 'Controles', 'Headset', 'Cadeira']],
      ['Jogo físico ou digital? 💿', ['Físico', 'Digital', 'Tanto faz']],
      ['Qual gênero você mais joga? ⚔️', ['Ação', 'Esporte', 'RPG', 'Corrida']],
      ['Quanto você gasta com jogos por mês? 💰', ['Nada', 'Até R$ 100', 'R$ 100 a 300', 'Mais']],
      ['Setup gamer: o que falta no seu? 🖥️', ['Monitor', 'Teclado', 'Mouse', 'Iluminação']]
    ],
    'Cozinha': [
      ['Qual item de cozinha você quer em oferta? 🍳', ['Air fryer', 'Panelas', 'Liquidificador', 'Cafeteira']],
      ['Você cozinha quanto por semana? 👩‍🍳', ['Todo dia', 'Algumas vezes', 'Só fim de semana', 'Quase nunca']],
      ['Panela antiaderente ou inox? 🥘', ['Antiaderente', 'Inox', 'Cerâmica', 'Ferro']],
      ['O que não pode faltar na sua cozinha? 🔪', ['Faca boa', 'Air fryer', 'Potes', 'Processador']],
      ['Café: como você prepara? ☕', ['Coado', 'Cápsula', 'Cafeteira elétrica', 'Prensa francesa']],
      ['Organização: o que você mais precisa? 🫙', ['Potes', 'Porta-temperos', 'Escorredor', 'Organizador de gaveta']]
    ],
    'Eletrodomésticos': [
      ['Qual eletro você mais quer trocar? 🔌', ['Geladeira', 'Máquina de lavar', 'Micro-ondas', 'Aspirador']],
      ['Robô aspirador: vale a pena? 🤖', ['Já tenho', 'Quero um', 'Não confio', 'Nunca pensei']],
      ['Na compra de eletro, o que pesa mais? ⚡', ['Preço', 'Consumo de energia', 'Marca', 'Garantia']],
      ['Ventilador ou ar-condicionado? 🌬️', ['Ventilador', 'Ar-condicionado', 'Climatizador']],
      ['Você parcela eletrodoméstico? 💳', ['Sempre', 'Só se for sem juros', 'Prefiro à vista']],
      ['Qual pequeno eletro faz falta aí? 🧺', ['Ferro a vapor', 'Purificador', 'Mixer', 'Sanduicheira']]
    ],
    'Casa e decoração': [
      ['Que cômodo você quer renovar? 🛋️', ['Sala', 'Quarto', 'Cozinha', 'Banheiro']],
      ['Seu estilo de decoração é… 🪴', ['Minimalista', 'Aconchegante', 'Moderno', 'Rústico']],
      ['O que muda a casa por pouco? ✨', ['Iluminação', 'Plantas', 'Almofadas', 'Quadros']],
      ['Cama: o que você trocaria agora? 🛏️', ['Travesseiro', 'Lençol', 'Edredom', 'Colchão']],
      ['Luz quente ou fria? 💡', ['Quente', 'Fria', 'Depende do cômodo']],
      ['Você gosta de oferta de organização? 📦', ['Amo', 'Às vezes', 'Prefiro decoração']]
    ],
    'Limpeza': [
      ['Qual produto de limpeza você mais compra? 🧴', ['Lava-roupas', 'Multiuso', 'Desinfetante', 'Detergente']],
      ['Faxina: quando você faz? 🧹', ['Todo dia um pouco', 'Fim de semana', 'Quando dá', 'Tenho ajuda']],
      ['Compra em kit ou unidade? 🛒', ['Kit grande', 'Unidade', 'Depende do preço']],
      ['O que facilita mais sua limpeza? 🧽', ['Mop', 'Aspirador', 'Vassoura elétrica', 'Lava-jato']],
      ['Marca famosa ou a mais barata? 🏷️', ['Marca famosa', 'Mais barata', 'Custo-benefício']],
      ['Cheiro favorito pra casa? 🌸', ['Lavanda', 'Eucalipto', 'Talco', 'Floral']]
    ],
    'Ferramentas': [
      ['Qual ferramenta você quer em oferta? 🔧', ['Parafusadeira', 'Furadeira', 'Kit de chaves', 'Serra']],
      ['Você faz reparos em casa? 🛠️', ['Sempre', 'Às vezes', 'Chamo alguém']],
      ['Bateria ou fio? 🔋', ['Bateria', 'Fio', 'Tanto faz']],
      ['O que falta na sua caixa de ferramentas? 🧰', ['Trena', 'Nível', 'Alicate', 'Brocas']],
      ['Marca profissional ou doméstica? 👷', ['Profissional', 'Doméstica', 'Custo-benefício']],
      ['Jardinagem: o que você usa mais? 🌱', ['Mangueira', 'Tesoura de poda', 'Cortador de grama', 'Nada']]
    ],
    'Beleza': [
      ['Qual oferta de beleza você mais quer? 💄', ['Skincare', 'Maquiagem', 'Cabelo', 'Perfume']],
      ['Sua rotina de skincare tem quantos passos? 🧴', ['Nenhum', '1 a 3', '4 a 6', 'Mais de 6']],
      ['Perfume importado ou nacional? 🌹', ['Importado', 'Nacional', 'Os dois']],
      ['O que você não fica sem? ✨', ['Protetor solar', 'Hidratante', 'Máscara de cílios', 'Batom']],
      ['Secador, chapinha ou modelador? 💇', ['Secador', 'Chapinha', 'Modelador', 'Nenhum']],
      ['Você compra beleza por… 🛍️', ['Indicação', 'Preço', 'Marca', 'Resenha']]
    ],
    'Moda': [
      ['Que peça você quer em oferta? 👗', ['Tênis', 'Roupas', 'Bolsas', 'Relógios']],
      ['Seu estilo é mais… 🧢', ['Básico', 'Esportivo', 'Social', 'Streetwear']],
      ['Compra roupa online sem provar? 👕', ['Sempre', 'Às vezes', 'Nunca']],
      ['Tênis: o que pesa mais? 👟', ['Conforto', 'Estilo', 'Marca', 'Preço']],
      ['Quantos pares de tênis você tem? 🥿', ['1 a 2', '3 a 5', '6 a 10', 'Perdi a conta']],
      ['Acessório favorito? 🕶️', ['Óculos', 'Relógio', 'Boné', 'Bolsa']]
    ],
    'Mercado': [
      ['O que você mais compra no mercado online? 🛒', ['Bebidas', 'Café', 'Higiene', 'Snacks']],
      ['Compra do mês online ou presencial? 🥫', ['Online', 'Presencial', 'Os dois']],
      ['Você estoca quando tem promoção? 📦', ['Sempre', 'Às vezes', 'Nunca']],
      ['Café: qual você prefere? ☕', ['Grão', 'Moído', 'Cápsula', 'Solúvel']],
      ['Qual bebida você quer em oferta? 🥤', ['Refrigerante', 'Cerveja', 'Água', 'Energético']],
      ['Lanche favorito? 🍫', ['Chocolate', 'Salgadinho', 'Biscoito', 'Castanhas']]
    ],
    'Bebê': [
      ['O que mais pesa no bolso com bebê? 🍼', ['Fraldas', 'Leite', 'Roupinhas', 'Brinquedos']],
      ['Fralda: qual marca você usa? 👶', ['Pampers', 'Huggies', 'MamyPoko', 'A mais barata']],
      ['Você compra fralda em… 📦', ['Pacotão', 'Pacote normal', 'Assinatura']],
      ['Qual item de bebê você quer em oferta? 🧸', ['Carrinho', 'Cadeirinha', 'Babá eletrônica', 'Banheira']],
      ['Lenço umedecido: quantos por mês? 🧻', ['1 a 2', '3 a 5', 'Mais de 5']],
      ['Presente de chá de bebê favorito? 🎁', ['Fraldas', 'Roupinhas', 'Kit higiene', 'Brinquedo']]
    ],
    'Pet': [
      ['Seu pet é… 🐾', ['Cachorro', 'Gato', 'Os dois', 'Outro']],
      ['O que você mais compra pro pet? 🦴', ['Ração', 'Petiscos', 'Areia', 'Brinquedos']],
      ['Ração: premium ou econômica? 🥣', ['Premium', 'Super premium', 'Econômica']],
      ['Qual item pet você quer em oferta? 🐶', ['Cama', 'Arranhador', 'Coleira', 'Bebedouro']],
      ['Banho e tosa: em casa ou pet shop? 🛁', ['Em casa', 'Pet shop', 'Os dois']],
      ['Quanto você gasta por mês com pet? 💰', ['Até R$ 100', 'R$ 100 a 300', 'Mais de R$ 300']]
    ],
    'Esporte': [
      ['Qual esporte você pratica? 🏃', ['Corrida', 'Academia', 'Futebol', 'Ciclismo']],
      ['O que você quer em oferta? 🏋️', ['Tênis', 'Suplementos', 'Roupas', 'Equipamentos']],
      ['Treina em casa ou na academia? 💪', ['Casa', 'Academia', 'Ao ar livre']],
      ['Suplemento favorito? 🥤', ['Whey', 'Creatina', 'Pré-treino', 'Nenhum']],
      ['Garrafa ou squeeze? 🚰', ['Garrafa térmica', 'Squeeze', 'Copo']],
      ['Relógio esportivo: tem? ⌚', ['Tenho', 'Quero', 'Não preciso']]
    ],
    'Automotivo': [
      ['O que você quer pro carro? 🚗', ['Som', 'Acessórios', 'Limpeza', 'Pneus']],
      ['Você lava o carro… 🧽', ['Em casa', 'No lava-jato', 'Quase nunca']],
      ['Item que não pode faltar no carro? 🔦', ['Carregador', 'Suporte de celular', 'Aspirador portátil', 'Câmera']],
      ['Carro ou moto? 🏍️', ['Carro', 'Moto', 'Os dois', 'Nenhum']],
      ['Cheirinho de carro favorito? 🌲', ['Novo', 'Baunilha', 'Lavanda', 'Sem cheiro']],
      ['Manutenção: você faz… 🔧', ['Sozinho', 'Na oficina', 'Na concessionária']]
    ],
    'Outros': [
      ['Qual oferta surpresa você quer? 🎁', ['Presentes', 'Papelaria', 'Viagem', 'Livros']],
      ['Livro físico ou e-book? 📚', ['Físico', 'E-book', 'Audiobook']],
      ['Viagem: o que você quer em oferta? ✈️', ['Mala', 'Necessaire', 'Travesseiro de pescoço', 'Adaptador']],
      ['Presente favorito pra dar? 🎀', ['Perfume', 'Eletrônico', 'Roupa', 'Experiência']]
    ]
  };
  var NOME = { 'Tecnologia': 'tecnologia', 'Jogos': 'games', 'Cozinha': 'cozinha', 'Eletrodomésticos': 'eletrodomésticos', 'Casa e decoração': 'casa e decoração', 'Limpeza': 'limpeza', 'Ferramentas': 'ferramentas', 'Beleza': 'beleza', 'Moda': 'moda', 'Mercado': 'mercado', 'Bebê': 'itens de bebê', 'Pet': 'pet', 'Esporte': 'esporte', 'Automotivo': 'automotivo', 'Outros': 'achadinhos' };
  var MODELOS = [
    ['Em {n}, o que pesa mais na hora de comprar? 🤔', ['Preço', 'Marca', 'Avaliações', 'Frete grátis']],
    ['Onde você prefere comprar {n}? 🏬', ['Mercado Livre', 'Shopee', 'Amazon', 'Magalu']],
    ['Quanto você costuma gastar com {n}? 💸', ['Até R$ 50', 'R$ 50 a 150', 'R$ 150 a 500', 'Mais de R$ 500']],
    ['Com que frequência você compra {n}? 🔁', ['Toda semana', 'Todo mês', 'Só em promoção', 'Raramente']],
    ['Em {n}: cupom ou desconto direto? 🎟️', ['Cupom', 'Desconto direto', 'Tanto faz']],
    ['Quer mais ofertas de {n} por aqui? 🔥', ['Sim, muitas!', 'Só as melhores', 'Do jeito que está']]
  ];
  function doNicho(c) { return NICHO[c].concat(MODELOS.map(function (m) { return [m[0].replace('{n}', NOME[c] || c.toLowerCase()), m[1]]; })); }
  var DIAS_SEMANA = { dia: [0, 1, 2, 3, 4, 5, 6], '3x': [1, 3, 5], '1x': [5] };

  function semente(txt) { var h = 2166136261; for (var i = 0; i < txt.length; i++) h = Math.imul(h ^ txt.charCodeAt(i), 16777619); return h >>> 0; }
  function sorteador(s) {
    return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // Plano do mês (ym = 'AAAA-MM') para um cliente: datas pela frequência, pergunta sorteada
  // sem repetir dentro do mês, sempre do nicho escolhido em Envio + perguntas gerais.
  function planoEnquetes(cfg, ym, clienteId) {
    cfg = cfg || {};
    // Nicho escolhido = só perguntas daquele nicho. Sem nicho (Todas) = gerais + todos os nichos.
    var escolhidos = (cfg.categorias || []).filter(function (c) { return NICHO[c]; });
    var banco = [];
    if (escolhidos.length) escolhidos.forEach(function (c) { banco = banco.concat(doNicho(c)); });
    else { banco = GERAIS.slice(); Object.keys(NICHO).forEach(function (c) { banco = banco.concat(NICHO[c]); }); }
    var cats = escolhidos;
    var vistos = {}, unico = banco.filter(function (q) { if (vistos[q[0]]) return false; vistos[q[0]] = 1; return true; });
    var r = sorteador(semente(clienteId + '|' + ym + '|' + cats.join(',')));
    for (var i = unico.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = unico[i]; unico[i] = unico[j]; unico[j] = t; }
    var ano = +ym.slice(0, 4), mes = +ym.slice(5, 7), dias = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
    var semana = DIAS_SEMANA[cfg.enqFreq] || DIAS_SEMANA['3x'], hora = cfg.enqHora == null ? 19 : cfg.enqHora;
    var troca = cfg.enqTroca || {}, pular = cfg.enqPular || [], out = [];
    for (var d = 1; d <= dias; d++) {
      if (semana.indexOf(new Date(Date.UTC(ano, mes - 1, d)).getUTCDay()) < 0) continue;
      var data = ym + '-' + (d < 10 ? '0' : '') + d, n = out.length + (troca[data] || 0) * 7;
      var q = unico[n % unico.length];
      out.push({ data: data, hora: hora, pergunta: q[0], opcoes: q[1].slice(), pulada: pular.indexOf(data) >= 0 });
    }
    return out;
  }
  var api = { planoEnquetes: planoEnquetes };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.ACH_ENQ = api;
})(this);
