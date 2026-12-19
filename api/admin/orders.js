const { json, db, requireCloud, requireAdmin } = require('../../lib/cloud-api');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed.' }, { Allow: 'GET' });
  if (!requireAdmin(req, res) || !requireCloud(res)) return;
  try { return json(res, 200, await db('orders?select=*&order=created_at.desc')); }
  catch (error) { console.error('Admin orders API error:', error.message); return json(res, 500, { error: error.message }); }
};
