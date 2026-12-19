const { json, input, db, requireCloud, requireAdmin, validateProduct } = require('../../lib/cloud-api');

module.exports = async function handler(req, res) {
  if (!['GET', 'POST', 'PUT'].includes(req.method)) return json(res, 405, { error: 'Method not allowed.' }, { Allow: 'GET, POST, PUT' });
  if (!requireAdmin(req, res) || !requireCloud(res)) return;
  try {
    if (req.method === 'GET') return json(res, 200, await db('products?select=*&order=id.desc'));
    if (req.method === 'PUT') {
      const id = Number(req.query.id);
      if (!Number.isSafeInteger(id) || id < 1) return json(res, 400, { error: 'Invalid product id.' });
      const current = await db(`products?select=*&id=eq.${id}`);
      if (!current.length) return json(res, 404, { error: 'Product not found.' });
      const payload = validateProduct(await input(req), current[0]);
      const updated = await db(`products?id=eq.${id}`, { method: 'PATCH', body: JSON.stringify(payload), headers: { Prefer: 'return=representation' } });
      return json(res, 200, updated[0]);
    }
    const payload = validateProduct(await input(req));
    return json(res, 201, (await db('products', { method: 'POST', body: JSON.stringify(payload), headers: { Prefer: 'return=representation' } }))[0]);
  } catch (error) {
    console.error('Admin products API error:', error.message);
    return json(res, error.status || 400, { error: error.message });
  }
};
