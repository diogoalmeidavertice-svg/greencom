// Função serverless do Vercel: recebe o pedido do formulário (JSON, com anexos em base64)
// e envia-o por email para comercial@greencom.pt através do Resend (https://resend.com).
// Variáveis de ambiente (Vercel > Settings > Environment Variables):
//   RESEND_API_KEY  chave da API do Resend
//   MAIL_FROM       remetente verificado no Resend, ex.: "Greencom <site@greencom.pt>"
//   MAIL_TO         (opcional) destinatário; por omissão comercial@greencom.pt

const MAX_BYTES = 3 * 1024 * 1024;
const MAX_FILES = 6;
const OK_TYPE = /^(image\/(jpeg|png|webp|gif|heic|heif)|application\/pdf)$/i;

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' });
  const b = req.body || {};
  const clean = (v, n = 2000) => String(v || '').replace(/[\r\n]+/g, ' ').slice(0, n).trim();
  const nome = clean(b.nome, 200), email = clean(b.email, 200);
  const mensagem = String(b.mensagem || '').slice(0, 5000).trim();
  if (!nome || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !mensagem)
    return res.status(400).json({ error: 'Dados em falta ou inválidos' });

  const anexos = Array.isArray(b.anexos) ? b.anexos.slice(0, MAX_FILES) : [];
  let total = 0;
  const attachments = [];
  for (const a of anexos) {
    const data = String(a.data || '');
    const size = Math.floor((data.length * 3) / 4);
    total += size;
    if (!OK_TYPE.test(String(a.type || '')) || total > MAX_BYTES)
      return res.status(400).json({ error: 'Anexo inválido ou demasiado grande' });
    attachments.push({ filename: clean(a.name, 150).replace(/[\\/]/g, '_') || 'anexo', content: data });
  }

  if (!process.env.RESEND_API_KEY || !process.env.MAIL_FROM)
    return res.status(500).json({ error: 'Envio de email não configurado' });

  const procura = clean(b.procura, 200);
  const text = [
    `Nome: ${nome}`, `Sou um(a): ${clean(b.tipo, 50)}`, `Email: ${email}`,
    `Telefone: ${clean(b.telefone, 50)}`, `O que procura: ${procura}`, '', mensagem,
    '', attachments.length ? `Anexos: ${attachments.map(a => a.filename).join(', ')}` : 'Sem anexos',
  ].join('\n');

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.MAIL_FROM,
      to: [process.env.MAIL_TO || 'comercial@greencom.pt'],
      reply_to: email,
      subject: `Pedido de proposta · ${procura}`,
      text,
      attachments,
    }),
  });
  if (!r.ok) return res.status(502).json({ error: 'Falha ao enviar email' });
  return res.status(200).json({ ok: true });
};
