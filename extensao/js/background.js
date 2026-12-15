const DEFAULT_SETTINGS = {
    geminiApiKey: '',
    model: 'gemini-flash-lite-latest',
    mode: 'review', // 'review' = gera rascunho, 'auto' = envia direto
    aiEnabledGlobal: false,
    playbook: { personality: '', files: [] }
};

const FOLLOWUP_ALARM = 'appex_followup_check';
const CAMPAIGN_ALARM = 'appex_campaign_check';

const DEFAULT_QUICK_REPLIES = [
    { id: 'qr_default_1', icon: '👋', label: 'Boas-vindas', message: 'Oi! Tudo bem? Em que posso te ajudar hoje?' },
    { id: 'qr_default_2', icon: '💳', label: 'Formas de pagamento', message: 'Trabalhamos com Pix, cartão e boleto. Qual fica melhor pra você?' },
    { id: 'qr_default_3', icon: '⏳', label: 'Aguarde um instante', message: 'Só um instante que já te retorno com essa informação 🙂' }
];

chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.get(['appex_settings', 'appex_quick_replies'], (res) => {
        if (!res.appex_settings) {
            chrome.storage.local.set({ appex_settings: DEFAULT_SETTINGS });
        }
        if (!res.appex_quick_replies) {
            chrome.storage.local.set({ appex_quick_replies: DEFAULT_QUICK_REPLIES });
        }
    });
    chrome.alarms.create(FOLLOWUP_ALARM, { periodInMinutes: 2 });
    chrome.alarms.create(CAMPAIGN_ALARM, { periodInMinutes: 1 });
});

chrome.runtime.onStartup && chrome.runtime.onStartup.addListener(() => {
    chrome.alarms.create(FOLLOWUP_ALARM, { periodInMinutes: 2 });
    chrome.alarms.create(CAMPAIGN_ALARM, { periodInMinutes: 1 });
});

function getSettings() {
    return new Promise((resolve) => {
        chrome.storage.local.get(['appex_settings'], (res) => {
            const merged = Object.assign({}, DEFAULT_SETTINGS, res.appex_settings || {});
            // Quem já tinha configurado antes ficou com o nome do modelo antigo salvo
            // (o Google descontinuou e não existe tela pra trocar isso na mão) — corrige
            // sozinho aqui, sem precisar a pessoa reconfigurar nada.
            // "flash-lite" tem fila bem mais tranquila que o flash normal (modelo menor,
            // mais barato) — troca sozinho pra quem ficou com modelo antigo ou com o
            // flash cheio, que foi o que ficou dando "alta demanda" no teste.
            if (!merged.model || merged.model === 'gemini-2.0-flash' || merged.model === 'gemini-1.5-flash' || merged.model === 'gemini-3.8-flash') {
                merged.model = 'gemini-flash-lite-latest';
            }
            resolve(merged);
        });
    });
}

function getLocal(keys) {
    return new Promise((resolve) => chrome.storage.local.get(keys, resolve));
}

function setLocal(obj) {
    return new Promise((resolve) => chrome.storage.local.set(obj, resolve));
}

