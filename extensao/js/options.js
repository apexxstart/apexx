const DEFAULT_SETTINGS = {
    geminiApiKey: '',
    mode: 'review',
    aiEnabledGlobal: false,
    aiOnlyUnsavedContacts: true,
    playbook: { personality: '', files: [] }
};

function getLocal(keys) {
    return new Promise((resolve) => chrome.storage.local.get(keys, resolve));
}
function setLocal(obj) {
    return new Promise((resolve) => chrome.storage.local.set(obj, resolve));
}

function escapeHtml(str) {
    return (str || '').replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

// ---------- Tabs ----------
document.querySelectorAll('.appex-nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.appex-nav-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.appex-tab').forEach((t) => t.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    });
});

// ---------- Identidade do navegador ----------
// Cada instalação (navegador/perfil) guarda seu próprio ID em chrome.storage.local, que já é
// isolado por navegador/perfil — nunca sincroniza entre eles. Isso só dá um nome visível a essa
// instância, pra diferenciar quando a extensão está em mais de um navegador na mesma máquina.
async function ensureInstallIdentity() {
    const { appex_install_id, appex_install_label } = await getLocal(['appex_install_id', 'appex_install_label']);
    let id = appex_install_id;
    if (!id) {
        id = crypto.randomUUID();
        await setLocal({ appex_install_id: id });
    }
    document.getElementById('install_label').value = appex_install_label || '';
    document.getElementById('install_id_hint').textContent = 'ID desta instalação: ' + id.slice(0, 8);
}

document.getElementById('install_label').addEventListener('change', async (e) => {
    await setLocal({ appex_install_label: e.target.value.trim() });
});

// ---------- IA & Playbook ----------
let currentFiles = [];

async function loadSettings() {
    const { appex_settings } = await getLocal(['appex_settings']);
    const settings = Object.assign({}, DEFAULT_SETTINGS, appex_settings || {});
    document.getElementById('gemini_key').value = settings.geminiApiKey || '';
    document.querySelector(`input[name="mode"][value="${settings.mode || 'review'}"]`).checked = true;
    document.getElementById('ai_global').checked = !!settings.aiEnabledGlobal;
    document.getElementById('ai_only_unsaved').checked = settings.aiOnlyUnsavedContacts !== false;
    document.getElementById('personality').value = (settings.playbook && settings.playbook.personality) || '';
    currentFiles = (settings.playbook && settings.playbook.files) || [];
    renderFileList();
}

function renderFileList() {
    const container = document.getElementById('file_list');
    container.innerHTML = '';
    currentFiles.forEach((f, idx) => {
        const row = document.createElement('div');
        row.className = 'appex-file-row';
        const left = document.createElement('span');
        left.textContent = `${f.name} (${Math.round((f.dataBase64.length * 0.75) / 1024)} KB)`;
        const remove = document.createElement('span');
        remove.className = 'appex-file-remove';
        remove.textContent = 'remover';
        remove.addEventListener('click', () => {
            currentFiles.splice(idx, 1);
            renderFileList();
        });
        row.appendChild(left);
        row.appendChild(remove);
        container.appendChild(row);
    });
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const result = reader.result;
            const base64 = result.substring(result.indexOf(',') + 1);
            resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function guessMime(file) {
    if (file.type) return file.type;
    if (file.name.endsWith('.md')) return 'text/markdown';
    if (file.name.endsWith('.txt')) return 'text/plain';
    return 'application/octet-stream';
}

document.getElementById('playbook_files').addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
        const dataBase64 = await fileToBase64(file);
        currentFiles.push({ name: file.name, mimeType: guessMime(file), dataBase64 });
    }
    renderFileList();
    e.target.value = '';
});

document.getElementById('save_ia').addEventListener('click', async () => {
    const settings = {
        geminiApiKey: document.getElementById('gemini_key').value.trim(),
        mode: document.querySelector('input[name="mode"]:checked').value,
        aiEnabledGlobal: document.getElementById('ai_global').checked,
        aiOnlyUnsavedContacts: document.getElementById('ai_only_unsaved').checked,
        playbook: {
            personality: document.getElementById('personality').value,
            files: currentFiles
        }
    };
    await setLocal({ appex_settings: settings });
    const status = document.getElementById('save_ia_status');
    status.textContent = 'Salvo!';
    setTimeout(() => (status.textContent = ''), 2000);
});

// ---------- Tags ----------
async function getTags() {
    const { appex_tags } = await getLocal(['appex_tags']);
    return appex_tags || [];
}

