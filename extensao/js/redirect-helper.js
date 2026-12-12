// Só existe por causa do jeito que o Disparo abre número puro: um link pra
// api.whatsapp.com/send, que deveria voltar sozinho pro WhatsApp Web, mas às vezes para
// na tela "Abrir app / Continuar para o WhatsApp Web" em vez de voltar direto — foi isso
// que deixou gente presa numa aba de número desconhecido. Esse script só clica em
// "Continuar" (ou "Continue", se o navegador estiver em inglês) sozinho, assim que essa
// tela aparece, pra nunca mais travar esperando um clique manual.
(function () {
    function tryContinue() {
        const candidates = Array.from(document.querySelectorAll('a, button, [role="button"]'));
        const btn = candidates.find((el) => {
            const t = (el.textContent || '').trim().toLowerCase();
            return (t.includes('continuar') || t.includes('continue')) && t.includes('web');
        });
        if (btn) { btn.click(); return true; }
        return false;
    }
    let tries = 0;
    const interval = setInterval(() => {
        tries++;
        const found = tryContinue();
        if (found || tries > 25) {
            clearInterval(interval);
            // Se nunca achou o botão em 5s, desiste em silêncio — mas sem avisar, ninguém
            // percebe quando o WhatsApp mudar o texto do botão e a pessoa ficar presa aqui
            // sem saber por quê.
            if (!found) console.warn('[Apexx] não achei o botão "Continuar para o WhatsApp Web" em 5s — o texto do botão pode ter mudado.');
        }
    }, 200);
})();