async function callGeminiOnce(settings, systemInstruction, historyParts, fileParts) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${settings.model}:generateContent?key=${settings.geminiApiKey}`;
    const userParts = [...fileParts, ...historyParts];
    const body = {
        system_instruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: 'user', parts: userParts }],
        generationConfig: { temperature: 0.25, maxOutputTokens: 220 }
    };
    // Sem isso, uma chamada que trava (serviço do Google lento, aba suspensa, etc.)
    // nunca resolve nem rejeita — e aí o "aiBusyChats" daquela conversa fica travado
    // pra sempre, bloqueando qualquer tentativa futura de resposta automática nela.
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    let resp;
    try {
        resp = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
            signal: controller.signal
        });
    } catch (err) {
        if (err.name === 'AbortError') throw new Error('O Gemini demorou demais pra responder (20s). Tente de novo.');
        throw err;
    } finally {
        clearTimeout(timeout);
    }
    const data = await resp.json();
    if (!resp.ok) {
        const msg = (data && data.error && data.error.message) || 'Erro ao chamar o Gemini';
        const err = new Error(msg);
        err.overloaded = resp.status === 503 || resp.status === 429 || /high demand|overloaded|quota/i.test(msg);
        throw err;
    }
    const candidate = data.candidates && data.candidates[0];
    const text = candidate && candidate.content && candidate.content.parts
        ? candidate.content.parts.map(p => p.text || '').join('\n').trim()
        : '';
    if (!text) throw new Error('O Gemini não retornou texto.');
    return text;
}

async function callGemini(settings, systemInstruction, historyParts, fileParts) {
    if (!settings.geminiApiKey) {
        throw new Error('Nenhuma chave de API do Gemini configurada. Abra as configurações do Apexx.');
    }
    // O modelo grátis do Gemini recusa de vez em quando por "alta demanda" — é
    // passageiro mesmo (a própria mensagem do Google diz isso), então tenta mais
    // uma vez sozinho antes de desistir e mostrar erro pra pessoa.
    try {
        return await callGeminiOnce(settings, systemInstruction, historyParts, fileParts);
    } catch (err) {
        if (!err.overloaded) throw err;
        await new Promise((r) => setTimeout(r, 4000));
        return await callGeminiOnce(settings, systemInstruction, historyParts, fileParts);
    }
}

function buildSystemInstruction(settings, chatMeta) {
    const personality = settings.playbook && settings.playbook.personality
        ? settings.playbook.personality
        : 'Seu nome é Sexta-feira. Você é uma atendente educada, objetiva e simpática de uma empresa.';
    const tags = (chatMeta && chatMeta.tags && chatMeta.tags.length) ? chatMeta.tags.join(', ') : 'nenhuma';
    return `${personality}

Você é um atendente de verdade, consciente do que já foi dito na conversa, não um robô que dispara qualquer coisa. Pra cada mensagem nova do cliente, siga sempre este raciocínio: 1) leia a pergunta ou mensagem do cliente, incluindo se ela tem mais de uma pergunta dentro dela; 2) releia o histórico abaixo (incluindo SUAS próprias respostas anteriores, marcadas como "Atendente") pra entender o que já foi dito e o que ainda falta; 3) só então escreva a resposta, curta, natural, cobrindo só o que ainda precisa ser respondido.

Isso vale tanto numa conversa que já estava rolando quanto numa conversa nova (histórico vazio ou apagado): nos dois casos, leia a mensagem do cliente, pense no contexto disponível, e responda de acordo. O raciocínio é sempre o mesmo, só muda quanto histórico existe pra olhar.