async function renderTags() {
    const tags = await getTags();
    const container = document.getElementById('tags_table');
    container.innerHTML = '';
    if (!tags.length) {
        container.innerHTML = '<div class="appex-hint">Nenhuma tag criada ainda.</div>';
    }
    tags.forEach((t) => {
        const row = document.createElement('div');
        row.className = 'appex-table-row';
        row.innerHTML = `<span class="appex-dot" style="background:${escapeHtml(t.color)}"></span><span class="grow">${escapeHtml(t.name)}</span><span class="appex-link-action" data-id="${escapeHtml(t.id)}">excluir</span>`;
        row.querySelector('.appex-link-action').addEventListener('click', async () => {
            const remaining = (await getTags()).filter((x) => x.id !== t.id);
            await setLocal({ appex_tags: remaining });
            renderTags();
            renderSeqTagOptions();
        });
        container.appendChild(row);
    });
    renderSeqTagOptions(tags);
}

document.getElementById('add_tag_btn').addEventListener('click', async () => {
    const nameInput = document.getElementById('new_tag_name');
    const colorInput = document.getElementById('new_tag_color');
    const name = nameInput.value.trim();
    if (!name) return;
    const tags = await getTags();
    tags.push({ id: 'tag_' + Date.now(), name, color: colorInput.value });
    await setLocal({ appex_tags: tags });
    nameInput.value = '';
    renderTags();
});

// ---------- Sequências de followup (uma por tag, etapas em fila) ----------
async function getChats() {
    const { appex_chats } = await getLocal(['appex_chats']);
    return appex_chats || {};
}

async function getSequences() {
    const { appex_sequences } = await getLocal(['appex_sequences']);
    return appex_sequences || [];
}

async function getSequenceForTag(tagId) {
    const sequences = await getSequences();
    return sequences.find((s) => s.tagId === tagId) || null;
}

// Resposta direta pra "como a extensão sabe pra qual conversa mandar": mostra ao
// vivo quais conversas já marcadas com essa tag vão receber a sequência.
async function updateSeqTagChats() {
    const tagId = document.getElementById('seq_tag').value;
    const box = document.getElementById('seq_tag_chats');
    if (!tagId) { box.textContent = ''; return; }
    const chats = await getChats();
    const names = Object.values(chats).filter((c) => (c.tags || []).includes(tagId)).map((c) => c.name);
    box.textContent = names.length
        ? `Conversas com essa tag agora: ${names.join(', ')}`
        : 'Nenhuma conversa com essa tag ainda. Marque a tag na conversa, dentro do WhatsApp Web.';
}

async function renderSeqTagOptions(tagsParam) {
    const tags = tagsParam || (await getTags());
    const select = document.getElementById('seq_tag');
    const prev = select.value;
    select.innerHTML = '';
    tags.forEach((t) => {
        const opt = document.createElement('option');
        opt.value = t.id;
        opt.textContent = t.name;
        select.appendChild(opt);
    });
    if (prev && tags.some((t) => t.id === prev)) select.value = prev;
    updateSeqTagChats();
    renderFlow();
}
document.getElementById('seq_tag').addEventListener('change', () => { updateSeqTagChats(); renderFlow(); });

// Desenha a sequência como um mapa mental horizontal: [Tag] -> [Etapa 1] -> [Etapa 2] -> ...
async function renderFlow() {
    const tagId = document.getElementById('seq_tag').value;
    const flow = document.getElementById('seq_flow');
    flow.innerHTML = '';
    if (!tagId) { flow.innerHTML = '<div class="appex-hint">Crie uma tag primeiro.</div>'; return; }

    const tags = await getTags();
    const tag = tags.find((t) => t.id === tagId);
    const seq = await getSequenceForTag(tagId);
    const steps = seq ? seq.steps : [];

    const tagNode = document.createElement('div');
    tagNode.className = 'appex-flow-node tag-node';
    tagNode.textContent = tag ? tag.name : '(tag)';
    flow.appendChild(tagNode);

    if (!steps.length) {
        const arrow = document.createElement('div');
        arrow.className = 'appex-flow-arrow';
        arrow.textContent = '→';
        flow.appendChild(arrow);
        const hint = document.createElement('div');
        hint.className = 'appex-hint';
        hint.style.alignSelf = 'center';
        hint.textContent = 'Nenhuma etapa ainda. Adicione abaixo.';
        flow.appendChild(hint);
        return;
    }

    steps.forEach((step, idx) => {
        const arrow = document.createElement('div');
        arrow.className = 'appex-flow-arrow';
        arrow.textContent = '→';
        flow.appendChild(arrow);

        const node = document.createElement('div');
        node.className = 'appex-flow-node';
        const days = step.delayDays || 0;
        const time = step.time || '09:00';
        const timeLabel = idx === 0
            ? (days > 0 ? `${days} dia(s) sem resposta, às ${time}` : `no mesmo dia, às ${time}`)
            : `+${days} dia(s) depois da etapa ${idx}, às ${time}`;
        node.innerHTML = `
            <div class="appex-flow-step-time">Etapa ${idx + 1} · ${escapeHtml(timeLabel)}</div>
            <div class="appex-flow-step-msg">"${escapeHtml(step.message.slice(0, 60))}${step.message.length > 60 ? '...' : ''}"</div>
            ${step.file ? `<div class="appex-flow-step-file">Anexo: ${escapeHtml(step.file.name)}</div>` : ''}
            ${step.useAI ? '<div class="appex-flow-step-file">Reescrita pela IA</div>' : ''}
            <div class="appex-flow-node-actions">
                <span class="appex-link-action" data-action="delete">excluir</span>
            </div>`;
        node.querySelector('[data-action="delete"]').addEventListener('click', async () => {
            const sequences = await getSequences();
            const s = sequences.find((x) => x.tagId === tagId);
            if (s) {
                s.steps.splice(idx, 1);
                await setLocal({ appex_sequences: sequences });
            }
            renderFlow();
        });
        flow.appendChild(node);
    });
}

