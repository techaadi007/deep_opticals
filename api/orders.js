const { json, input, db, requireCloud, text } = require('../lib/cloud-api');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' }, { Allow: 'POST' });
  if (!requireCloud(res)) return;
  try {
    const body = await input(req);
    const customer = { name: text(body.customer?.name, 100), phone: text(body.customer?.phone, 30), address: text(body.customer?.address, 500) };
    if (customer.name.length < 2 || customer.phone.replace(/\D/g, '').length < 10 || !Array.isArray(body.items) || !body.items.length) return json(res, 400, { error: 'Customer name, valid phone, and products are required.' });
    const result = await db('rpc/place_deep_optical_order', { method: 'POST', body: JSON.stringify({ p_customer: customer, p_items: body.items }) });
    return json(res, 201, { orderId: result.orderId || result.order_id || result.id, message: 'Order request received.' });
  } catch (error) {
    console.error('Order API error:', error.message);
    return json(res, error.status === 409 ? 409 : error.status === 400 ? 409 : 500, { error: error.message || 'Could not save this order. Please contact Deep Optical on WhatsApp.' });
  }
};
