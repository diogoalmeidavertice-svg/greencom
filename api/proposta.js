const { createHmac } = require('node:crypto');
const { isIP } = require('node:net');

const maxBody = 3 * 1024 * 1024 + 64 * 1024;
const origins = new Set(['https://www.greencom.pt', 'https://greencom.pt']);

async function readBody(req) {
  if (Buffer.isBuffer(req.rawBody)) return req.rawBody.length <= maxBody ? req.rawBody : null;
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += bytes.length;
    if (size > maxBody) return null;
    chunks.push(bytes);
  }
  return Buffer.concat(chunks);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const fail = status => res.status(status).json({ ok: false });
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return fail(405); }
  if (!origins.has(req.headers.origin)) return fail(403);
  const contentType = req.headers['content-type'];
  const key = req.headers['idempotency-key'];
  if (typeof contentType !== 'string' || contentType.length > 150 || !/^multipart\/form-data\s*;/i.test(contentType)) return fail(415);
  if (typeof key !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key)) return fail(400);
  if (Number(req.headers['content-length']) > maxBody) return fail(413);

  const { WEBSITE_INBOX_ENDPOINT, WEBSITE_INBOX_TOKEN } = process.env;
  if (!WEBSITE_INBOX_ENDPOINT || !WEBSITE_INBOX_TOKEN) return fail(503);
  try {
    const endpoint = new URL(WEBSITE_INBOX_ENDPOINT);
    if (endpoint.protocol !== 'https:' || endpoint.username || endpoint.password) return fail(503);
    const body = await readBody(req);
    if (!body) return fail(413);
    const headers = { 'Content-Type': contentType, 'Idempotency-Key': key, Authorization: `Bearer ${WEBSITE_INBOX_TOKEN}` };
    const ip = req.headers['x-vercel-forwarded-for'];
    if (process.env.VERCEL === '1' && typeof ip === 'string' && isIP(ip)) {
      headers['X-Website-Rate-Bucket'] = createHmac('sha256', WEBSITE_INBOX_TOKEN).update(`website-rate:${Math.floor(Date.now() / 3600000)}:${ip}`).digest('hex');
    }
    const upstream = await fetch(endpoint, { method: 'POST', headers, body, redirect: 'error', signal: AbortSignal.timeout(22000) });
    if (upstream.ok && (await upstream.json()).ok === true) return res.status(200).json({ ok: true });
    return fail([400, 409, 413, 415, 429].includes(upstream.status) ? upstream.status : 503);
  } catch { return fail(503); }
};
