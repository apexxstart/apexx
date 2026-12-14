(function () {
    'use strict';

    // Ícones em traço (stroke, sem preenchimento colorido) — mais sóbrio que emoji.
    // stroke="currentColor" pra herdar a cor do botão onde entram.
    const ICONS = {
        send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="21" y1="3" x2="10" y2="14"></line><polygon points="21 3 14 21 10 14 3 10 21 3"></polygon></svg>',
        bot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="2"></rect><path d="M12 8V4"></path><circle cx="12" cy="3" r="1"></circle><line x1="9" y1="13" x2="9" y2="15"></line><line x1="15" y1="13" x2="15" y2="15"></line></svg>',
        chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>',
        save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>',
        calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>',
        tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41 13.42 20.6a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>',
        gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>',
        pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"></path><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V17a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 1 1 0 0 0 0-2H8a1 1 0 0 0 0 2 1 1 0 0 1 1 1z"></path></svg>',
        close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
        edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>',
        trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>',
        group: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>',
        drive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 3h7l6 10.5-3.5 6h-12l-3.5-6Z"></path><path d="M8.5 3 2 13.5"></path><path d="M15.5 3 22 13.5"></path><path d="M5 19.5h14"></path></svg>',
        download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>',
        attach: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21.44 11.05 12.25 20.24a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.82-2.83l8.49-8.48"></path></svg>',
        clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 16 14"></polyline></svg>',
        key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="4.5"></circle><path d="M10.6 12.4 20 3"></path><path d="M16 7l3 3"></path><path d="M13 10l3 3"></path></svg>',
        wand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m15 4 1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2z"></path><path d="M3 21 16 8"></path><path d="m19 13 .8 1.6 1.6.8-1.6.8-.8 1.6-.8-1.6-1.6-.8 1.6-.8.8-1.6z"></path></svg>',
        folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"></path></svg>',
        bold: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h6a3.5 3.5 0 0 1 0 7H6z"></path><path d="M6 11h7a3.5 3.5 0 0 1 0 7H6z"></path></svg>',
        italic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="4" x2="10" y2="4"></line><line x1="14" y1="20" x2="6" y2="20"></line><line x1="15" y1="4" x2="9" y2="20"></line></svg>',
        strike: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="12" x2="20" y2="12"></line><path d="M16 6.5C15 5 13.5 4 11.5 4 9 4 7 5.3 7 7.5c0 1.7 1.2 2.7 3 3.3"></path><path d="M8 17.5c1 1.5 2.7 2.5 4.5 2.5 2.5 0 4.5-1.3 4.5-3.5 0-1.8-1.3-2.8-3-3.4"></path></svg>',
        code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>',
        smile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>',
        check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>',
        warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
        note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="8" y1="13" x2="16" y2="13"></line><line x1="8" y1="17" x2="13" y2="17"></line></svg>',
        list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>',
        chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="20" x2="20" y2="20"></line><rect x="6" y="12" width="3" height="8"></rect><rect x="11" y="7" width="3" height="13"></rect><rect x="16" y="3" width="3" height="17"></rect></svg>'
    };

    const SCAN_INTERVAL = 1500;
    const LIST_SCAN_INTERVAL = 4000;

    let pendingAiTimers = {};
    let aiBusyChats = {};
    // Erro de chave de API inválida não é passageiro feito "alta demanda" — sem isso, o
    // reagendamento automático (scanOpenChatMessages) ia chamar o Gemini de novo a cada
    // ~8s pra sempre, pra nada, até alguém trocar a chave nas configurações.
    let aiKeyCooldownUntil = 0;
    let currentChatKey = null;

    // Tira emoji do nome antes de usar como chave — o nome no cabeçalho da conversa
    // (texto puro) e o nome na lista de conversas (que inclui emoji tipo 👑) senão viram
    // duas "conversas" diferentes pra mesma pessoa, e a IA nunca reconhece que já está
    // na conversa certa (fica abrindo em loop sem nunca responder).
    function normalizeKey(name) {
        return (name || '')
            .replace(/[\u{1F000}-\u{1FFFF}\u{2190}-\u{2BFF}\u{2600}-\u{27BF}️‍]/gu, '')
            .trim()
            .replace(/\s+/g, ' ');
    }

    function escapeHtml(str) {
        return (str || '').replace(/[&<>"']/g, (c) => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[c]));
    }

    // Contato sem nome salvo: o WhatsApp Web mostra o próprio número no lugar do nome
    // (ex: "+55 91 91236-5800"). Um contato salvo mostra o nome, que tem letras.
    function isUnsavedContactName(name) {
        if (!name) return false;
        const digitsOnly = name.replace(/[\s()+-]/g, '');
        return digitsOnly.length >= 8 && /^\d+$/.test(digitsOnly);
    }

    function getLocal(keys) {
        return new Promise((resolve) => chrome.storage.local.get(keys, resolve));
    }
    function setLocal(obj) {
        return new Promise((resolve) => chrome.storage.local.set(obj, resolve));
    }

    async function getSettings() {
        const { appex_settings } = await getLocal(['appex_settings']);
        return appex_settings || { aiEnabledGlobal: false, mode: 'review' };
    }

    async function getChats() {
        const { appex_chats } = await getLocal(['appex_chats']);
        return appex_chats || {};
    }

    // Opt-out por palavra-chave: quem responde "sair"/"parar"/etc. nunca mais recebe
    // disparo nenhum (nem IA), igual as ferramentas grandes do mercado fazem. Combinação
    // EXATA (depois de tirar acento/maiúscula/pontuação) pra não bloquear sem querer uma
    // frase comum que só contém a palavra no meio (ex: "vou parar no mercado").
    const OPTOUT_KEYWORDS = ['sair', 'parar', 'stop', 'cancelar', 'descadastrar', 'remover', 'nao quero mais', 'pare', 'cancela'];
    function isOptOutMessage(text) {
        if (!text) return false;
        const clean = text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim().replace(/[.,!?]+$/g, '');
        return OPTOUT_KEYWORDS.includes(clean);
    }
    async function getOptOutSet() {
        const { appex_optout } = await getLocal(['appex_optout']);
        return appex_optout || {};
    }
    async function registerOptOut(chatKey, phone) {
        const optout = await getOptOutSet();
        if (optout[chatKey] && (!phone || optout[phone])) return; // já registrado, não repete log/ação
        optout[chatKey] = true;
        if (phone) optout[phone] = true;
        await setLocal({ appex_optout: optout });
        await upsertChat(chatKey, { aiEnabled: false }); // pediu pra sair: nem a IA continua
        console.log('[Apexx] "' + chatKey + '" pediu pra sair (opt-out) — bloqueado de Disparo e IA.');
    }
    async function removeOptOut(key) {
        const optout = await getOptOutSet();
        delete optout[key];
        await setLocal({ appex_optout: optout });
    }

    // `upsertChat`/`pushHistory` fazem ler-alterar-gravar no MESMO objeto `appex_chats`
    // inteiro. Sem fila, duas chamadas concorrentes (uma salvando a resposta da IA, outra
    // escaneando a lista de conversas, por exemplo) podiam ler o mesmo estado antigo e a
    // segunda a gravar por cima apagava a mudança da primeira sem erro nenhum — foi isso
    // que fez a conversa "esquecer" que já tinha sido respondida e mandar duas despedidas
    // minutos depois. Essa fila serializa toda escrita em `appex_chats`, uma de cada vez.
    let chatsOpQueue = Promise.resolve();
    function queueChatsOp(fn) {
        const run = chatsOpQueue.then(fn, fn);
        chatsOpQueue = run.then(() => {}, () => {});
        return run;
    }

    // Mesma ideia da fila acima, só que genérica — `appex_quick_replies` e `appex_tags`
    // têm o mesmo problema (ler-alterar-gravar o array inteiro em vários lugares: criar,
    // editar, apagar, o "+ nova" da barra, o "salvar mensagem digitada"...) e dois cliques
    // rápidos nesses botões concorrendo entre si perdiam um dos dois silenciosamente
    // (last-write-wins). Uma fila por chave serializa as escritas dessa chave.
    function makeOpQueue() {
        let q = Promise.resolve();
        return function queueOp(fn) {
            const run = q.then(fn, fn);
            q = run.then(() => {}, () => {});
            return run;
        };
    }
    const queueQuickRepliesOp = makeOpQueue();
    const queueTagsOp = makeOpQueue();
    const queueSequencesOp = makeOpQueue();

    async function upsertChat(chatKey, patch) {
        return queueChatsOp(async () => {
            const chats = await getChats();
            const existing = chats[chatKey] || { name: chatKey, tags: [], history: [] };
            chats[chatKey] = Object.assign({}, existing, patch);
            await setLocal({ appex_chats: chats });
            return chats[chatKey];
        });
    }

    // Retorna se REALMENTE adicionou algo novo. Isso importa muito: o WhatsApp reconstrói
    // as bolinhas de mensagem do zero toda vez que a conversa é reaberta (lista virtualizada),
    // então o "já vista" marcado no DOM se perde e a mesma mensagem antiga parecia "nova"
    // de novo — sem essa checagem, isso enchia o histórico de repetição e fazia a IA
    // responder de novo (e de forma repetitiva) só por ter reaberto a conversa.
    async function pushHistory(chatKey, entry) {
        return queueChatsOp(async () => {
            const chats = await getChats();
            const chat = chats[chatKey] || { name: chatKey, tags: [], history: [] };
            const existingHistory = chat.history || [];
            // Reabrir a conversa pode fazer a lista virtualizada do WhatsApp renderizar as
            // bolhas fora de ordem por um instante (captura o scan nesse meio-tempo) — só
            // comparar com a ÚLTIMA entrada deixava passar repetição quando a bolha "errada"
            // aparecia por último nessa hora. Compara com as últimas entradas recentes, não
            // só a de ponta, pra pegar o mesmo texto repetido mesmo fora de ordem.
            const recentWindow = existingHistory.slice(-8);
            const alreadyThere = recentWindow.some((h) => h.from === entry.from && h.text === entry.text);
            if (alreadyThere) {
                return { chat, added: false };
            }
            // 20 mensagens era pouco pra uma venda completa (CEP, plano, cadastro, CPF...) —
            // depois de passar disso a IA literalmente esquecia que já tinha coletado o CPF
            // e pedia tudo de novo do zero. 100 cobre uma conversa de venda inteira sem perder
            // o que já foi combinado.
            const history = existingHistory.concat([entry]).slice(-100);
            chat.history = history;
            if (entry.from === 'me') chat.lastOutboundAt = entry.ts;
            else chat.lastInboundAt = entry.ts;
            chats[chatKey] = chat;
            await setLocal({ appex_chats: chats });
            return { chat, added: true };
        });
    }

    // ---------- DOM helpers (WhatsApp Web) ----------

    // Reconstrói o texto visível juntando nós de texto com o `alt` de cada <img> no meio —
    // emoji no nome do contato vira <img>, e `.innerText` sozinho pula esses emojis,
    // cortando "👑 BRUNO SAMPAIO 👑" pra "BRUNO SAMPAIO" (chave de storage diferente do resto
    // da extensão).
    function textWithEmoji(el) {
        let text = '';
        el.childNodes.forEach((node) => {
            if (node.nodeType === 3) text += node.textContent;
            else if (node.tagName === 'IMG') text += (node.getAttribute('alt') || '');
            else text += textWithEmoji(node);
        });
        return text;
    }

    function getHeaderContactName() {
        const candidates = [
            '[data-testid="conversation-info-header-chat-title"]',
            '#main header span[title]',
            'header span[title]',
            '[data-testid="conversation-header"] span[title]',
            '[data-testid="conversation-info-header"] span[title]'
        ];
        for (const sel of candidates) {
            const el = document.querySelector(sel);
            if (el) {
                const t = el.getAttribute('title') || textWithEmoji(el) || el.innerText;
                if (t && t.trim()) return t.trim();
            }
        }
        return null;
    }

    // Trava de segurança: a IA NUNCA pode mandar mensagem em grupo, só em conversa
    // individual. Checagem rápida (sem clicar em nada) — várias pistas juntas, qualquer
    // uma que bater já conta como grupo: o texto "dados do grupo"/"participantes" no
    // cabeçalho (cobrindo variações de idioma), e o ícone padrão de grupo (nome de ícone
    // do próprio WhatsApp, não muda com idioma nem com atualização visual do site). Se o
    // cabeçalho ainda nem carregou (troca de conversa muito recente), trava por segurança
    // em vez de deixar passar — não dá pra confirmar que NÃO é grupo, então assume que é.
    function isCurrentChatGroup() {
        const header = document.querySelector('#main header');
        if (!header) return true;
        const txt = header.innerText || '';
        if (/dados do grupo|informa(?:ç|c)(?:õ|o)es do grupo|group info|datos del grupo|datos de grupo|participantes|participants|integrantes|miembros|membros/i.test(txt)) return true;
        if (header.querySelector('[data-icon="default-group"]')) return true;
        return false;
    }

    // Checagem autoritativa (mais lenta, só usada bem antes de mandar de verdade): usa o
    // próprio filtro "Grupos" do WhatsApp — o site que decide o que é grupo, a extensão só
    // lê o resultado. Guarda em cache por alguns segundos pra não ficar clicando nos
    // filtros a cada mensagem (isso pisca a lista pro lado do usuário).
    let groupNameCache = { names: null, ts: 0 };
    async function isChatNameConfirmedGroup(name) {
        if (!name) return true;
        const now = Date.now();
        if (!groupNameCache.names || now - groupNameCache.ts > 20000) {
            groupNameCache.names = await scanGroupNames().catch(() => null);
            groupNameCache.ts = now;
        }
        if (!groupNameCache.names) return false; // não deu pra confirmar — deixa a checagem rápida decidir
        const clean = (n) => n.replace(/ \(arquivado\)$/, '').trim().toLowerCase();
        const target = String(name).trim().toLowerCase();
        return groupNameCache.names.some((n) => clean(n) === target);
    }

    function getConversationPanel() {
        return document.querySelector('#main') || document.body;
    }

    // Modo escuro automático: lê a cor de fundo DE VERDADE renderizada pelo WhatsApp em vez
    // de procurar um nome de classe tipo "dark" — o WhatsApp Web já trocou esses nomes de
    // classe internos mais de uma vez (achado documentado publicamente), então qualquer
    // seletor baseado em nome quebraria sozinho na próxima atualização deles sem aviso
    // nenhum. Clareza real (luminância) não depende de nome de classe nenhum.
    function readSolidBackground(el) {
        let node = el;
        for (let i = 0; i < 6 && node; i++) {
            const bg = getComputedStyle(node).backgroundColor;
            const m = bg.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
            if (m) {
                const alpha = m[4] !== undefined ? parseFloat(m[4]) : 1;
                if (alpha > 0.5) return [Number(m[1]), Number(m[2]), Number(m[3])];
            }
            node = node.parentElement;
        }
        return null;
    }
    function isWhatsAppDarkMode() {
        const rgb = readSolidBackground(getConversationPanel());
        if (!rgb) return false;
        const luminance = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
        return luminance < 0.5;
    }
    function applyAppexTheme() {
        const dark = isWhatsAppDarkMode();
        const wanted = dark ? 'dark' : 'light';
        if (document.documentElement.getAttribute('data-appex-theme') !== wanted) {
            document.documentElement.setAttribute('data-appex-theme', wanted);
        }
    }

    function getSideElement() {
        return document.querySelector('#side') || document.querySelector('[data-testid="chat-list-search"]')?.closest('div');
    }

    // Igual ao método que o content.js original (disparo em massa) já usa pra achar a
    // caixa de digitar — não depende de #main/footer existirem, só de haver um campo
    // editável na tela que não seja o campo de busca da lista de conversas.
    function getComposer() {
        const all = Array.from(document.querySelectorAll('[contenteditable="true"]'));
        if (!all.length) return null;
        const side = getSideElement();
        const outside = side ? all.filter((el) => !side.contains(el)) : all;
        const pool = outside.length ? outside : all;
        return pool[pool.length - 1];
    }

    // Tenta achar o botão de enviar em 3 níveis: aria-label direto, título do SVG interno
    // ("ic-send-filled" não muda por idioma), e por eliminação entre os botões do rodapé
    // (descarta anexo/emoji/áudio/câmera, sobra o de enviar).
    function getSendButton(forBox) {
        const box = forBox || getComposer();
        if (!box) return null;
        const scope = box.closest('footer') || box.closest('[role="toolbar"]') || box.parentElement?.parentElement || document;

        const direct = scope.querySelector('button[aria-label="Enviar"], button[aria-label="Send"]');
        if (direct) return direct;

        const titles = Array.from(scope.querySelectorAll('button svg title'));
        const sendTitle = titles.find((t) => /send/i.test(t.textContent || ''));
        if (sendTitle) {
            const clickable = sendTitle.closest('button');
            if (clickable) return clickable;
        }

        // Plano C: por eliminação, entre os botões do rodapé.
        const buttons = Array.from(scope.querySelectorAll('button'));
        const notSend = /clip|anexo|attach|emoji|smiley|sticker|mic|audio|plus|camera|gif/i;
        const candidates = buttons.filter((b) => !notSend.test(b.getAttribute('aria-label') || ''));
        const pool = candidates.length ? candidates : buttons;
        return pool.length ? pool[pool.length - 1] : null;
    }

    function setComposerText(text, forBox) {
        const box = forBox || getComposer();
        if (!box) return false;
        box.focus();
        // Limpa texto esquecido de uma tentativa anterior (senão o novo texto entra grudado).
        if (box.innerText.trim()) box.innerHTML = '';

        // O editor do WhatsApp tem modelo interno próprio, separado do DOM — mexer via
        // innerHTML/appendChild duplica tudo. `execCommand('insertText')` + Shift+Enter de
        // verdade pra quebra de linha é o que de fato entra nesse modelo.
        const lines = text.split('\n');
        lines.forEach((line, i) => {
            if (i > 0) {
                ['keydown', 'keypress', 'keyup'].forEach((type) => {
                    box.dispatchEvent(new KeyboardEvent(type, {
                        key: 'Enter', code: 'Enter', keyCode: 13, which: 13,
                        shiftKey: true, bubbles: true, cancelable: true
                    }));
                });
            }
            if (line && document.execCommand) document.execCommand('insertText', false, line);
        });

        // Negrito/itálico/riscado do WhatsApp (*texto*, _texto_, ~texto~) são só os
        // caracteres literais mesmo — o WhatsApp já formata sozinho, não precisa de nada
        // especial aqui além de mandar o texto como a pessoa digitou.
        box.dispatchEvent(new Event('input', { bubbles: true }));
        return true;
    }

    // Digita de verdade, uma letra de cada vez (em vez de colar tudo de uma vez) — pro
    // WhatsApp mostrar "digitando..." pra pessoa do outro lado igual alguém escrevendo
    // mesmo. `totalMs` é o tempo todo que a "digitação" deve durar (vem do relógio de
    // velocidade da IA); dividido entre as letras, com uma variação pra não ficar num
    // ritmo robótico sempre idêntico.
    // Link/site NUNCA pode ser digitado letra por letra — o WhatsApp reconhece a URL e
    // reformata a caixa enquanto você ainda está "digitando" nela, e é isso que deixava um
    // espaço solto no meio do link de vez em quando. Por isso o texto é cortado em pedaços
    // antes: um link inteiro entra de uma vez só (nunca character a character), o resto
    // continua digitando normal.
    function splitTextAndLinks(text) {
        const urlRe = /(https?:\/\/\S+|www\.\S+|\S+\.(?:com|com\.br|net|org|br|io|co|app)(?:\.\w+)?(?:\/\S*)?)/gi;
        const tokens = [];
        let lastIndex = 0;
        let m;
        while ((m = urlRe.exec(text))) {
            if (m.index > lastIndex) tokens.push({ text: text.slice(lastIndex, m.index), isLink: false });
            let url = m[0];
            const trailMatch = url.match(/[.,!?;:)\]}>"']+$/);
            if (trailMatch) url = url.slice(0, url.length - trailMatch[0].length);
            if (url) tokens.push({ text: url, isLink: true });
            if (trailMatch) tokens.push({ text: trailMatch[0], isLink: false });
            lastIndex = m.index + m[0].length;
        }
        if (lastIndex < text.length) tokens.push({ text: text.slice(lastIndex), isLink: false });
        return tokens;
    }

    async function typeComposerText(text, box, totalMs) {
        box.focus();
        if (box.innerText.trim()) box.innerHTML = '';
        const totalChars = Array.from(text).length || 1;
        const perCharMs = totalMs / totalChars;
        for (const token of splitTextAndLinks(text)) {
            if (token.isLink) {
                if (document.execCommand) document.execCommand('insertText', false, token.text);
                box.dispatchEvent(new Event('input', { bubbles: true }));
                const linkChars = Array.from(token.text).length;
                await new Promise((r) => setTimeout(r, Math.max(150, perCharMs * linkChars)));
                continue;
            }
            const chars = Array.from(token.text);
            for (const ch of chars) {
                if (ch === '\n') {
                    ['keydown', 'keypress', 'keyup'].forEach((type) => {
                        box.dispatchEvent(new KeyboardEvent(type, {
                            key: 'Enter', code: 'Enter', keyCode: 13, which: 13,
                            shiftKey: true, bubbles: true, cancelable: true
                        }));
                    });
                } else if (document.execCommand) {
                    document.execCommand('insertText', false, ch);
                }
                box.dispatchEvent(new Event('input', { bubbles: true }));
                if (perCharMs > 0) await new Promise((r) => setTimeout(r, perCharMs * (0.5 + Math.random())));
            }
        }
    }

    function fullClick(el) {
        if (!el) return;
        const opts = { bubbles: true, cancelable: true, view: window };
        el.dispatchEvent(new MouseEvent('pointerdown', opts));
        el.dispatchEvent(new MouseEvent('mousedown', opts));
        el.dispatchEvent(new MouseEvent('pointerup', opts));
        el.dispatchEvent(new MouseEvent('mouseup', opts));
        el.click();
    }

    function composerIsEmpty(forBox) {
        const box = forBox || getComposer();
        return !box || !box.innerText.trim();
    }

    // "Apertar enviar": manda Enter (é como a maioria das pessoas envia de verdade — foi
    // o único método confirmado funcionando num teste direto) e espera um tempo real pra
    // o WhatsApp processar antes de checar. Só tenta o clique no botão como reforço se o
    // Enter não tiver funcionado.
    // Aceita uma caixa específica (forBox) pra mandar Enter/clicar o botão de enviar
    // exatamente nela — necessário pra prévia de anexo, onde getComposer() sozinho pode
    // voltar a caixa de digitar errada (a do chat, não a de legenda da prévia).
    async function clickSend(forBox) {
        const box = forBox || getComposer();
        if (!box) return false;
        box.focus();

        ['keydown', 'keypress', 'keyup'].forEach((type) => {
            box.dispatchEvent(new KeyboardEvent(type, { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
        });
        await new Promise((r) => setTimeout(r, 900));
        if (composerIsEmpty(box)) return true;

        const btn = getSendButton(box);
        if (btn) fullClick(btn);
        await new Promise((r) => setTimeout(r, 900));
        return composerIsEmpty(box);
    }

    // Compara só o conteúdo, ignorando diferenças de quebra de linha entre parágrafos
    // (innerText não bate exatamente com os \n enviados) — ainda pega texto colado sem
    // espaço (ex: "valor?Perfeito").
    function normalizeForCompare(s) {
        return s.replace(/\s+/g, ' ').trim();
    }

    // Só tenta escrever UMA VEZ. Insistir de novo (escrever, checar, escrever de novo se não
    // bateu) foi exatamente o que fez o texto entrar duplicado/triplicado na mesma mensagem
    // — cada nova tentativa não limpava direito o que a tentativa anterior tinha colocado
    // (o editor do WhatsApp tem modelo próprio, nem sempre reflete no DOM a tempo da gente
    // conferir). Melhor falhar uma vez e deixar pra próxima rodada do que arriscar mandar
    // o mesmo texto várias vezes grudado.
    async function sendTextViaProvenEngine(text, extraDelayMs) {
        // Com tempo configurado (só a IA manda isso), digita letra por letra durante esse
        // tempo todo — o WhatsApp mostra "digitando..." pra pessoa de verdade, em vez de só
        // colar tudo pronto e esperar quieto antes de mandar.
        if (extraDelayMs > 0) {
            const typingBox = getComposer();
            if (!typingBox) return false;
            await typeComposerText(text, typingBox, extraDelayMs);
        } else {
            setComposerText(text);
            await new Promise((r) => setTimeout(r, 500));
        }
        if (composerIsEmpty()) return false; // nunca escreveu nada — não finge que enviou
        const box = getComposer();
        if (box && normalizeForCompare(box.innerText) !== normalizeForCompare(text)) {
            console.error('[Apexx IA] cancelou o envio: texto na caixa não bate com o que devia ser enviado.');
            box.innerHTML = '';
            return false;
        }
        await clickSend();
        return composerIsEmpty();
    }

    // A caixa de busca é um <input> real, não mais um div[contenteditable].
    function getSearchInput() {
        const side = document.querySelector('#side');
        if (!side) return null;
        return side.querySelector('input') || side.querySelector('div[contenteditable="true"]');
    }

    // Um <input> de verdade em React não aceita `input.value = x` direto (o React ignora,
    // porque rastreia o valor por dentro) — tem que usar o "setter nativo" do próprio
    // HTMLInputElement pra enganar esse rastreamento, do jeito que sites de automação fazem.
    function setNativeInputValue(input, value) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(input, value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
    }

    function base64ToFile(base64, mimeType, name) {
        const byteChars = atob(base64);
        const bytes = new Uint8Array(byteChars.length);
        for (let i = 0; i < byteChars.length; i++) bytes[i] = byteChars.charCodeAt(i);
        return new File([bytes], name, { type: mimeType });
    }

    // Colar o arquivo (ClipboardEvent) abre o editor completo com legenda; usar o
    // <input type=file> escondido direto manda como figurinha sem legenda. O clique real
    // antes de colar garante o foco (sem ele o "colar" fica inconsistente).
    function sendFileToComposer(file) {
        const box = getComposer();
        if (!box) return false;
        fullClick(box);
        const dt = new DataTransfer();
        dt.items.add(file);
        box.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true }));
        return true;
    }

    // Acha uma miniatura de imagem NOVA na tela (que não existia antes de colar o arquivo)
    // — é o sinal de que a prévia do anexo do WhatsApp realmente abriu.
    function findNewPreviewImage(imgsBefore) {
        return Array.from(document.querySelectorAll('img')).find((img) => !imgsBefore.has(img) && img.offsetWidth > 40 && img.offsetHeight > 40);
    }

    // Caixa de legenda da prévia = a contenteditable que apareceu DEPOIS de colar o
    // arquivo. getComposer() sozinho pegaria a caixa de chat normal (atrás da prévia),
    // fazendo o texto virar mensagem separada em vez de legenda.
    function findNewComposer(editablesBefore) {
        const all = Array.from(document.querySelectorAll('[contenteditable="true"]'));
        return all.find((el) => !editablesBefore.has(el)) || null;
    }

    async function waitForAttachmentPreview(imgsBefore, editablesBefore, timeoutMs) {
        const steps = Math.ceil(timeoutMs / 200);
        for (let i = 0; i < steps; i++) {
            if (findNewPreviewImage(imgsBefore)) return true;
            if (findNewComposer(editablesBefore)) return true;
            await new Promise((r) => setTimeout(r, 200));
        }
        return false;
    }

    // Anexo + legenda: cola o arquivo, confirma a prévia, escreve na caixa de legenda
    // (nunca na caixa de chat normal), confirma que escreveu, manda, confirma que fechou.
    // Qualquer etapa que falhar cancela e avisa no console em vez de fingir sucesso.
    async function sendFileWithCaption(fileInfo, message) {
        const file = base64ToFile(fileInfo.dataBase64, fileInfo.mimeType, fileInfo.name);
        const imgsBefore = new Set(document.querySelectorAll('img'));
        const editablesBefore = new Set(document.querySelectorAll('[contenteditable="true"]'));

        let opened = false;
        for (let attempt = 0; attempt < 2 && !opened; attempt++) {
            sendFileToComposer(file);
            opened = await waitForAttachmentPreview(imgsBefore, editablesBefore, 4000);
            if (!opened) console.warn('[Apexx] prévia do anexo não abriu na tentativa ' + (attempt + 1) + ', tentando colar de novo.');
        }
        if (!opened) {
            console.error('[Apexx] a prévia do anexo nunca abriu (colar o arquivo não funcionou) — nada foi enviado.');
            return false;
        }

        // A caixa de legenda da prévia: se uma caixa nova apareceu, usa ela; se não
        // apareceu nenhuma nova (a prévia reaproveitou a mesma caixa do chat), cai no
        // getComposer() normal como antes.
        const newCaptionBox = findNewComposer(editablesBefore);
        const captionBox = newCaptionBox || getComposer();
        if (!captionBox) {
            console.error('[Apexx] não achei nenhuma caixa de digitar depois de abrir a prévia do anexo — nada foi enviado.');
            return false;
        }

        // `.focus()` sozinho não move o foco real do navegador pra caixa de legenda; só um
        // clique de verdade (fullClick) faz isso.
        fullClick(captionBox);
        await new Promise((r) => setTimeout(r, 300));

        if (message) {
            // Pedido explícito: a legenda também é DIGITADA (igual o resto das mensagens
            // humanizadas), não colada instantânea — pro WhatsApp mostrar "digitando..."
            // igual uma pessoa escrevendo de verdade, mesmo em cima da prévia do anexo.
            await typeComposerText(message, captionBox, humanTypingMs(message));
            await new Promise((r) => setTimeout(r, 500));
            if (!captionBox.innerText.trim()) {
                console.error('[Apexx] a legenda não ficou escrita na caixa da prévia do anexo — nada foi enviado.');
                return false;
            }
        }

        // O botão de enviar da PRÉVIA de anexo não é o mesmo da conversa normal: seu
        // aria-label é "Enviar N item(ns) selecionado(s)", não "Enviar"/"Send" — por isso o
        // clickSend() normal (que espera Enter funcionar, ou procura só "Enviar" perto da
        // caixa) nunca encontrava esse botão. Aqui procura ESSE botão específico, em
        // qualquer lugar da tela, e clica direto nele — sem depender de tecla Enter.
        const sendBtn = findAttachmentSendButton();
        if (!sendBtn) {
            console.error('[Apexx] não achei o botão de enviar da prévia do anexo (procurei por aria-label começando com "Enviar") — nada foi enviado.');
            return false;
        }
        fullClick(sendBtn);
        await new Promise((r) => setTimeout(r, 1200));
        // A mensagem enviada gera sua própria <img> nova no histórico, então checar "imagem
        // nova" sozinho confundiria sucesso com "prévia ainda aberta". Se a legenda tinha
        // caixa própria, ela some do DOM ao enviar (funciona pra qualquer tipo de arquivo);
        // se caiu no composer normal (reaproveitado), esse nunca some — aí confere se ficou
        // vazio, que é o sinal de envio nesse caso.
        const stillOpen = newCaptionBox ? document.contains(captionBox) : !!captionBox.innerText.trim();
        if (stillOpen) {
            console.error('[Apexx] a prévia do anexo continua aberta depois de tentar enviar — o anexo pode não ter sido enviado.');
            return false;
        }
        return true;
    }

    // Botão de enviar da prévia de anexo: é uma <div role="button">, não <button>, com
    // aria-label "Enviar N item(ns) selecionado(s)" — diferente do botão "Enviar" simples
    // da caixa de texto normal (que fica escondido no DOM atrás da prévia).
    function findAttachmentSendButton() {
        const candidates = Array.from(document.querySelectorAll('button[aria-label], div[role="button"][aria-label]'));
        return candidates.find((b) => /^enviar\b/i.test(b.getAttribute('aria-label') || '') && /item/i.test(b.getAttribute('aria-label') || ''))
            || candidates.find((b) => /^enviar\b/i.test(b.getAttribute('aria-label') || ''))
            || null;
    }

    // Tempo de digitação realista: escala com o tamanho do texto (antes era um tempo FIXO
    // pra mensagem inteira — uma mensagem longa "digitava" inteira em poucos segundos, o
    // que não parece nada humano). ~90-160ms por caractere é perto de uma digitação normal
    // de verdade, nem "robô instantâneo" nem exageradamente devagar.
    function humanTypingMs(text) {
        const len = Array.from(text || '').length;
        const perCharMs = 90 + Math.random() * 70;
        return Math.round(Math.max(900, len * perCharMs));
    }

    // Manda texto + anexo numa ordem escolhida pela pessoa: legenda (os dois juntos, numa
    // mensagem só), anexo primeiro e o texto depois, ou texto primeiro e o anexo depois.
    async function sendMessageAndFile(text, file, fileOrder) {
        if (!file) {
            return text ? await sendTextViaProvenEngine(text, humanTypingMs(text)) : true;
        }
        if (fileOrder === 'texto_imagem') {
            if (text) {
                const textOk = await sendTextViaProvenEngine(text, humanTypingMs(text));
                if (!textOk) return false;
                await new Promise((r) => setTimeout(r, 900 + Math.random() * 600));
            }
            return await sendFileWithCaption(file, null);
        }
        if (fileOrder === 'legenda') {
            return await sendFileWithCaption(file, text);
        }
        // 'imagem_texto' (padrão): anexo sozinho primeiro, texto como mensagem separada depois.
        const fileOk = await sendFileWithCaption(file, null);
        if (!fileOk) return false;
        if (text) {
            await new Promise((r) => setTimeout(r, 900 + Math.random() * 600));
            return await sendTextViaProvenEngine(text, humanTypingMs(text));
        }
        return true;
    }

    async function sendQuickReplyPayload(item) {
        if (item.file) {
            const ok = await sendFileWithCaption(item.file, item.message);
            if (!ok) console.error('[Apexx] anexo não foi enviado — a prévia do anexo não abriu ou a legenda não "pegou".');
            return ok;
        }

        // Resposta automática com atraso: espera X segundos (definidos no cadastro) e
        // envia sozinha, sem precisar apertar Enter — fica mais natural que um disparo
        // instantâneo. Sem atraso configurado, só insere o texto (confirmação manual).
        if (item.delaySeconds > 0) {
            await sendTextViaProvenEngine(item.message, item.delaySeconds * 1000);
        } else {
            setComposerText(item.message);
        }
    }

    // Escreve no <input> de busca com o setter nativo (execCommand não funciona em input
    // real) e um fullClick antes pra garantir foco de verdade.
    function openChatByName(name) {
        return new Promise((resolve) => {
            const input = getSearchInput();
            if (!input) return resolve(false);
            fullClick(input);
            setNativeInputValue(input, name);
            setTimeout(() => {
                // Confere que a busca realmente escreveu o nome antes de clicar em qualquer
                // coisa — sem essa checagem, uma busca que falhou silenciosamente abria a
                // primeira conversa da lista (errada) em vez de simplesmente desistir.
                if (normalizeForCompare(input.value || '') !== normalizeForCompare(name)) {
                    console.error('[Apexx] a busca não escreveu o nome do contato/grupo de verdade — não abriu nenhuma conversa.');
                    return resolve(false);
                }
                const firstRow = document.querySelector('#pane-side div[role="row"]');
                if (firstRow) {
                    fullClick(firstRow);
                    setTimeout(() => {
                        fullClick(input);
                        setNativeInputValue(input, '');
                        resolve(true);
                    }, 400);
                } else {
                    console.error('[Apexx] busquei "' + name + '" mas nenhum resultado apareceu na lista — não abriu nenhuma conversa.');
                    resolve(false);
                }
            }, 700);
        });
    }

    // Pra contato salvo por nome, não tem como a extensão abrir o painel de "Info do
    // contato" sozinha (é clique, trava igual o resto) — mas se a pessoa já abriu esse
    // painel por qualquer motivo, a gente aproveita e guarda o número ali exposto, pra usar
    // depois nos disparos da tag (abrir por número é muito mais confiável que por nome).
    async function capturePhoneNumberIfVisible(chatKey) {
        const containers = document.querySelectorAll('[data-testid="drawer-right"], [data-testid="contact-info-drawer"], [data-testid="chat-info-drawer"]');
        let text = '';
        containers.forEach((c) => { text += ' ' + (c.innerText || ''); });
        if (!text.trim()) return;
        const match = text.match(/\+?\d[\d\s().-]{8,}\d/);
        if (!match) return;
        const digits = match[0].replace(/\D/g, '');
        if (digits.length < 10) return;
        const chats = await getChats();
        if ((chats[chatKey] || {}).phone === digits) return; // já tem, não escreve à toa
        await upsertChat(chatKey, { phone: digits });
    }

    // ---------- Message scanning ----------

    function blobToBase64(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result.split(',')[1]);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    }

    // Lê e transcreve uma nota de voz recebida. O WhatsApp às vezes só carrega o áudio de
    // verdade (o <audio src="blob:...">) depois que alguém clica em play — por isso clica
    // e já pausa de novo em seguida, só pra forçar o carregamento sem precisar ouvir tudo.
    async function transcribeBubbleAudio(bubble) {
        let audioEl = bubble.querySelector('audio');
        if (!audioEl || !audioEl.src) {
            const playBtn = bubble.querySelector('[data-testid="audio-play"], button[aria-label*="oz" i]');
            if (playBtn) {
                playBtn.click();
                await new Promise((r) => setTimeout(r, 700));
                playBtn.click();
            }
            audioEl = bubble.querySelector('audio');
        }
        if (!audioEl || !audioEl.src) return null;
        const resp = await fetch(audioEl.src);
        const blob = await resp.blob();
        const audioBase64 = await blobToBase64(blob);
        const result = await new Promise((resolve) => {
            chrome.runtime.sendMessage({ type: 'appex_transcribe_audio', audioBase64, mimeType: blob.type || 'audio/ogg' }, resolve);
        });
        if (!result || !result.ok || !result.text || result.text === '[áudio incompreensível]') return null;
        return result.text;
    }

    async function scanOpenChatMessages() {
        const panel = getConversationPanel();
        if (!panel) return;
        const name = getHeaderContactName();
        if (!name) return;
        const chatKey = normalizeKey(name);
        if (chatKey !== currentChatKey) {
            currentChatKey = chatKey;
            upsertChat(chatKey, { name }).catch(() => {});
            showTagCard(chatKey, name).catch(() => {});
        }
        capturePhoneNumberIfVisible(chatKey).catch(() => {});

        // O WhatsApp não usa mais classes com nome (tipo .message-in) — agora é tudo classe
        // gerada (atômica), então a única coisa estável é o `role="row"` de cada mensagem e
        // o `data-testid` da "lágrima" do balão (tail-in = recebida, tail-out = enviada).
        const bubbles = panel.querySelectorAll('div[role="row"]:not([data-appex-seen])');
        if (!bubbles.length) return;

        // A lista de mensagens é virtualizada: toda vez que você reabre a mesma conversa,
        // o WhatsApp recria essas bolinhas do zero, sem o "data-appex-seen" de antes — então
        // mensagens JÁ respondidas pareciam "novas" de novo. `pushHistory` recusa repetir a
        // última entrada igual, então reprocessar não duplica o histórico.
        // Importante: NÃO decide "precisa responder" por bolha individual durante o loop.
        // Bug real encontrado: ao reabrir uma conversa onde tanto a mensagem do cliente
        // quanto a SUA resposta manual (direto no WhatsApp, sem passar pela extensão) ainda
        // não tinham sido vistas (ex: depois de um reload), as duas chegavam juntas nesse
        // mesmo scan — a do cliente marcava "precisa responder" e a sua, embora gravada
        // depois e virando a última mensagem de verdade, não desfazia essa marcação. Isso
        // fazia a Sexta-feira mandar uma mensagem em cima de uma conversa que você MESMO já
        // tinha encerrado. Por isso só grava tudo que apareceu, e só decide no final, olhando
        // pro estado atual de verdade da conversa (quem mandou a ÚLTIMA mensagem).
        for (const bubble of bubbles) {
            const isOut = !!bubble.querySelector('[data-testid="tail-out"]');
            const isIn = !!bubble.querySelector('[data-testid="tail-in"]');
            if (!isOut && !isIn) continue; // linha de data, mensagem de sistema etc — não é bolha de conversa
            const textEl = bubble.querySelector('[data-testid="selectable-text"]');
            let text = textEl ? textEl.innerText : '';
            // Nota de voz (enviada ou recebida): não tem "selectable-text", mas tem um
            // <audio> (ou o botão de play dele). Transcreve com o Gemini e entra no
            // histórico igual um texto normal — o resto do fluxo (responder, agendar, etc.)
            // nem precisa saber que veio de um áudio.
            // Bug real encontrado: a bolha era marcada como "já vista" ANTES de saber se a
            // transcrição ia dar certo. Se falhasse uma vez só (áudio ainda carregando, play
            // não achado, erro de rede), esse trecho sumia do histórico PRA SEMPRE — a bolha
            // nunca mais era reprocessada. Isso criava buracos na conversa: a IA "esquecia"
            // exatamente o que foi dito ali (perguntava de novo o que já foi respondido por
            // áudio, sugeria mensagem repetida, etc.). Agora só marca como vista depois de
            // conseguir o texto (ou desistir de verdade após algumas tentativas).
            if (!text && bubble.querySelector('audio, [data-testid="audio-play"]')) {
                const transcript = await transcribeBubbleAudio(bubble).catch(() => null);
                if (transcript) {
                    text = '🎤 ' + transcript;
                } else {
                    const attempts = (Number(bubble.dataset.appexAudioAttempts) || 0) + 1;
                    bubble.dataset.appexAudioAttempts = String(attempts);
                    if (attempts < 4) continue; // não marca appex-seen: tenta de novo no próximo scan
                    text = '🎤 [áudio — não consegui transcrever]';
                }
            }
            // Mídia sem legenda (foto, vídeo, figurinha, documento): sem isso, esse trecho da
            // conversa também sumia por completo do histórico igual o áudio sumia antes do
            // fix acima — a IA "esquecia" que o cliente mandou alguma coisa ali e perdia o
            // contexto (podia repetir pergunta que a mídia já respondia, por exemplo um
            // comprovante ou print). Não dá pra ler o CONTEÚDO da mídia (só texto e áudio são
            // lidos de verdade), mas pelo menos marca que ela existiu, na ordem certa.
            if (!text && bubble.querySelector('img, video, [data-icon="document"], [data-testid="document-thumb"]')) {
                text = isIn ? '📎 [cliente mandou uma mídia sem legenda — foto/vídeo/figurinha/arquivo]' : '📎 [mídia enviada sem legenda]';
            }
            bubble.setAttribute('data-appex-seen', '1');
            if (!text) continue;
            if (isIn && isOptOutMessage(text)) {
                const chats0 = await getChats();
                await registerOptOut(chatKey, (chats0[chatKey] || {}).phone);
            }
            try {
                await pushHistory(chatKey, { from: isOut ? 'me' : 'them', text: text, ts: Date.now() });
            } catch (e) { /* ignore */ }
        }

        let hadInbound = false;
        // Última mensagem já é SUA (atendente), sem nada novo do cliente — não tem o que
        // "responder", mas ainda dá pra sugerir um próximo passo olhando pra conversa
        // inteira (pedido explícito: a sugestão tem que olhar pra última mensagem de
        // verdade, seja de quem for, não só reagir quando o cliente escreve).
        let hadOutboundIdle = false;
        if (Date.now() >= aiKeyCooldownUntil) {
            const chatNow = (await getChats())[chatKey];
            const hist = (chatNow && chatNow.history) || [];
            const last = hist[hist.length - 1];
            // Bloqueador: se já respondemos ESSA MESMA mensagem do cliente antes (texto
            // idêntico), nunca responde de novo por essa via, não importa quantas vezes a
            // conversa for reaberta ou escaneada de novo.
            const alreadyRepliedToThis = chatNow && last && chatNow.lastRepliedToText === last.text;
            // Mesma ideia, só que pro caso "sugestão de acompanhamento": não fica sugerindo
            // a MESMA coisa de novo só porque a aba escaneia a cada 700ms.
            const alreadySuggestedForThis = chatNow && last && chatNow.lastSuggestedForText === last.text;
            // Só reagenda por essa via se não tiver nada já em andamento pra essa conversa —
            // senão, rodando a cada 700ms, isso ficaria resetando o debounce pra sempre e o
            // timer nunca chegaria a disparar.
            if (last && last.from === 'them' && !alreadyRepliedToThis && !pendingAiTimers[chatKey] && !aiBusyChats[chatKey]) hadInbound = true;
            else if (last && last.from === 'me' && !alreadySuggestedForThis && !pendingAiTimers[chatKey] && !aiBusyChats[chatKey]) hadOutboundIdle = true;
        }

        // Trava de grupo nº 1 (a mais cedo possível): nem chega a agendar nada se a
        // conversa aberta agora é grupo — a IA não pode nem começar a pensar em responder.
        if ((hadInbound || hadOutboundIdle) && isCurrentChatGroup()) {
            console.log('[Apexx IA] "' + name + '" é um grupo — ignorando, a IA nunca mexe em grupo.');
            hadInbound = false;
            hadOutboundIdle = false;
        }

        if (hadInbound) {
            console.log('[Apexx IA] mensagem pendente de resposta de "' + name + '", agendando...');
            scheduleAiReply(chatKey, name, 'reply');
        } else if (hadOutboundIdle) {
            console.log('[Apexx IA] última mensagem é sua, sugerindo um acompanhamento pra "' + name + '"...');
            scheduleAiReply(chatKey, name, 'followup');
        }
    }

    // Mensagem comprida numa bolha só lê como texto de robô/parede de texto, dá uma
    // ansiedade de ler — quebra em vários balões curtos, do jeito que uma pessoa de
    // verdade manda (um parágrafo, ou uma ideia, por mensagem).
    function splitLongReply(text, maxLen) {
        maxLen = maxLen || 100;
        const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
        const chunks = [];
        paragraphs.forEach((p) => {
            if (p.length <= maxLen) { chunks.push(p); return; }
            const sentences = p.split(/(?<=[.!?])\s+/);
            let current = '';
            sentences.forEach((s) => {
                if (current && (current + ' ' + s).trim().length > maxLen) {
                    chunks.push(current.trim());
                    current = s;
                } else {
                    current = (current + ' ' + s).trim();
                }
            });
            if (current) chunks.push(current.trim());
        });
        return chunks.length ? chunks : [text];
    }

    function scheduleAiReply(chatKey, contactName, kind) {
        if (pendingAiTimers[chatKey]) clearTimeout(pendingAiTimers[chatKey]);
        // Trava de lugar enquanto lê o tempo configurado (assíncrono) — sem isso, uma
        // segunda chamada bem nessa hora passaria pela checagem de re-entrância achando
        // que não tinha nada agendado ainda.
        pendingAiTimers[chatKey] = true;
        getSettings().then((settingsForDelay) => {
            const debounceMs = Math.max(2, settingsForDelay.aiResponseDelaySeconds || 7) * 1000;
            pendingAiTimers[chatKey] = setTimeout(async () => {
            delete pendingAiTimers[chatKey];
            if (aiBusyChats[chatKey]) return;
            const settings = await getSettings();
            const chats = await getChats();
            const chat = chats[chatKey] || {};
            // "Forçar IA nesta conversa" é uma ordem direta pra conversa específica: vale
            // mais que o filtro "Só sem contato salvo" (que só faz sentido pro modo global,
            // pra IA não responder a gente que já é contato salvo sem querer).
            // Mesma conta exata do botão visível da barra — nunca pode responder aqui se o
            // botão está mostrando "desligado" pra essa conversa.
            if (!(await isAiEffectivelyOn(chatKey, contactName))) {
                console.log('[Apexx IA] não respondeu: desligada nesta conversa (confira o botão da Sexta-feira na barra, ou o interruptor global na aba IA).');
                return;
            }
            // Trava fixa, não dá pra desligar por configuração nenhuma: se a conversa aberta
            // AGORA é um grupo, a IA nem chega a chamar o Gemini — pra nunca existir nem a
            // chance de mandar (ou só sugerir) uma resposta errada num grupo.
            if (normalizeKey(getHeaderContactName()) === chatKey && isCurrentChatGroup()) {
                console.log('[Apexx IA] não respondeu: "' + contactName + '" é um grupo — a IA nunca manda mensagem em grupo.');
                return;
            }

            console.log('[Apexx IA] chamando o Gemini pra ' + (kind === 'followup' ? 'sugerir um acompanhamento pra' : 'responder') + ' "' + contactName + '"...');
            // Guarda o instante da mensagem que está sendo respondida AGORA — depois que o
            // Gemini voltar (pode demorar alguns segundos), confere se a conversa já não foi
            // respondida nesse meio-tempo antes de mandar qualquer coisa. Isso pega a
            // duplicata mesmo quando o texto gerado é diferente a cada vez (reformulado),
            // que o filtro por texto igual nunca pegava.
            const triggerInboundAt = chat.lastInboundAt || 0;
            const triggerHist = chat.history || [];
            const triggerLastEntry = triggerHist.length ? triggerHist[triggerHist.length - 1] : null;
            const triggerInboundText = triggerLastEntry ? triggerLastEntry.text : null;
            aiBusyChats[chatKey] = true;
            try {
                const reply = await requestAiReply(chatKey, contactName, chat.history || [], kind);
                if (!reply) { console.log('[Apexx IA] resposta vazia do Gemini.'); return; }
                console.log('[Apexx IA] resposta recebida:', reply.slice(0, 80));
                const freshChat = (await getChats())[chatKey] || {};
                // "Acompanhamento" (kind === 'followup') não tem mensagem nova do cliente pra
                // ficar obsoleta — só fica velho se a conversa JÁ mudou de novo (entrou
                // mensagem nova de qualquer lado desde que isso começou a ser calculado).
                const staleCheck = kind === 'followup'
                    ? ((freshChat.history || []).length !== triggerHist.length)
                    : (freshChat.lastOutboundAt && freshChat.lastOutboundAt >= triggerInboundAt);
                if (staleCheck) {
                    console.log('[Apexx IA] não enviou: a conversa já mudou enquanto esperava o Gemini.');
                    return;
                }
                // Trava de grupo nº 2, bem antes de escrever qualquer letra: confere de
                // novo na hora exata de mandar — pode ter mudado de conversa nesse meio
                // tempo (o Gemini demora alguns segundos pra responder). Usa as DUAS
                // checagens: a rápida (texto/ícone do cabeçalho) e a autoritativa (o
                // próprio filtro "Grupos" do WhatsApp) — se qualquer uma disser que é
                // grupo, não manda.
                if (normalizeKey(getHeaderContactName()) === chatKey
                    && (isCurrentChatGroup() || await isChatNameConfirmedGroup(contactName))) {
                    console.log('[Apexx IA] não enviou: "' + contactName + '" é um grupo — bloqueado antes de escrever.');
                    return;
                }
                // "Acompanhamento" (última mensagem já era sua) NUNCA manda sozinho, nem no
                // modo Automático — isso aqui é só uma sugestão de próximo passo, não uma
                // resposta que o cliente esteja esperando; quem decide se manda é sempre a
                // pessoa, olhando a sugestão na tela.
                if (kind === 'reply' && settings.mode === 'auto' && normalizeKey(getHeaderContactName()) === chatKey) {
                    // Precisa ESPERAR o envio terminar de verdade (inclusive a pausa de
                    // "digitando") antes de liberar `aiBusyChats` — senão, assim que o Gemini
                    // respondia, a trava já abria de novo enquanto a mensagem ainda nem tinha
                    // sido enviada, e uma mensagem nova chegando nesse meio tempo disparava
                    // uma SEGUNDA resposta por cima da primeira, ainda em andamento. Foi
                    // isso que mandou texto atrás de texto.
                    // Espera a vez (o Disparo pode estar bem no meio de trocar de conversa
                    // agora) — é isso que deixa Disparo e IA responderem ao mesmo tempo sem
                    // um atropelar o outro: nunca escreve enquanto o outro está navegando.
                    const busyToken = await claimBusySwitch(15000);
                    if (!busyToken) {
                        console.log('[Apexx IA] não respondeu agora: Disparo estava trocando de conversa e não liberou a tempo. Tenta de novo no próximo ciclo.');
                        return;
                    }
                    try {
                        const typingMs = Math.max(0, settings.aiTypingDelaySeconds != null ? settings.aiTypingDelaySeconds : 5) * 1000;
                        // Mensagem grande vira vários balões curtos, um atrás do outro — só o
                        // primeiro usa o tempo de digitação cheio, os seguintes digitam mais
                        // rápido (senão uma resposta de 3 balões demoraria tempo demais).
                        const chunks = splitLongReply(reply);
                        for (let ci = 0; ci < chunks.length; ci++) {
                            await sendTextViaProvenEngine(chunks[ci], ci === 0 ? typingMs : Math.round(typingMs * 0.5));
                            if (ci < chunks.length - 1) await new Promise((r) => setTimeout(r, 700 + Math.random() * 600));
                        }
                        // Precisa esperar essa gravação terminar de verdade antes de soltar a
                        // trava — sem isso, o próximo scan (700ms depois) podia ler o
                        // histórico ainda com a conversa "sem resposta" e mandar OUTRA
                        // despedida reformulada por cima, porque o texto muda a cada vez
                        // (não é idêntico, então a checagem de duplicado não pegava).
                        await pushHistory(chatKey, { from: 'me', text: reply, ts: Date.now() });
                        // Marca que já respondemos ESSA mensagem especificamente — é o
                        // bloqueador de verdade contra responder a mesma mensagem do cliente
                        // de novo, não importa quantas vezes a conversa seja reaberta depois.
                        if (triggerInboundText) await upsertChat(chatKey, { lastRepliedToText: triggerInboundText });
                    } finally {
                        releaseBusySwitch(busyToken);
                    }
                } else {
                    showSuggestionBox(chatKey, reply);
                    // Só pro "acompanhamento" (sem mensagem nova do cliente): marca que já
                    // sugerimos pra ESSA última mensagem seu, senão a cada ~7s (o debounce)
                    // isso ficaria gerando sugestão nova em cima da anterior pra sempre.
                    if (kind === 'followup' && triggerInboundText) await upsertChat(chatKey, { lastSuggestedForText: triggerInboundText });
                }
            } catch (err) {
                console.error('Apexx IA:', err.message);
                if (/API key/i.test(err.message)) {
                    aiKeyCooldownUntil = Date.now() + 60000;
                    console.error('[Apexx IA] chave de API do Gemini inválida — pausando tentativas automáticas por 1 minuto. Corrija a chave na aba IA.');
                }
            } finally {
                aiBusyChats[chatKey] = false;
            }
            }, debounceMs);
        });
    }

    function requestAiReply(chatKey, contactName, history, kind) {
        return new Promise((resolve, reject) => {
            chrome.runtime.sendMessage({ type: 'appex_generate_reply', chatKey, contactName, history, kind }, (resp) => {
                if (!resp || !resp.ok) return reject(new Error((resp && resp.error) || 'sem resposta'));
                resolve(resp.reply);
            });
        });
    }

    function showSuggestionBox(chatKey, text) {
        if (normalizeKey(getHeaderContactName()) !== chatKey) return;
        let box = document.getElementById('appex-ai-suggestion');
        if (box) box.remove();
        box = document.createElement('div');
        box.id = 'appex-ai-suggestion';
        box.className = 'appex-suggestion-box';
        box.innerHTML = `
            <div class="appex-suggestion-label">Sugestão Apexx</div>
            <div class="appex-suggestion-text"></div>
            <div class="appex-suggestion-actions">
                <button class="appex-btn appex-btn-primary" data-action="send">Enviar</button>
                <button class="appex-btn" data-action="edit">Editar e enviar</button>
                <button class="appex-btn appex-btn-ghost" data-action="discard">Descartar</button>
            </div>`;
        box.querySelector('.appex-suggestion-text').innerText = text;
        document.body.appendChild(box);

        box.querySelector('[data-action="send"]').addEventListener('click', async () => {
            // Mesma trava de grupo de novo, na hora do clique — a sugestão pode ter sido
            // gerada um tempo atrás e a pessoa pode ter mudado de conversa nesse meio tempo.
            if (normalizeKey(getHeaderContactName()) !== chatKey
                || isCurrentChatGroup() || await isChatNameConfirmedGroup(getHeaderContactName())) {
                console.log('[Apexx IA] não enviou a sugestão: conversa mudou ou é grupo.');
                box.remove();
                return;
            }
            box.remove();
            const chunks = splitLongReply(text);
            for (let ci = 0; ci < chunks.length; ci++) {
                await sendTextViaProvenEngine(chunks[ci]);
                if (ci < chunks.length - 1) await new Promise((r) => setTimeout(r, 700 + Math.random() * 600));
            }
            pushHistory(chatKey, { from: 'me', text, ts: Date.now() });
        });
        box.querySelector('[data-action="edit"]').addEventListener('click', () => {
            setComposerText(text);
            box.remove();
        });
        box.querySelector('[data-action="discard"]').addEventListener('click', () => box.remove());
    }

    // ---------- Barra de chips embutida em cima do campo de mensagem (estilo ZapVoice) ----------
    //
    // Em vez de inserir no fluxo do DOM (que depende de #main/footer existirem do jeito que
    // a gente espera, e o WhatsApp muda isso entre versões), a barra fica position:fixed e a
    // posição é recalculada a partir do retângulo real da caixa de digitar a cada scan. Assim
    // ela aparece mesmo que a estrutura ao redor seja diferente da esperada.

    function ensureToolbarElement() {
        let bar = document.getElementById('appex-toolbar');
        if (bar) return bar;
        bar = document.createElement('div');
        bar.id = 'appex-toolbar';
        bar.className = 'appex-toolbar';
        bar.style.display = 'none';
        bar.innerHTML = `
            <button class="appex-toolbar-collapse-btn" title="Fechar esta barra nesta conversa (volta sozinha ao trocar de conversa)">${ICONS.close}</button>
            <div class="appex-toolbar-chips"></div>
            <div class="appex-toolbar-actions">
                <button class="appex-toolbar-icon-btn appex-toolbar-ai-toggle" title="Ativar/desligar a Sexta-feira SÓ nesta conversa">${ICONS.bot}</button>
                <button class="appex-toolbar-icon-btn" data-tab="disparo" title="Disparo">${ICONS.send}</button>
                <button class="appex-toolbar-icon-btn" data-tab="ia" title="IA">${ICONS.bot}</button>
                <button class="appex-toolbar-icon-btn" data-tab="respostas" title="Respostas rápidas">${ICONS.chat}</button>
                <button class="appex-toolbar-icon-btn appex-toolbar-groups" title="Disparar para grupos">${ICONS.group}</button>
                <button class="appex-toolbar-icon-btn appex-toolbar-save" title="Salvar mensagem digitada como resposta rápida">${ICONS.save}</button>
                <button class="appex-toolbar-icon-btn appex-toolbar-calendar" title="Marcar reunião no Google Agenda">${ICONS.calendar}</button>
                <button class="appex-toolbar-icon-btn appex-toolbar-drive" title="Abrir Google Drive (pra pegar um arquivo/link rápido)">${ICONS.drive}</button>
            </div>`;
        bar.querySelectorAll('.appex-toolbar-icon-btn[data-tab]').forEach((btn) => {
            btn.addEventListener('click', () => openPanelToTab(btn.dataset.tab));
        });
        // Botão "x" pra fechar a barra inteira na hora — pensado pro "⋮" do próprio
        // WhatsApp (ou qualquer outro menu nativo que apareça na mesma área): em vez de
        // tentar adivinhar toda combinação possível de menu nativo, deixa a pessoa fechar
        // com um clique. Fecha de VERDADE (sem sobrar nem um pedacinho por cima de nada) —
        // volta sozinha ao trocar de conversa.
        bar.querySelector('.appex-toolbar-collapse-btn').addEventListener('click', () => {
            const name = getHeaderContactName();
            bar.dataset.closedForChat = name ? normalizeKey(name) : '1';
            bar.style.display = 'none';
        });
        // Botão visível de ligar/desligar a IA SÓ nesta conversa, direto na barra — sem
        // precisar abrir o painel e achar o interruptor na aba IA. Controla exatamente o
        // mesmo campo (`chat.aiEnabled`) que o "Forçar Sexta-feira nesta conversa" de lá,
        // mas o clique sempre alterna o estado EFETIVO (considerando o interruptor global
        // também) — senão, numa conversa já ligada pelo global, clicar "pra ligar" não
        // mudaria nada visualmente, porque tecnicamente já estava ligada por fora.
        bar.querySelector('.appex-toolbar-ai-toggle').addEventListener('click', async () => {
            const name = getHeaderContactName();
            if (!name) return;
            const chatKey = normalizeKey(name);
            const effectivelyOn = await isAiEffectivelyOn(chatKey, name);
            await upsertChat(chatKey, { aiEnabled: !effectivelyOn, name });
            renderToolbarAiToggle(bar, chatKey);
        });
        // Atalho direto pra ferramenta de grupos, sem precisar abrir o painel e trocar de
        // aba na mão toda vez — ela já estava escondida dentro do Disparo.
        bar.querySelector('.appex-toolbar-groups').addEventListener('click', async () => {
            openPanelToTab('disparo');
            for (let i = 0; i < 10; i++) {
                await new Promise((r) => setTimeout(r, 200));
                const pickBtn = document.querySelector('.appex-disparo-pick-groups');
                if (pickBtn) { pickBtn.click(); break; }
            }
        });
        bar.querySelector('.appex-toolbar-save').addEventListener('click', async () => {
            const box = getComposer();
            const text = box ? box.innerText.trim() : '';
            if (!text) return;
            const result = await appexPrompt('Salvar como resposta rápida', [
                { key: 'label', label: 'Nome curto para essa resposta rápida', value: text.slice(0, 24) },
            ]);
            const label = result && result.label;
            if (!label) return;
            await queueQuickRepliesOp(async () => {
                const list = (await getLocal(['appex_quick_replies'])).appex_quick_replies || [];
                list.push({ id: 'qr_' + Date.now(), icon: '', label, message: text });
                await setLocal({ appex_quick_replies: list });
            });
            renderToolbarChips(bar);
        });
        // Abre o Google Agenda com um evento pré-preenchido pro lead da conversa aberta —
        // útil pra marcar reunião/ligação sem sair do WhatsApp e sem precisar de conta/API.
        bar.querySelector('.appex-toolbar-calendar').addEventListener('click', () => {
            const name = getHeaderContactName();
            const title = name ? `Reunião com ${name}` : 'Reunião Apexx';
            const url = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title);
            window.open(url, '_blank');
        });
        // Atalho pro Google Drive, pra pegar um arquivo ou link rápido sem sair do fluxo —
        // abre numa aba nova, sem precisar de conta/API própria aqui.
        bar.querySelector('.appex-toolbar-drive').addEventListener('click', () => {
            window.open('https://drive.google.com/drive/my-drive', '_blank');
        });
        document.body.appendChild(bar);
        return bar;
    }

    async function ensureToolbar() {
        const bar = ensureToolbarElement();
        // "Fechei na mão" (botão "x") só vale pra ESSA conversa — trocando de conversa a
        // barra já volta a aparecer sozinha de novo, sem precisar abrir ela na mão de novo
        // toda vez (fechar é só pra tirar do caminho agora, não desligar de vez).
        const currentChatName = getHeaderContactName();
        const currentChatKeyForToolbar = currentChatName ? normalizeKey(currentChatName) : null;
        // Só limpa o "fechei na mão" quando acha uma conversa DIFERENTE de verdade — nunca
        // numa leitura vazia/transitória do nome (ex: abrir o painel grande fixado encolhe
        // o WhatsApp e o cabeçalho pode sumir por uma fração de segundo no meio do
        // redimensionamento) — senão o "x" reabria sozinho só de abrir o painel.
        if (currentChatKeyForToolbar && bar.dataset.closedForChat && bar.dataset.closedForChat !== currentChatKeyForToolbar) {
            delete bar.dataset.closedForChat;
        }
        if (bar.dataset.closedForChat) { bar.style.display = 'none'; return; }
        // Sem conversa aberta (tela de "selecione uma conversa") não tem nome no cabeçalho —
        // sem essa checagem, um contenteditable qualquer que sobra no DOM nessa tela (a
        // busca, por exemplo) fazia a barra aparecer por cima da tela vazia do WhatsApp.
        if (!getHeaderContactName()) { bar.style.display = 'none'; return; }
        const box = getComposer();
        if (!box) { bar.style.display = 'none'; return; }

        const rect = box.getBoundingClientRect();
        if (!rect.width) { bar.style.display = 'none'; return; }

        // Fixa, ancorada por TOP logo abaixo do cabeçalho da conversa (nome do contato) —
        // não mais perto do rodapé. `right: 0` pra ir até a borda da tela de verdade, sem
        // depender de calcular largura. Só considera o cabeçalho de verdade da conversa
        // (dentro de #main) — nunca um <header> genérico de outra tela/modal.
        bar.classList.add('appex-toolbar-fixed');
        bar.style.position = 'fixed';

        const header = document.querySelector('#main header');
        const anchorRect = (header && header.getBoundingClientRect().height > 0) ? header.getBoundingClientRect() : rect;

        bar.style.display = 'flex';
        // A barra agora fica perto do CABEÇALHO, então a borda esquerda tem que vir do
        // próprio cabeçalho (não da caixa de digitar lá embaixo — são larguras diferentes
        // e é isso que deixava aquele vão em branco à esquerda).
        // Largura sempre a do próprio #main (nunca `right: 0` fixo): quando o WhatsApp abre
        // um painel dele (Dados do contato, Mensagens favoritas...) #main encolhe sozinho, e
        // quando o Apexx está fixado #app também encolhe (ver html.appex-docked #app no CSS)
        // — então ler a largura de #main sempre bate com o espaço real, sem cobrir nada do
        // WhatsApp (a regra é: a UI nativa do WhatsApp sempre vem primeiro).
        const main = document.querySelector('#main');
        const mainRect = main ? main.getBoundingClientRect() : anchorRect;
        bar.style.left = anchorRect.left + 'px';
        bar.style.right = '';
        bar.style.width = mainRect.width + 'px';
        bar.style.bottom = '';
        bar.style.top = anchorRect.bottom + 'px';

        await renderToolbarChips(bar);
        await renderToolbarTags(bar);
        const name = getHeaderContactName();
        if (name) await renderToolbarAiToggle(bar, normalizeKey(name));

        // Modo compacto: os ícones de ação (e, se a conversa tiver tags, o grupo de tags
        // também) disputavam a mesma linha dos chips de resposta rápida, e um acabava
        // desenhado em cima do outro ("Boas-vin" cortado com ícones grudados). Não dá pra
        // decidir só pela largura da conversa — uma conversa com 3+ tags já soma largura fixa
        // suficiente pra colidir bem antes de qualquer largura "estreita" de verdade — por
        // isso mede de verdade o que tags+ações ocupam (ambos têm largura fixa, não
        // encolhem) e só sobra espaço de chip se o que restar for pelo menos o de um chip.
        const tagsEl = bar.querySelector('.appex-toolbar-tags');
        const actionsEl = bar.querySelector('.appex-toolbar-actions');
        const fixedWidth = (tagsEl ? tagsEl.getBoundingClientRect().width : 0)
            + (actionsEl ? actionsEl.getBoundingClientRect().width : 0);
        const minChipSpace = 90; // mais ou menos a largura de um chip de resposta rápida
        bar.classList.toggle('appex-toolbar-compact', mainRect.width < (fixedWidth + minChipSpace + 24));
    }

    // Estado EFETIVO: considera o "Forçar nesta conversa" E o interruptor global + filtro
    // "Só sem contato salvo" — é exatamente a mesma conta que `scheduleAiReply` faz antes
    // de responder, então o botão nunca mente sobre se a IA vai (ou não) responder aqui.
    async function isAiEffectivelyOn(chatKey, contactName) {
        if (!(await isMasterEnabled())) return false; // interruptor geral vence qualquer outro
        const chats = await getChats();
        const chat = chats[chatKey] || {};
        const settings = await getSettings();
        const forced = chat.aiEnabled === true;
        if (forced) return true;
        if (chat.aiEnabled === false) return false; // bloqueada na mão pra essa conversa
        const onlyUnsaved = settings.aiOnlyUnsavedContacts !== false;
        const passesFilter = !onlyUnsaved || isUnsavedContactName(contactName);
        return !!(settings.aiEnabledGlobal && passesFilter);
    }

    // Deixa bem claro, de relance, se a Sexta-feira vai responder (ou não) nessa conversa
    // AGORA — o próprio ponto do botão é a pessoa nunca precisar adivinhar ou abrir o
    // painel e fazer conta de cabeça com o interruptor global pra saber se está no controle.
    async function renderToolbarAiToggle(bar, chatKey) {
        const btn = bar.querySelector('.appex-toolbar-ai-toggle');
        if (!btn) return;
        const on = await isAiEffectivelyOn(chatKey, getHeaderContactName());
        btn.classList.toggle('active', on);
        btn.title = on
            ? 'Sexta-feira vai responder nesta conversa agora (clique pra desligar só aqui)'
            : 'Sexta-feira NÃO vai responder nesta conversa agora (clique pra ligar só aqui)';
    }

    // ---------- Cartão de tags ao abrir uma conversa ----------
    // Some sozinho depois de alguns segundos — é só um lembrete rápido de quais tags
    // essa conversa já tem, sem precisar abrir nada.

    async function showTagCard(chatKey, name) {
        const old = document.getElementById('appex-tag-card');
        if (old) old.remove();

        const chats = await getChats();
        const chat = chats[chatKey] || { tags: [] };
        if (!chat.tags || !chat.tags.length) return; // sem tag, sem cartão

        const { appex_tags } = await getLocal(['appex_tags']);
        const tags = (appex_tags || []).filter((t) => chat.tags.includes(t.id));
        if (!tags.length) return;

        const card = document.createElement('div');
        card.id = 'appex-tag-card';
        card.className = 'appex-tag-card';
        card.innerHTML = `<span class="appex-tag-card-label">Tags</span>` +
            tags.map((t) => `<span class="appex-tag-card-chip" style="border-color:${escapeHtml(t.color || '#E3A83B')};">
                <span class="appex-toolbar-tag-dot" style="background:${escapeHtml(t.color || '#E3A83B')}"></span>${escapeHtml(t.name)}
            </span>`).join('');
        document.body.appendChild(card);

        setTimeout(() => { if (document.getElementById('appex-tag-card') === card) card.remove(); }, 5000);
    }

    // ---------- Tag visível direto na barra (não escondida dentro do painel) ----------

    // Trava: essa função é chamada em paralelo pelo scan de 700ms e pelo clique de
    // marcar/desmarcar tag — sem a trava as duas criavam seu próprio grupo de chips,
    // duplicando a barra.
    let renderToolbarTagsBusy = false;
    async function renderToolbarTags(bar) {
        while (renderToolbarTagsBusy) await new Promise((r) => setTimeout(r, 30));
        renderToolbarTagsBusy = true;
        try {
            // Remove qualquer duplicata que já exista, nunca deixa sobrar mais de um grupo.
            const existing = Array.from(bar.querySelectorAll('.appex-toolbar-tags'));
            let group = existing.shift() || null;
            existing.forEach((extra) => extra.remove());

            const name = getHeaderContactName();
            if (!name) { if (group) group.remove(); return; }
            const chatKey = normalizeKey(name);
            const chats = await getChats();
            const chat = chats[chatKey] || { tags: [] };
            const { appex_tags } = await getLocal(['appex_tags']);
            const allTags = appex_tags || [];
            const chatTags = allTags.filter((t) => (chat.tags || []).includes(t.id));

            // Isso roda a cada 700ms pra acompanhar a conversa aberta — sem essa checagem,
            // o grupo de bolinhas era destruído e recriado o tempo todo, mesmo sem mudar nada,
            // e isso é o que piscava na tela.
            const sig = chatKey + '|' + chatTags.map((t) => t.id + t.color).join(',');
            if (group && group.dataset.sig === sig) return;

            if (!group) {
                group = document.createElement('div');
                group.className = 'appex-toolbar-tags';
                bar.insertBefore(group, bar.firstChild);
            }
            group.dataset.sig = sig;
            group.innerHTML = '';
            group.title = 'Tags desta conversa, clique pra marcar ou desmarcar';
            // Nome da tag visível de cara, não só a bolinha da cor — pra bater o olho e já
            // saber do que se trata, sem precisar abrir nada.
            chatTags.forEach((t) => {
                const chip = document.createElement('span');
                chip.className = 'appex-toolbar-tag-chip';
                chip.style.background = (t.color || '#E3A83B') + '26';
                chip.style.color = t.color || '#E3A83B';
                chip.textContent = t.name;
                group.appendChild(chip);
            });
            const label = document.createElement('span');
            label.className = 'appex-toolbar-icon-btn';
            label.style.width = '22px';
            label.style.height = '22px';
            label.innerHTML = ICONS.tag;
            label.addEventListener('click', (e) => toggleInlineTagPopover(e.currentTarget, chatKey, name));
            group.appendChild(label);
        } finally {
            renderToolbarTagsBusy = false;
        }
    }

    async function toggleInlineTagPopover(anchor, chatKey, name) {
        let pop = document.getElementById('appex-inline-tag-popover');
        if (pop) { pop.remove(); return; }

        const { appex_tags } = await getLocal(['appex_tags']);
        const tags = appex_tags || [];
        const chats = await getChats();
        const chat = chats[chatKey] || { tags: [] };

        pop = document.createElement('div');
        pop.id = 'appex-inline-tag-popover';
        pop.className = 'appex-inline-tag-popover';
        // Abre pra baixo, não pra cima — o ícone de tag fica perto do topo da tela, então
        // abrir pra cima deixava o popover quase todo cortado pela borda da janela.
        const anchorRect = anchor.getBoundingClientRect();
        pop.style.left = anchorRect.left + 'px';
        pop.style.top = (anchorRect.bottom + 6) + 'px';

        if (!tags.length) {
            pop.innerHTML = '<div class="appex-hint">Nenhuma tag ainda. Crie uma no painel (ícone no canto).</div>';
        } else {
            tags.forEach((t) => {
                const row = document.createElement('label');
                row.className = 'appex-tag-row';
                const checked = (chat.tags || []).includes(t.id);
                const input = document.createElement('input');
                input.type = 'checkbox';
                input.checked = checked;
                const dot = document.createElement('span');
                dot.className = 'appex-tag-dot';
                dot.style.background = t.color || '#E3A83B';
                const span = document.createElement('span');
                span.textContent = t.name;
                row.appendChild(input);
                row.appendChild(dot);
                row.appendChild(span);
                input.addEventListener('change', async (e) => {
                    const current = (await getChats())[chatKey] || { tags: [] };
                    const set = new Set(current.tags || []);
                    const patch = {};
                    if (e.target.checked) {
                        set.add(t.id);
                        // Marca a hora de quando a tag foi atribuída — é a partir daqui que
                        // conta "depois de X dias" da regra de disparo dessa tag.
                        patch.tagAppliedAt = Object.assign({}, current.tagAppliedAt, { [t.id]: Date.now() });
                    } else {
                        set.delete(t.id);
                    }
                    patch.tags = Array.from(set);
                    patch.name = name;
                    await upsertChat(chatKey, patch);
                    const bar = document.getElementById('appex-toolbar');
                    if (bar) renderToolbarTags(bar);
                });
                pop.appendChild(row);
            });
        }
        document.body.appendChild(pop);
        setTimeout(() => {
            document.addEventListener('click', function closeOnce(e) {
                if (!pop.contains(e.target)) { pop.remove(); document.removeEventListener('click', closeOnce); }
            });
        }, 0);
    }

    const DEFAULT_QUICK_REPLIES = [
        { id: 'qr_default_1', icon: '', label: 'Boas-vindas', message: 'Oi! Tudo bem? Em que posso te ajudar hoje?' },
        { id: 'qr_default_2', icon: '', label: 'Formas de pagamento', message: 'Trabalhamos com Pix, cartão e boleto. Qual fica melhor pra você?' },
        { id: 'qr_default_3', icon: '', label: 'Aguarde um instante', message: 'Só um instante, já te retorno com essa informação.' }
    ];

    async function renderToolbarChips(bar) {
        const stored = await getLocal(['appex_quick_replies']);
        let replies = stored.appex_quick_replies;
        if (replies === undefined) {
            replies = DEFAULT_QUICK_REPLIES;
            await setLocal({ appex_quick_replies: replies }); // primeira vez: não deixa a barra vazia
        }
        const container = bar.querySelector('.appex-toolbar-chips');
        // Mesma ideia: só remonta os botões se a lista de respostas rápidas mudou de
        // verdade, senão ficava recriando tudo a cada 700ms (piscando) sem necessidade.
        const sig = JSON.stringify(replies);
        if (container.dataset.sig === sig) return;
        container.dataset.sig = sig;
        container.innerHTML = '';
        replies.forEach((r) => {
            const btn = document.createElement('button');
            btn.className = 'appex-quick-reply-btn';
            btn.title = r.message + (r.delaySeconds ? `\nEnvia sozinha ${r.delaySeconds}s depois de clicar.` : '');
            const meta = [];
            if (r.file) meta.push('anexo');
            if (r.delaySeconds) meta.push(r.delaySeconds + 's');
            btn.innerHTML = escapeHtml(r.label) + (meta.length ? `<span class="qr-meta">· ${escapeHtml(meta.join(' · '))}</span>` : '');
            btn.addEventListener('click', () => sendQuickReplyPayload(r));
            container.appendChild(btn);
        });
        const addBtn = document.createElement('button');
        addBtn.className = 'appex-quick-reply-btn appex-quick-reply-add';
        addBtn.textContent = '+ nova';
        addBtn.addEventListener('click', async () => {
            const result = await appexPrompt('Nova resposta rápida', [
                { key: 'label', label: 'Nome do botão' },
                { key: 'message', label: 'Mensagem', type: 'textarea' },
                { key: 'delay', label: 'Segundos pra enviar (vazio = só insere)', type: 'number' },
            ]);
            if (!result) return;
            const label = result.label;
            const message = result.message;
            if (!label || !message) return;
            const delaySeconds = result.delay ? parseInt(result.delay, 10) || 0 : 0;
            const dup = await queueQuickRepliesOp(async () => {
                const current = (await getLocal(['appex_quick_replies'])).appex_quick_replies || [];
                // Nunca deixa criar um botão com o mesmo nome de um que já existe — foi assim
                // que "F-UP3-BLACK"/"F-UP4-BLACK" apareceram duplicados na barra.
                if (current.some((r) => r.label.trim().toLowerCase() === label.trim().toLowerCase())) return true;
                current.push({ id: 'qr_' + Date.now(), icon: '', label, message, delaySeconds });
                await setLocal({ appex_quick_replies: current });
                return false;
            });
            if (dup) {
                await appexAlert('Já existe um botão chamado "' + label + '". Apague o antigo nas Respostas rápidas antes de criar outro, ou escolha outro nome.', 'Nome repetido');
                return;
            }
            renderToolbarChips(bar);
        });
        container.appendChild(addBtn);
    }

    // ---------- Botão flutuante (FAB) sempre visível ----------
    // Único elemento que não depende de achar nada dentro do WhatsApp: só precisa do
    // <body> existir. Garante que o Apexx sempre apareça na tela, mesmo se o resto
    // da detecção (composer, header etc.) falhar numa versão nova do WhatsApp Web.

    // ---------- Some sozinho quando o WhatsApp abre um menu/popup próprio ----------
    //
    // Dropdown do "⋮", prévia de foto ampliada, qualquer modal nativo — o WhatsApp insere
    // esses elementos soltos direto no <body>. MAS o WhatsApp também já tem outras coisas
    // fixas no <body> desde o início (fora de #app) que não são popup nenhum — por isso só
    // conta como "WhatsApp abriu algo" um elemento que: (1) não existia quando a extensão
    // carregou (baseline) E (2) realmente ocupa a MESMA área da tela que a nossa barra/botão
    // (sem o item 2, qualquer coisa nova e inofensiva que o WhatsApp carregasse depois
    // escondia a extensão pra sempre, sem erro nenhum pra avisar — foi exatamente isso que
    // aconteceu e fez o ícone sumir).
    const APEX_OWN_BODY_IDS = new Set(['appex-fab', 'appex-toolbar', 'appex-overlay-panel', 'appex-ai-suggestion', 'appex-tag-card', 'appex-modal-overlay', 'appex-inline-tag-popover']);

    function rectsOverlap(a, b) {
        return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
    }

    let nativeOverlayBaseline = null;
    let hiddenByOverlaySince = 0;

    // Trava de segurança: se por qualquer motivo isso ficar escondendo a barra/botão por
    // mais de 10s seguidos (um falso positivo que a lógica abaixo não previu), força mostrar
    // de novo — nunca pode deixar a extensão "sumida" feito aconteceu antes.
    const NATIVE_OVERLAY_MAX_HIDDEN_MS = 10000;

    function recheckNativeOverlay() {
        if (!nativeOverlayBaseline) return;
        const bar = document.getElementById('appex-toolbar');
        const fab = document.getElementById('appex-fab');
        const targets = [bar, fab].filter((el) => el && el.style.display !== 'none');
        let overlapping = false;
        if (targets.length) {
            const targetRects = targets.map((el) => el.getBoundingClientRect()).filter((r) => r.width && r.height);
            if (targetRects.length) {
                overlapping = Array.from(document.body.children).some((el) => {
                    if (nativeOverlayBaseline.has(el)) return false;
                    if (el.id && APEX_OWN_BODY_IDS.has(el.id)) return false;
                    if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.tagName === 'LINK') return false;
                    const r = el.getBoundingClientRect();
                    if (!r.width || !r.height) return false;
                    return targetRects.some((tr) => rectsOverlap(r, tr));
                });
            }
        }
        if (overlapping) {
            if (!hiddenByOverlaySince) hiddenByOverlaySince = Date.now();
            if (Date.now() - hiddenByOverlaySince > NATIVE_OVERLAY_MAX_HIDDEN_MS) overlapping = false; // trava de segurança
        } else {
            hiddenByOverlaySince = 0;
        }
        if (bar) bar.style.visibility = overlapping ? 'hidden' : '';
        if (fab) fab.style.visibility = overlapping ? 'hidden' : '';
    }

    function watchForNativeOverlays() {
        nativeOverlayBaseline = new WeakSet(Array.from(document.body.children));
        new MutationObserver(recheckNativeOverlay).observe(document.body, { childList: true });
    }

    function ensureFab() {
        if (document.getElementById('appex-fab')) return;
        const fab = document.createElement('button');
        fab.id = 'appex-fab';
        fab.className = 'appex-fab';
        fab.title = 'Apexx (arraste pra mover)';
        fab.innerHTML = `<img src="${chrome.runtime.getURL('logo/apexx_small_white.png')}" width="22" height="22"/>`;
        fab.addEventListener('click', () => { if (!fab.dataset.justDragged) toggleOverlayPanel(); });
        document.body.appendChild(fab);
        makeDraggable(fab, fab, 'fab');
        applySavedPosition(fab, 'fab');
    }

    // Nem a borda da tela, nem em cima da lista de conversas: ancora o botão/painel bem
    // na divisa entre a lista de chats e a conversa — assim não tampa nem uma coisa
    // nem outra. Recalcula toda hora porque a lista pode abrir/fechar/mudar de largura.
    let widgetPositions = null; // cache em memória, carregado uma vez (ver boot)

    async function loadWidgetPositions() {
        const { appex_widget_pos } = await getLocal(['appex_widget_pos']);
        widgetPositions = appex_widget_pos || {};
    }

    function positionSideWidgets() {
        const main = document.querySelector('#main');
        const autoLeft = main ? Math.round(main.getBoundingClientRect().left) + 8 : 16;
        const fab = document.getElementById('appex-fab');
        if (fab && !(widgetPositions && widgetPositions.fab)) fab.style.left = autoLeft + 'px';
        const panel = document.getElementById('appex-overlay-panel');
        if (panel && !(widgetPositions && widgetPositions.panel)) panel.style.left = autoLeft + 'px';
    }

    // Arrastar livremente: clica e segura, solta onde quiser. A posição fica salva (por
    // domínio deste navegador) e passa a mandar mais que o posicionamento automático.
    function makeDraggable(el, handle, storageKey) {
        let dragging = false, startX = 0, startY = 0, startLeft = 0, startTop = 0, moved = false;

        handle.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return;
            dragging = true;
            moved = false;
            const rect = el.getBoundingClientRect();
            startX = e.clientX; startY = e.clientY;
            startLeft = rect.left; startTop = rect.top;
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!dragging) return;
            const dx = e.clientX - startX, dy = e.clientY - startY;
            if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
            if (!moved) return;
            // Limita pelo tamanho de VERDADE do elemento (não um valor fixo de 40px) — sem
            // isso dava pra arrastar o painel inteiro pra fora da tela, sem jeito de pegar
            // de volta (a alça também ia junto, pra fora).
            const w = el.offsetWidth || 40, h = el.offsetHeight || 40;
            const left = Math.max(4, Math.min(window.innerWidth - w, startLeft + dx));
            const top = Math.max(4, Math.min(window.innerHeight - h, startTop + dy));
            el.style.left = left + 'px';
            el.style.top = top + 'px';
            el.style.right = ''; el.style.bottom = '';
        });

        document.addEventListener('mouseup', async () => {
            if (!dragging) return;
            dragging = false;
            if (!moved) return; // só clicou, não arrastou — não bloqueia o clique normal
            // evita que o "click" disparado logo depois do arrasto abra/feche o painel à toa
            el.dataset.justDragged = '1';
            setTimeout(() => { delete el.dataset.justDragged; }, 50);
            const rect = el.getBoundingClientRect();
            widgetPositions = widgetPositions || {};
            widgetPositions[storageKey] = { left: Math.round(rect.left), top: Math.round(rect.top) };
            await setLocal({ appex_widget_pos: widgetPositions });
        });
    }

    function applySavedPosition(el, storageKey) {
        if (!widgetPositions || !widgetPositions[storageKey]) return false;
        const pos = widgetPositions[storageKey];
        el.style.left = pos.left + 'px';
        el.style.top = pos.top + 'px';
        el.style.right = ''; el.style.bottom = '';
        return true;
    }

    // Se a janela encolher depois de uma posição salva (ex: redimensionou o Chrome bem
    // pequeno), o painel/FAB podiam ficar fora da tela, sem a alça visível pra arrastar de
    // volta. Reencaixa os dois toda vez que a janela muda de tamanho.
    function clampToViewport(el) {
        if (!el || el.style.display === 'none') return;
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const left = Math.max(4, Math.min(window.innerWidth - rect.width, rect.left));
        const top = Math.max(4, Math.min(window.innerHeight - rect.height, rect.top));
        if (left !== rect.left) { el.style.left = left + 'px'; el.style.right = ''; }
        if (top !== rect.top) { el.style.top = top + 'px'; el.style.bottom = ''; }
    }
    window.addEventListener('resize', () => {
        clampToViewport(document.getElementById('appex-fab'));
        const panel = document.getElementById('appex-overlay-panel');
        if (panel && !panel.classList.contains('appex-docked')) clampToViewport(panel);
    });

    // ---------- Painel overlay (flutua por cima, não empurra o WhatsApp) ----------

    let overlayActiveTab = 'disparo';

    function toggleOverlayPanel(forceOpen) {
        const panel = document.getElementById('appex-overlay-panel');
        if (!panel) return;
        const willOpen = forceOpen !== undefined ? forceOpen : panel.style.display === 'none';
        panel.style.display = willOpen ? 'flex' : 'none';
        // O modo fixo encolhe a largura do WhatsApp pra abrir espaço pro painel — fechar o
        // painel sem desfazer isso deixava uma faixa em branco onde ele estava. A preferência
        // de fixado fica salva (classe no próprio painel); só tira do <html> quando fechado,
        // e recoloca se reabrir já fixado.
        document.documentElement.classList.toggle('appex-docked', willOpen && panel.classList.contains('appex-docked'));
        const fab = document.getElementById('appex-fab');
        if (fab) fab.style.display = willOpen ? 'none' : 'flex';
        if (willOpen) renderOverlayTab(panel);
    }

    // Atalho rápido: abre o painel já direto na aba pedida — usado pelos ícones da barra,
    // pra não precisar abrir e depois clicar na aba toda vez.
    function openPanelToTab(tab) {
        const panel = document.getElementById('appex-overlay-panel');
        if (!panel) return;
        overlayActiveTab = tab;
        panel.querySelectorAll('.appex-overlay-tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
        panel.querySelector('.appex-overlay-body').innerHTML = '';
        toggleOverlayPanel(true);
    }

    async function ensureOverlayPanel() {
        if (document.getElementById('appex-overlay-panel')) return;
        const panel = document.createElement('div');
        panel.id = 'appex-overlay-panel';
        panel.className = 'appex-overlay-panel';
        panel.style.display = 'none';
        panel.innerHTML = `
            <div class="appex-overlay-header">
                <img src="${chrome.runtime.getURL('logo/apexx_wordmark_white.png')}" class="appex-overlay-wordmark"/>
                <span class="appex-overlay-pin" title="Fixar do lado direito">${ICONS.pin}</span>
                <span class="appex-overlay-close" title="Fechar">${ICONS.close}</span>
            </div>
            <div class="appex-overlay-tabs">
                <button class="appex-overlay-tab active" data-tab="disparo">Disparo</button>
                <button class="appex-overlay-tab" data-tab="ia">IA</button>
                <button class="appex-overlay-tab" data-tab="tags">Tags</button>
                <button class="appex-overlay-tab" data-tab="respostas">Respostas</button>
                <span class="appex-overlay-tabs-divider"></span>
                <button class="appex-overlay-tab" data-tab="relatorio" title="Relatório de disparos">${ICONS.chart}</button>
                <button class="appex-overlay-tab" data-tab="ferramentas" title="Ferramentas">${ICONS.gear}</button>
            </div>
            <div class="appex-overlay-body"></div>`;
        document.body.appendChild(panel);

        panel.querySelector('.appex-overlay-close').addEventListener('click', () => toggleOverlayPanel(false));
        panel.querySelector('.appex-overlay-pin').addEventListener('click', async () => {
            const docked = panel.classList.toggle('appex-docked');
            panel.querySelector('.appex-overlay-pin').classList.toggle('active', docked);
            document.documentElement.classList.toggle('appex-docked', docked);
            await setLocal({ appex_panel_docked: docked });
        });
        panel.querySelectorAll('.appex-overlay-tab').forEach((tabBtn) => {
            tabBtn.addEventListener('click', () => {
                overlayActiveTab = tabBtn.dataset.tab;
                panel.querySelectorAll('.appex-overlay-tab').forEach((b) => b.classList.toggle('active', b === tabBtn));
                // Cada aba só reconstrói a si mesma quando já existe (pra não apagar o que a
                // pessoa está digitando na atualização automática) — então, ao trocar de aba
                // de verdade, precisa limpar o que sobrou da aba anterior aqui, senão as duas
                // ficam misturadas na tela.
                panel.querySelector('.appex-overlay-body').innerHTML = '';
                renderOverlayTab(panel);
            });
        });

        const { appex_panel_docked } = await getLocal(['appex_panel_docked']);
        if (appex_panel_docked) {
            panel.classList.add('appex-docked');
            panel.querySelector('.appex-overlay-pin').classList.add('active');
            document.documentElement.classList.add('appex-docked');
        }

        makeDraggable(panel, panel.querySelector('.appex-overlay-header'), 'panel');
        applySavedPosition(panel, 'panel');
    }

    async function renderOverlayTab(panel) {
        const body = panel.querySelector('.appex-overlay-body');
        if (overlayActiveTab === 'disparo') return renderOverlayDisparoTab(body);
        if (overlayActiveTab === 'relatorio') return renderOverlayRelatorioTab(body);
        if (overlayActiveTab === 'ia') return renderOverlayIaTab(body);
        if (overlayActiveTab === 'tags') return renderOverlayTagsTab(body);
        if (overlayActiveTab === 'respostas') return renderOverlayRepliesTab(body);
        if (overlayActiveTab === 'ferramentas') return renderOverlayToolsTab(body);
    }

    // ---------- Ferramentas: exportar contatos ----------
    //
    // Usa a seleção NATIVA do WhatsApp ("⋮" > "Selecionar conversas") em vez de reinventar
    // isso aqui — a extensão só lê quais caixinhas a pessoa marcou. Contato sem nome salvo
    // (a lista mostra só o número) já sai pronto, sem precisar abrir nada. Contato com nome
    // salvo precisa abrir a conversa e checar o painel "Dados do contato" pra achar o
    // número de verdade — é a parte mais lenta, mas é o único jeito confiável.

    // A lista de conversas é VIRTUALIZADA: só os itens visíveis na tela existem de verdade
    // no DOM naquele instante — uma conversa marcada que está rolada pra fora da tela nem
    // está ali pra gente ler o checkbox dela. Por isso rola a lista inteira, de cima a baixo,
    // juntando os nomes marcados a cada passo, até realmente chegar no final.
    function findScrollableListContainer(pane) {
        const candidates = [pane, ...pane.querySelectorAll('div')];
        for (const el of candidates) {
            if (el.scrollHeight > el.clientHeight + 20) return el;
        }
        return pane;
    }

    async function readSelectedChatRows(onProgress) {
        const pane = document.getElementById('pane-side');
        if (!pane) return [];
        const scrollEl = findScrollableListContainer(pane);
        const seen = new Map();
        const collectVisible = () => {
            pane.querySelectorAll('div[role="row"]').forEach((row) => {
                const checkbox = row.querySelector('input[type="checkbox"]');
                if (!checkbox || !checkbox.checked) return;
                const nameEl = row.querySelector('span[title]');
                // `.innerText`/`title` sozinhos perdem emoji no nome (mesmo bug do cabeçalho
                // — emoji vira <img>, não texto); usa textWithEmoji como reforço, e se nem
                // achar `span[title]` (estrutura pode ter mudado), tenta qualquer span com
                // texto dentro da linha como última tentativa.
                let name = nameEl ? (nameEl.getAttribute('title') || textWithEmoji(nameEl).trim()) : '';
                if (!name) {
                    const anySpan = row.querySelector('span');
                    name = anySpan ? textWithEmoji(anySpan).trim() : '';
                }
                if (name) seen.set(name, true);
            });
        };

        scrollEl.scrollTop = 0;
        await new Promise((r) => setTimeout(r, 350));
        let lastScrollTop = -1;
        let stableCount = 0;
        for (let i = 0; i < 500; i++) {
            collectVisible();
            if (onProgress) onProgress(seen.size);
            const atBottom = scrollEl.scrollTop + scrollEl.clientHeight >= scrollEl.scrollHeight - 2;
            if (atBottom) break;
            scrollEl.scrollTop += Math.max(250, scrollEl.clientHeight * 0.8);
            await new Promise((r) => setTimeout(r, 280));
            if (Math.abs(scrollEl.scrollTop - lastScrollTop) < 2) {
                stableCount++;
                if (stableCount > 4) break; // parou de descer — chegou ao fim de verdade
            } else {
                stableCount = 0;
            }
            lastScrollTop = scrollEl.scrollTop;
        }
        collectVisible(); // última conferida, já parado no fim
        return Array.from(seen.keys());
    }

    // Acha o botão certo de abrir "Dados do contato" pela SOBREPOSIÇÃO geométrica com a
    // foto do contato (não por posição/índice, que varia quando há selos/ícones extras).
    // O texto de dica "clique para mostrar os dados do contato" não serve de alvo: é
    // temporário no DOM, some logo depois de abrir a conversa.
    function findContactInfoClickTargets() {
        const header = document.querySelector('#main header');
        if (!header) return [];
        const candidates = [];
        const img = header.querySelector('img');
        // Nunca tenta botões de ligar/vídeo/pesquisar/mais opções — clicar neles por engano
        // pode ligar de verdade pro contato.
        const risky = /ligação|vídeo|chamada|pesquisar|mais opções|call|video|search/i;
        const buttons = Array.from(header.querySelectorAll('button')).filter((b) => !risky.test(b.getAttribute('aria-label') || b.getAttribute('title') || ''));
        if (img) {
            const imgRect = img.getBoundingClientRect();
            const overlapping = buttons.find((b) => {
                const r = b.getBoundingClientRect();
                return r.left <= imgRect.left && r.right >= imgRect.right && r.top <= imgRect.top && r.bottom >= imgRect.bottom;
            });
            if (overlapping) candidates.push(overlapping);
        }
        // Reforço: tenta os botões restantes um por um, caso a sobreposição não bata.
        buttons.forEach((b) => candidates.push(b));
        candidates.push(header);
        return candidates.filter((el, i) => el && candidates.indexOf(el) === i); // sem duplicata
    }

    // Fecha o painel de "Dados do contato" se estiver aberto. Sem isso, o clique do próximo
    // contato só fecharia o painel velho (é um botão de alternar) em vez de abrir o novo.
    // Nunca usa Escape: fecha a conversa inteira quando não há painel aberto.
    async function closeContactInfoPanel() {
        const closeBtn = document.querySelector('[data-testid="btn-back"], [aria-label="Fechar"], [aria-label="Close"]');
        if (closeBtn) {
            fullClick(closeBtn);
            await new Promise((r) => setTimeout(r, 300));
        }
    }

    // Retorna { phone, debug } — o `debug` existe só pra aparecer na lista de resultado do
    // painel quando falha (sem precisar abrir o F12), dizendo exatamente em qual passo
    // parou: nenhum botão candidato achado, nenhum texto novo apareceu depois do clique, ou
    // achou texto novo mas não parecia um telefone de verdade.
    async function readPhoneFromContactInfo() {
        const targets = findContactInfoClickTargets();
        if (!targets.length) return { phone: null, debug: '0 botões candidatos no cabeçalho' };
        await closeContactInfoPanel();
        // Compara o texto da página ANTES e DEPOIS do clique e pega qualquer telefone novo
        // — mais robusto que tentar achar "o container certo" do painel, que muda de
        // estrutura sem aviso. Dois padrões: formato BR e um genérico internacional.
        const phoneReBr = /\+?55\s?\(?\d{2}\)?\s?9?\d{4}[\s-]?\d{4}/g;
        const phoneReAny = /\+\d{1,3}[\d\s().-]{7,}\d/g;
        const scanPhones = (text) => {
            const br = text.match(phoneReBr) || [];
            const any = text.match(phoneReAny) || [];
            return Array.from(new Set([...br, ...any]));
        };
        const before = new Set(scanPhones(document.body.innerText));
        const beforeTextLen = document.body.innerText.length;
        let found = null;
        let anyNewTextAppeared = false;
        for (const target of targets) {
            for (let attempt = 0; attempt < 2 && !found; attempt++) {
                fullClick(target);
                await new Promise((r) => setTimeout(r, 900));
                if (Math.abs(document.body.innerText.length - beforeTextLen) > 20) anyNewTextAppeared = true;
                const now = scanPhones(document.body.innerText);
                found = now.find((p) => !before.has(p));
            }
            if (found) break;
        }
        // fecha de novo, pra não ir deixando o painel de info aberto pro próximo contato
        await closeContactInfoPanel();
        if (!found) {
            const debug = anyNewTextAppeared
                ? (targets.length + ' botão(ões) tentado(s), algo novo abriu na tela mas sem nenhum telefone reconhecível no texto')
                : (targets.length + ' botão(ões) tentado(s), nada mudou na tela depois do clique');
            return { phone: null, debug };
        }
        const digits = found.replace(/\D/g, '');
        return digits.length >= 10 ? { phone: digits, debug: '' } : { phone: null, debug: 'achou "' + found + '" mas tem poucos dígitos pra ser telefone' };
    }

    // Mesma ideia da lista de resultado do Disparo: mostra ✔/✖ por contato direto no
    // painel, sem precisar abrir o Console (F12).
    function reportExportResult(statusEl, name, ok, reason) {
        if (!statusEl) return;
        let list = statusEl.parentElement && statusEl.parentElement.querySelector('.appex-disparo-results');
        if (!list) {
            list = document.createElement('div');
            list.className = 'appex-disparo-results';
            statusEl.insertAdjacentElement('afterend', list);
        }
        const row = document.createElement('div');
        row.className = 'appex-disparo-result-row ' + (ok ? 'is-ok' : 'is-fail');
        row.innerHTML = `<span class="appex-disparo-result-icon">${ok ? ICONS.check : ICONS.close}</span>
            <span class="appex-disparo-result-target">${escapeHtml(name)}</span>
            ${reason ? `<span class="appex-disparo-result-reason" title="${escapeHtml(reason)}">${escapeHtml(reason)}</span>` : ''}`;
        list.insertBefore(row, list.firstChild);
    }

    async function scanSelectedChatsForExportFromNames(names, onProgress, statusEl) {
        if (statusEl) {
            const old = statusEl.parentElement && statusEl.parentElement.querySelector('.appex-disparo-results');
            if (old) old.innerHTML = '';
        }
        const results = [];
        for (let i = 0; i < names.length; i++) {
            const name = names[i];
            if (onProgress) onProgress(i, names.length);
            if (isUnsavedContactName(name)) {
                results.push({ name: '', phone: name.replace(/\D/g, '') });
                continue;
            }
            // Mesmo problema já visto no Disparo: buscar e abrir várias conversas em
            // sequência, uma logo depois da outra, sem nenhuma pausa, faz só a PRIMEIRA
            // funcionar — a busca seguinte começa antes do WhatsApp terminar de assentar a
            // tela anterior. Essa pausa entre contatos resolve isso, do mesmo jeito que o
            // intervalo (gapMs) já resolve no Disparo.
            if (i > 0) await new Promise((r) => setTimeout(r, 800));
            // Contato com nome salvo: reaproveita o número já capturado antes (se a pessoa
            // já tiver aberto o painel de info dessa conversa alguma vez), senão olha na
            // planilha importada (instantâneo, sem abrir nada), e só em último caso tenta
            // abrir o painel de info de verdade no WhatsApp.
            const chatKey = normalizeKey(name);
            const chats = await getChats();
            let phone = (chats[chatKey] || {}).phone || null;
            if (!phone) {
                const imported = await getImportedContacts();
                phone = imported[chatKey.toLowerCase()] || null;
                if (phone) reportExportResult(statusEl, name, true, 'achado na planilha importada');
            }
            if (!phone) {
                const opened = await openChatByName(name);
                console.log('[Apexx Exportar] "' + name + '": abriu a conversa? ' + opened);
                if (opened) {
                    for (let w = 0; w < 10 && !getComposer(); w++) await new Promise((r) => setTimeout(r, 300));
                    await new Promise((r) => setTimeout(r, 400));
                    const result = await readPhoneFromContactInfo().catch((e) => ({ phone: null, debug: 'erro: ' + (e && e.message ? e.message : e) }));
                    phone = result.phone;
                    console.log('[Apexx Exportar] "' + name + '": telefone encontrado = ' + phone + (result.debug ? ' (' + result.debug + ')' : ''));
                    reportExportResult(statusEl, name, !!phone, phone ? '' : result.debug);
                } else {
                    reportExportResult(statusEl, name, false, 'busca não encontrou/abriu essa conversa');
                }
            } else {
                reportExportResult(statusEl, name, true, 'já tinha o número salvo');
            }
            results.push({ name, phone: phone || '' });
        }
        if (onProgress) onProgress(names.length, names.length);
        return results;
    }

    function downloadContactsCsv(rows) {
        const header = 'Nome,Telefone\n';
        const body = rows.map((r) => `"${(r.name || '').replace(/"/g, '""')}","${r.phone || ''}"`).join('\n');
        const blob = new Blob(['﻿' + header + body], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'contatos_whatsapp_' + Date.now() + '.csv';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    }

    // Em vez de só depender de clicar e ler a tela do WhatsApp (que muda de estrutura toda
    // hora e quebra), deixa a pessoa IMPORTAR uma planilha com os contatos já prontos — o
    // jeito mais simples de verdade é exportar os contatos do Google (contacts.google.com →
    // Exportar → formato Google CSV ou vCard em CSV), que já tem nome e telefone de cada um,
    // sem precisar abrir nada no WhatsApp. A extensão casa o NOME da conversa com o nome da
    // planilha e já resolve o telefone na hora, sem clicar em painel nenhum. Guarda isso no
    // storage pra não precisar importar de novo toda vez.
    function parseCsvLine(line) {
        const out = [];
        let cur = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (inQuotes) {
                if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
                else if (ch === '"') inQuotes = false;
                else cur += ch;
            } else if (ch === '"') inQuotes = true;
            else if (ch === ',') { out.push(cur); cur = ''; }
            else cur += ch;
        }
        out.push(cur);
        return out;
    }

    // Aceita tanto o export do Google Contacts (várias colunas, entre elas "Name" e
    // "Phone 1 - Value") quanto uma planilha simples de duas colunas (Nome,Telefone) —
    // inclusive a que a própria extensão já gera no "Baixar planilha (CSV)".
    function parseContactsCsv(text) {
        const lines = text.split(/\r\n|\n|\r/).filter((l) => l.trim());
        if (!lines.length) return {};
        const header = parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
        let nameCol = header.findIndex((h) => h === 'name' || h === 'nome');
        if (nameCol === -1) nameCol = 0; // sem cabeçalho reconhecido: assume 1ª coluna = nome
        let phoneCols = header.map((h, i) => (/phone|telefone|celular/.test(h) ? i : -1)).filter((i) => i >= 0);
        if (!phoneCols.length) phoneCols = [1]; // planilha simples: 2ª coluna = telefone
        const map = {};
        for (let i = 1; i < lines.length; i++) {
            const cols = parseCsvLine(lines[i]);
            const name = (cols[nameCol] || '').trim();
            if (!name) continue;
            const phone = phoneCols.map((c) => (cols[c] || '').replace(/\D/g, '')).find((p) => p.length >= 10);
            if (phone) map[normalizeKey(name).toLowerCase()] = phone;
        }
        return map;
    }

    async function getImportedContacts() {
        const { appex_imported_contacts } = await getLocal(['appex_imported_contacts']);
        return appex_imported_contacts || {};
    }

    async function renderOverlayToolsTab(body) {
        if (body.querySelector('.appex-export-scan')) return;
        body.innerHTML = `
            <div class="appex-tool-cards">
                <button type="button" class="appex-tool-card" data-tool="import">
                    <span class="appex-tool-card-icon">${ICONS.attach}</span>
                    <span>Importar</span>
                </button>
                <button type="button" class="appex-tool-card" data-tool="export">
                    <span class="appex-tool-card-icon">${ICONS.download}</span>
                    <span>Exportar</span>
                </button>
                <button type="button" class="appex-tool-card" data-tool="link">
                    <span class="appex-tool-card-icon">${ICONS.send}</span>
                    <span>Link</span>
                </button>
                <button type="button" class="appex-tool-card" data-tool="bloqueios">
                    <span class="appex-tool-card-icon">${ICONS.warning}</span>
                    <span>Bloqueios</span>
                </button>
            </div>

            <div class="appex-tool-panel" data-panel="import" style="display:none;">
                <div class="appex-panel-section-title">Importar planilha de contatos</div>
                <details class="appex-collapsible">
                    <summary>Saiba mais / como usar</summary>
                    <div class="appex-hint">
                        Exporte seus contatos em contacts.google.com (Google CSV) e importe o arquivo aqui.
                    </div>
                </details>
                <input type="file" accept=".csv" class="appex-input appex-import-contacts-file" style="margin-top:8px;"/>
                <div class="appex-import-status appex-hint" style="margin-top:6px;"></div>
            </div>

            <div class="appex-tool-panel" data-panel="export" style="display:none;">
                <div class="appex-panel-section-title">Exportar contatos</div>
                <details class="appex-collapsible">
                    <summary>Saiba mais / como usar</summary>
                    <div class="appex-hint">
                        1. No "⋮" ao lado da lupa, "Selecionar conversas".<br>
                        2. Marque as conversas.<br>
                        3. Clique em "Ler conversas selecionadas".
                    </div>
                </details>
                <button class="appex-btn appex-btn-primary appex-export-scan" style="width:100%;margin-top:8px;">Ler conversas selecionadas</button>
                <div class="appex-export-status appex-hint" style="margin-top:8px;"></div>
                <button class="appex-btn appex-btn-primary appex-export-download" style="width:100%;margin-top:8px;display:none;">Baixar planilha (CSV)</button>
            </div>

            <div class="appex-tool-panel" data-panel="link" style="display:none;">
                <div class="appex-panel-section-title">Link pronto pra anúncio/bio</div>
                <input type="text" class="appex-input appex-wame-phone" placeholder="Número com DDD (ex: 11999998888)"/>
                <textarea class="appex-textarea appex-textarea-small appex-wame-message" placeholder="Mensagem que já vem escrita ao clicar..."></textarea>
                <button class="appex-btn appex-btn-primary appex-wame-generate" style="width:100%;margin-top:8px;">Gerar link</button>
                <div class="appex-wame-result" style="display:none;margin-top:8px;">
                    <input type="text" class="appex-input appex-wame-output" readonly/>
                    <button class="appex-btn appex-wame-copy" style="width:100%;margin-top:6px;">Copiar link</button>
                </div>
            </div>

            <div class="appex-tool-panel" data-panel="bloqueios" style="display:none;">
                <div class="appex-panel-section-title" style="margin-top:0;">Números bloqueados (opt-out)</div>
                <div class="appex-hint">
                    Quando alguém responde só "sair", "parar", "stop" etc. (a palavra sozinha, sem mais nada
                    junto), a extensão bloqueia esse número de Disparo e IA pra sempre, sem avisar — é assim
                    que ferramentas grandes de mercado evitam spam. Se bloqueou um número por engano
                    (ou só quer testar de novo com o mesmo número), desbloqueia aqui.
                </div>
                <div class="appex-optout-list" style="margin-top:8px;"></div>
            </div>`;

        body.querySelectorAll('.appex-tool-card').forEach((card) => {
            card.addEventListener('click', () => {
                const tool = card.dataset.tool;
                const panel = body.querySelector(`.appex-tool-panel[data-panel="${tool}"]`);
                const willOpen = panel.style.display === 'none';
                body.querySelectorAll('.appex-tool-panel').forEach((p) => (p.style.display = 'none'));
                body.querySelectorAll('.appex-tool-card').forEach((c) => c.classList.remove('active'));
                if (willOpen) { panel.style.display = 'block'; card.classList.add('active'); }
            });
        });

        const importInput = body.querySelector('.appex-import-contacts-file');
        const importStatus = body.querySelector('.appex-import-status');
        const existingImported = await getImportedContacts();
        const existingCount = Object.keys(existingImported).length;
        if (existingCount) importStatus.textContent = `${existingCount} contato(s) já importado(s) anteriormente.`;
        importInput.addEventListener('change', async () => {
            const file = importInput.files[0];
            if (!file) return;
            const text = await file.text();
            const map = parseContactsCsv(text);
            const count = Object.keys(map).length;
            if (!count) {
                importStatus.textContent = 'Não consegui achar nome+telefone nesse arquivo. Confere se é um CSV de verdade.';
                return;
            }
            await setLocal({ appex_imported_contacts: map });
            importStatus.textContent = `${count} contato(s) importado(s) com sucesso! Agora é só usar "Ler conversas selecionadas" abaixo.`;
        });

        let exportRows = [];
        let rawNames = [];
        const statusEl = body.querySelector('.appex-export-status');
        const scanBtn = body.querySelector('.appex-export-scan');
        const downloadBtn = body.querySelector('.appex-export-download');

        scanBtn.addEventListener('click', async () => {
            scanBtn.disabled = true;
            downloadBtn.style.display = 'none';
            statusEl.textContent = 'Esperando a extensão ficar livre (Disparo/IA podem estar no meio de uma troca de conversa)...';
            // Precisa da MESMA trava do Disparo/IA/Followup — sem isso, ler as conversas
            // marcadas (que também abre/navega entre conversas) podia disputar o DOM ao
            // mesmo tempo que uma campanha ou resposta automática em andamento.
            const busyToken = await claimBusySwitch(30000);
            if (!busyToken) {
                statusEl.textContent = 'A extensão está ocupada com Disparo/IA agora — tenta de novo em alguns segundos.';
                scanBtn.disabled = false;
                return;
            }
            try {
                rawNames = await readSelectedChatRows((count) => {
                    statusEl.textContent = `Rolando a lista de conversas... ${count} marcada(s) achada(s) até agora.`;
                });
                if (!rawNames.length) {
                    statusEl.textContent = 'Nenhuma conversa marcada encontrada. Marque pelo menos uma no "Selecionar conversas" do WhatsApp antes de clicar aqui.';
                    return;
                }
                exportRows = await scanSelectedChatsForExportFromNames(rawNames, (done, total) => {
                    statusEl.textContent = `Lendo ${done} de ${total}...`;
                }, statusEl);
            } finally {
                releaseBusySwitch(busyToken);
                scanBtn.disabled = false;
            }
            const semNumero = exportRows.filter((r) => !r.phone).length;
            statusEl.textContent = `Pronto! ${exportRows.length} contato(s) lido(s)` + (semNumero ? `, ${semNumero} sem número encontrado.` : '.');
            downloadBtn.style.display = 'block';
        });

        downloadBtn.addEventListener('click', () => downloadContactsCsv(exportRows));

        attachFormatToolbar(body.querySelector('.appex-wame-message'));
        const wameResult = body.querySelector('.appex-wame-result');
        const wameOutput = body.querySelector('.appex-wame-output');
        body.querySelector('.appex-wame-generate').addEventListener('click', () => {
            const digits = body.querySelector('.appex-wame-phone').value.replace(/\D/g, '');
            if (digits.length < 10) { wameResult.style.display = 'none'; return; }
            const phoneWithCountry = digits.length <= 11 ? '55' + digits : digits; // assume Brasil se não veio DDI
            const msg = body.querySelector('.appex-wame-message').value.trim();
            const url = 'https://wa.me/' + phoneWithCountry + (msg ? '?text=' + encodeURIComponent(msg) : '');
            wameOutput.value = url;
            wameResult.style.display = 'block';
        });
        body.querySelector('.appex-wame-copy').addEventListener('click', () => {
            wameOutput.select();
            navigator.clipboard.writeText(wameOutput.value).catch(() => document.execCommand('copy'));
        });

        async function renderOptOutList() {
            const optoutListEl = body.querySelector('.appex-optout-list');
            const optout = await getOptOutSet();
            const keys = Object.keys(optout).filter((k) => optout[k]);
            if (!keys.length) {
                optoutListEl.innerHTML = '<div class="appex-hint">Nenhum número bloqueado no momento.</div>';
                return;
            }
            optoutListEl.innerHTML = keys.map((k) => `
                <div class="appex-panel-row" data-key="${escapeHtml(k)}">
                    <span style="flex:1;word-break:break-word;">${escapeHtml(k)}</span>
                    <span class="appex-link-action appex-optout-remove">Desbloquear</span>
                </div>`).join('');
            optoutListEl.querySelectorAll('.appex-optout-remove').forEach((btn) => {
                btn.addEventListener('click', async () => {
                    const key = btn.closest('[data-key]').dataset.key;
                    await removeOptOut(key);
                    renderOptOutList();
                });
            });
        }
        renderOptOutList();
    }

    function fileToBase64Inline(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result.substring(reader.result.indexOf(',') + 1));
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    // Config essencial (chave do Gemini, personalidade, Playbook) direto no painel —
    // só a sequência de followup (mapa de etapas) continua na tela de configurações
    // completa, por precisar de mais espaço.

    function relayToContent(payload) {
        chrome.runtime.sendMessage({ type: 'appex_relay_to_content', payload });
    }

    async function getCampaigns() {
        const { appex_campaigns } = await getLocal(['appex_campaigns']);
        return appex_campaigns || [];
    }

    // ---------- Listas de destinatários (salvar/reaproveitar listas de números) ----------
    const queueRecipientListsOp = makeOpQueue();
    async function getRecipientLists() {
        const { appex_recipient_lists } = await getLocal(['appex_recipient_lists']);
        return appex_recipient_lists || [];
    }
    async function saveRecipientList(name, numbers) {
        return queueRecipientListsOp(async () => {
            const lists = await getRecipientLists();
            const id = 'rlist_' + Date.now();
            lists.push({ id, name, numbers });
            await setLocal({ appex_recipient_lists: lists });
            return id;
        });
    }
    async function deleteRecipientList(id) {
        return queueRecipientListsOp(async () => {
            const lists = (await getRecipientLists()).filter((l) => l.id !== id);
            await setLocal({ appex_recipient_lists: lists });
        });
    }

    // ---------- Agendamento recorrente (Daqui a / Toda semana / Todo mês / Repetir) ----------
    // Calcula a PRÓXIMA data/hora de disparo a partir de uma regra salva — usada tanto pra
    // agendar a campanha pela primeira vez quanto pra recriar o próximo disparo sozinho,
    // quando a campanha tem "repetir" ligado e acabou de rodar.
    function computeNextSendAt(schedule, fromTs) {
        if (!schedule) return null;
        const now = Date.now();
        if (schedule.kind === 'in') {
            const base = fromTs || now;
            return base + Math.max(1, schedule.inMinutes || 1) * 60000;
        }
        const [hh, mm] = (schedule.time || '09:00').split(':').map(Number);
        if (schedule.kind === 'weekday') {
            const base = new Date(fromTs || now);
            for (let add = (fromTs ? 1 : 0); add <= 8; add++) {
                const d = new Date(base);
                d.setDate(d.getDate() + add);
                d.setHours(hh || 0, mm || 0, 0, 0);
                if ((schedule.weekdays || []).includes(d.getDay()) && d.getTime() > now) return d.getTime();
            }
            return null; // nenhum dia da semana marcado
        }
        if (schedule.kind === 'monthday') {
            const d = new Date(fromTs || now);
            if (fromTs) d.setMonth(d.getMonth() + 1);
            const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
            d.setDate(Math.min(schedule.monthDay || 1, lastDay));
            d.setHours(hh || 0, mm || 0, 0, 0);
            if (d.getTime() <= now) d.setMonth(d.getMonth() + 1);
            return d.getTime();
        }
        // kind 'date': só repete (todo dia, mesmo horário) se "repetir" estiver ligado —
        // sem repetir, uma data específica dispara uma vez só e não volta aqui.
        if (schedule.kind === 'date' && schedule.repeat && fromTs) {
            const d = new Date(fromTs);
            d.setDate(d.getDate() + 1);
            d.setHours(hh || 0, mm || 0, 0, 0);
            return d.getTime();
        }
        if (schedule.kind === 'date' && schedule.date) {
            return new Date(`${schedule.date}T${schedule.time || '09:00'}`).getTime();
        }
        return null;
    }

    // Aba própria só pro histórico de disparos — antes vivia dentro da aba Disparo, cada
    // campanha enviada ia empilhando ali embaixo do formulário, misturando "escrever uma
    // campanha nova" com "acompanhar o que já rodou". Reaproveita a mesma renderCampaignList
    // de sempre, só que como o conteúdo inteiro da aba, não mais um apêndice.
    async function renderOverlayRelatorioTab(body) {
        if (!body.querySelector('.appex-disparo-campaign-list')) {
            body.innerHTML = `
                <div class="appex-panel-section-title" style="margin-top:0;">Relatório de disparos</div>
                <div class="appex-disparo-campaign-list"></div>`;
        }
        renderCampaignList(body.querySelector('.appex-disparo-campaign-list'));
    }

    async function renderOverlayDisparoTab(body) {
        // Não redesenha o formulário do zero a cada scan (perderia o que a pessoa está
        // digitando) — só os blocos de dados (listas salvas) são atualizados toda vez.
        // Checa pelo próprio elemento em vez de um atributo em `body`, que sobrevive à
        // troca de aba (innerHTML muda os filhos, mas não os data-* do elemento pai) e
        // causava a aba "Disparo" ficar marcada como ativa mostrando outra aba.
        if (!body.querySelector('.appex-disparo-numbers')) {
            // Tudo sempre visível, em seções com título — nada de função escondida atrás
            // de ícone pra descobrir clicando. Só a barra de formatar texto (que fica colada
            // na mensagem) continua em ícones, porque isso aí é convenção reconhecida.
            body.innerHTML = `
                <div class="appex-panel-section-title" style="margin-top:0;">Destinatários</div>
                <div class="appex-mini-group">
                    <label class="appex-label" style="margin-top:0;">Números ou nomes de grupo</label>
                    <textarea class="appex-textarea appex-textarea-small appex-disparo-numbers" placeholder="5591912365800, Equipe Vendas"></textarea>
                    <div class="appex-disparo-quick-actions">
                        <button type="button" class="appex-fmt-btn appex-composer-icon-btn appex-disparo-pick-groups" title="Selecionar grupos">${ICONS.group}</button>
                        <button type="button" class="appex-fmt-btn appex-composer-icon-btn appex-disparo-organize" title="Organizar números colados">${ICONS.wand}</button>
                        <button type="button" class="appex-fmt-btn appex-composer-icon-btn appex-disparo-save-list" title="Salvar números atuais como lista">${ICONS.list}</button>
                    </div>
                    <div class="appex-disparo-util-card">
                        <div class="appex-disparo-util-body"></div>
                    </div>
                </div>

                <div class="appex-panel-section-title">Mensagem</div>
                <textarea class="appex-textarea appex-textarea-small appex-disparo-message" placeholder="Oi {{nome}}, tudo bem?"></textarea>
                <label class="appex-label">Anexo (opcional)</label>
                <input type="file" class="appex-input appex-disparo-file" accept=".pdf,.jpg,.jpeg,.png,.mp4,.doc,.docx"/>
                <label class="appex-label">Se tiver anexo + mensagem, como mandar</label>
                <select class="appex-input appex-disparo-file-order">
                    <option value="legenda">Anexo com a mensagem de legenda (uma só)</option>
                    <option value="imagem_texto">Anexo primeiro, mensagem depois (dois envios)</option>
                    <option value="texto_imagem">Mensagem primeiro, anexo depois (dois envios)</option>
                </select>
                <div class="appex-disparo-chain"></div>
                <span class="appex-link-action appex-disparo-add-message" style="display:inline-block;margin:4px 0 2px;">+ Adicionar outra mensagem depois desta</span>

                <div class="appex-panel-section-title">Envio</div>
                <label class="appex-label" style="margin-top:0;">Intervalo entre disparos (segundos)</label>
                <input type="number" min="3" class="appex-input appex-disparo-interval" value="480"/>
                <label class="appex-label">Limite de disparos por dia</label>
                <input type="number" min="1" class="appex-input appex-disparo-daily-limit" value="40"/>
                <div class="appex-mini-group">
                    <div class="appex-mini-group-title">Cancelar automaticamente</div>
                    <label class="appex-panel-row appex-panel-row-compact" style="cursor:pointer;"><input type="checkbox" class="appex-disparo-cancel-before"/> Se já respondeu antes do envio</label>
                    <label class="appex-panel-row appex-panel-row-compact" style="cursor:pointer;"><input type="checkbox" class="appex-disparo-cancel-during"/> Se responder durante o envio</label>
                </div>

                <div class="appex-panel-section-title">Quando enviar</div>
                <div class="appex-mini-group">
                    <select class="appex-input appex-disparo-schedule-kind">
                        <option value="date">Numa data específica</option>
                        <option value="in">Daqui a (minutos)</option>
                        <option value="weekday">Toda semana (dias fixos)</option>
                        <option value="monthday">Todo mês (dia fixo)</option>
                    </select>
                    <div class="appex-schedule-kind-panel" data-kind="date">
                        <label class="appex-label">Horário</label>
                        <input type="time" step="1" class="appex-input appex-disparo-time"/>
                        <label class="appex-label">Data</label>
                        <div class="appex-mini-cal">
                            <div class="appex-mini-cal-head">
                                <button type="button" class="appex-mini-cal-prev">‹</button>
                                <span class="appex-mini-cal-label"></span>
                                <button type="button" class="appex-mini-cal-next">›</button>
                            </div>
                            <div class="appex-mini-cal-grid"></div>
                        </div>
                        <input type="hidden" class="appex-disparo-date"/>
                    </div>
                    <div class="appex-schedule-kind-panel" data-kind="in" style="display:none;">
                        <label class="appex-label">Daqui a quantos minutos</label>
                        <input type="number" min="1" class="appex-input appex-disparo-in-minutes" value="60"/>
                    </div>
                    <div class="appex-schedule-kind-panel" data-kind="weekday" style="display:none;">
                        <label class="appex-label">Dias da semana</label>
                        <div class="appex-weekday-picker">
                            ${['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map((d, i) => `<label><input type="checkbox" class="appex-disparo-weekday" value="${i}"/>${d}</label>`).join('')}
                        </div>
                        <label class="appex-label">Horário</label>
                        <input type="time" step="1" class="appex-input appex-disparo-weekday-time"/>
                    </div>
                    <div class="appex-schedule-kind-panel" data-kind="monthday" style="display:none;">
                        <label class="appex-label">Dia do mês</label>
                        <input type="number" min="1" max="31" class="appex-input appex-disparo-monthday" value="1"/>
                        <label class="appex-label">Horário</label>
                        <input type="time" step="1" class="appex-input appex-disparo-monthday-time"/>
                    </div>
                    <label class="appex-panel-row appex-panel-row-compact" style="cursor:pointer;"><input type="checkbox" class="appex-disparo-repeat"/> Repetir automaticamente</label>
                </div>

                <button class="appex-btn appex-btn-primary appex-disparo-send" style="width:100%;margin-top:14px;">Enviar agora</button>
                <button class="appex-btn appex-btn-primary appex-disparo-schedule" style="width:100%;margin-top:8px;">Agendar campanha</button>
                <div class="appex-status-row" style="margin-top:8px;">
                    <div class="appex-disparo-status appex-hint"></div>
                    <span class="appex-link-action appex-disparo-pause" style="display:none;">Pausar</span>
                    <span class="appex-link-action appex-disparo-cancel" style="display:none;">Cancelar</span>
                </div>`;

            const fileInput = body.querySelector('.appex-disparo-file');
            const disparoMessage = body.querySelector('.appex-disparo-message');
            const fmtBar = attachFormatToolbar(disparoMessage);
            attachInsertTextIcon(fmtBar, disparoMessage, {
                icon: ICONS.tag,
                title: 'Marcar o nome do contato',
                insertText: '{{nome}}',
            });
            // ---------- Quadro único de utilidades dos destinatários ----------
            //
            // "Selecionar grupos", "Organizar números colados" e "Salvar números atuais
            // como lista" são 3 botões que mexem no mesmo lugar: em vez de cada um abrir
            // (ou empurrar) uma coisa diferente na tela, todos mostram o resultado dentro
            // deste ÚNICO quadro, que fica sempre no mesmo lugar e sempre visível — mesmo
            // sem nenhuma dessas ações pedida ainda, ele já mostra as listas salvas (ou o
            // aviso de que não tem nenhuma). Clicar num botão troca o CONTEÚDO do quadro,
            // nunca o tamanho/posição dele na tela.
            const utilBody = body.querySelector('.appex-disparo-util-body');
            async function showListsView() {
                const lists = await getRecipientLists();
                utilBody.innerHTML = lists.length
                    ? lists.map((l) => `
                        <div class="appex-tagmgr-row" data-id="${l.id}">
                            <div class="appex-tagmgr-row-main">
                                <span class="grow">${escapeHtml(l.name)}<div class="appex-tagmgr-rule-hint">${l.numbers.length} número(s)</div></span>
                                <span class="appex-tagmgr-icon-btn" data-action="use" title="Usar essa lista">${ICONS.check}</span>
                                <span class="appex-tagmgr-icon-btn" data-action="del" title="Excluir lista">${ICONS.trash}</span>
                            </div>
                        </div>`).join('')
                    : '<div class="appex-hint">Nenhuma lista salva ainda.</div>';
                utilBody.querySelectorAll('[data-action="use"]').forEach((btn) => {
                    btn.addEventListener('click', async () => {
                        const id = btn.closest('.appex-tagmgr-row').dataset.id;
                        const list = (await getRecipientLists()).find((l) => l.id === id);
                        if (!list) return;
                        const numbersEl = body.querySelector('.appex-disparo-numbers');
                        const current = numbersEl.value.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
                        numbersEl.value = Array.from(new Set([...current, ...list.numbers])).join(', ');
                    });
                });
                utilBody.querySelectorAll('[data-action="del"]').forEach((btn) => {
                    btn.addEventListener('click', async () => {
                        const id = btn.closest('.appex-tagmgr-row').dataset.id;
                        await deleteRecipientList(id);
                        showListsView();
                    });
                });
            }
            showListsView();

            body.querySelector('.appex-disparo-save-list').addEventListener('click', async () => {
                const numbersEl = body.querySelector('.appex-disparo-numbers');
                const numbers = numbersEl.value.replace(/\n/g, ',').split(',').map((n) => n.trim()).filter(Boolean);
                if (!numbers.length) { await appexAlert('Preencha os números antes de salvar como lista.', 'Lista vazia'); return; }
                const result = await appexPrompt('Salvar lista de destinatários', [{ key: 'name', label: 'Nome da lista' }]);
                if (!result || !result.name) return;
                await saveRecipientList(result.name.trim(), numbers);
                showListsView();
            });

            body.querySelector('.appex-disparo-organize').addEventListener('click', () => {
                const numbersEl = body.querySelector('.appex-disparo-numbers');
                numbersEl.value = organizeNumbersText(numbersEl.value);
                utilBody.innerHTML = '<div class="appex-hint">Números organizados.</div>';
                setTimeout(showListsView, 1500);
            });

            // ---------- Mensagens em sequência (manda mais de uma, uma atrás da outra) ----------
            const chainEl = body.querySelector('.appex-disparo-chain');
            function addChainMessageBlock(prefill) {
                const block = document.createElement('div');
                block.className = 'appex-disparo-chain-item';
                block.innerHTML = `
                    <textarea class="appex-textarea appex-textarea-small appex-disparo-chain-message" placeholder="Mensagem seguinte...">${escapeHtml((prefill && prefill.message) || '')}</textarea>
                    <input type="file" class="appex-input appex-disparo-chain-file"/>
                    <label class="appex-label">Se tiver anexo + mensagem, como mandar</label>
                    <select class="appex-input appex-disparo-chain-file-order">
                        <option value="legenda">Anexo com a mensagem de legenda (uma só)</option>
                        <option value="imagem_texto">Anexo primeiro, mensagem depois (dois envios)</option>
                        <option value="texto_imagem">Mensagem primeiro, anexo depois (dois envios)</option>
                    </select>
                    <label class="appex-label">Enviar quantos segundos depois da mensagem anterior</label>
                    <input type="number" min="1" class="appex-input appex-disparo-chain-delay" placeholder="3" value="${(prefill && prefill.delaySeconds) || ''}"/>
                    <span class="appex-link-action appex-disparo-chain-remove">Remover esta mensagem</span>`;
                if (prefill && prefill.fileOrder) block.querySelector('.appex-disparo-chain-file-order').value = prefill.fileOrder;
                block.querySelector('.appex-disparo-chain-remove').addEventListener('click', () => block.remove());
                chainEl.appendChild(block);
            }
            body.querySelector('.appex-disparo-add-message').addEventListener('click', () => addChainMessageBlock());
            async function collectChainMessages() {
                const blocks = Array.from(chainEl.querySelectorAll('.appex-disparo-chain-item'));
                const out = [];
                for (const b of blocks) {
                    const msg = b.querySelector('.appex-disparo-chain-message').value;
                    const fi = b.querySelector('.appex-disparo-chain-file');
                    const delaySeconds = parseInt(b.querySelector('.appex-disparo-chain-delay').value, 10) || 0;
                    const fileOrder = b.querySelector('.appex-disparo-chain-file-order').value;
                    let f = null;
                    if (fi.files[0]) {
                        const dataBase64 = await fileToBase64Inline(fi.files[0]);
                        f = { name: fi.files[0].name, mimeType: fi.files[0].type || 'application/octet-stream', dataBase64 };
                    }
                    if (msg || f) out.push({ message: msg, file: f, delaySeconds, fileOrder });
                }
                return out;
            }

            // ---------- Agendamento: tipo (data / daqui a / semana / mês) ----------
            const scheduleKindSel = body.querySelector('.appex-disparo-schedule-kind');
            scheduleKindSel.addEventListener('change', () => {
                body.querySelectorAll('.appex-schedule-kind-panel').forEach((p) => {
                    p.style.display = p.dataset.kind === scheduleKindSel.value ? 'block' : 'none';
                });
            });

            body.querySelector('.appex-disparo-pick-groups').addEventListener('click', async () => {
                const btn = body.querySelector('.appex-disparo-pick-groups');
                btn.title = 'Carregando grupos...';
                btn.disabled = true;
                utilBody.innerHTML = '<div class="appex-hint">Carregando grupos...</div>';
                let names = [];
                try {
                    names = await scanGroupNames();
                } catch (err) {
                    // Se der erro de verdade (WhatsApp mudou algo, filtro não existe mais,
                    // etc.), mostra isso na tela em vez de ficar parado sem explicação nenhuma.
                    console.error('[Apexx] Selecionar grupos falhou:', err);
                    utilBody.innerHTML = '<div class="appex-hint">Não consegui ler os grupos agora. Abra o DevTools (F12 → Console) e veja o erro em vermelho.</div><span class="appex-link-action appex-disparo-groups-cancel" style="display:inline-block;margin-top:6px;">Voltar</span>';
                    utilBody.querySelector('.appex-disparo-groups-cancel').addEventListener('click', () => showListsView());
                    btn.title = 'Selecionar grupos';
                    btn.disabled = false;
                    return;
                }
                btn.title = 'Selecionar grupos';
                btn.disabled = false;
                utilBody.innerHTML = names.length
                    ? names.map((n) => {
                        const clean = n.replace(/ \(arquivado\)$/, '');
                        return `<label class="appex-panel-row" style="cursor:pointer;"><input type="checkbox" class="appex-disparo-group-check" value="${escapeHtml(clean)}"/> ${escapeHtml(n)}</label>`;
                    }).join('')
                    : '<div class="appex-hint">Nenhum grupo encontrado.</div>';
                utilBody.innerHTML += names.length
                    ? '<button type="button" class="appex-btn appex-btn-primary appex-disparo-use-groups" style="width:100%;margin-top:6px;">Usar grupos selecionados</button><span class="appex-link-action appex-disparo-groups-cancel" style="display:inline-block;margin-top:6px;">Cancelar</span>'
                    : '<span class="appex-link-action appex-disparo-groups-cancel" style="display:inline-block;margin-top:6px;">Voltar</span>';
                const useBtn = utilBody.querySelector('.appex-disparo-use-groups');
                if (useBtn) {
                    useBtn.addEventListener('click', () => {
                        const picked = Array.from(utilBody.querySelectorAll('.appex-disparo-group-check:checked')).map((c) => c.value);
                        if (!picked.length) return;
                        const numbersEl = body.querySelector('.appex-disparo-numbers');
                        const current = numbersEl.value.split(',').map((s) => s.trim()).filter(Boolean);
                        const merged = Array.from(new Set([...current, ...picked]));
                        numbersEl.value = merged.join(', ');
                        showListsView();
                    });
                }
                utilBody.querySelector('.appex-disparo-groups-cancel').addEventListener('click', () => showListsView());
            });

            const getFields = async () => {
                const numbersStr = body.querySelector('.appex-disparo-numbers').value;
                const message = body.querySelector('.appex-disparo-message').value;
                const numbers = numbersStr.replace(/\n/g, ',').split(',').map((n) => n.trim()).filter(Boolean);
                let file = null;
                if (fileInput.files[0]) {
                    const f = fileInput.files[0];
                    const dataBase64 = await new Promise((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = () => resolve(reader.result.substring(reader.result.indexOf(',') + 1));
                        reader.onerror = reject;
                        reader.readAsDataURL(f);
                    });
                    file = { name: f.name, mimeType: f.type || 'application/octet-stream', dataBase64 };
                }
                const intervalSeconds = parseInt(body.querySelector('.appex-disparo-interval').value, 10) || 0;
                const dailyLimit = parseInt(body.querySelector('.appex-disparo-daily-limit').value, 10) || 0;
                const cancelIfReplied = {
                    before: body.querySelector('.appex-disparo-cancel-before').checked,
                    during: body.querySelector('.appex-disparo-cancel-during').checked,
                };
                const fileOrder = body.querySelector('.appex-disparo-file-order').value;
                const chainMessages = await collectChainMessages();
                const messages = [{ message, file, fileOrder }, ...chainMessages];
                return { numbers, numbersStr, message, file, intervalSeconds, dailyLimit, cancelIfReplied, messages };
            };
            // Calendário visível direto no painel, em vez do seletor nativo escondido atrás
            // de um ícone — clica no dia, sem abrir popup nenhum.
            const dateHidden = body.querySelector('.appex-disparo-date');
            const calGrid = body.querySelector('.appex-mini-cal-grid');
            const calLabel = body.querySelector('.appex-mini-cal-label');
            const today = new Date();
            let calYear = today.getFullYear();
            let calMonth = today.getMonth();
            const redrawCal = () => renderMiniCalendar(calGrid, calLabel, calYear, calMonth, dateHidden.value, (dateStr) => {
                dateHidden.value = dateStr;
                redrawCal();
            });
            body.querySelector('.appex-mini-cal-prev').addEventListener('click', () => {
                calMonth--; if (calMonth < 0) { calMonth = 11; calYear--; } redrawCal();
            });
            body.querySelector('.appex-mini-cal-next').addEventListener('click', () => {
                calMonth++; if (calMonth > 11) { calMonth = 0; calYear++; } redrawCal();
            });
            redrawCal();

            const resetForm = () => {
                body.querySelector('.appex-disparo-numbers').value = '';
                body.querySelector('.appex-disparo-message').value = '';
                dateHidden.value = '';
                body.querySelector('.appex-disparo-time').value = '';
                calYear = today.getFullYear();
                calMonth = today.getMonth();
                redrawCal();
                fileInput.value = '';
                body.querySelector('.appex-disparo-file-order').value = 'legenda';
                body.querySelector('.appex-disparo-interval').value = '480';
                chainEl.innerHTML = '';
                body.querySelector('.appex-disparo-cancel-before').checked = false;
                body.querySelector('.appex-disparo-cancel-during').checked = false;
                body.querySelector('.appex-disparo-weekday-time').value = '';
                body.querySelector('.appex-disparo-monthday-time').value = '';
                body.querySelector('.appex-disparo-in-minutes').value = '60';
                body.querySelector('.appex-disparo-monthday').value = '1';
                body.querySelectorAll('.appex-disparo-weekday').forEach((c) => { c.checked = false; });
                body.querySelector('.appex-disparo-repeat').checked = false;
                scheduleKindSel.value = 'date';
                body.querySelectorAll('.appex-schedule-kind-panel').forEach((p) => { p.style.display = p.dataset.kind === 'date' ? 'block' : 'none'; });
            };
            const status = body.querySelector('.appex-disparo-status');
            const cancelBtn = body.querySelector('.appex-disparo-cancel');
            const pauseBtn = body.querySelector('.appex-disparo-pause');
            const sendBtn = body.querySelector('.appex-disparo-send');
            sendBtn.addEventListener('click', async () => {
                // Desliga o botão JÁ NO CLIQUE (antes de qualquer await) — clique duplo rápido
                // disparava duas campanhas em paralelo com a mesma lista, duplicando o envio
                // pra cada contato e furando o limite diário configurado.
                if (sendBtn.disabled) return;
                sendBtn.disabled = true;
                try {
                    const { numbers, numbersStr, message, file, intervalSeconds, dailyLimit, cancelIfReplied, messages } = await getFields();
                    if (!numbersStr || (!message && !file)) { status.textContent = 'Preencha os números e a mensagem (ou anexe um arquivo).'; return; }
                    // Rede de segurança: confirma antes de uma lista grande — depois de tudo que
                    // já aconteceu de disparo em massa saindo errado, vale mais um clique a mais
                    // do que mandar sem querer pra gente demais.
                    if (numbers.length >= 20 && !(await appexConfirm(`Confirma: enviar pra ${numbers.length} número(s)/grupo(s)?`, 'Confirmar disparo'))) {
                        status.textContent = 'Disparo cancelado antes de começar.';
                        return;
                    }
                    // Grava no relatório igual uma campanha agendada, só que já nasce "enviada" —
                    // senão um disparo imediato ("Enviar agora") nunca aparecia no histórico, só
                    // os agendados apareciam.
                    const campaignId = 'camp_' + Date.now();
                    const createdAt = Date.now();
                    const campaigns = await getCampaigns();
                    campaigns.push({ id: campaignId, numbers, message, file, messages, intervalSeconds, dailyLimit, cancelIfReplied, createdAt, sendAt: createdAt, status: 'sent' });
                    await setLocal({ appex_campaigns: campaigns });
                    renderCampaignList(body.querySelector('.appex-disparo-campaign-list'));

                    relayToContent({ type: 'appex_run_campaign', numbers, message, file, messages, intervalSeconds, dailyLimit, cancelIfReplied, createdAt, campaignId });
                    status.textContent = 'Disparo iniciado. Acompanhe no WhatsApp.';
                    cancelBtn.style.display = '';
                    pauseBtn.style.display = '';
                    pauseBtn.textContent = 'Pausar';
                    pauseBtn.dataset.paused = '0';
                    // Limpa o formulário igual já fazia no "Agendar" — sem isso, números,
                    // mensagem, anexo e mensagens em sequência continuavam preenchidos depois
                    // do "Enviar agora", um convite a clicar de novo sem querer e disparar a
                    // MESMA campanha duas vezes pros mesmos números.
                    resetForm();
                } finally {
                    sendBtn.disabled = false;
                }
            });
            // Pra nunca mais precisar fechar a aba inteira se o disparo precisar parar no
            // meio — manda um aviso pro content.js, que para ANTES do próximo número (não
            // interrompe um envio que já está em andamento, só não começa o próximo).
            cancelBtn.addEventListener('click', () => {
                relayToContent({ type: 'appex_cancel_campaign' });
                status.textContent = 'Cancelando depois do envio atual...';
                status.dataset.appexLiveMsg = '2'; // trava o aviso automático até o cancelamento pegar de verdade
                cancelBtn.style.display = 'none';
                pauseBtn.style.display = 'none';
            });
            // Pausar segura ANTES do próximo número (nunca larga um envio no meio) e deixa
            // retomar depois de onde parou — diferente de Cancelar, que encerra a campanha
            // de vez. O próprio botão troca de texto/ação conforme o estado.
            pauseBtn.addEventListener('click', () => {
                const isPaused = pauseBtn.dataset.paused === '1';
                relayToContent({ type: isPaused ? 'appex_resume_campaign' : 'appex_pause_campaign' });
                pauseBtn.dataset.paused = isPaused ? '0' : '1';
                pauseBtn.textContent = isPaused ? 'Pausar' : 'Retomar';
                status.textContent = isPaused ? 'Retomando...' : 'Pausando depois do envio atual...';
                status.dataset.appexLiveMsg = '2'; // mesma trava do Cancelar — não deixa o aviso automático sobrescrever isso
            });

            body.querySelector('.appex-disparo-schedule').addEventListener('click', async () => {
                const { numbers, numbersStr, message, file, intervalSeconds, dailyLimit, cancelIfReplied, messages } = await getFields();
                if (!numbersStr || (!message && !file)) { status.textContent = 'Preencha os números e a mensagem (ou anexe um arquivo).'; return; }
                const kind = scheduleKindSel.value;
                const repeat = body.querySelector('.appex-disparo-repeat').checked;
                let schedule;
                if (kind === 'date') {
                    const dateStr = body.querySelector('.appex-disparo-date').value;
                    const timeStr = body.querySelector('.appex-disparo-time').value;
                    if (!dateStr || !timeStr) { status.textContent = 'Escolha data e horário.'; return; }
                    schedule = { kind, date: dateStr, time: timeStr, repeat };
                } else if (kind === 'in') {
                    const inMinutes = parseInt(body.querySelector('.appex-disparo-in-minutes').value, 10) || 0;
                    if (inMinutes < 1) { status.textContent = 'Escolha daqui a quantos minutos.'; return; }
                    schedule = { kind, inMinutes, repeat };
                } else if (kind === 'weekday') {
                    const weekdays = Array.from(body.querySelectorAll('.appex-disparo-weekday:checked')).map((c) => parseInt(c.value, 10));
                    const time = body.querySelector('.appex-disparo-weekday-time').value;
                    if (!weekdays.length || !time) { status.textContent = 'Marque pelo menos um dia da semana e o horário.'; return; }
                    schedule = { kind, weekdays, time, repeat: true }; // recorrente por natureza — "todo dia X" sempre repete
                } else if (kind === 'monthday') {
                    const monthDay = parseInt(body.querySelector('.appex-disparo-monthday').value, 10) || 0;
                    const time = body.querySelector('.appex-disparo-monthday-time').value;
                    if (!monthDay || monthDay < 1 || monthDay > 31 || !time) { status.textContent = 'Escolha o dia do mês e o horário.'; return; }
                    schedule = { kind, monthDay, time, repeat: true };
                }
                const sendAt = computeNextSendAt(schedule, null);
                if (!sendAt || sendAt <= Date.now()) { status.textContent = 'Escolha um horário no futuro.'; return; }
                const campaigns = await getCampaigns();
                campaigns.push({ id: 'camp_' + Date.now(), numbers, message, file, messages, intervalSeconds, dailyLimit, cancelIfReplied, createdAt: Date.now(), schedule, sendAt, status: 'pending' });
                await setLocal({ appex_campaigns: campaigns });
                status.textContent = 'Campanha agendada para ' + new Date(sendAt).toLocaleString('pt-BR') + (schedule.repeat ? ' (repete sozinha).' : '.');
                resetForm();
                renderCampaignList(body.querySelector('.appex-disparo-campaign-list'));
            });
        }

        // Reflete o estado de verdade a cada scan (não só quando a aba é aberta pela
        // primeira vez) — sem isso, uma campanha que termina sozinha enquanto a aba já
        // estava aberta deixava o aviso "tem um disparo em andamento" e o botão Cancelar
        // pendurados pra sempre na tela, mesmo depois de já ter acabado de verdade.
        const liveStatus = body.querySelector('.appex-disparo-status');
        const liveCancelBtn = body.querySelector('.appex-disparo-cancel');
        const livePauseBtn = body.querySelector('.appex-disparo-pause');
        if (currentRunningCampaignId) {
            // "2" = acabou de clicar em Cancelar/Pausar/Retomar, esperando pegar de verdade
            // (só no próximo número da campanha) — não reaparece o botão nem troca a
            // mensagem de volta pra "em andamento" nesse meio-tempo.
            if (liveStatus.dataset.appexLiveMsg !== '2') {
                liveCancelBtn.style.display = '';
                livePauseBtn.style.display = '';
                // Sincroniza o texto do botão com o estado de verdade (disparoPauseRequested
                // é a mesma variável que o loop do Disparo lê — mesmo escopo, sem precisar de
                // mensagem nenhuma pra consultar) — importante pra quando a aba é reaberta
                // ou trocada enquanto já estava pausada de antes.
                livePauseBtn.dataset.paused = disparoPauseRequested ? '1' : '0';
                livePauseBtn.textContent = disparoPauseRequested ? 'Retomar' : 'Pausar';
                if (liveStatus.dataset.appexLiveMsg !== '0') {
                    liveStatus.textContent = disparoPauseRequested
                        ? 'Disparo pausado — clique em "Retomar" quando quiser continuar.'
                        : 'Disparo em andamento — acompanhe no WhatsApp ou cancele abaixo.';
                    liveStatus.dataset.appexLiveMsg = '1';
                }
            }
        } else {
            liveCancelBtn.style.display = 'none';
            livePauseBtn.style.display = 'none';
            // Só limpa o texto se foi ESSE aviso automático (ou o de cancelamento) que
            // escreveu ali — nunca apaga um resultado de verdade (tipo "3 enviada(s) com
            // sucesso") que a campanha tenha acabado de deixar escrito.
            if (liveStatus.dataset.appexLiveMsg === '1' || liveStatus.dataset.appexLiveMsg === '2') {
                liveStatus.textContent = '';
            }
            liveStatus.dataset.appexLiveMsg = '0';
        }

        renderCampaignList(body.querySelector('.appex-disparo-campaign-list'));
    }

    // Barrinha de formatação: insere os caracteres literais (*negrito*, _itálico_, etc.) que
    // o próprio WhatsApp já formata sozinho ao exibir.
    const FORMAT_MARKS = [
        { icon: 'bold', mark: '*', title: 'Negrito' },
        { icon: 'italic', mark: '_', title: 'Itálico' },
        { icon: 'strike', mark: '~', title: 'Riscado' },
        { icon: 'code', mark: '```', title: 'Monoespaçado' }
    ];
    const EMOJI_SET = ['😀','😊','😉','😍','🙏','👍','👏','🙌','🎉','✅','❌','⏰','📅','💬','📌','🔥','💰','📦','📍','📞','✨','❤️','🤝','😅'];
    function attachFormatToolbar(textarea) {
        if (!textarea) return null;
        if (textarea.dataset.appexFmt) return textarea._appexFmtBar || null;
        textarea.dataset.appexFmt = '1';
        const bar = document.createElement('div');
        bar.className = 'appex-fmt-toolbar';
        textarea._appexFmtBar = bar;
        FORMAT_MARKS.forEach(({ icon, mark, title }) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'appex-fmt-btn';
            btn.title = title;
            btn.innerHTML = ICONS[icon];
            btn.addEventListener('click', () => {
                const start = textarea.selectionStart;
                const end = textarea.selectionEnd;
                const value = textarea.value;
                const selected = value.slice(start, end) || title;
                textarea.value = value.slice(0, start) + mark + selected + mark + value.slice(end);
                textarea.focus();
                textarea.setSelectionRange(start + mark.length, start + mark.length + selected.length);
                textarea.dispatchEvent(new Event('input', { bubbles: true }));
            });
            bar.appendChild(btn);
        });

        // Emoji: insere no cursor, sem embrulhar nada (diferente dos botões de formatação).
        const emojiBtn = document.createElement('button');
        emojiBtn.type = 'button';
        emojiBtn.className = 'appex-fmt-btn appex-fmt-emoji-btn';
        emojiBtn.title = 'Emoji';
        emojiBtn.innerHTML = ICONS.smile;
        const emojiPanel = document.createElement('div');
        emojiPanel.className = 'appex-fmt-emoji-panel';
        emojiPanel.style.display = 'none';
        EMOJI_SET.forEach((emoji) => {
            const em = document.createElement('button');
            em.type = 'button';
            em.className = 'appex-fmt-emoji-opt';
            em.textContent = emoji;
            em.addEventListener('click', () => {
                const start = textarea.selectionStart;
                const end = textarea.selectionEnd;
                const value = textarea.value;
                textarea.value = value.slice(0, start) + emoji + value.slice(end);
                textarea.focus();
                textarea.setSelectionRange(start + emoji.length, start + emoji.length);
                textarea.dispatchEvent(new Event('input', { bubbles: true }));
                emojiPanel.style.display = 'none';
            });
            emojiPanel.appendChild(em);
        });
        emojiBtn.addEventListener('click', () => {
            emojiPanel.style.display = emojiPanel.style.display === 'none' ? 'grid' : 'none';
        });
        bar.appendChild(emojiBtn);

        // Divisor visual + grupo à parte pra onde os ícones de função (anexo, intervalo,
        // calendário...) entram depois — sem isso tudo ficava misturado numa fileira só,
        // sem separar "formatar texto" de "funções da campanha".
        const divider = document.createElement('span');
        divider.className = 'appex-fmt-divider';
        bar.appendChild(divider);
        const extras = document.createElement('div');
        extras.className = 'appex-fmt-toolbar-extras';
        bar.appendChild(extras);
        bar._appexExtras = extras;

        textarea.insertAdjacentElement('beforebegin', bar);
        bar.insertAdjacentElement('afterend', emojiPanel);
        return bar;
    }

    // ---------- Ícones de função colados no campo de mensagem (anexo, intervalo, dias/horário) ----------
    //
    // Em vez de cada função (documento, intervalo entre disparos, dias+horário do disparo)
    // ocupar uma linha própria com label, aqui elas viram ícones pequenos colados embaixo do
    // textarea — mesma lógica da barra de formatação (attachFormatToolbar), só que cada ícone
    // abre um popover minúsculo com o campo real, e mostra o valor atual ao lado quando tem um.

    function closeOtherComposerPopovers(except) {
        document.querySelectorAll('.appex-composer-popover').forEach((p) => {
            if (p !== except) p.style.display = 'none';
        });
    }


    // Abre o popover como um menu suspenso de verdade: sai do fluxo normal da aba (vai pra
    // dentro do <body> da página, position:fixed) e as coordenadas são calculadas a partir
    // do ícone que foi clicado — em vez de nascer dentro da aba e empurrar o resto do
    // formulário pra baixo cada vez que abre, que era a reclamação ("quebra a dinâmica").
    // Guarda data-appex-floating pra "switchOverlayTab"/"toggleOverlayPanel" saberem quais
    // elementos soltos no <body> têm que ser removidos quando a aba troca ou o painel fecha
    // — senão ficava popover órfão sobrando, de uma aba que nem existe mais na tela.
    // Fica no lugar de sempre na árvore do formulário (nunca sai de dentro de
    // `.appex-overlay-body` — outras partes do código leem os campos aqui dentro via
    // `body.querySelector(...)`, e mudar isso de pasta quebraria essas leituras) — só a
    // POSIÇÃO NA TELA que vira `position:fixed`, calculada a partir do ícone clicado, pra
    // flutuar por cima do resto em vez de empurrar o que vem depois pra baixo. Nenhum
    // ancestral daqui usa `transform`, então o `fixed` escapa da rolagem/corte do painel
    // igual um popover normal escaparia.
    function showComposerPopover(btn, pop) {
        closeOtherComposerPopovers(pop);
        const btnRect = btn.getBoundingClientRect();
        const width = 260;
        let left = Math.min(btnRect.left, window.innerWidth - width - 8);
        left = Math.max(8, left);
        pop.style.width = width + 'px';
        pop.style.left = left + 'px';
        pop.style.top = (btnRect.bottom + 4) + 'px';
        pop.style.display = 'block';
        // Mede depois de aparecer (precisa estar visível pra ter altura de verdade) — se
        // não cabe embaixo do ícone, abre pra cima dele em vez de vazar pra fora da tela.
        if (pop.getBoundingClientRect().bottom > window.innerHeight - 8) {
            pop.style.top = Math.max(8, btnRect.top - pop.offsetHeight - 4) + 'px';
        }
    }

    function toggleComposerPopover(btn, pop) {
        const isOpen = pop.style.display === 'block';
        if (isOpen) { closeOtherComposerPopovers(null); return; }
        showComposerPopover(btn, pop);
    }

    // Clicar fora de qualquer popover aberto (e fora do próprio ícone que abre um) fecha
    // tudo — padrão de menu suspenso normal, em vez de só fechar trocando de aba.
    document.addEventListener('click', (e) => {
        if (e.target.closest('.appex-composer-popover') || e.target.closest('.appex-composer-icon-btn')) return;
        closeOtherComposerPopovers(null);
    }, true);

    function addComposerIconButton(bar, icon, title) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'appex-fmt-btn appex-composer-icon-btn';
        btn.title = title;
        btn.innerHTML = icon;
        const value = document.createElement('span');
        value.className = 'appex-composer-icon-value';
        const group = (bar && bar._appexExtras) || bar;
        group.appendChild(btn);
        group.appendChild(value);
        return { btn, value };
    }

    // Intervalo/segundos (ex: intervalo entre disparos, segundos pra enviar sozinho): o
    // <input type="number"> real fica escondido; o popover tem o mesmo campo, só que compacto.
    function attachDelayComposerIcon(bar, delayInput, { title, label, suffix, icon }) {
        delayInput.style.display = 'none';
        delayInput.placeholder = label || 'Segundos';
        const { btn, value } = addComposerIconButton(bar, icon || ICONS.clock, title || 'Intervalo/segundos');
        const pop = document.createElement('div');
        pop.className = 'appex-composer-popover appex-composer-popover-tight';
        pop.style.display = 'none';
        pop.appendChild(delayInput);
        bar.insertAdjacentElement('afterend', pop);

        function refresh() {
            const n = parseInt(delayInput.value, 10) || 0;
            btn.classList.toggle('has-value', n > 0);
            value.textContent = n > 0 ? n + (suffix || 's') : '';
        }
        delayInput.addEventListener('input', refresh);
        btn.addEventListener('click', () => {
            const wasOpen = pop.style.display === 'block';
            toggleComposerPopover(btn, pop);
            if (!wasOpen) delayInput.focus();
        });
        refresh();
        return { refresh };
    }

    // Pasta das tags: só organiza a lista visualmente (não mexe em disparo/regra). Um ícone
    // só, com popover pra escolher uma pasta já existente, criar uma nova na hora, ou tirar
    // a tag de pasta nenhuma — sem campo nenhum solto na tela.
    function attachFolderPickerIcon(bar, { title, getSelected, onSelect }) {
        const { btn, value } = addComposerIconButton(bar, ICONS.folder, title || 'Pasta');
        const pop = document.createElement('div');
        pop.className = 'appex-composer-popover';
        pop.style.display = 'none';
        bar.insertAdjacentElement('afterend', pop);

        async function refreshBadge() {
            const { appex_tag_folders } = await getLocal(['appex_tag_folders']);
            const folders = appex_tag_folders || [];
            const selected = folders.find((f) => f.id === getSelected());
            value.textContent = selected ? selected.name.slice(0, 12) : '';
            btn.classList.toggle('has-value', !!selected);
            return folders;
        }

        async function renderPop(promptMessage) {
            const folders = await refreshBadge();
            const selectedId = getSelected();
            pop.innerHTML = '';
            if (promptMessage) {
                const msg = document.createElement('div');
                msg.className = 'appex-hint';
                msg.style.marginBottom = '6px';
                msg.textContent = promptMessage;
                pop.appendChild(msg);
            }
            const noneOpt = document.createElement('div');
            noneOpt.className = 'appex-folder-opt' + (!selectedId ? ' selected' : '');
            noneOpt.textContent = 'Sem pasta';
            noneOpt.addEventListener('click', async () => { onSelect(null); await refreshBadge(); renderPop(); });
            pop.appendChild(noneOpt);
            folders.forEach((f) => {
                const opt = document.createElement('div');
                opt.className = 'appex-folder-opt' + (selectedId === f.id ? ' selected' : '');
                const label = document.createElement('span');
                label.className = 'grow';
                label.textContent = f.name;
                const del = document.createElement('span');
                del.className = 'appex-tagmgr-icon-btn';
                del.title = 'Excluir pasta';
                del.innerHTML = ICONS.trash;
                opt.appendChild(label);
                opt.appendChild(del);
                label.addEventListener('click', async () => { onSelect(f.id); await refreshBadge(); renderPop(); });
                del.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    const remaining = folders.filter((x) => x.id !== f.id);
                    await setLocal({ appex_tag_folders: remaining });
                    await queueTagsOp(async () => {
                        const allTags = (await getLocal(['appex_tags'])).appex_tags || [];
                        let changed = false;
                        allTags.forEach((t) => { if (t.folderId === f.id) { delete t.folderId; changed = true; } });
                        if (changed) await setLocal({ appex_tags: allTags });
                    });
                    if (getSelected() === f.id) onSelect(null);
                    await refreshBadge();
                    renderPop();
                });
                pop.appendChild(opt);
            });
            const newRow = document.createElement('div');
            newRow.className = 'appex-folder-new-row';
            const newInput = document.createElement('input');
            newInput.type = 'text';
            newInput.placeholder = 'Nova pasta';
            newInput.className = 'appex-input';
            const newBtn = document.createElement('button');
            newBtn.type = 'button';
            newBtn.className = 'appex-btn appex-btn-ghost';
            newBtn.textContent = '+';
            newRow.appendChild(newInput);
            newRow.appendChild(newBtn);
            newBtn.addEventListener('click', async () => {
                const fname = newInput.value.trim();
                if (!fname) return;
                const id = 'folder_' + Date.now();
                const list = (await getLocal(['appex_tag_folders'])).appex_tag_folders || [];
                list.push({ id, name: fname });
                await setLocal({ appex_tag_folders: list });
                onSelect(id);
                await refreshBadge();
                renderPop();
            });
            pop.appendChild(newRow);
        }

        async function open(promptMessage) {
            await renderPop(promptMessage);
            showComposerPopover(btn, pop);
        }
        btn.addEventListener('click', () => {
            const isOpen = pop.style.display === 'block';
            if (isOpen) { closeOtherComposerPopovers(null); return; }
            open();
        });
        refreshBadge();
        return { refresh: refreshBadge, open };
    }

    // Insere um texto fixo (ex: {{nome}}) direto no cursor, igual o emoji — sem popup, sem
    // explicação: clicou, já entrou no campo, prático e direto.
    function attachInsertTextIcon(bar, textarea, { icon, title, insertText }) {
        const { btn } = addComposerIconButton(bar, icon, title);
        btn.addEventListener('click', () => {
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const value = textarea.value;
            textarea.value = value.slice(0, start) + insertText + value.slice(end);
            textarea.focus();
            textarea.setSelectionRange(start + insertText.length, start + insertText.length);
            textarea.dispatchEvent(new Event('input', { bubbles: true }));
        });
        return { btn };
    }

    // ---------- Modal próprio (substitui alert/confirm/prompt nativos do navegador) ----------
    //
    // O alert/confirm/prompt do Chrome quebra a identidade visual (sai da cara do Apexx e
    // do WhatsApp) — este modal fica dentro da própria extensão, com a marca, e sempre
    // devolve uma Promise (await appexAlert(...) / await appexConfirm(...) / await appexPrompt(...)).

    function appexDialog({ title, message, fields, confirmLabel, cancelLabel, danger }) {
        return new Promise((resolve) => {
            const old = document.getElementById('appex-modal-overlay');
            if (old) old.remove();
            const overlay = document.createElement('div');
            overlay.id = 'appex-modal-overlay';
            overlay.className = 'appex-modal-overlay';
            const box = document.createElement('div');
            box.className = 'appex-modal';
            box.innerHTML = `
                <div class="appex-modal-header">
                    <img src="${chrome.runtime.getURL('logo/apexx_small_white.png')}" width="18" height="18"/>
                    <span>${escapeHtml(title || 'Apexx')}</span>
                </div>
                <div class="appex-modal-body">
                    ${message ? `<div class="appex-modal-message">${escapeHtml(message)}</div>` : ''}
                    <div class="appex-modal-fields"></div>
                </div>
                <div class="appex-modal-actions">
                    ${cancelLabel !== null ? `<button type="button" class="appex-btn appex-btn-ghost appex-modal-cancel">${escapeHtml(cancelLabel || 'Cancelar')}</button>` : ''}
                    <button type="button" class="appex-btn ${danger ? 'appex-btn-danger' : 'appex-btn-primary'} appex-modal-confirm">${escapeHtml(confirmLabel || 'OK')}</button>
                </div>`;
            const fieldsWrap = box.querySelector('.appex-modal-fields');
            const fieldEls = (fields || []).map((f) => {
                const row = document.createElement('div');
                row.className = 'appex-modal-field';
                const label = document.createElement('label');
                label.className = 'appex-label';
                label.textContent = f.label;
                const input = f.type === 'textarea' ? document.createElement('textarea') : document.createElement('input');
                if (f.type !== 'textarea') input.type = f.type || 'text';
                input.className = f.type === 'textarea' ? 'appex-textarea appex-textarea-small' : 'appex-input';
                if (f.placeholder) input.placeholder = f.placeholder;
                if (f.value) input.value = f.value;
                row.appendChild(label);
                row.appendChild(input);
                fieldsWrap.appendChild(row);
                return { key: f.key, input };
            });
            overlay.appendChild(box);
            document.body.appendChild(overlay);
            if (fieldEls[0]) fieldEls[0].input.focus();

            function close(result) {
                overlay.remove();
                resolve(result);
            }
            box.querySelector('.appex-modal-confirm').addEventListener('click', () => {
                if (fields && fields.length) {
                    const out = {};
                    fieldEls.forEach(({ key, input }) => (out[key] = input.value.trim()));
                    close(out);
                } else {
                    close(true);
                }
            });
            const cancelBtn = box.querySelector('.appex-modal-cancel');
            if (cancelBtn) cancelBtn.addEventListener('click', () => close(fields && fields.length ? null : false));
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) close(fields && fields.length ? null : false);
            });
        });
    }

    function appexAlert(message, title) {
        return appexDialog({ title, message, cancelLabel: null });
    }

    function appexConfirm(message, title) {
        return appexDialog({ title, message, confirmLabel: 'Confirmar' });
    }

    function appexPrompt(title, fields) {
        return appexDialog({ title, fields, confirmLabel: 'Salvar' });
    }

    // Calendário mensal simples, desenhado direto no painel (sem depender do seletor
    // nativo do navegador, que fica escondido atrás de um ícone pequeno).
    function renderMiniCalendar(gridEl, labelEl, year, month, selectedStr, onPick) {
        labelEl.textContent = new Date(year, month, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
        gridEl.innerHTML = '';
        ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].forEach((d) => {
            const h = document.createElement('div');
            h.className = 'appex-mini-cal-dow';
            h.textContent = d;
            gridEl.appendChild(h);
        });
        const startOffset = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        for (let i = 0; i < startOffset; i++) gridEl.appendChild(document.createElement('div'));
        const todayStr = new Date().toISOString().slice(0, 10);
        for (let d = 1; d <= daysInMonth; d++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'appex-mini-cal-day';
            if (dateStr === selectedStr) btn.classList.add('selected');
            if (dateStr === todayStr) btn.classList.add('today');
            if (dateStr < todayStr) btn.disabled = true;
            btn.textContent = String(d);
            btn.addEventListener('click', () => onPick(dateStr));
            gridEl.appendChild(btn);
        }
    }

    async function renderCampaignList(container) {
        if (!container) return;
        const campaigns = (await getCampaigns()).sort((a, b) => a.sendAt - b.sendAt);
        // Inclui o progresso no "sig" pra lista atualizar sozinha enquanto uma campanha
        // está rodando (status já vira "sent" assim que o disparo COMEÇA, não quando
        // termina — sem o progresso aqui, a barra ficaria parada até a próxima mudança real).
        const sig = JSON.stringify(campaigns.map((c) => [c.id, c.status, c.progress && c.progress.percent, (campaignResultsById[c.id] || []).length]));
        if (container.dataset.sig === sig) return;
        container.dataset.sig = sig;
        // Os relógios de contagem regressiva (abaixo) rodam soltos em `setInterval` próprio,
        // por linha — sem isso, redesenhar a lista (o progresso muda várias vezes antes do
        // próximo disparo) deixava os relógios da versão antiga rodando escrevendo em
        // elementos já fora do DOM, até cada um expirar sozinho.
        (container._appexCampaignTimers || []).forEach(clearInterval);
        container._appexCampaignTimers = [];
        container.innerHTML = '';
        if (!campaigns.length) return;
        // Mostra "N hoje" direto na campanha que está rodando AGORA, em vez de um texto solto
        // lá em cima — é ali, do lado da barra de progresso, que esse número faz sentido.
        const dailyCount = await getDailySentCount();
        campaigns.forEach((c) => {
            const row = document.createElement('div');
            row.className = 'appex-campaign-row';
            const statusClass = c.status === 'sent' ? 'is-sent' : c.status === 'failed' ? 'is-failed' : 'is-pending';
            const statusLabel = c.status === 'sent' ? 'enviada' : c.status === 'failed' ? 'falhou' : 'pendente';
            const p = c.progress;
            // Só mostra barra pra campanha já disparada (status "sent") — "pendente" ainda
            // nem começou a rodar, não tem progresso de verdade pra mostrar.
            const showCountdown = c.status === 'sent' && p && !p.done && p.nextSendAt;
            const countdownHtml = showCountdown
                ? `<div class="appex-campaign-countdown" data-next="${p.nextSendAt}" data-gap="${p.gapMs || 1}" title="Tempo até o próximo disparo">
                        <svg viewBox="0 0 36 36">
                            <circle class="appex-campaign-countdown-bg" cx="18" cy="18" r="15.5"></circle>
                            <circle class="appex-campaign-countdown-fg" cx="18" cy="18" r="15.5"></circle>
                        </svg>
                        <span class="appex-campaign-countdown-label"></span>
                   </div>`
                : '';
            const progressHtml = (c.status === 'sent' && p)
                ? `<div class="appex-campaign-progress-row">
                        ${countdownHtml}
                        <div class="appex-campaign-progress">
                            <div class="appex-campaign-progress-fill" style="width:${p.percent}%"></div>
                            <span class="appex-campaign-progress-label">${p.percent}% · ${p.sent + p.failed}/${p.total}${p.failed ? ` (${p.failed} falhou)` : ''}${!p.done ? ` · ${dailyCount} hoje` : ''}</span>
                        </div>
                   </div>`
                : '';
            // Lista de "o que deu certo e o que falhou", número por número — vem ANTES da
            // barra de progresso/círculo, igual pedido: primeiro o detalhe de cada envio,
            // depois o resumo. Guardada em memória por campanha (ver reportDisparoResult),
            // não mais pendurada na aba Disparo — por isso sobrevive trocar de aba.
            const results = campaignResultsById[c.id] || [];
            const resultsHtml = results.length
                ? `<details class="appex-collapsible appex-disparo-results-wrap"${openResultsCampaignIds.has(c.id) ? ' open' : ''}>
                        <summary>Ver lista de envios (<span class="appex-disparo-results-count">${results.length}</span>)</summary>
                        <div class="appex-disparo-results">${results.map((r) => `
                            <div class="appex-disparo-result-row ${r.ok ? 'is-ok' : 'is-fail'}">
                                <span class="appex-disparo-result-icon">${r.ok ? ICONS.check : ICONS.close}</span>
                                <span class="appex-disparo-result-target">${escapeHtml(r.targetValue)}</span>
                                ${r.reason ? `<span class="appex-disparo-result-reason" title="${escapeHtml(r.reason)}">${escapeHtml(r.reason)}</span>` : ''}
                            </div>`).join('')}</div>
                   </details>`
                : '';
            row.innerHTML = `
                <span class="appex-campaign-when">${escapeHtml(new Date(c.sendAt).toLocaleString('pt-BR'))}</span>
                <span class="appex-campaign-count">${escapeHtml(String(c.numbers.length))} número(s)</span>
                <span class="appex-campaign-file">${c.file ? escapeHtml(c.file.name) : 'sem anexo'}</span>
                <span class="appex-campaign-status ${statusClass}">${statusLabel}</span>
                <span class="appex-campaign-icon-btn" data-action="edit" title="Editar">${ICONS.edit}</span>
                <span class="appex-campaign-icon-btn" data-action="del" title="Excluir">${ICONS.trash}</span>
                ${resultsHtml}
                ${progressHtml}`;
            row.querySelector('[data-action="del"]').addEventListener('click', async () => {
                // Apagar a campanha enquanto ela está rodando tem que parar o disparo de
                // verdade, não só sumir da lista — reaproveita o mesmo cancelamento do botão
                // "Cancelar disparo" (já testado e confiável), pra ter um único jeito de
                // parar tudo, não um mecanismo separado por ação.
                if (c.id === currentRunningCampaignId) disparoCancelRequested = true;
                const remaining = (await getCampaigns()).filter((x) => x.id !== c.id);
                await setLocal({ appex_campaigns: remaining });
                renderCampaignList(container);
            });
            row.querySelector('[data-action="edit"]').addEventListener('click', async () => {
                const panel = document.getElementById('appex-overlay-panel');
                if (!panel) return;
                // "Editar" pode ser clicado de dentro da aba Relatório, que não tem mais os
                // campos do formulário (foram pra aba Disparo) — troca pra lá primeiro e só
                // então preenche, senão os campos abaixo nem existem na tela ainda.
                overlayActiveTab = 'disparo';
                panel.querySelectorAll('.appex-overlay-tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === 'disparo'));
                const body = panel.querySelector('.appex-overlay-body');
                body.innerHTML = '';
                await renderOverlayDisparoTab(body);
                body.querySelector('.appex-disparo-numbers').value = c.numbers.join(', ');
                body.querySelector('.appex-disparo-message').value = c.message || '';
                body.querySelector('.appex-disparo-message').dispatchEvent(new Event('input', { bubbles: true }));
                body.querySelector('.appex-disparo-interval').value = c.intervalSeconds || '';
                body.querySelector('.appex-disparo-interval').dispatchEvent(new Event('input', { bubbles: true }));
                const dt = new Date(c.sendAt);
                body.querySelector('.appex-disparo-time').value = dt.toTimeString().slice(0, 8);
                const dateHidden = body.querySelector('.appex-disparo-date');
                dateHidden.value = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
                dateHidden.dispatchEvent(new Event('change'));
                // Remove a antiga: ao clicar em "Agendar" de novo, ela vira uma nova entrada
                // com os dados atualizados — editar é refazer com os campos já preenchidos.
                const remaining = (await getCampaigns()).filter((x) => x.id !== c.id);
                await setLocal({ appex_campaigns: remaining });
                renderCampaignList(container);
                body.querySelector('.appex-disparo-numbers').scrollIntoView({ block: 'center' });
            });
            const resultsDetailsEl = row.querySelector('.appex-disparo-results-wrap');
            if (resultsDetailsEl) {
                resultsDetailsEl.addEventListener('toggle', () => {
                    if (resultsDetailsEl.open) openResultsCampaignIds.add(c.id);
                    else openResultsCampaignIds.delete(c.id);
                });
            }
            // "Pizza" de contagem regressiva até o próximo disparo — atualiza sozinha a
            // cada segundo, sem precisar esperar o próximo scan de 700ms (que só redesenha
            // quando o progresso de verdade muda, não a cada tique do relógio).
            const countdownEl = row.querySelector('.appex-campaign-countdown');
            if (countdownEl) {
                const nextSendAt = Number(countdownEl.dataset.next);
                const gapMsCountdown = Number(countdownEl.dataset.gap) || 1;
                const fg = countdownEl.querySelector('.appex-campaign-countdown-fg');
                const label = countdownEl.querySelector('.appex-campaign-countdown-label');
                const circumference = 2 * Math.PI * 15.5;
                fg.style.strokeDasharray = String(circumference);
                const tick = () => {
                    const remainingMs = Math.max(0, nextSendAt - Date.now());
                    const frac = Math.min(1, remainingMs / gapMsCountdown);
                    fg.style.strokeDashoffset = String(circumference * (1 - frac));
                    label.textContent = remainingMs > 0 ? Math.ceil(remainingMs / 1000) + 's' : '';
                    if (remainingMs <= 0) clearInterval(timer);
                };
                tick();
                const timer = setInterval(tick, 1000);
                container._appexCampaignTimers.push(timer);
            }
            container.appendChild(row);
        });
    }

    async function renderOverlayIaTab(body) {
        const settings = await getSettings();
        const name = getHeaderContactName();
        const chatKey = name ? normalizeKey(name) : null;
        const chat = chatKey ? (await getChats())[chatKey] || {} : null;

        // Mesmo padrão do Disparo: o formulário do Playbook (chave, personalidade, arquivos)
        // só é construído uma vez, senão a pessoa perde o que está digitando a cada atualização
        // automática (a aba troca de conversa o tempo todo). Só a parte que depende da
        // conversa aberta agora é que é atualizada toda vez.
        if (!body.querySelector('.appex-ia-global')) {
            body.innerHTML = `
                <div class="appex-switch-row appex-panel-ai-row">
                    <label class="appex-switch"><input type="checkbox" class="appex-ia-global"/><span class="appex-switch-slider"></span></label>
                    <span>Ativar Sexta-feira</span>
                </div>
                <div class="appex-panel-chat-name"></div>
                <div class="appex-switch-row appex-ia-force-row" style="display:none;">
                    <label class="appex-switch"><input type="checkbox" class="appex-ia-force"/><span class="appex-switch-slider"></span></label>
                    <span>Forçar Sexta-feira nesta conversa</span>
                </div>
                <div class="appex-ia-chat-only-row" style="display:none;">
                    <span class="appex-link-action appex-ia-clear-history">Limpar histórico da Sexta-feira nesta conversa</span>
                </div>
                <div class="appex-panel-section-title">Playbook da IA</div>
                <label class="appex-label" style="margin-top:0;">Como o agente fala</label>
                <textarea class="appex-textarea appex-textarea-small appex-cfg-personality" placeholder="Como o agente fala..."></textarea>

                <div class="appex-mini-group">
                    <div class="appex-mini-group-title">Chave de acesso</div>
                    <input type="password" class="appex-input appex-cfg-key" placeholder="Cole aqui..."/>
                    <div class="appex-hint" style="margin-top:4px;">Sem chave? <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Pegue grátis aqui</a>.</div>
                </div>

                <div class="appex-mini-group">
                    <div class="appex-mini-group-title">Modo</div>
                    <div class="appex-panel-row appex-panel-row-compact" style="gap:12px;">
                        <label><input type="radio" name="appex-cfg-mode" value="review"/> Revisar</label>
                        <label><input type="radio" name="appex-cfg-mode" value="auto"/> Automático</label>
                    </div>
                    <label class="appex-panel-row appex-panel-row-compact"><input type="checkbox" class="appex-cfg-unsaved"/> Só sem contato salvo</label>
                </div>

                <div class="appex-mini-group">
                    <div class="appex-mini-group-title">Velocidade de resposta</div>
                    <label class="appex-label" style="margin-top:0;">Tempo pra começar a responder (segundos)</label>
                    <input type="number" min="2" class="appex-input appex-cfg-response-delay" placeholder="7"/>
                    <label class="appex-label">Tempo digitando antes de enviar (segundos)</label>
                    <input type="number" min="0" class="appex-input appex-cfg-typing-delay" placeholder="5"/>
                    <div class="appex-hint" style="margin-top:4px;">Deixa mais devagar pra não parecer resposta instantânea de robô.</div>
                </div>

                <div class="appex-mini-group">
                    <div class="appex-mini-group-title">Arquivos do Playbook</div>
                    <input type="file" class="appex-input appex-cfg-files" multiple accept=".pdf,.txt,.md"/>
                    <div class="appex-cfg-file-list appex-hint"></div>
                </div>

                <button type="button" class="appex-btn appex-btn-primary appex-cfg-save" style="width:100%;margin-top:14px;">Salvar</button>
                <div class="appex-cfg-status appex-hint" style="margin-top:6px;"></div>`;

            body.querySelector('.appex-ia-global').addEventListener('change', async (e) => {
                const s = await getSettings();
                s.aiEnabledGlobal = e.target.checked;
                await setLocal({ appex_settings: s });
            });
            body.querySelector('.appex-ia-force').addEventListener('change', async (e) => {
                const curKey = body.querySelector('.appex-panel-chat-name').dataset.key;
                const curName = body.querySelector('.appex-panel-chat-name').dataset.name;
                if (curKey) await upsertChat(curKey, { aiEnabled: e.target.checked, name: curName });
            });
            // Pra limpar uma conversa de teste que ficou com histórico bagunçado (de antes
            // de uma correção, por exemplo) sem precisar mexer em nada manualmente.
            body.querySelector('.appex-ia-clear-history').addEventListener('click', async () => {
                const curKey = body.querySelector('.appex-panel-chat-name').dataset.key;
                const curName = body.querySelector('.appex-panel-chat-name').dataset.name;
                if (!curKey) return;
                if (!(await appexConfirm('Apagar o histórico que a IA guardou desta conversa?', 'Apagar histórico'))) return;
                // Limpa também o "já respondi essa" — senão a trava contra responder a
                // MESMA mensagem de novo ficava valendo mesmo com o histórico zerado.
                await upsertChat(curKey, { history: [], lastRepliedToText: null, name: curName });
                // Se essa conversa é a que está aberta na tela agora, tira a marca "já vi"
                // das bolhas — sem isso, a última mensagem do cliente continuava invisível
                // pro próximo escaneamento (já tinha sido vista antes de apagar), e a IA só
                // voltava a reagir quando o LEAD mandasse uma mensagem nova. Assim ela já
                // considera a conversa de novo na hora, sem precisar que ninguém escreva nada.
                if (normalizeKey(getHeaderContactName()) === curKey) {
                    getConversationPanel().querySelectorAll('[data-appex-seen]').forEach((el2) => el2.removeAttribute('data-appex-seen'));
                }
                const el = body.querySelector('.appex-ia-clear-history');
                const original = el.textContent;
                el.textContent = 'Histórico limpo.';
                setTimeout(() => { el.textContent = original; }, 2000);
            });

            body.querySelector('.appex-cfg-key').value = settings.geminiApiKey || '';
            body.querySelector(`input[name="appex-cfg-mode"][value="${settings.mode || 'review'}"]`).checked = true;
            body.querySelector('.appex-cfg-unsaved').checked = settings.aiOnlyUnsavedContacts !== false;
            body.querySelector('.appex-cfg-response-delay').value = settings.aiResponseDelaySeconds || 7;
            body.querySelector('.appex-cfg-typing-delay').value = settings.aiTypingDelaySeconds != null ? settings.aiTypingDelaySeconds : 5;
            body.querySelector('.appex-cfg-personality').value = (settings.playbook && settings.playbook.personality) || '';

            let files = (settings.playbook && settings.playbook.files) || [];
            const fileListEl = body.querySelector('.appex-cfg-file-list');
            // Cada arquivo tem seu próprio botão de lixeira, pra tirar só ele sem precisar
            // apagar todos e reenviar os que quer manter.
            const renderFiles = () => {
                fileListEl.innerHTML = '';
                files.forEach((f, i) => {
                    const row = document.createElement('div');
                    row.className = 'appex-panel-row appex-playbook-file-row';
                    row.innerHTML = `<span class="grow">${escapeHtml(f.name)}</span><span class="appex-tagmgr-icon-btn" data-action="del" title="Remover arquivo">${ICONS.trash}</span>`;
                    row.querySelector('[data-action="del"]').addEventListener('click', () => {
                        files.splice(i, 1);
                        renderFiles();
                        saveIaSettings(true);
                    });
                    fileListEl.appendChild(row);
                });
            };
            renderFiles();

            // Salva de verdade (chave, modo, filtro, personalidade) assim que a pessoa sai
            // do campo, e não só quando clica em "Salvar" — senão, se ela trocar de aba
            // antes de clicar no botão (pra criar uma tag, por exemplo), tudo que digitou
            // aqui se perde, porque a aba é remontada do zero vindo do storage.
            const saveIaSettings = async (silent) => {
                const s = await getSettings();
                s.geminiApiKey = body.querySelector('.appex-cfg-key').value.trim();
                s.mode = body.querySelector('input[name="appex-cfg-mode"]:checked').value;
                s.aiOnlyUnsavedContacts = body.querySelector('.appex-cfg-unsaved').checked;
                s.aiResponseDelaySeconds = Math.max(2, parseInt(body.querySelector('.appex-cfg-response-delay').value, 10) || 7);
                s.aiTypingDelaySeconds = Math.max(0, parseInt(body.querySelector('.appex-cfg-typing-delay').value, 10) || 0);
                s.playbook = { personality: body.querySelector('.appex-cfg-personality').value, files };
                await setLocal({ appex_settings: s });
                if (!silent) {
                    const status = body.querySelector('.appex-cfg-status');
                    status.textContent = 'Salvo.';
                    setTimeout(() => (status.textContent = ''), 2000);
                }
            };
            body.querySelector('.appex-cfg-key').addEventListener('blur', () => saveIaSettings(true));
            body.querySelectorAll('input[name="appex-cfg-mode"]').forEach((r) => r.addEventListener('change', () => saveIaSettings(true)));
            body.querySelector('.appex-cfg-unsaved').addEventListener('change', () => saveIaSettings(true));
            body.querySelector('.appex-cfg-response-delay').addEventListener('blur', () => saveIaSettings(true));
            body.querySelector('.appex-cfg-typing-delay').addEventListener('blur', () => saveIaSettings(true));
            body.querySelector('.appex-cfg-personality').addEventListener('blur', () => saveIaSettings(true));

            body.querySelector('.appex-cfg-files').addEventListener('change', async (e) => {
                for (const f of Array.from(e.target.files || [])) {
                    const dataBase64 = await fileToBase64Inline(f);
                    files.push({ name: f.name, mimeType: f.type || 'application/octet-stream', dataBase64 });
                }
                renderFiles();
                saveIaSettings(true);
            });

            body.querySelector('.appex-cfg-save').addEventListener('click', () => saveIaSettings(false));
        }

        body.querySelector('.appex-ia-global').checked = settings.aiEnabledGlobal === true;
        const nameEl = body.querySelector('.appex-panel-chat-name');
        nameEl.textContent = name || '';
        nameEl.dataset.key = chatKey || '';
        nameEl.dataset.name = name || '';
        const forceRow = body.querySelector('.appex-ia-force-row');
        const clearRow = body.querySelector('.appex-ia-chat-only-row');
        if (chatKey) {
            forceRow.style.display = '';
            forceRow.querySelector('input').checked = chat.aiEnabled === true;
            clearRow.style.display = '';
        } else {
            forceRow.style.display = 'none';
            clearRow.style.display = 'none';
        }
    }

    async function renderOverlayTagsTab(body) {
        // A parte de cima (tags desta conversa, followup ativo, nota) muda toda vez que troca
        // de conversa, então é reconstruída a cada atualização. O construtor de sequências lá
        // embaixo não depende da conversa aberta, então fica num bloco à parte, montado só uma
        // vez — senão a pessoa perde o que está digitando numa etapa nova a cada atualização.
        let dynamicEl = body.querySelector('.appex-tags-dynamic');
        if (!dynamicEl) {
            dynamicEl = document.createElement('div');
            dynamicEl.className = 'appex-tags-dynamic';
            body.appendChild(dynamicEl);
        }

        const name = getHeaderContactName();
        if (!name) {
            const sigEmpty = 'empty';
            if (dynamicEl.dataset.sig !== sigEmpty) {
                dynamicEl.dataset.sig = sigEmpty;
                dynamicEl.innerHTML = '';
            }
            ensureTagManager(body);
            return;
        }
        const chatKey = normalizeKey(name);
        const chats = await getChats();
        const chat = chats[chatKey] || { tags: [] };
        const { appex_tags } = await getLocal(['appex_tags']);
        const tags = appex_tags || [];

        // Sem isso, essa parte era destruída e remontada a cada 700ms mesmo sem nada
        // mudar — o que não só piscava na tela como apagava o que a pessoa estava
        // digitando na nota interna. Só remonta se a conversa ou as tags mudaram de
        // verdade.
        const sig = chatKey + '|' + tags.map((t) => t.id + t.color + t.name).join(',') + '|' + (chat.tags || []).join(',');
        if (dynamicEl.dataset.sig === sig) { ensureTagManager(body, { chatKey, chat, name }); return; }
        dynamicEl.dataset.sig = sig;
        dynamicEl.innerHTML = '';

        // O nome e a cor da tag só aparecem uma vez, lá em "Minhas tags" — aqui a gente só
        // passa quem é a conversa aberta, pra cada linha de lá ganhar um checkbox de marcar.
        ensureTagManager(body, { chatKey, chat, name });

        // Nota interna: só a equipe vê, nunca é enviada ao lead — fica salva junto da
        // conversa, tipo um "post-it" rápido (ex: "já pediu desconto 2x", "ligar depois das 18h").
        // Sempre visível, sem ícone pra abrir — é um campo de texto normal, não uma
        // configuração secundária que faça sentido esconder.
        const noteBox = document.createElement('div');
        noteBox.innerHTML = `
            <div class="appex-panel-section-title">Nota interna (só a equipe vê)</div>
            <textarea class="appex-textarea appex-textarea-small appex-note-field" placeholder="Ex: já pediu desconto, ligar depois das 18h..."></textarea>`;
        const noteField = noteBox.querySelector('.appex-note-field');
        noteField.value = chat.internalNote || '';
        let noteSaveTimer = null;
        noteField.addEventListener('input', () => {
            clearTimeout(noteSaveTimer);
            noteSaveTimer = setTimeout(() => upsertChat(chatKey, { internalNote: noteField.value, name }), 500);
        });
        dynamicEl.appendChild(noteBox);
    }

    // Lista de TODAS as tags já criadas, pra editar/excluir, e o campo de criar uma nova —
    // não depende de ter conversa aberta, então fica visível em qualquer situação. Monta
    // o campo de criar só uma vez (senão perde o que a pessoa está digitando); a lista em
    // si é atualizada toda vez porque mostra dados, não um campo que se digita.
    // Paleta fixa pra identificar tags de longe, igual outras ferramentas de atendimento
    // já fazem — não precisa ser só a cor da marca, é pra categorizar mesmo.
    const TAG_COLORS = ['#E3A83B', '#C4691F', '#C13F35', '#3B82C4', '#3BC47A', '#8B5CF6', '#6B6B70', '#2A2A2E'];

    function colorSwatchesHtml(selected) {
        return TAG_COLORS.map((c) => `<span class="appex-color-swatch${c === selected ? ' selected' : ''}" data-color="${c}" style="background:${c}"></span>`).join('');
    }

    function ensureTagManager(body, chatInfo) {
        let wrap = body.querySelector('.appex-tagmgr');
        const isNewWrap = !wrap;
        if (isNewWrap) {
            wrap = document.createElement('div');
            wrap.className = 'appex-tagmgr';
            wrap.innerHTML = `
                <div class="appex-panel-section-title">Tags</div>
                <div class="appex-mini-group">
                    <label class="appex-label" style="margin-top:0;">Nome da tag</label>
                    <input type="text" placeholder="Nome da tag" class="appex-input appex-tagmgr-input" autocomplete="off"/>
                    <div class="appex-color-swatches appex-tagmgr-colors">${colorSwatchesHtml(TAG_COLORS[0])}</div>
                </div>
                <div class="appex-mini-group">
                    <div class="appex-mini-group-title">Mensagem automática (opcional)</div>
                    <textarea class="appex-textarea appex-textarea-small appex-tagmgr-message" placeholder="Deixe em branco pra só marcar, sem enviar nada" autocomplete="off"></textarea>
                    <label class="appex-label">Dispara depois de quantos dias</label>
                    <input type="number" min="0" class="appex-input appex-tagmgr-days" placeholder="0" autocomplete="off"/>
                    <label class="appex-label">Horário do disparo</label>
                    <input type="time" class="appex-input appex-tagmgr-time" value="09:00" autocomplete="off"/>
                </div>
                <button class="appex-btn appex-btn-primary appex-tagmgr-add" style="width:100%;margin-top:4px;">Criar tag</button>
                <div class="appex-tagmgr-list"></div>`;
            body.appendChild(wrap);

            const tagmgrMessage = wrap.querySelector('.appex-tagmgr-message');
            const tagFmtBar = attachFormatToolbar(tagmgrMessage);
            let newTagFolderId = null;
            let folderDecided = false;
            let awaitingFolderChoice = false;
            const folderPicker = attachFolderPickerIcon(tagFmtBar, {
                title: 'Pasta (organização)',
                getSelected: () => newTagFolderId,
                onSelect: (id) => {
                    newTagFolderId = id;
                    folderDecided = true;
                    if (awaitingFolderChoice) {
                        awaitingFolderChoice = false;
                        wrap.querySelector('.appex-tagmgr-add').click();
                    }
                },
            });
            let newTagColor = TAG_COLORS[0];
            wrap.querySelectorAll('.appex-tagmgr-colors .appex-color-swatch').forEach((sw) => {
                sw.addEventListener('click', () => {
                    newTagColor = sw.dataset.color;
                    wrap.querySelectorAll('.appex-tagmgr-colors .appex-color-swatch').forEach((s) => s.classList.toggle('selected', s === sw));
                });
            });

            // Criar a tag já cria a primeira regra de disparo dela junto (nome + dias +
            // horário + mensagem tudo de uma vez) — dá pra adicionar mais etapas depois
            // lá embaixo, em "Sequências de followup por tag", mas a primeira já nasce pronta.
            wrap.querySelector('.appex-tagmgr-add').addEventListener('click', async () => {
                const input = wrap.querySelector('.appex-tagmgr-input');
                const name = input.value.trim();
                if (!name) return;
                // Antes de criar, pergunta em qual pasta salvar (ou criar uma nova ali mesmo) —
                // só pergunta uma vez por tag; depois de escolher, o próprio clique no botão
                // se repete sozinho e segue a criação normalmente.
                if (!folderDecided) {
                    awaitingFolderChoice = true;
                    await folderPicker.open('Em qual pasta salvar esta tag?');
                    return;
                }
                const delayDays = parseInt(wrap.querySelector('.appex-tagmgr-days').value, 10) || 0;
                const time = wrap.querySelector('.appex-tagmgr-time').value || '09:00';
                const message = wrap.querySelector('.appex-tagmgr-message').value.trim();

                const tagId = 'tag_' + Date.now();
                await queueTagsOp(async () => {
                    const allTags = (await getLocal(['appex_tags'])).appex_tags || [];
                    const newTag = { id: tagId, name, color: newTagColor };
                    if (newTagFolderId) newTag.folderId = newTagFolderId;
                    allTags.push(newTag);
                    await setLocal({ appex_tags: allTags });
                });

                if (message) {
                    // Fila igual queueTagsOp/queueChatsOp já usam — sem isso, duas ações quase
                    // simultâneas mexendo em sequências podiam ler o array antes de uma gravar,
                    // e a segunda gravação apagava a primeira em silêncio.
                    await queueSequencesOp(async () => {
                        const sequences = (await getLocal(['appex_sequences'])).appex_sequences || [];
                        sequences.push({
                            id: 'seq_' + Date.now(),
                            tagId,
                            enabled: true,
                            steps: [{ id: 'step_' + Date.now(), delayDays, time, message, file: null, useAI: false }],
                        });
                        await setLocal({ appex_sequences: sequences });
                    });
                }

                input.value = '';
                const daysEl = wrap.querySelector('.appex-tagmgr-days');
                const timeEl = wrap.querySelector('.appex-tagmgr-time');
                daysEl.value = '';
                timeEl.value = '09:00';
                daysEl.dispatchEvent(new Event('input', { bubbles: true }));
                wrap.querySelector('.appex-tagmgr-message').value = '';
                previewWrap.style.display = 'none';
                newTagFolderId = null;
                folderDecided = false;
                folderPicker.refresh();
                refreshTagManagerList(wrap, chatInfo);
            });
        }
        refreshTagManagerList(wrap, chatInfo);
    }

    async function refreshTagManagerList(wrap, chatInfo) {
        const listEl = wrap.querySelector('.appex-tagmgr-list');
        const { appex_tags, appex_sequences, appex_tag_folders } = await getLocal(['appex_tags', 'appex_sequences', 'appex_tag_folders']);
        const tags = appex_tags || [];
        const sequences = appex_sequences || [];
        const folders = appex_tag_folders || [];
        const chatSig = chatInfo ? chatInfo.chatKey + ':' + (chatInfo.chat.tags || []).join(',') : 'no-chat';
        const sig = JSON.stringify(tags) + '|' + JSON.stringify(sequences) + '|' + JSON.stringify(folders) + '|' + chatSig;
        if (listEl.dataset.sig === sig) return;
        listEl.dataset.sig = sig;
        listEl.innerHTML = tags.length ? '' : '<div class="appex-hint">Nenhuma tag criada ainda.</div>';

        function buildRow(t) {
            const seq = sequences.find((s) => s.tagId === t.id);
            const step = seq && seq.steps && seq.steps[0];
            const quando = step ? (step.delayDays ? `Dia ${step.delayDays}, ${step.time || '09:00'}` : `Mesmo dia, ${step.time || '09:00'}`) : 'Sem regra de disparo';
            const checked = chatInfo && (chatInfo.chat.tags || []).includes(t.id);

            const row = document.createElement('div');
            row.className = 'appex-tagmgr-row';
            row.innerHTML = `
                <div class="appex-tagmgr-row-main">
                    ${chatInfo ? `<input type="checkbox" class="appex-tagmgr-assign" ${checked ? 'checked' : ''} title="Marcar esta tag nesta conversa"/>` : ''}
                    <span class="appex-tagmgr-bar" style="background:${escapeHtml(t.color || '#E3A83B')}" title="Trocar cor" data-action="color"></span>
                    <span class="grow">
                        <div>${escapeHtml(t.name)}</div>
                        <div class="appex-tagmgr-rule-hint">${escapeHtml(quando)}${step ? ' · "' + escapeHtml(step.message.slice(0, 30)) + '"' : ''}</div>
                    </span>
                    <span class="appex-tagmgr-icon-btn" data-action="edit" title="Editar">${ICONS.edit}</span>
                    <span class="appex-tagmgr-icon-btn" data-action="del" title="Excluir">${ICONS.trash}</span>
                </div>
                <div class="appex-color-swatches appex-tagmgr-edit-colors" style="display:none;">${colorSwatchesHtml(t.color)}</div>
                <div class="appex-tagmgr-edit-rule" style="display:none;">
                    <input type="text" placeholder="Nome da tag" class="appex-input appex-tagmgr-edit-name" value="${escapeHtml(t.name)}" autocomplete="off"/>
                    <textarea class="appex-textarea appex-textarea-small appex-tagmgr-edit-message" placeholder="Mensagem do disparo (opcional)" autocomplete="off">${escapeHtml(step ? step.message : '')}</textarea>
                    <label class="appex-label">Dispara depois de quantos dias</label>
                    <input type="number" min="0" class="appex-input appex-tagmgr-edit-days" value="${step ? step.delayDays : 0}" autocomplete="off"/>
                    <label class="appex-label">Horário do disparo</label>
                    <input type="time" class="appex-input appex-tagmgr-edit-time" value="${step ? step.time : '09:00'}" autocomplete="off"/>
                    <button class="appex-btn appex-btn-primary appex-tagmgr-edit-save" style="width:100%;">Salvar</button>
                </div>`;
            if (chatInfo) {
                row.querySelector('.appex-tagmgr-assign').addEventListener('change', async (e) => {
                    const current = (await getChats())[chatInfo.chatKey] || { tags: [] };
                    const set = new Set(current.tags || []);
                    const patch = {};
                    if (e.target.checked) {
                        set.add(t.id);
                        patch.tagAppliedAt = Object.assign({}, current.tagAppliedAt, { [t.id]: Date.now() });
                    } else {
                        set.delete(t.id);
                    }
                    patch.tags = Array.from(set);
                    patch.name = chatInfo.name;
                    await upsertChat(chatInfo.chatKey, patch);
                    const bar = document.getElementById('appex-toolbar');
                    if (bar) renderToolbarTags(bar);
                });
            }
            row.querySelector('[data-action="color"]').addEventListener('click', () => {
                const colorsEl = row.querySelector('.appex-tagmgr-edit-colors');
                colorsEl.style.display = colorsEl.style.display === 'none' ? 'flex' : 'none';
            });
            row.querySelector('[data-action="edit"]').addEventListener('click', () => {
                const editEl = row.querySelector('.appex-tagmgr-edit-rule');
                editEl.style.display = editEl.style.display === 'none' ? 'block' : 'none';
            });
            const editFmtBar = attachFormatToolbar(row.querySelector('.appex-tagmgr-edit-message'));
            attachFolderPickerIcon(editFmtBar, {
                title: 'Pasta (organização)',
                getSelected: () => t.folderId || null,
                onSelect: async (folderId) => {
                    await queueTagsOp(async () => {
                        const allTags = (await getLocal(['appex_tags'])).appex_tags || [];
                        const found = allTags.find((x) => x.id === t.id);
                        if (found) { if (folderId) found.folderId = folderId; else delete found.folderId; }
                        await setLocal({ appex_tags: allTags });
                    });
                    listEl.dataset.sig = '';
                    refreshTagManagerList(wrap, chatInfo);
                },
            });
            row.querySelector('.appex-tagmgr-edit-save').addEventListener('click', async () => {
                const name = row.querySelector('.appex-tagmgr-edit-name').value.trim();
                const delayDays = parseInt(row.querySelector('.appex-tagmgr-edit-days').value, 10) || 0;
                const time = row.querySelector('.appex-tagmgr-edit-time').value || '09:00';
                const message = row.querySelector('.appex-tagmgr-edit-message').value.trim();
                if (!name) return;

                await queueTagsOp(async () => {
                    const allTags = (await getLocal(['appex_tags'])).appex_tags || [];
                    const found = allTags.find((x) => x.id === t.id);
                    if (found) found.name = name;
                    await setLocal({ appex_tags: allTags });
                });

                if (message) {
                    await queueSequencesOp(async () => {
                        const allSeq = (await getLocal(['appex_sequences'])).appex_sequences || [];
                        let s = allSeq.find((x) => x.tagId === t.id);
                        if (!s) { s = { id: 'seq_' + Date.now(), tagId: t.id, enabled: true, steps: [] }; allSeq.push(s); }
                        const existingStep = s.steps[0];
                        s.steps[0] = { id: existingStep ? existingStep.id : 'step_' + Date.now(), delayDays, time, message, file: existingStep ? existingStep.file : null, useAI: existingStep ? existingStep.useAI : false };
                        await setLocal({ appex_sequences: allSeq });
                    });
                }
                refreshTagManagerList(wrap, chatInfo);
            });
            row.querySelectorAll('.appex-tagmgr-edit-colors .appex-color-swatch').forEach((sw) => {
                sw.addEventListener('click', async () => {
                    await queueTagsOp(async () => {
                        const all = (await getLocal(['appex_tags'])).appex_tags || [];
                        const found = all.find((x) => x.id === t.id);
                        if (found) found.color = sw.dataset.color;
                        await setLocal({ appex_tags: all });
                    });
                    refreshTagManagerList(wrap, chatInfo);
                });
            });
            row.querySelector('[data-action="del"]').addEventListener('click', async () => {
                await queueTagsOp(async () => {
                    const all = (await getLocal(['appex_tags'])).appex_tags || [];
                    await setLocal({ appex_tags: all.filter((x) => x.id !== t.id) });
                });
                await queueSequencesOp(async () => {
                    const allSeq = (await getLocal(['appex_sequences'])).appex_sequences || [];
                    await setLocal({ appex_sequences: allSeq.filter((x) => x.tagId !== t.id) });
                });
                const chats = await getChats();
                for (const key of Object.keys(chats)) {
                    if ((chats[key].tags || []).includes(t.id)) {
                        await upsertChat(key, { tags: chats[key].tags.filter((id) => id !== t.id) });
                    }
                }
                refreshTagManagerList(wrap, chatInfo);
            });
            return row;
        }

        // Pastas só organizam a lista visualmente (não mexem em disparo/regra nenhuma) —
        // tag sem pasta aparece solta no topo, cada pasta vira uma seção que recolhe.
        const grouped = {};
        const ungrouped = [];
        tags.forEach((t) => {
            if (t.folderId && folders.some((f) => f.id === t.folderId)) {
                (grouped[t.folderId] = grouped[t.folderId] || []).push(t);
            } else {
                ungrouped.push(t);
            }
        });
        ungrouped.forEach((t) => listEl.appendChild(buildRow(t)));
        folders.forEach((f) => {
            const list = grouped[f.id];
            if (!list || !list.length) return;
            const details = document.createElement('details');
            details.className = 'appex-collapsible appex-tagmgr-folder';
            details.open = true;
            const summary = document.createElement('summary');
            summary.innerHTML = `${ICONS.folder} ${escapeHtml(f.name)} (${list.length})`;
            details.appendChild(summary);
            list.forEach((t) => details.appendChild(buildRow(t)));
            listEl.appendChild(details);
        });
    }


    async function renderOverlayRepliesTab(body) {
        const list = (await getLocal(['appex_quick_replies'])).appex_quick_replies || [];

        // O formulário de adicionar vem primeiro e fica fixo (não é reconstruído a cada
        // atualização automática) — senão a pessoa perde o que já digitou a cada 700ms
        // antes de conseguir clicar em "Adicionar". A lista vem depois, embaixo dele, e
        // essa sim é redesenhada do zero a cada chamada.
        if (!body.querySelector('.appex-qr-label')) {
            const addBlock = document.createElement('div');
            addBlock.className = 'appex-rule-form';
            addBlock.innerHTML = `
                <input type="text" placeholder="Nome do botão" class="appex-input appex-qr-label"/>
                <textarea placeholder="Mensagem..." class="appex-textarea appex-textarea-small appex-qr-message"></textarea>
                <input type="number" min="0" class="appex-qr-delay"/>
                <button class="appex-btn appex-btn-primary appex-qr-add">Adicionar</button>`;
            const qrMessage = addBlock.querySelector('.appex-qr-message');
            const qrFmtBar = attachFormatToolbar(qrMessage);
            const qrDelayIcon = attachDelayComposerIcon(qrFmtBar, addBlock.querySelector('.appex-qr-delay'), {
                title: 'Segundos pra enviar (0 = só insere)',
                label: 'Segundos pra enviar (0 = só insere)',
            });
            addBlock.querySelector('.appex-qr-add').addEventListener('click', async () => {
                const label = addBlock.querySelector('.appex-qr-label').value.trim();
                const message = addBlock.querySelector('.appex-qr-message').value.trim();
                const delaySeconds = parseInt(addBlock.querySelector('.appex-qr-delay').value, 10) || 0;
                if (!label || !message) return;
                const dup = await queueQuickRepliesOp(async () => {
                    const current = (await getLocal(['appex_quick_replies'])).appex_quick_replies || [];
                    if (current.some((r) => r.label.trim().toLowerCase() === label.trim().toLowerCase())) return true;
                    current.push({ id: 'qr_' + Date.now(), icon: '', label, message, delaySeconds });
                    await setLocal({ appex_quick_replies: current });
                    return false;
                });
                if (dup) {
                    await appexAlert('Já existe um botão chamado "' + label + '". Apague o antigo nas Respostas rápidas antes de criar outro, ou escolha outro nome.', 'Nome repetido');
                    return;
                }
                addBlock.querySelector('.appex-qr-label').value = '';
                addBlock.querySelector('.appex-qr-message').value = '';
                addBlock.querySelector('.appex-qr-delay').value = '';
                qrDelayIcon.refresh();
                renderOverlayRepliesTab(body);
                const bar = document.getElementById('appex-toolbar');
                if (bar) renderToolbarChips(bar);
            });
            body.appendChild(addBlock);
        }

        let listEl = body.querySelector('.appex-overlay-reply-list');
        if (!listEl) {
            listEl = document.createElement('div');
            listEl.className = 'appex-overlay-reply-list';
            body.appendChild(listEl);
        }
        // A varredura automática chama essa função a cada 700ms (pra barra acompanhar a
        // caixa de digitar sem atraso) — sem essa trava, isso destruía e recriava a lista
        // inteira a cada ciclo, fechando o "Editar" sozinho um instante depois de abrir.
        // Só remonta de verdade quando a lista de respostas mudou (criou/editou/apagou).
        const sig = list.map((r) => r.id + '|' + r.label + '|' + r.message + '|' + r.delaySeconds).join(',');
        if (listEl.dataset.sig === sig) return;
        listEl.dataset.sig = sig;
        listEl.innerHTML = '';
        list.forEach((r) => {
            const meta = [];
            if (r.file) meta.push('anexo');
            if (r.delaySeconds) meta.push(r.delaySeconds + 's automático');

            const row = document.createElement('div');
            row.className = 'appex-tagmgr-row';
            row.innerHTML = `
                <div class="appex-tagmgr-row-main">
                    <span class="grow">
                        <div>${escapeHtml(r.label)}</div>
                        ${meta.length ? `<div class="appex-tagmgr-rule-hint">${escapeHtml(meta.join(' · '))}</div>` : ''}
                    </span>
                    <span class="appex-tagmgr-icon-btn" data-action="edit" title="Editar">${ICONS.edit}</span>
                    <span class="appex-tagmgr-icon-btn" data-action="del" title="Excluir">${ICONS.trash}</span>
                </div>
                <div class="appex-tagmgr-edit-rule" style="display:none;">
                    <input type="text" placeholder="Nome do botão" class="appex-input appex-qr-edit-label" value="${escapeHtml(r.label)}"/>
                    <textarea placeholder="Mensagem..." class="appex-textarea appex-textarea-small appex-qr-edit-message">${escapeHtml(r.message || '')}</textarea>
                    <input type="number" min="0" class="appex-qr-edit-delay" value="${r.delaySeconds || 0}"/>
                    <button class="appex-btn appex-btn-primary appex-qr-edit-save" style="width:100%;">Salvar</button>
                </div>`;

            const editFmtBar = attachFormatToolbar(row.querySelector('.appex-qr-edit-message'));
            const editDelayIcon = attachDelayComposerIcon(editFmtBar, row.querySelector('.appex-qr-edit-delay'), {
                title: 'Segundos pra enviar (0 = só insere)',
                label: 'Segundos pra enviar (0 = só insere)',
            });
            row.querySelector('[data-action="edit"]').addEventListener('click', () => {
                const editEl = row.querySelector('.appex-tagmgr-edit-rule');
                const opening = editEl.style.display === 'none';
                editEl.style.display = opening ? 'block' : 'none';
                if (opening) editDelayIcon.refresh();
            });
            row.querySelector('.appex-qr-edit-save').addEventListener('click', async () => {
                const label = row.querySelector('.appex-qr-edit-label').value.trim();
                const message = row.querySelector('.appex-qr-edit-message').value.trim();
                const delaySeconds = parseInt(row.querySelector('.appex-qr-edit-delay').value, 10) || 0;
                if (!label || !message) return;
                const dup = await queueQuickRepliesOp(async () => {
                    const current = (await getLocal(['appex_quick_replies'])).appex_quick_replies || [];
                    if (current.some((x) => x.id !== r.id && x.label.trim().toLowerCase() === label.toLowerCase())) return true;
                    const found = current.find((x) => x.id === r.id);
                    if (found) { found.label = label; found.message = message; found.delaySeconds = delaySeconds; }
                    await setLocal({ appex_quick_replies: current });
                    return false;
                });
                if (dup) {
                    await appexAlert('Já existe um botão chamado "' + label + '". Escolha outro nome.', 'Nome repetido');
                    return;
                }
                renderOverlayRepliesTab(body);
                const bar = document.getElementById('appex-toolbar');
                if (bar) renderToolbarChips(bar);
            });
            row.querySelector('[data-action="del"]').addEventListener('click', async () => {
                await queueQuickRepliesOp(async () => {
                    const remaining = ((await getLocal(['appex_quick_replies'])).appex_quick_replies || []).filter((x) => x.id !== r.id);
                    await setLocal({ appex_quick_replies: remaining });
                });
                renderOverlayRepliesTab(body);
                const bar = document.getElementById('appex-toolbar');
                if (bar) renderToolbarChips(bar);
            });
            listEl.appendChild(row);
        });
    }

    // ---------- Chat list registry (lightweight) ----------

    async function scanChatList() {
        const rows = document.querySelectorAll('#pane-side div[role="row"]');
        if (!rows.length) return;
        const chats = await getChats();
        const { appex_tags } = await getLocal(['appex_tags']);
        const tagMap = {};
        (appex_tags || []).forEach((t) => (tagMap[t.id] = t));
        const newEntries = []; // só decide quem precisa ser criado — a gravação relê o storage fresco dentro da fila
        rows.forEach((row) => {
            const titleEl = row.querySelector('span[title]');
            if (!titleEl) return;
            const name = titleEl.getAttribute('title') || titleEl.innerText;
            if (!name) return;
            const chatKey = normalizeKey(name);
            if (!chats[chatKey]) newEntries.push({ chatKey, name });
            renderRowTagDots(row, titleEl, ((chats[chatKey] || {}).tags || []).map((id) => tagMap[id]).filter(Boolean));
        });
        if (newEntries.length) {
            // Passa pela MESMA fila do upsertChat/pushHistory (`queueChatsOp`) — gravar
            // `appex_chats` direto aqui (como antes) podia sobrescrever, por cima, uma tag ou
            // nota que acabou de ser salva em outra conversa enquanto esse scan (lista grande,
            // "forEach" demorado) ainda estava rodando. Relê o storage fresco na hora de
            // gravar, não a cópia antiga lida no início desta função.
            await queueChatsOp(async () => {
                const fresh = await getChats();
                let changed = false;
                for (const { chatKey, name } of newEntries) {
                    if (!fresh[chatKey]) { fresh[chatKey] = { name, tags: [], history: [] }; changed = true; }
                }
                if (changed) await setLocal({ appex_chats: fresh });
            });
        }
    }

    // Lê os nomes reais dos grupos clicando no próprio filtro "Grupos" do WhatsApp (mais
    // confiável que adivinhar pelo DOM), tanto na lista normal quanto dentro de "Arquivadas"
    // (o filtro "Grupos" também existe lá dentro), e desfaz tudo no final (sai de Arquivadas,
    // volta pro filtro "Tudo"), pra não deixar a lista da pessoa filtrada depois.
    function findChip(label) {
        return Array.from(document.querySelectorAll('button, [role="button"]'))
            .find((b) => b.innerText && b.innerText.trim() === label);
    }
    function readRowNames() {
        const names = [];
        document.querySelectorAll('#pane-side div[role="row"]').forEach((row) => {
            const titleEl = row.querySelector('span[title]');
            const name = titleEl ? (titleEl.getAttribute('title') || titleEl.innerText) : '';
            if (name) names.push(name);
        });
        return names;
    }
    // A lista de Arquivadas é um componente totalmente à parte (não é a mesma lista principal
    // filtrada) — usa `[data-testid="archived-chatlist"]` com `role="listitem"` em vez de
    // `#pane-side div[role="row"]`, e não tem o filtro "Grupos" disponível lá dentro. Por isso
    // lê tudo que está arquivado (a grande maioria de quem arquiva grupo é porque é grupo
    // mesmo) e marca como "(arquivado)" pra pessoa reconhecer na hora de escolher.
    function readArchivedNames() {
        const list = document.querySelector('[data-testid="archived-chatlist"]');
        if (!list) return [];
        const names = [];
        list.querySelectorAll('[role="listitem"]').forEach((item) => {
            const titleEl = item.querySelector('[data-testid="cell-frame-title"] span[title]')
                || item.querySelector('[data-testid="cell-frame-title"] span');
            const name = titleEl ? (titleEl.getAttribute('title') || titleEl.innerText) : '';
            if (name) names.push(name);
        });
        return names;
    }
    async function scanGroupNames() {
        const groupsChip = findChip('Grupos');
        const names = [];
        if (groupsChip) {
            groupsChip.click();
            await new Promise((r) => setTimeout(r, 500));
            readRowNames().forEach((n) => names.push(n));
        }

        const arquivadasChip = findChip('Arquivadas');
        if (arquivadasChip) {
            arquivadasChip.click();
            await new Promise((r) => setTimeout(r, 600));
            readArchivedNames().forEach((n) => { if (!names.includes(n)) names.push(n + ' (arquivado)'); });
            const backBtn = Array.from(document.querySelectorAll('button, [role="button"]'))
                .find((b) => (b.getAttribute('aria-label') || '').toLowerCase() === 'voltar');
            if (backBtn) backBtn.click();
            await new Promise((r) => setTimeout(r, 300));
        }

        const allChip = findChip('Tudo');
        if (allChip) allChip.click();
        return names;
    }

    // Etiqueta colorida com o nome da tag, do lado do nome do contato, direto na lista —
    // é a "identificação rápida do lado de fora", de relance, sem precisar abrir a conversa.
    function renderRowTagDots(row, titleEl, tags) {
        let dots = row.querySelector('.appex-row-tag-dots');
        if (!tags.length) { if (dots) dots.remove(); return; }
        if (!dots) {
            dots = document.createElement('span');
            dots.className = 'appex-row-tag-dots';
            titleEl.insertAdjacentElement('afterend', dots);
        }
        const sig = tags.map((t) => t.id).join(',');
        if (dots.dataset.sig === sig) return; // evita redesenhar à toa a cada varredura
        dots.dataset.sig = sig;
        dots.innerHTML = '';
        tags.forEach((t) => {
            const dot = document.createElement('span');
            dot.className = 'appex-row-tag-dot';
            dot.style.background = t.color || '#E3A83B';
            dot.title = t.name;
            dots.appendChild(dot);
        });
    }

    // Trava compartilhada: Disparo, followup e qualquer troca de conversa automática usam
    // isso pra nunca rodar duas ao mesmo tempo (uma podia puxar a tela pro meio da outra).
    let appexBusySwitching = false;
    let appexBusySwitchOwner = 0;
    let appexBusySwitchSeq = 0;

    // "Pega a trava, espera se já tiver ocupada" — Disparo, IA automática, Followup/sequências
    // e o leitor de conversas selecionadas (Exportar) podem disputar a mesma trava ao mesmo
    // tempo (é assim que todos trabalham juntos sem trocar de conversa ao mesmo tempo um do
    // outro). O check-e-marca acontece sem nenhum `await` no meio, então não tem brecha pra
    // dois lados pegarem a trava "ao mesmo tempo".
    // Bug real encontrado: antes era só um booleano — quem tentava pegar e FALHAVA (ex:
    // claimBusySwitch deu timeout) mesmo assim soltava a trava depois (`= false` incondicional
    // num `finally`), derrubando a trava de quem realmente estava com ela. Agora quem pega
    // recebe um token (um número que ninguém mais tem), e só quem apresenta O MESMO token
    // consegue soltar — soltar com token errado (ou sem nunca ter conquistado) não faz nada.
    function tryClaimBusySwitch() {
        if (appexBusySwitching) return 0;
        appexBusySwitching = true;
        appexBusySwitchOwner = ++appexBusySwitchSeq;
        return appexBusySwitchOwner;
    }
    async function claimBusySwitch(maxWaitMs) {
        const start = Date.now();
        let token;
        while (!(token = tryClaimBusySwitch())) {
            if (Date.now() - start > maxWaitMs) return 0;
            await new Promise((r) => setTimeout(r, 300));
        }
        return token;
    }
    function releaseBusySwitch(token) {
        if (token && token === appexBusySwitchOwner) {
            appexBusySwitching = false;
            appexBusySwitchOwner = 0;
        }
    }

    // Desativado: o WhatsApp passou a exigir um clique de verdade do mouse pra trocar de
    // conversa, então varrer leads não lidos e abri-los por script não funciona mais. A IA
    // continua respondendo normalmente assim que alguém abre a conversa manualmente.
    async function cycleUnreadLeads() {
        return;
    }

    // ---------- Followups triggered by background ----------

    let disparoCancelRequested = false;
    let disparoPauseRequested = false; // pausa (pode retomar), diferente de cancelar (encerra de vez)
    let currentRunningCampaignId = null; // qual campanha está rodando agora, se alguma

    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message && message.type === 'appex_run_followup') {
            runFollowup(message).catch((err) => console.error('Apexx followup falhou:', err));
        }
        if (message && message.type === 'appex_run_campaign') {
            // Trava contra disparo duplicado: clique duplo no "Enviar agora" (ou uma
            // campanha retomada sozinha coincidindo com um clique manual) mandava a MESMA
            // lista duas vezes em paralelo, cada contato recebendo a mensagem repetida.
            if (currentRunningCampaignId) {
                console.log('[Apexx Disparo] já tem a campanha "' + currentRunningCampaignId + '" rodando — ignorando novo disparo até essa terminar.');
                reportDisparoStatus('Já tem um disparo em andamento — espera terminar antes de mandar outro.');
                return;
            }
            disparoCancelRequested = false; // cada novo disparo começa sem cancelamento pendente
            disparoPauseRequested = false; // nem pausado
            runCampaignWithFile(message).catch((err) => console.error('Apexx campanha falhou:', err));
        }
        if (message && message.type === 'appex_cancel_campaign') {
            disparoCancelRequested = true;
            disparoPauseRequested = false; // cancelar destrava uma pausa, senão ficava preso esperando retomar algo que já foi cancelado
            console.log('[Apexx Disparo] cancelamento pedido — para antes do próximo número.');
        }
        if (message && message.type === 'appex_pause_campaign') {
            disparoPauseRequested = true;
            console.log('[Apexx Disparo] pausa pedida — espera o envio atual terminar e segura antes do próximo.');
        }
        if (message && message.type === 'appex_resume_campaign') {
            disparoPauseRequested = false;
            console.log('[Apexx Disparo] retomando o disparo.');
        }
        if (message && message.type === 'appex_followup_debug') {
            console.log('[Apexx followup] verificação de tags:\n' + message.lines.join('\n'));
        }
    });

    // Motor único do Disparo (com ou sem anexo): abre cada número via openNumber e envia
    // com o nosso próprio clickSend — não usa mais o messanger() do content.js original.
    function reportDisparoStatus(text) {
        const el = document.querySelector('.appex-disparo-status');
        if (el) el.textContent = text;
    }

    // A % já aparece certinho dentro de "Relatório de disparos" (a mesma campanha, agora
    // que todo disparo — mesmo o imediato — ganha um registro lá) — essa barra separada
    // aqui em cima só duplicava o mesmo número duas vezes na tela. Função fica no lugar
    // (os pontos que já chamavam ela continuam funcionando), só não desenha mais nada.
    function reportDisparoProgress(percent, sentCount, totalCount) {
    }

    // Lista de resultado por número/alvo — pra ver o que deu certo e o que falhou (e por
    // quê) sem precisar abrir o Console (F12), que a maioria das pessoas nem gosta de
    // mexer. Antes isso ficava pendurado direto no DOM da aba Disparo — se a pessoa
    // trocasse de aba (ou abrisse o Relatório) no meio do envio, a lista inteira sumia.
    // Agora mora aqui, em memória, por campanha — e `renderCampaignList` (Relatório) é
    // quem desenha ela, dentro da própria linha da campanha, sempre disponível.
    const campaignResultsById = {};
    // A lista inteira é redesenhada do zero a cada atualização de progresso (vários por
    // segundo durante um disparo) — sem isso, abrir "Ver lista de envios" fechava sozinho
    // de novo no instante seguinte, porque o <details> era recriado já fechado toda vez.
    const openResultsCampaignIds = new Set();

    function reportDisparoResult(campaignId, targetValue, ok, reason) {
        if (!campaignId) return;
        if (!campaignResultsById[campaignId]) campaignResultsById[campaignId] = [];
        campaignResultsById[campaignId].unshift({ targetValue, ok, reason });
    }

    function clearDisparoResults(campaignId) {
        if (campaignId) delete campaignResultsById[campaignId];
    }

    // Progresso da campanha AGENDADA, salvo no storage — pra aparecer mesmo se a pessoa
    // fechar e reabrir o painel enquanto ela ainda está rodando (diferente da barra acima,
    // que só existe na tela enquanto o envio imediato está em andamento).
    async function updateCampaignProgress(campaignId, progress) {
        if (!campaignId) return;
        const campaigns = (await getCampaigns());
        const c = campaigns.find((x) => x.id === campaignId);
        if (!c) return;
        c.progress = progress;
        // Campanha com "repetir" ligado (toda semana/todo mês, ou "repetir" numa data
        // específica): ao terminar de verdade (não cancelada), recria sozinha pro próximo
        // disparo em vez de ficar "concluída" pra sempre — isso é o que faz "toda segunda
        // às 9h" continuar acontecendo sem precisar reagendar na mão toda vez.
        if (progress.done && !progress.cancelled && c.schedule && c.schedule.repeat) {
            const nextSendAt = computeNextSendAt(c.schedule, c.sendAt || Date.now());
            if (nextSendAt) {
                c.sendAt = nextSendAt;
                c.status = 'pending';
                c.progress = null;
            }
        }
        await setLocal({ appex_campaigns: campaigns });
    }

    async function runCampaignWithFile({ numbers, message, file, messages, intervalSeconds, dailyLimit, cancelIfReplied, createdAt, campaignId, resumeFrom }) {
        // "appexBusySwitching" NÃO fica ligado aqui pra campanha inteira (isso travava a
        // IA por horas, até a campanha terminar) — só liga/desliga a cada disparo
        // individual, lá dentro do loop, no momento exato de trocar de conversa.
        currentRunningCampaignId = campaignId || null;
        try {
            await runCampaignWithFileInner({ numbers, message, file, messages, intervalSeconds, dailyLimit, cancelIfReplied, createdAt, campaignId, resumeFrom });
        } finally {
            currentRunningCampaignId = null;
        }
    }

    // Cada item do campo "Números" pode ser um número de telefone OU o nome de um grupo/
    // contato (ex: "Equipe Vendas") — distingue pelo que tem mais dígito do que letra.
    function parseCampaignTarget(raw) {
        const trimmed = String(raw).trim();
        const digitsOnly = trimmed.replace(/\D/g, '');
        const isPhoneLike = digitsOnly.length >= 10 && digitsOnly.length >= trimmed.replace(/\s/g, '').length * 0.7;
        return isPhoneLike ? { kind: 'number', value: digitsOnly } : { kind: 'name', value: trimmed };
    }

    // "Organizar números": cola uma lista bagunçada (sem vírgula, com +, (), -, espaço, uma
    // por linha...) e sai no formato que o campo espera. Usa a MESMA regra de "isso é
    // telefone ou nome de grupo" do envio de verdade (parseCampaignTarget), então o que vira
    // número aqui é exatamente o que vai virar número na hora de disparar.
    function organizeNumbersText(raw) {
        const tokens = String(raw).split(/[\n,;]+/).map((t) => t.trim()).filter(Boolean);
        return tokens.map((t) => parseCampaignTarget(t).value).join(', ');
    }

    // Troca {{nome}} pelo primeiro nome de verdade do contato (sem emoji, sem CAPS forçado
    // por CSS) — se não tiver nome resolvido (número sem contato salvo), usa o número puro.
    function applyMessageVariables(message, rawName) {
        if (!message || !/\{\{\s*nome\s*\}\}/i.test(message)) return message;
        let first = normalizeKey(rawName || '').split(' ')[0] || rawName || '';
        if (/^\d+$/.test(first) === false && first) {
            first = first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
        }
        return message.replace(/\{\{\s*nome\s*\}\}/gi, first);
    }

    // Limite de disparos por dia — pedido depois de um bloqueio real de conta mesmo usando
    // 240s de intervalo: intervalo sozinho não é garantia nenhuma, o volume TOTAL do dia é
    // que mais pesa. Guarda um contador por data (reseta sozinho quando o dia vira).
    function todayKey() {
        const d = new Date();
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    async function getDailySentCount() {
        const { appex_daily_sent } = await getLocal(['appex_daily_sent']);
        const rec = appex_daily_sent || {};
        return rec.date === todayKey() ? (rec.count || 0) : 0;
    }
    async function bumpDailySentCount() {
        const count = (await getDailySentCount()) + 1;
        await setLocal({ appex_daily_sent: { date: todayKey(), count } });
        return count;
    }

    async function runCampaignWithFileInner({ numbers, message, file, messages, intervalSeconds, dailyLimit, cancelIfReplied, createdAt, campaignId, resumeFrom }) {
        // Nunca deixa ir abaixo de 3s entre disparos, mesmo que alguém digite um número
        // bem baixo sem querer (ou um valor inválido) — intervalo curto demais é o que mais
        // aumenta risco de bloqueio da conta no WhatsApp.
        // Variação aleatória de ±15% em cima do intervalo escolhido — pesquisa de mercado
        // confirma que ferramentas "anti-bloqueio" de verdade usam atraso ALEATORIZADO, não
        // um intervalo fixo igual sempre (um padrão perfeitamente robótico é mais fácil de
        // reconhecer como automação do que uma variação natural).
        const baseSeconds = Math.max(3, intervalSeconds > 0 ? intervalSeconds : 60);
        const gapMs = Math.max(3000, Math.round(baseSeconds * 1000 * (0.85 + Math.random() * 0.3)));
        // A mensagem principal pode trazer sua própria escolha de ordem anexo+texto
        // (messages[0].fileOrder) — "legenda" (anexo + texto numa mensagem só) por padrão
        // se não vier nada (campanha antiga, criada antes desse campo existir).
        const mainFileOrder = (messages && messages[0] && messages[0].fileOrder) || 'legenda';
        const chainExtra = (messages || []).slice(1); // 1ª mensagem já é message/file acima — isso aqui é só o que vem "depois desta"
        const createdAtTs = createdAt || Date.now();
        let list = (numbers || [])
            .map(parseCampaignTarget)
            .filter((t) => t.value && (t.kind === 'number' ? t.value.length >= 10 : t.value.length >= 2));
        // "Cancelar se já respondeu antes do envio": melhor esforço — só pega quem já tem
        // conversa salva com a chave normalizada igual ao próprio valor digitado (número
        // sem contato salvo, ou nome de grupo/contato). Um número com nome salvo é
        // armazenado pela chave do NOME, que a gente só descobre depois de abrir a
        // conversa — esse caso passa batido aqui e só é pego pela checagem "durante".
        let preSkipped = 0;
        if (cancelIfReplied && cancelIfReplied.before) {
            const chatsBefore = await getChats();
            const kept = [];
            for (const t of list) {
                const chat = chatsBefore[normalizeKey(t.value)];
                if (chat && chat.lastInboundAt && chat.lastInboundAt > createdAtTs) {
                    console.log('[Apexx Disparo] "' + t.value + '" já respondeu antes do envio — pulado (cancelar automático).');
                    reportDisparoResult(campaignId, t.value, false, 'já respondeu antes do envio — pulado');
                    preSkipped++;
                } else {
                    kept.push(t);
                }
            }
            list = kept;
        }
        // "resumeFrom" é usado quando uma campanha ficou parada no meio (ex: a aba do
        // WhatsApp recarregou ou a extensão foi atualizada enquanto ela rodava) — continua
        // exatamente de onde parou, sem reenviar pra quem já tinha recebido.
        const startIndex = resumeFrom && resumeFrom.index > 0 ? Math.min(resumeFrom.index, list.length) : 0;
        console.log('[Apexx Disparo] ' + (startIndex ? 'retomando' : 'iniciando') + ' campanha: ' + list.length + ' alvo(s)' + (startIndex ? (', continuando do ' + startIndex) : '') + ', arquivo=' + (file ? 'sim' : 'não') + ', mensagem=' + (message ? JSON.stringify(message) : '(vazia)'));
        let sent = (resumeFrom && resumeFrom.sent) || 0;
        let failed = (resumeFrom && resumeFrom.failed) || 0;
        let skipped = resumeFrom ? (resumeFrom.skipped || 0) : preSkipped;
        if (!startIndex) clearDisparoResults(campaignId);
        reportDisparoProgress(Math.round((startIndex / (list.length || 1)) * 100), sent + failed, list.length);
        await updateCampaignProgress(campaignId, { sent, failed, skipped, total: list.length, percent: Math.round((startIndex / (list.length || 1)) * 100), done: false });
        for (let i = startIndex; i < list.length; i++) {
            // Pausa: segura ANTES do próximo número (nunca no meio de um envio já começado),
            // igual o cancelamento já fazia — só que aqui espera em vez de encerrar, e
            // retoma exatamente de onde parou assim que a pessoa clicar em "Retomar".
            if (disparoPauseRequested) {
                reportDisparoStatus(`Pausado: ${sent} enviada(s), ${list.length - i} restante(s). Clique em "Retomar" quando quiser continuar.`);
                await updateCampaignProgress(campaignId, { sent, failed, skipped, total: list.length, percent: Math.round((i / list.length) * 100), done: false, paused: true });
                while (disparoPauseRequested) {
                    await new Promise((r) => setTimeout(r, 500));
                }
                if (disparoCancelRequested) { i--; continue; } // cancelou durante a pausa — deixa o check de baixo cuidar disso
                reportDisparoStatus(`Retomando: ${sent} enviada(s), ${list.length - i} restante(s)...`);
                await updateCampaignProgress(campaignId, { sent, failed, skipped, total: list.length, percent: Math.round((i / list.length) * 100), done: false, paused: false });
            }
            // O interruptor geral do popup (desligar a extensão inteira) só impedia coisas
            // NOVAS de começar (via o scan de 700ms) — uma campanha já rodando não checava
            // isso em nenhum momento e continuava disparando até o fim. Agora conta como
            // cancelamento, igual ao botão "Cancelar disparo". Também confere se a campanha
            // ainda existe na lista — se foi apagada (de qualquer jeito, mesmo sem passar
            // pelo botão de lixeira que já sinaliza isso), encerrar a campanha PARA o
            // disparo, não só tira ela da tela.
            const stillExists = !campaignId || (await getCampaigns()).some((c) => c.id === campaignId);
            // Limite diário: conta TODOS os envios de hoje (de qualquer campanha), não só
            // dessa — é o volume total do dia que pesa no risco de bloqueio, não cada
            // campanha isolada.
            const dailyCount = dailyLimit > 0 ? await getDailySentCount() : 0;
            const hitDailyLimit = dailyLimit > 0 && dailyCount >= dailyLimit;
            if (disparoCancelRequested || !stillExists || !(await isMasterEnabled()) || hitDailyLimit) {
                const why = disparoCancelRequested ? 'pela pessoa' : !stillExists ? 'campanha apagada' : hitDailyLimit ? 'limite diário atingido' : 'extensão desligada';
                console.log('[Apexx Disparo] cancelado (' + why + ') — parou em ' + i + '/' + list.length + '.');
                const statusMsg = hitDailyLimit
                    ? `Limite diário de ${dailyLimit} atingido. ${sent} enviada(s), ${list.length - i} ficaram de fora pra amanhã.`
                    : `Cancelado: ${sent} enviada(s), ${failed} falhou(aram), ${list.length - i} não chegou a tentar.`;
                reportDisparoStatus(statusMsg);
                await updateCampaignProgress(campaignId, { sent, failed, skipped, total: list.length, percent: Math.round((i / list.length) * 100), done: true, cancelled: true, dailyLimitHit: hitDailyLimit });
                disparoCancelRequested = false;
                return;
            }
            const target = list[i];
            let ok = false;
            let skippedDuring = false;
            console.log('[Apexx Disparo] (' + (i + 1) + '/' + list.length + ') alvo: ' + target.kind + ' = "' + target.value + '"');
            const optout = await getOptOutSet();
            if (optout[target.value] || optout[normalizeKey(target.value)]) {
                console.log('[Apexx Disparo] "' + target.value + '" pediu pra sair (opt-out) — pulado sem mandar nada.');
                reportDisparoResult(campaignId, target.value, false, 'pediu pra sair, pulado');
                failed++;
                const percentOptOut = Math.round(((i + 1) / list.length) * 100);
                const doneOptOut = i + 1 === list.length;
                reportDisparoProgress(percentOptOut, sent + failed, list.length);
                await updateCampaignProgress(campaignId, { sent, failed, skipped, total: list.length, percent: percentOptOut, done: doneOptOut, nextSendAt: doneOptOut ? null : Date.now() + gapMs, gapMs });
                await new Promise((r) => setTimeout(r, gapMs));
                continue;
            }
            // Só trava o resto da extensão (scan de mensagem nova, resposta da IA) durante
            // o momento real de abrir a conversa e mandar — nunca durante a espera entre um
            // disparo e outro (que pode ser de vários minutos). É isso que deixa Disparo e
            // IA trabalharem ao mesmo tempo: a IA só fica pausada por alguns segundos a
            // cada disparo, não a campanha inteira. Se a IA estiver digitando bem agora,
            // espera ela terminar antes de trocar de conversa por cima dela.
            const busyToken = await claimBusySwitch(30000);
            if (!busyToken) {
                console.warn('[Apexx Disparo] a trava não liberou em 30s (IA digitando?) — seguindo mesmo assim pra não travar a campanha.');
            }
            try {
                // Se já for exatamente a conversa aberta, abrir de novo pode causar uma
                // corrida (a view "pisca" e a gente acaba digitando numa caixa que some).
                const currentName = getHeaderContactName();
                const alreadyThere = target.kind === 'number'
                    ? currentName && currentName.replace(/\D/g, '').endsWith(target.value.slice(-8))
                    : currentName && normalizeKey(currentName) === normalizeKey(target.value);
                console.log('[Apexx Disparo] conversa atualmente aberta: "' + currentName + '", já é o alvo? ' + alreadyThere);
                if (!alreadyThere) {
                    if (target.kind === 'number') {
                        if (typeof window.openNumber === 'function') {
                            await window.openNumber(target.value);
                        } else {
                            console.error('[Apexx Disparo] window.openNumber não existe — o content.js original não carregou.');
                        }
                    } else {
                        await openChatByName(target.value); // grupo ou contato pelo nome
                    }
                    // espera a caixa de digitar de verdade aparecer, em vez de um tempo fixo
                    for (let w = 0; w < 10 && !getComposer(); w++) await new Promise((r) => setTimeout(r, 300));
                }
                console.log('[Apexx Disparo] caixa de digitar encontrada? ' + !!getComposer());
                await new Promise((r) => setTimeout(r, 600));

                // Trava de segurança: só manda se a conversa aberta na tela É DE VERDADE o
                // alvo atual — nunca manda pra "o que estiver aberto" sem confirmar. Por
                // número, se o contato for salvo com nome a tela mostra o nome (não bate por
                // dígito), então também aceita se o nome mudou desde antes de abrir o alvo.
                // Por nome exige bater exato, já que a busca (openChatByName) é controlada.
                let openName = getHeaderContactName();
                let reallyThere = alreadyThere ? true : (target.kind === 'number'
                    ? (openName && openName.replace(/\D/g, '').endsWith(target.value.slice(-8))) || (openName && openName !== currentName)
                    : openName && normalizeKey(openName) === normalizeKey(target.value));

                // window.openNumber (legado) às vezes não troca de conversa em sequência;
                // antes de desistir, tenta de novo pela busca (openChatByName) com "+" na
                // frente do número.
                if (!reallyThere && target.kind === 'number') {
                    console.warn('[Apexx Disparo] openNumber não trocou pra "' + target.value + '", tentando de novo pela busca...');
                    await openChatByName('+' + target.value);
                    for (let w = 0; w < 10 && !getComposer(); w++) await new Promise((r) => setTimeout(r, 300));
                    await new Promise((r) => setTimeout(r, 400));
                    openName = getHeaderContactName();
                    reallyThere = (openName && openName.replace(/\D/g, '').endsWith(target.value.slice(-8))) || (openName && openName !== currentName);
                }

                if (!reallyThere) {
                    console.error('[Apexx Disparo] NÃO abriu a conversa certa pra "' + target.value + '" (tela mostra "' + openName + '") — pulando esse alvo SEM mandar nada, pra nunca mandar pro contato errado.');
                    failed++;
                    reportDisparoResult(campaignId, target.value, false, 'não conseguiu abrir essa conversa');
                    const percentSkip = Math.round(((i + 1) / list.length) * 100);
                    const doneSkip = i + 1 === list.length;
                    reportDisparoProgress(percentSkip, sent + failed, list.length);
                    await updateCampaignProgress(campaignId, { sent, failed, skipped, total: list.length, percent: percentSkip, done: doneSkip, nextSendAt: doneSkip ? null : Date.now() + gapMs, gapMs });
                    await new Promise((r) => setTimeout(r, gapMs));
                    continue;
                }

                // "Cancelar se já respondeu durante o envio": agora que a conversa de
                // verdade está confirmada (openName), dá pra checar pela chave certa — mais
                // confiável do que o filtro "antes do envio", que não sabia essa chave ainda.
                if (cancelIfReplied && cancelIfReplied.during) {
                    const chatNow = (await getChats())[normalizeKey(openName || target.value)];
                    if (chatNow && chatNow.lastInboundAt && chatNow.lastInboundAt > createdAtTs) {
                        console.log('[Apexx Disparo] "' + target.value + '" respondeu durante o envio — pulado (cancelar automático).');
                        reportDisparoResult(campaignId, target.value, false, 'respondeu durante o envio — pulado');
                        skippedDuring = true;
                    }
                }

                if (!skippedDuring) {
                    // Troca {{nome}} pelo nome de verdade da conversa aberta — se for número
                    // sem nome resolvido (contato não salvo), usa o próprio número como melhor
                    // opção.
                    const personalizedMessage = applyMessageVariables(message, openName || target.value);
                    // Ordem escolhida na tela (legenda junto, anexo primeiro ou texto
                    // primeiro) e digitação no ritmo de gente de verdade (escala com o
                    // tamanho do texto, não mais um tempo fixo igual pra qualquer mensagem).
                    ok = await sendMessageAndFile(personalizedMessage, file, mainFileOrder);
                    console.log('[Apexx Disparo] resultado do envio pra "' + target.value + '": ' + (ok ? 'ENVIADO' : 'FALHOU'));
                    reportDisparoResult(campaignId, target.value, ok, ok ? '' : 'abriu a conversa certa mas o envio falhou');
                    // Mensagens em sequência: só manda as próximas se a principal deu certo —
                    // uma falha na primeira não deve continuar empilhando as outras. O tempo
                    // de espera antes de cada uma agora é o que a pessoa configurou naquele
                    // bloco específico (padrão de 3s se não tiver preenchido nada).
                    if (ok && chainExtra.length) {
                        for (const extra of chainExtra) {
                            const extraDelaySeconds = Math.max(1, extra.delaySeconds > 0 ? extra.delaySeconds : 3);
                            await new Promise((r) => setTimeout(r, extraDelaySeconds * 1000));
                            const extraMsg = applyMessageVariables(extra.message, openName || target.value);
                            // Bugs reais encontrados: uma falha aqui ficava 100% invisível (só
                            // logava no console, nunca aparecia em "Ver lista de envios"), e o
                            // envio extra nunca contava pro limite diário — uma campanha com
                            // "dailyLimit" configurado podia mandar até o triplo de mensagens de
                            // verdade no WhatsApp sem o limite de segurança perceber, o que é
                            // justamente o risco que esse limite existe pra evitar.
                            const extraOk = await sendMessageAndFile(extraMsg, extra.file, extra.fileOrder || 'legenda')
                                .catch((e) => { console.error('[Apexx Disparo] falha na mensagem em sequência:', e); return false; });
                            reportDisparoResult(campaignId, target.value, extraOk, extraOk ? 'mensagem em sequência' : 'mensagem em sequência falhou');
                            if (extraOk && dailyLimit > 0) await bumpDailySentCount();
                        }
                    }
                }
            } catch (e) {
                console.error('[Apexx Disparo] ERRO ao processar "' + target.value + '":', e);
                reportDisparoResult(campaignId, target.value, false, 'erro: ' + (e && e.message ? e.message : e));
            } finally {
                releaseBusySwitch(busyToken);
            }
            if (skippedDuring) { skipped++; }
            else if (ok) { sent++; if (dailyLimit > 0) await bumpDailySentCount(); }
            else { failed++; }
            const percent = Math.round(((i + 1) / list.length) * 100);
            const doneNow = i + 1 === list.length;
            reportDisparoProgress(percent, sent + failed, list.length);
            await updateCampaignProgress(campaignId, { sent, failed, skipped, total: list.length, percent, done: doneNow, nextSendAt: doneNow ? null : Date.now() + gapMs, gapMs });
            await new Promise((r) => setTimeout(r, gapMs)); // intervalo entre números (configurável)
        }
        reportDisparoStatus(failed ? `${sent} enviada(s), ${failed} falhou(aram)${skipped ? `, ${skipped} pulada(s) por já ter respondido` : ''}.` : `${sent} enviada(s) com sucesso${skipped ? ` (${skipped} pulada(s) por já ter respondido)` : ''}.`);
        // Rede de segurança: se a lista inteira ficou vazia (todo mundo pré-filtrado por
        // "já respondeu antes do envio", por exemplo), o loop acima nunca roda nem uma vez
        // — sem isso aqui, a campanha ficava marcada como "ainda rodando" (done: false) pra
        // sempre, e era retomada sozinha a cada vez que a página recarregasse, bloqueando
        // "Enviar agora" com "já tem um disparo em andamento" sem nada rodando de verdade.
        if (!list.length) {
            await updateCampaignProgress(campaignId, { sent, failed, skipped, total: 0, percent: 100, done: true });
        }
    }

    // Reforço: além da checagem de fundo (que já abre a conversa certa sozinha, igual o
    // Disparo agendado faz), essa roda contra a conversa que a pessoa JÁ tem aberta na tela
    // agora — se tiver uma tag com etapa vencida, dispara na hora, sem nem precisar esperar
    // o próximo ciclo de 2 minutos.
    function isFollowupStepDue(chat, seq) {
        const progress = (chat.sequenceProgress || {})[seq.id] || { stepIndex: 0 };
        if (progress.stepIndex >= seq.steps.length) return null;
        const step = seq.steps[progress.stepIndex];
        const anchor = progress.stepIndex === 0
            ? ((chat.tagAppliedAt && chat.tagAppliedAt[seq.tagId]) || Math.max(chat.lastInboundAt || 0, chat.lastOutboundAt || 0))
            : (progress.lastStepAt || 0);
        if (!anchor) return null;
        const target = new Date(anchor);
        target.setDate(target.getDate() + (step.delayDays || 0));
        const [hh, mm] = (step.time || '09:00').split(':').map(Number);
        target.setHours(hh || 0, mm || 0, 0, 0);
        // Pedido do Bruno: o horário configurado é pra valer de verdade, nunca disparar na
        // hora só porque esse horário já passou no dia em que a conta começou a contar (ex:
        // tag aplicada às 14h com "0 dias, 09:00" não dispara às 14h — espera o 09:00 do dia
        // seguinte). Compara com o ANCHOR (fixo), não com "agora": assim o alvo fica estável
        // entre as checagens (a cada ~2min) e dispara de verdade quando o relógio chegar nele,
        // em vez de ficar sempre "no futuro" porque "agora" também andou junto.
        while (target.getTime() <= anchor) {
            target.setDate(target.getDate() + 1);
        }
        if (Date.now() < target.getTime()) return null;
        return { step, stepIndex: progress.stepIndex };
    }

    async function checkFollowupForCurrentChat() {
        if (appexBusySwitching) return;
        const name = getHeaderContactName();
        if (!name) return;
        const chatKey = normalizeKey(name);
        const chats = await getChats();
        const chat = chats[chatKey] || {};
        if (!chat.tags || !chat.tags.length) return;
        const { appex_sequences } = await getLocal(['appex_sequences']);
        const sequences = (appex_sequences || []).filter((s) => s.enabled && s.steps && s.steps.length && chat.tags.includes(s.tagId));
        for (const seq of sequences) {
            const due = isFollowupStepDue(chat, seq);
            if (due) {
                console.log('[Apexx followup] etapa vencida na conversa aberta ("' + name + '") — disparando sem precisar abrir nada.');
                await runFollowup({ chatKey, contactName: name, message: due.step.message, file: due.step.file || null, useAI: due.step.useAI, sequenceId: seq.id, stepIndex: due.stepIndex });
                return; // uma etapa por vez
            }
        }
    }

    // Fila simples: se mais de uma tag vencer ao mesmo tempo (conversas diferentes), elas
    // não disputam a tela ao mesmo tempo — processa uma de cada vez, com uma pausa entre
    // elas, igual o Disparo já faz entre números de uma lista.
    let followupQueue = Promise.resolve();
    function runFollowup(msg) {
        followupQueue = followupQueue
            .then(() => runFollowupInner(msg))
            .catch((err) => console.error('Apexx followup falhou:', err))
            .then(() => new Promise((r) => setTimeout(r, 3 * 60000 + Math.random() * 20000))); // ~3 min entre tags diferentes
        return followupQueue;
    }

    async function runFollowupInner(msg) {
        // Bugs reais encontrados: antes essas 3 checagens (extensão ligada, opt-out,
        // sequência ainda existe/ativa) rodavam DEPOIS de marcar a etapa como "feita" — se
        // qualquer uma delas cancelasse o envio (ex: a extensão estava desligada bem nesse
        // instante, ou a pessoa apagou/desativou a sequência um instante antes dessa etapa
        // rodar de verdade, que pode levar até ~3min esperando na fila), a etapa já tinha
        // sido consumida e a mensagem NUNCA chegava a ser mandada — sumia do funil pra
        // sempre, sem aviso nenhum. Agora essas checagens vêm ANTES de marcar qualquer
        // coisa como feita, então se alguma barrar, a etapa continua "devida" e tenta de
        // novo no próximo ciclo (2 em 2 minutos), em vez de ser perdida silenciosamente.
        if (!(await isMasterEnabled())) return; // extensão desligada — nem marca a etapa como feita, tenta de novo depois
        const optoutCheck = await getOptOutSet();
        if (optoutCheck[msg.chatKey]) {
            console.log('[Apexx Followup] "' + msg.chatKey + '" pediu pra sair (opt-out) — followup cancelado.');
            return;
        }
        const { appex_sequences } = await getLocal(['appex_sequences']);
        const seq = (appex_sequences || []).find((s) => s.id === msg.sequenceId);
        if (!seq || seq.enabled === false) {
            console.log('[Apexx Followup] sequência "' + msg.sequenceId + '" foi apagada ou desativada — etapa cancelada, não marca como feita.');
            return;
        }

        // Marca a etapa como feita ANTES de enviar: se o background reiniciar e perder o
        // aviso de "concluído", a checagem de 2 em 2 minutos não re-envia a mesma etapa.
        const chatsNow = await getChats();
        const chatNow = chatsNow[msg.chatKey] || {};
        const progressNow = (chatNow.sequenceProgress || {})[msg.sequenceId] || { stepIndex: 0 };
        if (progressNow.stepIndex !== msg.stepIndex) return; // essa etapa já foi tratada antes — não repete
        const nextStepIndex = msg.stepIndex + 1;
        const newProgress = Object.assign({}, chatNow.sequenceProgress, {
            [msg.sequenceId]: { stepIndex: nextStepIndex, lastStepAt: Date.now() }
        });
        const patch = { sequenceProgress: newProgress };
        if (nextStepIndex >= seq.steps.length && (chatNow.tags || []).includes(seq.tagId)) {
            patch.tags = (chatNow.tags || []).filter((id) => id !== seq.tagId); // cumpriu tudo — tag sai sozinha
        }
        await upsertChat(msg.chatKey, patch);

        const busyToken = await claimBusySwitch(30000);
        if (!busyToken) {
            console.warn('[Apexx Followup] a trava não liberou em 30s (Disparo/IA ocupados) — seguindo mesmo assim pra não perder a etapa.');
        }
        try {
            // Mesma regra do Disparo: número de telefone puro abre direto por link (não
            // depende de clicar em nada, é o caminho mais confiável); nome salvo só dá pra
            // abrir clicando num resultado de busca — por isso o Disparo e as tags têm a
            // mesma confiabilidade: ótima pra número avulso, instável pra contato salvo.
            // Se já capturamos o número desse contato salvo antes (painel de info que a
            // pessoa abriu em algum momento), usa ele — muito mais confiável que o nome.
            const chats0 = await getChats();
            const savedPhone = (chats0[msg.chatKey] || {}).phone;
            const target = savedPhone ? { kind: 'number', value: savedPhone } : parseCampaignTarget(msg.contactName || msg.chatKey);
            const currentName = getHeaderContactName();
            const alreadyThere = target.kind === 'number'
                ? currentName && currentName.replace(/\D/g, '').endsWith(target.value.slice(-8))
                : currentName && normalizeKey(currentName) === normalizeKey(target.value);
            if (!alreadyThere) {
                if (target.kind === 'number') {
                    if (typeof window.openNumber === 'function') await window.openNumber(target.value);
                } else {
                    const opened = await openChatByName(target.value);
                    if (!opened) return;
                }
                for (let w = 0; w < 10 && !getComposer(); w++) await new Promise((r) => setTimeout(r, 300));
            }
            await new Promise((r) => setTimeout(r, 600));
            // Trava de segurança: followup/sequência (tag) NUNCA pode mandar mensagem em
            // grupo — mesma regra do envio automático da IA. Uma tag com sequência pode ter
            // sido aplicada num grupo sem querer, e sem essa checagem o followup mandava ali
            // do mesmo jeito que o bug já corrigido na resposta automática.
            const headerNameNow = getHeaderContactName();
            if (isCurrentChatGroup() || await isChatNameConfirmedGroup(headerNameNow || msg.contactName)) {
                console.log('[Apexx Followup] "' + msg.chatKey + '" é grupo — followup cancelado por segurança.');
                return;
            }
            let text = msg.message;
            if (msg.useAI && await isAiEffectivelyOn(msg.chatKey, msg.contactName)) {
                try {
                    const chats = await getChats();
                    const chat = chats[msg.chatKey] || {};
                    text = await requestAiReply(msg.chatKey, msg.contactName, (chat.history || []).concat([
                        { from: 'them', text: `[instrução interna: escreva um followup curto e natural com base nisto: "${msg.message}"]`, ts: Date.now() }
                    ]));
                } catch (e) { /* usa texto padrão */ }
            }
            if (msg.file) {
                await sendQuickReplyPayload({ message: text, file: msg.file });
            } else {
                await sendTextViaProvenEngine(text);
            }
            pushHistory(msg.chatKey, { from: 'me', text, ts: Date.now() });
        } finally {
            releaseBusySwitch(busyToken);
        }
    }

    // ---------- Boot ----------
    // Botão "liga/desliga" do popup: desligado, nada do Apexx aparece no WhatsApp.

    function removeAllUi() {
        ['appex-fab', 'appex-toolbar', 'appex-overlay-panel', 'appex-ai-suggestion'].forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.remove();
        });
    }

    async function isMasterEnabled() {
        const { appex_master_enabled } = await getLocal(['appex_master_enabled']);
        return appex_master_enabled !== false; // padrão: ligado
    }

    // Uma campanha fica "presa" quando a aba recarrega (ou a extensão é atualizada) bem no
    // meio do disparo — o loop que mandava as mensagens morre junto com a página, mas o
    // status já tinha virado "sent" e nunca mais seria retomado sozinho (o fundo só olha
    // campanha "pending"). Ao carregar de novo, continua exatamente de onde parou.
    async function resumeStuckCampaigns() {
        const campaigns = await getCampaigns();
        const stuckOnes = campaigns.filter((c) => c.status === 'sent' && c.progress && !c.progress.done);
        for (const c of stuckOnes) {
            console.log('[Apexx Disparo] campanha "' + c.id + '" ficou parada em ' + (c.progress.percent || 0) + '% — retomando sozinha.');
            await runCampaignWithFile({
                numbers: c.numbers,
                message: c.message,
                file: c.file || null,
                messages: c.messages || null,
                intervalSeconds: c.intervalSeconds || 0,
                dailyLimit: c.dailyLimit || 0,
                cancelIfReplied: c.cancelIfReplied || null,
                createdAt: c.createdAt || c.sendAt,
                campaignId: c.id,
                resumeFrom: {
                    index: (c.progress.sent || 0) + (c.progress.failed || 0) + (c.progress.skipped || 0),
                    sent: c.progress.sent || 0,
                    failed: c.progress.failed || 0,
                    skipped: c.progress.skipped || 0,
                },
            }).catch((err) => console.error('[Apexx Disparo] falha ao retomar campanha parada:', err));
        }
    }

    loadWidgetPositions();
    watchForNativeOverlays();
    resumeStuckCampaigns();
    try { applyAppexTheme(); } catch (e) { /* ignore */ } // já nasce no tema certo, sem esperar o 1º scan

    setInterval(async () => {
        if (!(await isMasterEnabled())) { removeAllUi(); return; }

        if (!document.getElementById('appex-fab')) ensureFab();
        if (!document.getElementById('appex-overlay-panel')) ensureOverlayPanel().catch(() => {});
        const fabEl = document.getElementById('appex-fab');
        const panelEl = document.getElementById('appex-overlay-panel');
        const panelOpen = panelEl && panelEl.style.display !== 'none';
        if (fabEl && !panelOpen) fabEl.style.display = 'flex';

        // Pausa o scan só no instante exato em que o Disparo (ou a leitura de telefone) está
        // trocando de conversa — evita disputa de foco com a busca. Dura só esse momento, não
        // a campanha inteira, então a IA continua respondendo outras conversas normalmente
        // enquanto o Disparo roda (e só pausa de verdade por uns segundos a cada disparo).
        if (appexBusySwitching) return;

        try { applyAppexTheme(); } catch (e) { /* ignore */ }
        try { positionSideWidgets(); } catch (e) { /* ignore */ }
        try { recheckNativeOverlay(); } catch (e) { /* ignore */ }
        try { scanOpenChatMessages().catch(() => {}); } catch (e) { /* DOM do WhatsApp pode ter mudado */ }
        ensureToolbar().catch((e) => console.error('Apexx toolbar:', e));
        const overlay = document.getElementById('appex-overlay-panel');
        if (overlay && overlay.style.display !== 'none') renderOverlayTab(overlay).catch((e) => console.error('Apexx overlay:', e));
    }, 700); // mais frequente para a barra acompanhar a caixa de digitar sem atraso visível

    setInterval(async () => {
        if (!(await isMasterEnabled())) return;
        try { scanChatList(); } catch (e) { /* ignore */ }
        try { await cycleUnreadLeads(); } catch (e) { /* ignore */ }
        try { await checkFollowupForCurrentChat(); } catch (e) { /* ignore */ }
    }, LIST_SCAN_INTERVAL);
})();
