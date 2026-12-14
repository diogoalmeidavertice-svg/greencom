# Greencom Consulting — página principal

Site estático: um único ficheiro `index.html` (HTML, CSS e JavaScript, com imagens e logótipos incluídos). Não precisa de instalação nem de build.

## Publicar no GitHub

```bash
cd greencom-site
git init
git add .
git commit -m "Greencom: página principal"
git branch -M main
# com o GitHub CLI:
gh repo create greencom-site --private --source=. --push
# ou, sem o CLI: crie um repositório vazio em github.com e depois
# git remote add origin https://github.com/SEU-UTILIZADOR/greencom-site.git
# git push -u origin main
```

## Publicar no Vercel

**Opção A (a mais simples):** em vercel.com, "Add New… > Project", importe o repositório `greencom-site`. Em "Framework Preset" escolha **Other**; deixe Build Command e Output Directory vazios. "Deploy".

**Opção B (linha de comandos):**

```bash
npm i -g vercel
vercel        # pré-visualização
vercel --prod # produção
```

Para usar um domínio próprio (ex.: greencom.pt): Vercel > Project > Settings > Domains.

## Formulário «Vamos Conversar»

O formulário envia os pedidos para **Greencom CRM → Propostas Web Site**, exclusivamente para administradores. Aceita até 6 fotos (JPEG, PNG, WebP, GIF, HEIC ou HEIF) ou PDFs, com 3 MiB no total. Os ficheiros são guardados em armazenamento privado. O formulário não envia emails nem abre um programa de email.

Na Vercel, configurar as variáveis de produção da função `api/proposta.js`:

- `WEBSITE_INBOX_ENDPOINT`: URL HTTPS do webhook `/api/webhooks/website-requests` no CRM.
- `WEBSITE_INBOX_TOKEN`: segredo dedicado, também configurado no CRM (nunca publicar no cliente).

Aplicar primeiro a migração do CRM e publicar a respetiva versão antes de publicar o site. A função aceita a origem canónica `https://www.greencom.pt` e o domínio sem `www`.

Ao atualizar o site, manter `api/proposta.js` e o bloco do formulário em `index.html` desta versão. Uma cópia antiga pode voltar a encaminhar os pedidos por email em vez de os enviar ao CRM.
