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

## Formulário com anexos (fotos e PDF)

O formulário permite anexar fotos e PDF (até 3 MB no total). Para os anexos chegarem por email, o site usa a função `api/proposta.js` (Vercel) com o serviço [Resend](https://resend.com). Em Vercel > Settings > Environment Variables defina:

- `RESEND_API_KEY`: chave da API do Resend
- `MAIL_FROM`: remetente verificado no Resend, por exemplo `Greencom <site@greencom.pt>`
- `MAIL_TO`: (opcional) destinatário; por omissão `comercial@greencom.pt`

Depois de definir as variáveis, faça "Redeploy". Sem elas, o formulário abre o programa de email da pessoa com o pedido preenchido, mas **os ficheiros têm de ser anexados à mão** (o email não aceita anexos automáticos). A função não foi testada em produção.

## Notas

- Sem as variáveis acima, o formulário abre o programa de email da pessoa com o pedido para comercial@greencom.pt (não há base de dados).
- Os botões para as outras páginas mostram "Esta página estará disponível em breve."
- Falta a política de privacidade real (ver "Informação de privacidade em preparação").
