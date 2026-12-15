# Servidor WhatsApp da Apexx (Baileys)

Processo Node que fica rodando o tempo todo e mantém a sessão do WhatsApp aberta
(QR Code ou código por telefone). Não roda na Vercel — função serverless lá morre
a cada chamada e perderia a sessão. Precisa de um host que mantenha o processo vivo:
Railway, Fly.io, Render (plano com processo persistente) ou uma VPS qualquer.

## Rotas (protegidas por header `x-api-key`)

- `POST /sessions/:id/start` — body opcional `{ "phone": "5511999999999" }`.
  Sem `phone`: gera QR Code. Com `phone`: gera código de pareamento por telefone.
- `GET /sessions/:id/status` — devolve `{ ok, status, qr, pairingCode, numero, error }`.
  `status` é `gerando` | `qr` | `connecting` | `connected` | `disconnected` | `erro`.
- `POST /sessions/:id/disconnect` — desconecta e apaga a sessão salva desse id.

Esse é exatamente o contrato que `api/whatsapp-start.js`, `api/whatsapp-status.js`
e `api/whatsapp-disconnect.js` (na Vercel) já chamam via `WA_SERVER_URL` — não
precisa mudar nada no front nem nessas funções, só apontar pra onde esse servidor
for implantado.

## Rodar local

```
cd server
npm install
cp .env.example .env
# edite WA_SERVER_KEY no .env pra uma chave aleatória grande
npm start
```

## Implantar (Railway, exemplo)

1. Crie um projeto novo no Railway, aponte pra pasta `server/` deste repo
   (ou suba só essa pasta num repo próprio).
2. Configure a variável de ambiente `WA_SERVER_KEY` com uma chave aleatória grande.
3. Deploy — o Railway já roda `npm install` + `npm start` sozinho.
4. Pegue a URL pública que o Railway dá (ex. `https://apexx-wa.up.railway.app`).
5. Na Vercel do projeto principal, configure:
   - `WA_SERVER_URL` = essa URL do Railway
   - `WA_SERVER_KEY` = a MESMA chave do passo 2

A partir daí, "Conectar WhatsApp agora" → "QR Code direto" no painel já usa isso
de verdade — sem mexer em mais nada.

## Custo

Isso é um processo rodando 24h, não uma função que só cobra por chamada — tem
custo fixo mensal no host escolhido (Railway/Fly/Render cobram por uso de CPU/RAM
do processo ligado). Sem `WA_SERVER_URL`/`WA_SERVER_KEY` configurados na Vercel,
o botão "QR Code direto" continua visível mas dá erro ao gerar — as outras formas
de conexão (extensão, API oficial da Meta) continuam funcionando normalmente sem
esse servidor.
