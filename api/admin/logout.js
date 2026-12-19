const { json, requireAdmin } = require('../../lib/cloud-api');

module.exports = function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' }, { Allow: 'POST' });
  if (!requireAdmin(req, res)) return;
  return json(res, 200, { ok: true }, { 'Set-Cookie': 'deep_admin=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0' });
};
