const crypto = require('node:crypto');
const { json, input, requireCloud, requireAdmin } = require('../../lib/cloud-api');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' }, { Allow: 'POST' });
  if (!requireAdmin(req, res) || !requireCloud(res)) return;
  try {
    const { mime, data } = await input(req);
    const extByMime = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
    if (!extByMime[mime] || typeof data !== 'string') return json(res, 400, { error: 'Choose a JPG, PNG, or WebP image.' });
    const bytes = Buffer.from(data, 'base64');
    if (!bytes.length || bytes.length > 5 * 1024 * 1024) return json(res, 413, { error: 'Images must be smaller than 5 MB.' });
    const projectUrl = process.env.SUPABASE_URL.replace(/\/$/, '');
    const filename = `${Date.now()}-${crypto.randomBytes(5).toString('hex')}.${extByMime[mime]}`;
    const response = await fetch(`${projectUrl}/storage/v1/object/catalog-images/${filename}`, { method: 'POST', headers: { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`, 'Content-Type': mime, 'x-upsert': 'false' }, body: bytes });
    if (!response.ok) { const detail = await response.text(); throw new Error(`Image upload failed (${response.status}). ${detail.slice(0, 240)}`); }
    return json(res, 201, { image: `${projectUrl}/storage/v1/object/public/catalog-images/${filename}` });
  } catch (error) { console.error('Admin upload error:', error.message); return json(res, 400, { error: error.message }); }
};
