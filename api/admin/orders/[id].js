const { json, input, db, requireCloud, requireAdmin, STATUSES } = require('../../../lib/cloud-api');

module.exports = async function handler(req, res) {
  if (req.method !== 'PATCH') return json(res, 405, { error: 'Method not allowed.' }, { Allow: 'PATCH' });
  if (!requireAdmin(req, res) || !requireCloud(res)) return;
  try {
    const id = String(req.query.id || '').replace(/[^a-zA-Z0-9-]/g, '');
    const { status } = await input(req);
    if (!id || !STATUSES.includes(status)) return json(res, 400, { error: 'Invalid order id or status.' });
    const updated = await db(`orders?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status, updated_at: new Date().toISOString() }), headers: { Prefer: 'return=representation' } });
    return updated.length ? json(res, 200, updated[0]) : json(res, 404, { error: 'Order not found.' });
  } catch (error) { console.error('Order status update error:', error.message); return json(res, error.status || 500, { error: error.message }); }
};
