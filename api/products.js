const bundledProducts = require('../backend-data/products.json');
const { json, db, cloudConfigured } = require('../lib/cloud-api');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed.' }, { Allow: 'GET' });
  try {
    if (!cloudConfigured()) return json(res, 200, bundledProducts.filter(p => p.enabled !== false));
    const products = await db('products?select=*&enabled=eq.true&order=id.asc');
    return json(res, 200, products);
  } catch (error) {
    console.error('Products API error:', error.message);
    // Keep the storefront readable while database setup is pending or temporarily unavailable.
    return json(res, 200, bundledProducts.filter(p => p.enabled !== false), { 'X-Deep-Optical-Catalog': 'bundled-fallback' });
  }
};
