# Appex Flow

Extensão para Chrome que roda por cima do WhatsApp Web: disparo/agendamento de mensagens em massa (recurso original, mantido) + agente de IA para atendimento, tags de conversa e sequências de followup automáticas (novo).

## Como instalar (modo desenvolvedor)

1. Abra `chrome://extensions`.
2. Ative "Modo do desenvolvedor" (canto superior direito).
3. Clique em "Carregar sem compactação" e selecione esta pasta (`Appex Flow`).
4. Abra o WhatsApp Web normalmente. Um ícone fixo (o "A" do Appex Flow) aparece no canto da tela.
5. O popup da extensão (clicar no ícone na barra do Chrome) é só um liga/desliga geral — tudo o resto acontece dentro do próprio WhatsApp Web.

## A interface embutida dentro do WhatsApp Web

- **Barra de respostas rápidas**: fica acima da caixa de mensagem, com um botão (chip) por resposta cadastrada — clique insere o texto (ou, se a resposta tiver um atraso em segundos configurado, ela mesma envia sozinha depois do tempo). Tem um botão **💾** pra salvar na hora o que você digitou como nova resposta, e um indicador de **tags** (🏷️ + bolinhas coloridas) da conversa aberta, com um mini-seletor ali mesmo.
- **Painel Appex Flow**: abre pelo ícone fixo no canto. Painel flutuante (não mexe no layout do WhatsApp) com 4 abas:
  - **Disparo**: envia agora ou agenda uma campanha (data e hora específicas) pra uma lista de números, com mensagem e/ou um anexo (documento, imagem ou vídeo). Mostra a lista de campanhas agendadas com status.
  - **IA**: liga/desliga o agente, geral ou só na conversa aberta.
  - **Tags**: marca tags na conversa aberta e mostra a sequência de followup ativa pra ela (ver abaixo).
  - **Respostas**: cadastra/edita/apaga respostas rápidas sem sair do WhatsApp.
- Configurações mais pesadas (chave do Gemini, Playbook, sequências de followup) ficam na página de opções — o painel tem um atalho "⚙ Configurações avançadas" no rodapé.

## Agente de IA

1. No painel → ⚙ Configurações avançadas → aba **IA & Playbook**: cole a API key do Gemini (grátis em https://aistudio.google.com/apikey), escolha o modelo, escreva a personalidade do agente e suba os arquivos do Playbook (catálogo, preços, políticas — PDF/TXT/MD).
2. Modo **Revisar antes de enviar** (mostra sugestão, você aprova) ou **Automático** (ela responde direto).
3. Por padrão a IA só responde **números sem contato salvo** (leads de anúncio) — dá pra desligar esse filtro.

## Tags e sequências de followup

- Crie tags na aba Tags do painel (ou nas configurações).
- Em **Configurações → Followups**, cada tag tem a sua **sequência**: uma fila de etapas (card com tempo + mensagem + anexo opcional) que dispara uma depois da outra enquanto a conversa não responder — desenhada como um mapa mental horizontal, tag → etapa 1 → etapa 2 → ...
- A aba Tags do painel mostra, pra conversa aberta, exatamente em qual etapa da sequência ela está.
- O computador precisa estar ligado, com o Chrome e o WhatsApp Web abertos, pra followups, campanhas agendadas e IA funcionarem — é uma extensão local, não um servidor na nuvem.

## Marca

Segue o Manual de Marca da Apexx: Zênite `#0E0E10` (fundo escuro), Pico `#E3A83B` (destaque, usado com moderação), Alvo `#C4691F` (apoio/hover), Brasa `#C13F35` (ações destrutivas), Grafite `#6B6B70`/`#9A9AA0` (texto secundário), Papel `#F7F5F1` (fundo/texto claro). Tipografia: Space Grotesk (wordmark/títulos) + IBM Plex Sans (texto/interface). Ícone: o "A" de pico duplo do manual (montanha dentro da montanha), desenhado do zero seguindo a construção descrita nele — a Apexx não tem uma logo própria fixa (é white-label).

## Limpeza em relação ao ZAPHUB 3.0 original

Esta extensão nasceu de um fork do ZAPHUB 3.0. Foi removido tudo que não tinha mais utilidade:
- `js/ga.js` — rastreador do Google Analytics mandando dados de uso pra conta da empresa dona da extensão original. Removido por completo (ficou só um stub inofensivo pra `_gaq.push(...)` não quebrar as poucas chamadas que sobraram dentro do `content.js`).
- Biblioteca `xlsx` (importação de CSV) — não é mais usada, removida.
- Pasta `_locales` e `default_locale` do manifest — não havia nenhum uso de `chrome.i18n`.
- Permissões `identity`, `identity.email`, `notifications` — não usadas em nenhum lugar do código atual.
- ~45 imagens em `logo/` (ícones de recursos premium, upload, relógio etc. da UI antiga) — nenhuma é referenciada pela interface atual.
- Todo o popup antigo (disparo em massa, anexos, upload de CSV, tela de planos/premium) — o popup agora é só o liga/desliga; o disparo em massa virou a aba Disparo do painel.

## Limitações atuais

- A identificação de cada conversa usa o **nome exibido no WhatsApp**, não o número de telefone (o WhatsApp Web não expõe o número de contatos salvos no DOM). Dois contatos com nome idêntico seriam tratados como a mesma conversa.
- A automação lê e escreve na tela do WhatsApp Web (sem API oculta). Se o WhatsApp mudar o layout do site, pode ser necessário ajustar os seletores em `js/appex-ai.js`.
- `js/content.js` (motor original de disparo em massa) continua minificado e tem funções antigas de "plano premium" que nunca mais são chamadas (não há mais UI que as acione) — foram deixadas como estão por serem inofensivas e por ser arriscado editar cirurgicamente um arquivo minificado de 76KB numa linha só.
- A chave do Gemini e o Playbook ficam salvos localmente (`chrome.storage.local`), não são enviados a nenhum servidor além da própria API do Google.

## Estrutura

- `js/content.js` — motor original de disparo em massa (número a número, anexos, lotes). Não foi editado.
- `js/appex-ai.js` — toda a interface embutida no WhatsApp Web: barra de respostas, painel (Disparo/IA/Tags/Respostas), leitura de conversas, IA, followups, campanhas com anexo.
- `js/background.js` — chamada à API do Gemini, checagem periódica de followups e campanhas agendadas (`chrome.alarms`).
- `options.html` / `js/options.js` — configurações avançadas (IA & Playbook, Tags, Respostas rápidas, Sequências de followup).
- `popup.html` / `js/popup.js` — liga/desliga geral da extensão.
