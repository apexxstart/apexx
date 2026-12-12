// Ponte mínima para abrir um número/conversa no WhatsApp Web via api.whatsapp.com/send.
// Usada apenas por window.openNumber(number, message?, delaySeconds?), chamada pelo appex-ai.js.

async function openNumberTab(number, message) {
    if (message) message = encodeURIComponent(message);
    return new Promise((resolve) => {
        let url = 'https://api.whatsapp.com/send?phone=' + number;
        if (message) url += '&text=' + message;
        let anchor = document.getElementById('whatsapp-message-sender');
        if (!anchor) {
            anchor = document.createElement('a');
            anchor.id = 'whatsapp-message-sender';
            document.body.append(anchor);
        }
        anchor.setAttribute('href', url);
        setTimeout(() => {
            anchor.click();
            resolve();
        }, 500);
    });
}

// Se o WhatsApp trocar esses atributos (`data-animate-modal-popup`/`-body`), essa checagem
// de "número inválido" nunca mais encontra o popup e passa a reportar sucesso sempre, mesmo
// pra número inválido, sem nenhum aviso. Esse contador é só pra deixar um rastro no console
// se isso acontecer: depois de várias aberturas sem NUNCA ver o popup, avisa uma vez.
let apexModalEverSeen = false;
let apexOpenNumberCalls = 0;

async function waitTillWindow() {
    const modal = document.querySelector('[data-animate-modal-popup="true"]');
    if (modal) {
        apexModalEverSeen = true;
        const body = document.querySelector('[data-animate-modal-body="true"]');
        const text = body ? body.innerHTML : '';
        if (!text.includes('invalid')) {
            await new Promise((r) => setTimeout(r, 500));
            await waitTillWindow();
        }
    }
}

async function hasOpened() {
    await waitTillWindow();
    return !document.querySelector('[data-animate-modal-popup="true"]');
}

async function openNumber(number, message, delaySeconds) {
    if (!delaySeconds) delaySeconds = 3;
    apexOpenNumberCalls++;
    await openNumberTab(number, message);
    return new Promise((resolve) => {
        setTimeout(async () => {
            const opened = await hasOpened();
            if (apexOpenNumberCalls === 15 && !apexModalEverSeen) {
                console.warn('[Apexx] nunca vi o popup de "número inválido" do WhatsApp em 15 aberturas — se o layout mudou, essa checagem pode estar sempre dando certo mesmo quando o número é inválido.');
            }
            resolve(opened);
        }, delaySeconds * 1000);
    });
}

window.openNumber = openNumber;
