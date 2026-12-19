const { json, cloudConfigured } = require('../lib/cloud-api');

module.exports = function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed.' }, { Allow: 'GET' });
  return json(res, 200, { ok: true, runtime: 'vercel-functions', databaseConfigured: cloudConfigured() });
};