document.getElementById('add_step_btn').addEventListener('click', async () => {
    const tagId = document.getElementById('seq_tag').value;
    // Bug real corrigido: essa tela gravava `delayMinutes`, mas o motor que executa as
    // sequências de verdade (dentro do painel, em appex-ai.js) só entende `delayDays` +
    // `time` (dias de espera + horário do disparo) — os dois formatos nunca foram
    // compatíveis, então toda etapa criada aqui virava "hoje às 09:00" na prática,
    // nunca o atraso que a pessoa configurou. Agora usa os MESMOS dois campos que o
    // painel dentro do WhatsApp já usa, pro mesmo dado ser lido do jeito certo.
    const delayDays = parseInt(document.getElementById('step_delay_days').value, 10) || 0;
    const time = document.getElementById('step_delay_time').value || '09:00';
    const message = document.getElementById('step_message').value.trim();
    const useAI = document.getElementById('step_use_ai').checked;
    if (!tagId || !message) return;
    const fileInput = document.getElementById('step_file');
    let file = null;
    if (fileInput.files[0]) {
        const f = fileInput.files[0];
        file = { name: f.name, mimeType: guessMime(f), dataBase64: await fileToBase64(f) };
    }
    const sequences = await getSequences();
    let seq = sequences.find((s) => s.tagId === tagId);
    if (!seq) {
        seq = { id: 'seq_' + Date.now(), tagId, enabled: true, steps: [] };
        sequences.push(seq);
    }
    seq.steps.push({ id: 'step_' + Date.now(), delayDays, time, message, file, useAI });
    await setLocal({ appex_sequences: sequences });
    document.getElementById('step_delay_days').value = '';
    document.getElementById('step_delay_time').value = '09:00';
    document.getElementById('step_message').value = '';
    document.getElementById('step_use_ai').checked = false;
    fileInput.value = '';
    renderFlow();
});

// ---------- Respostas rápidas ----------
async function getQuickReplies() {
    const { appex_quick_replies } = await getLocal(['appex_quick_replies']);
    return appex_quick_replies || [];
}

async function renderQuickReplies() {
    const list = await getQuickReplies();
    const container = document.getElementById('qr_table');
    container.innerHTML = '';
    if (!list.length) {
        container.innerHTML = '<div class="appex-hint">Nenhuma resposta rápida cadastrada ainda.</div>';
    }
    list.forEach((r) => {
        const row = document.createElement('div');
        row.className = 'appex-table-row';
        const label = document.createElement('span');
        label.className = 'grow';
        label.textContent = `${r.label}: "${r.message.slice(0, 50)}${r.message.length > 50 ? '...' : ''}"${r.file ? ' · anexo: ' + r.file.name : ''}${r.delaySeconds ? ' · ' + r.delaySeconds + 's automático' : ''}`;
        const del = document.createElement('span');
        del.className = 'appex-link-action';
        del.textContent = 'excluir';
        del.addEventListener('click', async () => {
            const remaining = (await getQuickReplies()).filter((x) => x.id !== r.id);
            await setLocal({ appex_quick_replies: remaining });
            renderQuickReplies();
        });
        row.appendChild(label);
        row.appendChild(del);
        container.appendChild(row);
    });
}

document.getElementById('add_qr_btn').addEventListener('click', async () => {
    const icon = document.getElementById('qr_icon').value.trim();
    const label = document.getElementById('qr_label').value.trim();
    const message = document.getElementById('qr_message').value.trim();
    if (!label || !message) return;
    const fileInput = document.getElementById('qr_file');
    let file = null;
    if (fileInput.files[0]) {
        const f = fileInput.files[0];
        file = { name: f.name, mimeType: guessMime(f), dataBase64: await fileToBase64(f) };
    }
    const delaySeconds = parseInt(document.getElementById('qr_delay').value, 10) || 0;
    const list = await getQuickReplies();
    list.push({ id: 'qr_' + Date.now(), icon, label, message, file, delaySeconds });
    await setLocal({ appex_quick_replies: list });
    document.getElementById('qr_icon').value = '';
    document.getElementById('qr_label').value = '';
    document.getElementById('qr_message').value = '';
    document.getElementById('qr_delay').value = '';
    fileInput.value = '';
    renderQuickReplies();
});

ensureInstallIdentity();
loadSettings();
renderTags();
renderSeqTagOptions();
renderQuickReplies();
