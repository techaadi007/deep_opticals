const { json, input, db, requireCloud, requireAdmin, validateProduct } = require('../../lib/cloud-api');

module.exports = async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) return json(res, 405, { error: 'Method not allowed.' }, { Allow: 'GET, POST' });
  if (!requireAdmin(req, res) || !requireCloud(res)) return;
  try {
    if (req.method === 'GET') return json(res, 200, await db('products?select=*&order=id.desc'));
    const payload = validateProduct(await input(req));
    return json(res, 201, (await db('products', { method: 'POST', body: JSON.stringify(payload), headers: { Prefer: 'return=representation' } }))[0]);
  } catch (error) {
    console.error('Admin products API error:', error.message);
    return json(res, error.status || 400, { error: error.message });
  }
};
