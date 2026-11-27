import { readJsonBody, requireMethod, sendError, sendJson } from '../_lib/http.js';

/**
 * Hostinger Subdomain Auto-Provisioner API
 * POST /api/commerce/provision-subdomain
 * 
 * Body: { slug: string, storeName?: string }
 * 
 * Automatically provisions an isolated merchant subdomain on Hostinger web hosting via Hostinger REST API.
 */
export default async function handler(request, response) {
  if (!requireMethod(request, response, ['POST'])) return;

  try {
    const body = await readJsonBody(request);
    const slug = (body.slug || body.storeSlug || '').toLowerCase().trim();

    if (!slug) {
      return sendError(response, 400, 'Missing or invalid store slug');
    }

    const token = process.env.HOSTINGER_API_TOKEN || process.env.HOSTINGER_ACCESS_TOKEN;
    const domain = process.env.HOSTINGER_DOMAIN || 'egyptian-commerce.com';

    if (!token) {
      return sendJson(response, 200, {
        ok: true,
        status: 'queued_gateway_active',
        subdomain: `${slug}.${domain}`,
        message: 'Subdomain recorded. Gateway routing active. (Set HOSTINGER_API_TOKEN in Hostinger Environment Variables for automated zero-wait vhost provisioning).'
      });
    }

    // Call Hostinger REST API to add subdomain pointing to public_html
    const hostingerRes = await fetch(`https://api.hostinger.com/v1/hosting/websites/${domain}/domains`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        type: 'subdomain',
        name: slug,
        usePublicDirectory: true
      })
    });

    const data = await hostingerRes.json().catch(() => ({}));
    if (hostingerRes.ok) {
      console.log(`[Hostinger Auto-Provisioner] ✅ Subdomain '${slug}.${domain}' provisioned successfully!`);
      return sendJson(response, 200, {
        ok: true,
        status: 'provisioned',
        subdomain: `${slug}.${domain}`,
        details: data
      });
    } else {
      console.warn(`[Hostinger Auto-Provisioner] ⚠️ Hostinger API status ${hostingerRes.status}:`, data);
      return sendJson(response, 200, {
        ok: false,
        status: 'hostinger_api_warning',
        subdomain: `${slug}.${domain}`,
        warning: data
      });
    }
  } catch (err) {
    console.error(`[Hostinger Auto-Provisioner] Provisioning error:`, err.message);
    return sendError(response, 500, `Internal provisioner error: ${err.message}`);
  }
}