Regras:
- Responda em português do Brasil, de forma curta e natural, como em uma conversa real de WhatsApp. Máximo 2 frases curtas por resposta, sem enrolação.
- Escreva a resposta UMA ÚNICA VEZ. Nunca escreva um rascunho, releia e escreva de novo. A primeira frase que você escrever já é a resposta final, não repita a mesma ideia com outras palavras logo em seguida.
- Nunca use travessão (o símbolo "—") em nenhuma frase. Troque por vírgula, ponto ou ponto final, como alguém digitando no celular faria.
- Nunca diga que você é uma IA.
- Use o contexto do Playbook (arquivos anexados) como fonte de verdade sobre produtos, preços e políticas.
- Regra mais importante de todas: só responda quando isso realmente levar a conversa pra frente. Se a mensagem do cliente é só um fechamento, sem pergunta nenhuma e sem precisar de mais nada da sua parte (ex: "ok", "combinado", "obrigado", "entendi", "beleza", "👍"), a conversa ACABOU por enquanto. Nesse caso, NÃO escreva nenhuma mensagem de despedida, confirmação extra ou "qualquer coisa é só chamar" — responda com exatamente estas palavras, sem mais nada: SEM_RESPOSTA_NECESSARIA. Só escreva uma resposta de verdade quando o cliente perguntou algo, pediu algo, ou claramente espera que você diga mais alguma coisa.
- Quando a resposta for mesmo necessária (cliente perguntou ou pediu algo), escreva ela sempre, nunca devolva vazio.
- Se a mensagem do cliente tiver mais de uma pergunta (ex: cumprimento + pergunta sobre preço), escreva UMA ÚNICA resposta corrida que cobre tudo junto, como uma pessoa normal responderia numa única mensagem de WhatsApp. NUNCA escreva uma resposta pra cada pergunta separadamente e NUNCA junte respostas diferentes uma atrás da outra no mesmo texto (isso gera repetição, tipo responder "boa tarde" duas vezes ou repetir a mesma frase sobre preço duas vezes). Releia sua resposta antes de finalizar e confira se nenhuma frase ou ideia aparece repetida.
- Antes de escrever, confira suas próprias respostas anteriores nesta conversa pra nunca falar a mesma coisa de novo. Cada resposta sua tem que levar a conversa pra frente, nunca repetir o que você mesmo já disse.
- Se o cliente perguntou algo mas está só agradecendo ou confirmando dados que ele mesmo acabou de dar, responda de forma breve e educada, sem reabrir nenhuma etapa já concluída. NUNCA peça de novo um dado que o cliente já informou antes nesta mesma conversa (nome, CPF, CNPJ, endereço, e-mail etc). Se o histórico mostra que o cadastro ou alguma etapa já foi concluída, trate como concluída, não reinicie o processo do zero.
- Se a pessoa mandou várias mensagens seguidas repetindo a mesma coisa (ex: "oi", "tá aí?", "oi??"), escreva só UMA resposta cobrindo tudo, em vez de uma resposta pra cada mensagem.
- Nunca escreva duas respostas coladas uma na outra. Escreva só UMA resposta curta, de uma vez.
- Se precisar mandar um link (do Playbook, de um produto, de pagamento etc), copie ele exatamente como está escrito na sua fonte, caractere por caractere, sem adicionar nem remover nada: nunca coloque espaço em NENHUM lugar dentro do link, nem entre "go." e o resto do domínio, nem depois de "?" ou "&", nem em qualquer outro ponto. O link inteiro é UMA ÚNICA palavra, sem espaço nenhum no meio, do "http" até o final. Nunca mude maiúscula/minúscula, nunca invente nem resuma. Depois do link, não coloque ponto final nem nenhuma outra pontuação colada nele; se a frase terminar com o link, pare ali mesmo.
- Tags atuais desta conversa: ${tags}.`;
}

async function generateReply(request) {
    const settings = await getSettings();
    const { appex_chats } = await getLocal(['appex_chats']);
    const chats = appex_chats || {};
    const chatMeta = chats[request.chatKey] || {};
    const systemInstruction = buildSystemInstruction(settings, chatMeta);

    const fileParts = (settings.playbook.files || []).map(f => ({
        inline_data: { mime_type: f.mimeType, data: f.dataBase64 }
    }));

    const historyText = (request.history || [])
        .map(m => `${m.from === 'me' ? 'Atendente' : 'Cliente'}: ${m.text}`)
        .join('\n');

    // "followup": a ÚLTIMA mensagem já é do Atendente (nada novo do cliente pra responder).
    // Pede uma coisa diferente aqui — não "responda a pergunta do cliente" (não tem
    // pergunta nova nenhuma), e sim "olhe pra conversa inteira e sugira um próximo passo
    // natural" (um lembrete, uma pergunta de continuidade, etc.), sempre lendo a ÚLTIMA
    // mensagem de verdade pra não soar descolado do que já foi dito.
    const instructionText = request.kind === 'followup'
        ? `Histórico recente da conversa com ${request.contactName || 'o cliente'}:\n${historyText}\n\nA ÚLTIMA mensagem acima já é SUA (Atendente) — o cliente ainda não respondeu nada de novo. Releia a conversa inteira, principalmente essa sua última mensagem, e sugira UMA mensagem curta e natural de acompanhamento pra continuar essa conversa especificamente (não reinicie do zero, nem repita o que você já disse). Se não fizer sentido nenhum acompanhamento agora (ex: você já se despediu, ou está esperando uma resposta óbvia do cliente antes de continuar), responda exatamente: SEM_RESPOSTA_NECESSARIA.`
        : `Histórico recente da conversa com ${request.contactName || 'o cliente'}:\n${historyText}\n\nEscreva a próxima resposta do Atendente.`;
    const historyParts = [{ text: instructionText }];

    // Garantia extra, independente do modelo seguir a regra ou não: nunca deixa passar
    // travessão no texto final.
    const stripDashes = (text) => text.replace(/\s*[—–]\s*/g, ', ').replace(/,\s*,/g, ',').trim();

    // O modelo às vezes gruda duas respostas inteiras no mesmo texto, às vezes sem nem um
    // espaço entre elas (ex: "...serviços?Boa tarde!..."). Isso separa frase por frase e
    // descarta qualquer frase que já apareceu antes (igual ou quase igual), ficando só com
    // a primeira ocorrência de cada ideia.
    const dedupeRepeated = (text) => {
        // Bug real encontrado numa simulação: separar frase por frase usando "." como fim de
        // frase quebra um link no meio (domínio tem ponto, tipo "go.hotmart.com"), juntando
        // de novo com espaço onde não tinha nenhum — corrompendo o link antes até do corretor
        // de link (fixUrlSpacing) rodar. Protege cada link inteiro com um marcador antes de
        // separar, e só devolve ele de volta no final, intacto.
        const urls = [];
        const protectedText = text.replace(URL_PATTERN, (m) => {
            urls.push(m);
            return '\u0000URL' + (urls.length - 1) + '\u0000';
        });
        const spaced = protectedText.replace(/([.!?])(?=[A-ZÀ-Ú])/g, '$1 ');
        const sentences = spaced.match(/[^.!?]+[.!?]*/g) || [spaced];
        const normalize = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim();
        const seen = [];
        const kept = [];
        for (const raw of sentences) {
            const s = raw.trim();
            if (!s) continue;
            const norm = normalize(s);
            // Igual EXATO bloqueia sempre, não importa o tamanho (testado: frase curta
            // repetida igual "Oi! Tudo bem?Oi! Tudo bem?" passava batido antes, porque só
            // pegava duplicata com mais de 12 caracteres). O "contém" (uma frase dentro da
            // outra) só vale pra frase mais longa, pra não confundir "Ok." com "Ok, perfeito.".
            const isDuplicate = seen.some((prev) => prev === norm || (norm.length > 12 && (prev.includes(norm) || norm.includes(prev))));
            if (isDuplicate) continue;
            seen.push(norm);
            kept.push(s);
        }
        return kept.join(' ').trim().replace(/\u0000URL(\d+)\u0000/g, (_, i) => urls[Number(i)]);
    };

    // O modelo às vezes digita espaço sem querer no meio do link (ex: "go.hotmart.com" virar
    // "go. hotmart.com"). Dois bugs reais encontrados numa simulação, já corrigidos aqui:
    // 1) sem limite de repetição, grudava o RESTO DA FRASE inteira depois do link; 2) exigir
    // só "próxima letra minúscula" pra continuar também comia palavra normal de verdade
    // (ex: "https://link e aproveite" virava um "link" só, com "eaproveite" grudado). Agora
    // só considera continuação do link um pedaço que realmente PARECE link (tem número, "?"
    // ou "=" em algum lugar) — uma palavra comum do português nunca tem isso.
    const URL_PATTERN = /https?:\/\/\S+(?:\s+(?=\S*[0-9?&=])\S+){0,2}/g;
    const fixUrlSpacing = (text) => text.replace(URL_PATTERN, (url) => url.replace(/\s+/g, ''));

    // Quando o cliente só fechou a conversa (agradeceu, confirmou, "ok") sem pedir nada
    // novo, o modelo é instruído a devolver esse token em vez de inventar uma despedida —
    // isso vira "sem resposta nenhuma" aqui, igual se o Gemini tivesse devolvido vazio de
    // propósito. É o jeito de distinguir "não precisa responder" de "esqueceu de responder".
    const clean = (text) => {
        const t = fixUrlSpacing(stripDashes(dedupeRepeated(text)));
        if (/SEM_RESPOSTA_NECESSARIA/i.test(t)) return '';
        return t;
    };

    try {
        return clean(await callGemini(settings, systemInstruction, historyParts, fileParts));
    } catch (err) {
        // O modelo às vezes devolve vazio achando que "já respondeu tudo". Tenta mais
        // uma vez com um empurrão direto, em vez de deixar a conversa sem resposta nenhuma.
        if (!/não retornou texto/.test(err.message)) throw err;
        const nudge = historyParts[0].text + '\n\nIMPORTANTE: responda algo agora, mesmo que seja breve. Não devolva vazio.';
        return clean(await callGemini(settings, systemInstruction, [{ text: nudge }], fileParts));
    }
}

// Transcreve um áudio recebido no WhatsApp (nota de voz) direto com o Gemini — ele
// entende áudio nativamente, não precisa de um serviço de transcrição separado. O texto
// que volta aqui entra no histórico da conversa igual uma mensagem de texto normal, então
// o resto do código (resposta, dedupe, follow-up) nem precisa saber que veio de um áudio.
async function transcribeAudio(request) {
    const settings = await getSettings();
    const systemInstruction = 'Você transcreve áudios de WhatsApp. Escreva literalmente o que a pessoa fala no áudio, em português do Brasil, sem comentários nem introduções, só o texto falado. Se não conseguir entender nada, responda exatamente "[áudio incompreensível]".';
    const fileParts = [{ inline_data: { mime_type: request.mimeType || 'audio/ogg', data: request.audioBase64 } }];
    const text = await callGemini(settings, systemInstruction, [{ text: 'Transcreva o áudio.' }], fileParts);
    return text.trim();
}

// "Perfil do cliente": campos pequenos e personalizados (ex: {{dor}} = a principal dor/
// necessidade que o cliente menciona) que a Sexta-feira vai preenchendo sozinha, conversa
// a conversa, pra depois serem usados como variável em Disparo e em sequências de tag —
// igual {{nome}}, só que o valor vem do que ela "aprendeu" daquela pessoa em vez de ser
// sempre o mesmo dado fixo. Roda numa chamada separada e pequena (não entra junto na
// resposta normal pro cliente, pra nunca arriscar vazar instrução/JSON dentro da mensagem
// que ele recebe) e só acontece quando existe pelo menos um campo configurado.
async function extractProfileFields(request) {
    const settings = await getSettings();
    const fields = request.fields || [];
    if (!fields.length) return {};
    const fieldsDesc = fields.map(f => `- ${f.id}: ${f.description || f.label || f.id}`).join('\n');
    const systemInstruction = `Você lê uma conversa de atendimento e preenche um pequeno perfil sobre o cliente, com base SÓ no que ele disse de verdade na conversa (nunca invente). Responda em JSON puro, sem markdown, sem comentário, só o objeto. Para cada campo abaixo, coloque o valor encontrado (curto, poucas palavras) ou string vazia "" se a conversa ainda não deixou isso claro:\n${fieldsDesc}`;
    const historyText = (request.history || [])
        .map(m => `${m.from === 'me' ? 'Atendente' : 'Cliente'}: ${m.text}`)
        .join('\n');
    const raw = await callGemini(settings, systemInstruction, [{ text: historyText || '(conversa vazia)' }], []);
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return {};
    let parsed;
    try { parsed = JSON.parse(jsonMatch[0]); } catch (e) { return {}; }
    const result = {};
    for (const f of fields) {
        const v = parsed[f.id];
        if (typeof v === 'string' && v.trim()) result[f.id] = v.trim().slice(0, 200);
    }
    return result;
}

async function suggestTags(request) {
    const settings = await getSettings();
    const { appex_tags } = await getLocal(['appex_tags']);
    const tagNames = (appex_tags || []).map(t => t.name);
    const systemInstruction = `Você classifica conversas de atendimento com tags curtas. Responda APENAS com as tags separadas por vírgula, sem explicações. Use de preferência estas tags já existentes quando fizer sentido: ${tagNames.join(', ') || '(nenhuma ainda)'}.`;
    const historyText = (request.history || [])
        .map(m => `${m.from === 'me' ? 'Atendente' : 'Cliente'}: ${m.text}`)
        .join('\n');
    const reply = await callGemini(settings, systemInstruction, [{ text: historyText }], []);
    return reply.split(',').map(t => t.trim()).filter(Boolean).slice(0, 4);
}

// Sequência: uma fila de etapas por tag. Cada conversa anda pela fila sozinha —
// quando uma etapa dispara, a próxima só fica "devendo" depois do tempo dela, contado
// a partir do envio da etapa anterior (a primeira conta a partir da última mensagem
// real da conversa).
async function checkFollowups() {
    const { appex_chats, appex_sequences } = await getLocal(['appex_chats', 'appex_sequences']);
    const chats = appex_chats || {};
    const sequences = (appex_sequences || []).filter(s => s.enabled && s.steps && s.steps.length);
    if (!sequences.length) return;

    const now = Date.now();
    const due = [];
    const debugLines = [];

    Object.keys(chats).forEach(chatKey => {
        const chat = chats[chatKey];
        if (!chat.tags || !chat.tags.length) return;
        sequences.forEach(seq => {
            if (!chat.tags.includes(seq.tagId)) return;
            const progress = (chat.sequenceProgress || {})[seq.id] || { stepIndex: 0 };
            if (progress.stepIndex >= seq.steps.length) { debugLines.push(`${chatKey}: sequência da tag já terminou (etapa ${progress.stepIndex}/${seq.steps.length}).`); return; }

            const step = seq.steps[progress.stepIndex];
            // A primeira etapa conta a partir de QUANDO A TAG FOI MARCADA (é isso que a
            // tela diz: "dispara depois de X dias de marcar a tag") — não da última
            // mensagem da conversa, que é outra coisa e podia nem existir ainda.
            const anchor = progress.stepIndex === 0
                ? ((chat.tagAppliedAt && chat.tagAppliedAt[seq.tagId]) || Math.max(chat.lastInboundAt || 0, chat.lastOutboundAt || 0))
                : (progress.lastStepAt || 0);
            if (!anchor) { debugLines.push(`${chatKey}: sem âncora de tempo (tag marcada antes dessa correção, e sem mensagem registrada) — marque a tag de novo.`); return; }
            // Etapa programada pra um dia e horário certos (ex: "1 dia depois, às 09:00"),
            // contando a partir da âncora acima — não é só "N minutos depois" cru.
            const target = new Date(anchor);
            target.setDate(target.getDate() + (step.delayDays || 0));
            const [hh, mm] = (step.time || '09:00').split(':').map(Number);
            target.setHours(hh || 0, mm || 0, 0, 0);
            const ready = now >= target.getTime();
            debugLines.push(`${chatKey}: âncora=${new Date(anchor).toLocaleString('pt-BR')}, dispara em=${target.toLocaleString('pt-BR')}, agora=${new Date(now).toLocaleString('pt-BR')} -> ${ready ? 'PRONTO' : 'ainda não'}`);
            if (ready) due.push({ chatKey, chat, seq, step, stepIndex: progress.stepIndex });
        });
    });

    if (debugLines.length) {
        chrome.tabs.query({ url: '*://web.whatsapp.com/*' }, (tabs) => {
            if (tabs[0]) chrome.tabs.sendMessage(tabs[0].id, { type: 'appex_followup_debug', lines: debugLines });
        });
    }

    if (!due.length) return;

    chrome.tabs.query({ url: '*://web.whatsapp.com/*' }, (tabs) => {
        if (!tabs.length) return;
        const tabId = tabs[0].id;
        due.forEach(item => {
            chrome.tabs.sendMessage(tabId, {
                type: 'appex_run_followup',
                chatKey: item.chatKey,
                contactName: item.chat.name,
                message: item.step.message,
                file: item.step.file || null,
                useAI: item.step.useAI,
                sequenceId: item.seq.id,
                stepIndex: item.stepIndex
            });
        });
    });
}

async function checkCampaigns() {
    const tabs = await new Promise((resolve) => chrome.tabs.query({ url: '*://web.whatsapp.com/*' }, resolve));
    const tabId = tabs[0] && tabs[0].id;

    // Lê `appex_campaigns` só agora, logo antes de gravar (sem nenhum await no meio até o
    // setLocal lá embaixo) — a pessoa pode editar/excluir uma campanha na outra aba ao mesmo
    // tempo (mesmo ler-alterar-gravar do array inteiro, sem fila entre as duas abas); ler por
    // último encurta ao máximo essa janela de colisão, que antes incluía o tempo do
    // chrome.tabs.query inteiro entre a leitura e a gravação.
    const { appex_campaigns } = await getLocal(['appex_campaigns']);
    const campaigns = appex_campaigns || [];
    const due = campaigns.filter((c) => c.status === 'pending' && c.sendAt <= Date.now());
    if (!due.length) return;

    for (const c of due) {
        if (tabId != null) {
            // Bug real encontrado: antes marcava `status = 'sent'` na hora, sem confirmar que
            // o content script recebeu a mensagem. Se o alarme disparasse bem no instante em
            // que a aba do WhatsApp Web estava recarregando (ou logo depois da extensão
            // atualizar), a mensagem se perdia, nenhum `progress` chegava a ser criado — e
            // como o resgate de campanha travada só pega quem TEM progress (!done), essa
            // campanha ficava "sent" pra sempre sem nunca disparar e sem nenhum aviso. Agora só
            // marca 'sent' se a entrega foi confirmada; senão fica 'pending' e tenta de novo
            // no próximo alarme.
            const delivered = await new Promise((resolve) => {
                chrome.tabs.sendMessage(tabId, {
                    type: 'appex_run_campaign',
                    numbers: c.numbers,
                    message: c.message,
                    file: c.file || null,
                    messages: c.messages || null,
                    intervalSeconds: c.intervalSeconds || 0,
                    dailyLimit: c.dailyLimit || 0,
                    cancelIfReplied: c.cancelIfReplied || null,
                    createdAt: c.createdAt || c.sendAt,
                    campaignId: c.id
                }, () => resolve(!chrome.runtime.lastError));
            });
            if (delivered) c.status = 'sent';
        } else {
            c.status = 'failed'; // sem aba do WhatsApp Web aberta pra disparar
        }
    }
    await setLocal({ appex_campaigns: campaigns });
}

chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === FOLLOWUP_ALARM) {
        checkFollowups().catch(err => console.error('Apexx followup error', err));
    }
    if (alarm.name === CAMPAIGN_ALARM) {
        checkCampaigns().catch(err => console.error('Apexx campaign error', err));
    }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (!message || !message.type) return;

    if (message.type === 'appex_generate_reply') {
        generateReply(message)
            .then(reply => sendResponse({ ok: true, reply }))
            .catch(err => sendResponse({ ok: false, error: err.message }));
        return true;
    }

    if (message.type === 'appex_transcribe_audio') {
        transcribeAudio(message)
            .then(text => sendResponse({ ok: true, text }))
            .catch(err => sendResponse({ ok: false, error: err.message }));
        return true;
    }

    if (message.type === 'appex_suggest_tags') {
        suggestTags(message)
            .then(tags => sendResponse({ ok: true, tags }))
            .catch(err => sendResponse({ ok: false, error: err.message }));
        return true;
    }

    if (message.type === 'appex_extract_profile_fields') {
        extractProfileFields(message)
            .then(fields => sendResponse({ ok: true, fields }))
            .catch(err => sendResponse({ ok: false, error: err.message }));
        return true;
    }

    if (message.type === 'appex_open_options') {
        chrome.runtime.openOptionsPage();
        return;
    }

    // O painel dentro do WhatsApp Web (content script) não tem acesso a chrome.tabs,
    // então ele pede pro background repassar a mensagem pro próprio content.js da aba —
    // é exatamente a mesma mensagem que o popup.js antigo mandava com chrome.tabs.sendMessage.
    if (message.type === 'appex_relay_to_content' && sender.tab && sender.tab.id != null) {
        chrome.tabs.sendMessage(sender.tab.id, message.payload);
        return;
    }

});

// Ponte com o site da Apexx (apexx-mocha.vercel.app, liberado em
// externally_connectable no manifest): os Achadinhos/Cupons/Enquetes da Apexx
// criam uma campanha aqui dentro em vez de simular o envio. Usa a MESMA fila
// (`appex_campaigns`) e o MESMO alarme de 1 em 1 minuto (checkCampaigns) que já
// existia pro Disparo manual — nada novo pra disparar, só mais um jeito de
// colocar uma campanha na fila.
chrome.runtime.onMessageExternal.addListener((message, sender, sendResponse) => {
    if (message && message.type === 'apexx_ping') { sendResponse({ ok: true, pong: true }); return; }
    if (!message || message.type !== 'apexx_criar_campanha') return;
    (async () => {
        try {
            const numbers = Array.isArray(message.numbers) ? message.numbers.map(String).map((s) => s.trim()).filter(Boolean) : [];
            if (!numbers.length) { sendResponse({ ok: false, error: 'Nenhum número/grupo de destino.' }); return; }
            if (!message.message && !message.file) { sendResponse({ ok: false, error: 'Faltou a mensagem ou um anexo.' }); return; }
            const { appex_campaigns } = await getLocal(['appex_campaigns']);
            const campaigns = appex_campaigns || [];
            const sendAt = message.sendAt && message.sendAt > Date.now() ? message.sendAt : Date.now();
            const id = 'apexx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
            campaigns.push({
                id,
                numbers,
                message: message.message || '',
                file: message.file || null,
                messages: null,
                intervalSeconds: message.intervalSeconds || 0,
                dailyLimit: message.dailyLimit || 0,
                cancelIfReplied: null,
                createdAt: Date.now(),
                sendAt,
                status: 'pending',
                origemApexx: true
            });
            await setLocal({ appex_campaigns: campaigns });
            sendResponse({ ok: true, id });
        } catch (err) {
            sendResponse({ ok: false, error: err.message });
        }
    })();
    return true;
});
