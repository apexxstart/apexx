function getLocal(keys) {
    return new Promise((resolve) => chrome.storage.local.get(keys, resolve));
}
function setLocal(obj) {
    return new Promise((resolve) => chrome.storage.local.set(obj, resolve));
}

async function init() {
    const { appex_master_enabled } = await getLocal(['appex_master_enabled']);
    const enabled = appex_master_enabled !== false; // padrão: ligado
    document.getElementById('master_toggle').checked = enabled;
    updateStatusText(enabled);

    document.getElementById('master_toggle').addEventListener('change', async (e) => {
        const checked = e.target.checked;
        await setLocal({ appex_master_enabled: checked });
        updateStatusText(checked);
    });

}

function updateStatusText(enabled) {
    document.getElementById('status_text').textContent = enabled ? 'Ligado' : 'Desligado';
}

document.addEventListener('DOMContentLoaded', init);
