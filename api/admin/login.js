const crypto = require('node:crypto');
const { json, input, cookieHeader, signSession } = require('../../lib/cloud-api');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' }, { Allow: 'POST' });
  if (!process.env.ADMIN_PASSWORD || !process.env.SESSION_SECRET) return json(res, 503, { error: 'Set ADMIN_PASSWORD and SESSION_SECRET in Vercel → Settings → Environment Variables.' });
  try {
    const body = await input(req);
    const supplied = Buffer.from(String(body.password || ''));
    const expected = Buffer.from(process.env.ADMIN_PASSWORD);
    if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) return json(res, 401, { error: 'Incorrect admin password.' });
    const timestamp = String(Date.now());
    return json(res, 200, { ok: true }, { 'Set-Cookie': cookieHeader(`${timestamp}.${signSession(timestamp)}`, 8 * 60 * 60) });
  } catch (error) { return json(res, 400, { error: error.message }); }
};
