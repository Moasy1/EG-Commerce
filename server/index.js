import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { MERCHANTS_DATA, INITIAL_PRODUCTS } from '../src/data/storesData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const dataDir = path.join(rootDir, 'data');
const uploadsDir = path.join(rootDir, 'public', 'uploads', 'reels');

const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

// Ensure data and uploads dirs exist
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const sharedReelsFile = path.join(dataDir, 'shared_reels.json');
const sharedUgcFile = path.join(dataDir, 'shared_ugc_content.json');
const sharedCommentsFile = path.join(dataDir, 'shared_comments.json');
const sharedUsersFile = path.join(dataDir, 'registered_users.json');
const sharedMerchantsFile = path.join(dataDir, 'shared_merchants.json');
const sharedProductsFile = path.join(dataDir, 'shared_products.json');
const sharedTelemetryFile = path.join(dataDir, 'telemetry_onboarding.json');

if (!fs.existsSync(sharedUsersFile)) fs.writeFileSync(sharedUsersFile, JSON.stringify({}, null, 2), 'utf-8');
if (!fs.existsSync(sharedMerchantsFile)) {
  writeJsonFile(sharedMerchantsFile, MERCHANTS_DATA);
}
if (!fs.existsSync(sharedProductsFile)) {
  writeJsonFile(sharedProductsFile, INITIAL_PRODUCTS);
}
if (!fs.existsSync(sharedTelemetryFile)) fs.writeFileSync(sharedTelemetryFile, JSON.stringify([], null, 2), 'utf-8');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function readJsonFile(filePath, fallback = []) {
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      if (content && content.trim()) {
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed)) {
          if (filePath === sharedMerchantsFile && parsed.length === 0) return MERCHANTS_DATA;
          if (filePath === sharedProductsFile && parsed.length === 0) return INITIAL_PRODUCTS;
        }
        return parsed;
      }
    }
  } catch (err) {
    console.warn(`[Hostinger Server] Error reading ${filePath}:`, err.message);
  }
  if (filePath === sharedMerchantsFile) return MERCHANTS_DATA;
  if (filePath === sharedProductsFile) return INITIAL_PRODUCTS;
  return fallback;
}

function writeJsonFile(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error(`[Hostinger Server] Error writing ${filePath}:`, err.message);
    return false;
  }
}

function generateStoreSlug(name, email, id) {
  const latin = (name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (latin && latin.length >= 2) return latin;
  const emailPrefix = (email || '').split('@')[0].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (emailPrefix && emailPrefix.length >= 2) return `${emailPrefix}-boutique`;
  const cleanId = String(id || Date.now()).replace(/[^a-z0-9]/gi, '').slice(-6).toLowerCase();
  return `boutique-${cleanId || 'store'}`;
}

async function provisionHostingerSubdomain(slug) {
  const cleanSlug = (slug || '').toLowerCase().trim();
  if (!cleanSlug) return { success: false, error: 'Empty slug' };

  const token = process.env.HOSTINGER_API_TOKEN || process.env.HOSTINGER_ACCESS_TOKEN;
  const domain = process.env.HOSTINGER_DOMAIN || 'egyptian-commerce.com';

  if (!token) {
    console.log(`[Hostinger Auto-Provisioner] ℹ️ Subdomain '${cleanSlug}.${domain}' recorded. (Add HOSTINGER_API_TOKEN in Hostinger hPanel to enable automatic vhost creation).`);
    return {
      success: true,
      status: 'gateway_active',
      subdomain: `${cleanSlug}.${domain}`,
      message: 'Subdomain recorded and active on gateway'
    };
  }

  try {
    console.log(`[Hostinger Auto-Provisioner] 🚀 Calling Hostinger API to create '${cleanSlug}.${domain}'...`);
    const response = await fetch(`https://api.hostinger.com/v1/hosting/websites/${domain}/domains`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        type: 'subdomain',
        name: cleanSlug,
        usePublicDirectory: true
      })
    });

    const data = await response.json().catch(() => ({}));
    if (response.ok) {
      console.log(`[Hostinger Auto-Provisioner] ✅ Subdomain '${cleanSlug}.${domain}' successfully provisioned on Hostinger!`);
      return { success: true, status: 'provisioned', subdomain: `${cleanSlug}.${domain}`, data };
    } else {
      console.warn(`[Hostinger Auto-Provisioner] ⚠️ Hostinger API responded with status ${response.status}:`, data);
      return { success: false, status: 'api_warning', error: data, subdomain: `${cleanSlug}.${domain}` };
    }
  } catch (err) {
    console.warn(`[Hostinger Auto-Provisioner] ⚠️ Hostinger API network error:`, err.message);
    return { success: false, status: 'network_warning', error: err.message, subdomain: `${cleanSlug}.${domain}` };
  }
}

function parseBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    const timer = setTimeout(() => resolve({}), 2000);
    req.on('data', chunk => { raw += chunk; });
    req.on('end', () => {
      clearTimeout(timer);
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (e) {
        resolve({});
      }
    });
    req.on('error', () => {
      clearTimeout(timer);
      resolve({});
    });
  });
}

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-filename');
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  if (req.method === 'OPTIONS') {
    setCors(res);
    res.writeHead(204);
    res.end();
    return;
  }

  setCors(res);

  // 1. Hostinger API: GET /api/reels
  if (req.method === 'GET' && pathname === '/api/reels') {
    let reels = readJsonFile(sharedReelsFile, []);
    const creatorId = parsedUrl.searchParams.get('creatorId');
    const merchantId = parsedUrl.searchParams.get('merchantId');
    const publisherId = parsedUrl.searchParams.get('publisherId');
    const storeSlug = parsedUrl.searchParams.get('storeSlug');
    const creatorHandle = parsedUrl.searchParams.get('creatorHandle');

    if (creatorId || merchantId || publisherId || storeSlug || creatorHandle) {
      reels = reels.filter(r => {
        if (creatorId && (r.creatorId === creatorId || r.publisherId === creatorId)) return true;
        if (merchantId && (
          r.merchantId === merchantId || 
          r.creatorId === merchantId || 
          (Array.isArray(r.products) && r.products.some(p => p.merchantId === merchantId))
        )) return true;
        if (publisherId && r.publisherId === publisherId) return true;
        if (storeSlug && (
          (r.storeSlug && r.storeSlug.toLowerCase() === storeSlug.toLowerCase()) ||
          (r.creatorHandle && r.creatorHandle.toLowerCase().includes(storeSlug.toLowerCase()))
        )) return true;
        if (creatorHandle && r.creatorHandle && r.creatorHandle.replace(/^@/, '').toLowerCase() === creatorHandle.replace(/^@/, '').toLowerCase()) return true;
        return false;
      });
    }

    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(reels));
    return;
  }

  // 2. Hostinger API: POST /api/reels
  if (req.method === 'POST' && pathname === '/api/reels') {
    const newReel = await parseBody(req);
    if (!newReel || !newReel.id) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Reel data with id is required' }));
      return;
    }

    newReel.publisherId = newReel.publisherId || newReel.creatorId || null;
    newReel.publisherRole = newReel.publisherRole || (newReel.isMerchantReel ? 'merchant' : 'creator');
    newReel.creatorHandle = newReel.creatorHandle || '@creator';
    newReel.creatorName = newReel.creatorName || 'صانع محتوى';
    newReel.isMerchantReel = Boolean(newReel.isMerchantReel) || (newReel.publisherRole === 'merchant');

    const current = readJsonFile(sharedReelsFile, []);
    const updated = [newReel, ...current.filter(r => r.id !== newReel.id)];
    writeJsonFile(sharedReelsFile, updated);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ success: true, reel: newReel }));
    return;
  }

  // 3. Hostinger API: DELETE /api/reels/:id
  if (req.method === 'DELETE' && pathname.startsWith('/api/reels')) {
    const reelId = pathname.replace('/api/reels/', '').trim() || parsedUrl.searchParams.get('id');
    const current = readJsonFile(sharedReelsFile, []);
    const filtered = current.filter(r => r.id !== reelId);
    writeJsonFile(sharedReelsFile, filtered);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, deleted: reelId }));
    return;
  }

  // 4. Hostinger API: POST /api/upload-video
  if (req.method === 'POST' && pathname === '/api/upload-video') {
    // Validate authorization header
    const authHeader = req.headers['authorization'] || '';
    if (!authHeader && process.env.NODE_ENV === 'production') {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Authentication required for video upload' }));
      return;
    }

    const rawFilename = req.headers['x-filename'] || 'video.mp4';
    let decodedFilename = 'video.mp4';
    try {
      decodedFilename = decodeURIComponent(rawFilename);
    } catch(e) {
      decodedFilename = rawFilename;
    }

    const rawExt = path.extname(decodedFilename).toLowerCase();
    const ALLOWED_EXTS = ['.mp4', '.webm', '.mov', '.mkv'];
    const ext = ALLOWED_EXTS.includes(rawExt) ? rawExt : '.mp4';
    const base = path.basename(decodedFilename, ext).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 35) || 'video';
    const filename = `reel-${Date.now()}-${base}${ext}`;
    const targetPath = path.resolve(uploadsDir, filename);

    // Defense-in-depth: Ensure path does not escape uploadsDir
    if (!targetPath.startsWith(path.resolve(uploadsDir))) {
      res.writeHead(403, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Invalid file target path' }));
      return;
    }

    const MAX_UPLOAD_SIZE = 50 * 1024 * 1024; // 50MB limit
    let totalBytes = 0;
    let sizeExceeded = false;

    const writeStream = fs.createWriteStream(targetPath);

    req.on('data', chunk => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_UPLOAD_SIZE && !sizeExceeded) {
        sizeExceeded = true;
        writeStream.destroy();
        try { if (fs.existsSync(targetPath)) fs.unlinkSync(targetPath); } catch (e) {}
        res.writeHead(413, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'File size exceeds 50MB limit' }));
      }
    });

    if (!sizeExceeded) {
      req.pipe(writeStream);
    }

    writeStream.on('finish', () => {
      if (sizeExceeded) return;
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({
        success: true,
        url: `/uploads/reels/${filename}`,
        filename,
        storage: 'hostinger-nodejs'
      }));
    });

    writeStream.on('error', (err) => {
      if (sizeExceeded) return;
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    });
    return;
  }

  // 5. Hostinger API: /api/ugc/content
  if (pathname === '/api/ugc/content') {
    if (req.method === 'GET') {
      let data = readJsonFile(sharedUgcFile, []);
      const creatorId = parsedUrl.searchParams.get('creatorId');
      const merchantId = parsedUrl.searchParams.get('merchantId');
      const publisherId = parsedUrl.searchParams.get('publisherId');

      if (creatorId || merchantId || publisherId) {
        data = data.filter(item => {
          if (creatorId && (item.creatorId === creatorId || item.publisherId === creatorId)) return true;
          if (merchantId && (item.merchantId === merchantId || item.creatorId === merchantId)) return true;
          if (publisherId && item.publisherId === publisherId) return true;
          return false;
        });
      }

      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(data));
      return;
    }
    if (req.method === 'POST') {
      const item = await parseBody(req);
      item.publisherId = item.publisherId || item.creatorId || null;
      item.publisherRole = item.publisherRole || (item.isMerchantReel ? 'merchant' : 'creator');

      const current = readJsonFile(sharedUgcFile, []);
      const updated = [item, ...current.filter(c => c.id !== item.id)];
      writeJsonFile(sharedUgcFile, updated);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ success: true, item }));
      return;
    }
  }

  // 6. Hostinger API: /api/comments
  if (pathname === '/api/comments') {
    const commentsStore = readJsonFile(sharedCommentsFile, {});
    if (req.method === 'GET') {
      const reelId = parsedUrl.searchParams.get('reelId');
      const list = reelId ? (commentsStore[reelId] || []) : commentsStore;
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(list));
      return;
    }
    if (req.method === 'POST') {
      const { reelId, comment } = await parseBody(req);
      if (reelId && comment) {
        const cur = commentsStore[reelId] || [];
        commentsStore[reelId] = [comment, ...cur.filter(c => c.id !== comment.id)];
        writeJsonFile(sharedCommentsFile, commentsStore);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true, comment }));
        return;
      }
    }
  }

  // 7. Hostinger API: GET & POST /api/users & /api/auth/register & /api/auth/login
  if (pathname === '/api/users' || pathname === '/api/auth/users') {
    const usersStore = readJsonFile(sharedUsersFile, {});
    if (req.method === 'GET') {
      const sanitized = {};
      for (const [key, val] of Object.entries(usersStore)) {
        if (val && typeof val === 'object') {
          const { password, ...safe } = val;
          sanitized[key] = safe;
        }
      }
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(sanitized));
      return;
    }
    if (req.method === 'POST') {
      try {
        const userData = await parseBody(req);
        const email = (userData.email || '').toLowerCase().trim();
        if (!email) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Email is required' }));
          return;
        }
        usersStore[email] = {
          ...userData,
          email,
          updated_at: new Date().toISOString()
        };
        writeJsonFile(sharedUsersFile, usersStore);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true, user: usersStore[email] }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
      return;
    }
  }

  if (req.method === 'POST' && pathname === '/api/auth/register') {
    try {
      const userData = await parseBody(req);
      const email = (userData.email || '').toLowerCase().trim();
      if (!email) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Email is required' }));
        return;
      }
      const usersStore = readJsonFile(sharedUsersFile, {});
      usersStore[email] = {
        ...userData,
        email,
        updated_at: new Date().toISOString()
      };
      writeJsonFile(sharedUsersFile, usersStore);

      // If registering as a merchant, auto-provision full Shopify-grade boutique & starter catalog
      if (userData.role === 'merchant') {
        const merchantsStore = readJsonFile(sharedMerchantsFile, []);
        const merchantName = userData.store_name || userData.name || `${email.split('@')[0]} Store`;
        const merchantId = userData.merchant_id || `m-${userData.id || Date.now()}`;
        const slug = userData.store_slug || userData.slug || generateStoreSlug(merchantName, email, merchantId);
        const newMerchant = {
          id: merchantId,
          user_id: userData.id,
          name: merchantName,
          shortName: merchantName,
          slug,
          handle: `@${slug}`,
          subdomain: `${slug}.egyptian-commerce.com`,
          customDomain: null,
          customDomainStatus: 'Active (SSL)',
          category: 'Egyptian Fashion & Retail',
          categoryAr: 'أزياء وتجارة مصرية معتمدة',
          bio: `🔥 متجر مصري موثق لـ ${merchantName} • تشكيلة أزياء حصرية وشحن سريع لجميع المحافظات`,
          established: '2026',
          rating: 5.0,
          reviewsCount: 1,
          verified: true,
          logo: userData.avatar_url || '/images/brands/dripfit_logo.png',
          banner: '/images/products/the_sharp_v_yellow_1.webp',
          announcement: '🔥 متجرك الجديد متاح الآن • شحن سريع لجميع المحافظات مع بوسطة ومعاينة قبل الدفع',
          promoCode: `${slug.toUpperCase().slice(0, 4)}10`,
          discountPct: 10,
          themeColor: '#0f172a',
          whatsapp: '+201000000000',
          instagram: `@${slug}`,
          bostaAccount: `BST-EG-${slug.toUpperCase().slice(0, 6)}`,
          instapayHandle: `${slug}@instapay`,
          themeConfig: {
            themeMode: 'luxury_dark',
            accentColor: '#10b981',
            fontFamily: 'sans',
            borderRadius: 'rounded-2xl',
            heroStyle: 'wide_cinema',
            heroHeadline: `${merchantName} • تشكيلة حصرية فاخرة`,
            heroSubheadline: '🔥 أزياء عصرية بخامات قطنية ممتازة وتصاميم متميزة مع شحن لجميع أنحاء الجمهورية',
            heroCtaText: 'تسوق التشكيلة الآن',
            productsGridCols: 3,
            showRatings: true,
            showStockBadges: true
          },
          layoutConfig: {
            showAnnouncementBar: true,
            showHeroBanner: true,
            showTrustBadges: true,
            showProductsCatalog: true,
            showCommunityReels: true,
            showSocialMediaFeed: true,
            showTestimonials: true,
            showContactSection: true,
            showWhatsAppFloat: true,
            showAboutUsTab: true,
            trustBadges: [
              { id: 'b1', icon: 'local_shipping', title: 'شحن سريع لجميع المحافظات', desc: 'توصيل لباب بيتك خلال 24-48 ساعة عبر بوسطة' },
              { id: 'b2', icon: 'verified', title: 'منتجات أصلية 100%', desc: 'ضمان الجودة العالية والخامات الفاخرة' },
              { id: 'b3', icon: 'assignment_return', title: 'معاينة عند الاستلام', desc: 'حق الاستبدال والمعاينة قبل الدفع' },
              { id: 'b4', icon: 'support_agent', title: 'خدمة عملاء فورية', desc: 'دعم سريع ومباشر' }
            ]
          }
        };
        const updatedMerchants = [newMerchant, ...merchantsStore.filter(m => m.id !== merchantId && m.slug !== slug)];
        writeJsonFile(sharedMerchantsFile, updatedMerchants);

        // Auto-provision Hostinger Subdomain in background
        provisionHostingerSubdomain(slug).catch(err => {
          console.warn('[Hostinger Server] Subdomain auto-provision notice:', err.message);
        });

        // Auto-seed starter products in shared_products.json if not already present
        const productsStore = readJsonFile(sharedProductsFile, []);
        const hasProducts = productsStore.some(p => p.merchantId === merchantId || p.merchant_id === merchantId);
        if (!hasProducts) {
          const starterSKUs = [
            {
              id: `prod-${String(merchantId).slice(0, 8)}-01`,
              merchantId: merchantId,
              merchant_id: merchantId,
              merchantName: merchantName,
              merchantSlug: slug,
              storeSlug: slug,
              title: `${merchantName} Signature Cotton Tee`,
              titleAr: `تيشيرت قطن مميز • ${merchantName}`,
              slug: `${slug}-signature-tee`,
              price: 490,
              originalPrice: 650,
              base_price: 490,
              sale_price: 490,
              stock: 35,
              stock_quantity: 35,
              category: "Men's Fashion",
              categorySlug: 'men',
              description: 'تيشيرت صيفي قطني فاخر 100% مع قصة أوفرسايز مريحة مناسبة للارتداء اليومي.',
              image: '/images/products/the_sharp_v_yellow_1.webp',
              images: ['/images/products/the_sharp_v_yellow_1.webp', '/images/products/the_sharp_v_yellow_2.webp'],
              rating: 5.0,
              reviewsCount: 8,
              sizes: ['M', 'L', 'XL', '2XL'],
              colors: ['Yellow', 'Black', 'White'],
              isSyndicated: true,
              status: 'active'
            },
            {
              id: `prod-${String(merchantId).slice(0, 8)}-02`,
              merchantId: merchantId,
              merchant_id: merchantId,
              merchantName: merchantName,
              merchantSlug: slug,
              storeSlug: slug,
              title: `${merchantName} Tailored Urban Jacket`,
              titleAr: `جاكيت أنيق كاجوال • ${merchantName}`,
              slug: `${slug}-urban-jacket`,
              price: 890,
              originalPrice: 1100,
              base_price: 890,
              sale_price: 890,
              stock: 20,
              stock_quantity: 20,
              category: "Men's Fashion",
              categorySlug: 'men',
              description: 'جاكيت خفيف بتطريز متقن وتصميم عصري يمنحك مظهراً جذاباً في كافة المناسبات.',
              image: '/images/products/fashion_citrine_blazer_1.webp',
              images: ['/images/products/fashion_citrine_blazer_1.webp'],
              rating: 4.9,
              reviewsCount: 12,
              sizes: ['M', 'L', 'XL'],
              colors: ['Navy', 'Black'],
              isSyndicated: true,
              status: 'active'
            }
          ];
          writeJsonFile(sharedProductsFile, [...starterSKUs, ...productsStore]);
        }
      }

      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ success: true, user: usersStore[email] }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // 7. Onboarding & Stuck User Telemetry Endpoint: POST & GET /api/telemetry/onboarding
  if (pathname === '/api/telemetry/onboarding') {
    const telemetryEvents = readJsonFile(sharedTelemetryFile, []);
    if (req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ success: true, count: telemetryEvents.length, events: telemetryEvents }));
      return;
    }
    if (req.method === 'POST') {
      try {
        const event = await parseBody(req);
        if (event && event.eventType) {
          const updated = [...telemetryEvents, { ...event, server_received_at: new Date().toISOString() }];
          if (updated.length > 500) updated.splice(0, updated.length - 500);
          writeJsonFile(sharedTelemetryFile, updated);
        }
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
      return;
    }
  }

  if (req.method === 'POST' && pathname === '/api/auth/login') {
    try {
      const { email, password } = await parseBody(req);
      const cleanEmail = (email || '').toLowerCase().trim();
      const usersStore = readJsonFile(sharedUsersFile, {});
      const user = usersStore[cleanEmail];
      if (!user) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'المستخدم غير موجود' }));
        return;
      }
      if (user.password && password && user.password !== password) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'كلمة المرور غير صحيحة' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ success: true, user, token: 'session-token-' + Date.now() }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // 8. Hostinger API: GET & POST /api/merchants
  if (pathname === '/api/merchants') {
    const merchantsStore = readJsonFile(sharedMerchantsFile, []);
    if (req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(merchantsStore));
      return;
    }
    if (req.method === 'POST') {
      try {
        const newMerchant = await parseBody(req);
        if (!newMerchant || !newMerchant.id) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Merchant id is required' }));
          return;
        }
        const updatedMerchants = [newMerchant, ...merchantsStore.filter(m => m.id !== newMerchant.id && m.slug !== newMerchant.slug)];
        writeJsonFile(sharedMerchantsFile, updatedMerchants);

        if (newMerchant.slug) {
          provisionHostingerSubdomain(newMerchant.slug).catch(err => {
            console.warn('[Hostinger Server] Subdomain auto-provision notice:', err.message);
          });
        }

        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true, merchant: newMerchant }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
      return;
    }
  }

  // 8b. Hostinger API: POST /api/subdomains/provision
  if (pathname === '/api/subdomains/provision' && req.method === 'POST') {
    try {
      const body = await parseBody(req);
      const slug = (body.slug || body.storeSlug || '').toLowerCase().trim();
      if (!slug) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Store slug is required' }));
        return;
      }
      const result = await provisionHostingerSubdomain(slug);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(result));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // 8c. Hostinger Theme Studio API: GET & POST /api/merchants/theme
  if (pathname === '/api/merchants/theme') {
    const merchantsStore = readJsonFile(sharedMerchantsFile, []);
    const searchParams = parsedUrl.searchParams;
    const querySlug = (searchParams.get('slug') || '').toLowerCase().trim();

    if (req.method === 'GET') {
      const match = merchantsStore.find(m => m.slug?.toLowerCase() === querySlug || m.id === querySlug);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({
        ok: true,
        slug: querySlug,
        builderData: match?.builderData || null
      }));
      return;
    }

    if (req.method === 'POST') {
      try {
        const body = await parseBody(req);
        const targetSlug = (body.slug || querySlug || '').toLowerCase().trim();
        const builderData = body.builderData;

        if (!targetSlug) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Store slug is required' }));
          return;
        }

        const updatedMerchants = merchantsStore.map(m => {
          if (m.slug?.toLowerCase() === targetSlug || m.id === targetSlug) {
            return {
              ...m,
              builderData,
              themeConfig: {
                ...(m.themeConfig || {}),
                accentColor: builderData?.announcementBar?.bgColor || m.themeConfig?.accentColor
              }
            };
          }
          return m;
        });

        writeJsonFile(sharedMerchantsFile, updatedMerchants);
        console.log(`[Theme Studio API] ✅ Saved builder layout for store: ${targetSlug}`);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: true, slug: targetSlug, message: 'Theme saved successfully' }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
      return;
    }
  }

  // 9. Hostinger API: GET & POST /api/products
  if (pathname === '/api/products') {
    const productsStore = readJsonFile(sharedProductsFile, []);
    if (req.method === 'GET') {
      const merchantId = parsedUrl.searchParams.get('merchantId');
      const list = merchantId ? productsStore.filter(p => p.merchantId === merchantId || p.merchant_id === merchantId) : productsStore;
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(list));
      return;
    }
    if (req.method === 'POST') {
      try {
        const newProduct = await parseBody(req);
        if (!newProduct || !newProduct.id) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Product id is required' }));
          return;
        }
        const updatedProducts = [newProduct, ...productsStore.filter(p => p.id !== newProduct.id)];
        writeJsonFile(sharedProductsFile, updatedProducts);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true, product: newProduct }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
      return;
    }
  }

  // 6.5 Hostinger API: POST /api/commerce/admin-reset-password or /api/admin-reset-password
  if (req.method === 'POST' && (pathname === '/api/commerce/admin-reset-password' || pathname === '/api/admin-reset-password')) {
    const authHeader = req.headers['authorization'] || req.headers['x-admin-token'] || '';
    const adminToken = authHeader.replace(/^Bearer\s+/i, '').trim();
    const expectedSecret = process.env.ADMIN_API_SECRET;

    if (!expectedSecret || adminToken !== expectedSecret) {
      res.writeHead(401, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Unauthorized: Valid administrative credentials required' }));
      return;
    }

    const body = await parseBody(req);
    const { userId, newPassword, email } = body || {};

    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Password must be at least 6 characters long' }));
      return;
    }

    if (!userId && !email) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'userId or email is required' }));
      return;
    }

    let supabaseUpdated = false;
    let supabaseError = null;

    // Try Supabase Admin API if service role key is configured
    const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://dbufgbonhnoridenwjry.supabase.co';
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (serviceKey && userId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
      try {
        const fetchRes = await fetch(`${supabaseUrl.replace(/\/+$/, '')}/auth/v1/admin/users/${userId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'apikey': serviceKey,
            'Authorization': `Bearer ${serviceKey}`
          },
          body: JSON.stringify({ password: newPassword })
        });
        if (fetchRes.ok) {
          supabaseUpdated = true;
        } else {
          const errText = await fetchRes.text();
          supabaseError = `Supabase admin error: ${fetchRes.status} ${errText}`;
        }
      } catch (e) {
        supabaseError = e.message;
      }
    }

    // Persist to local server data store
    const registeredUsersFile = path.join(dataDir, 'registered_users.json');
    const registeredUsers = readJsonFile(registeredUsersFile, []);
    let userFound = false;

    for (const u of registeredUsers) {
      if ((userId && u.id === userId) || (email && u.email && u.email.toLowerCase() === email.toLowerCase())) {
        u.password = newPassword;
        u.updated_at = new Date().toISOString();
        userFound = true;
        break;
      }
    }

    if (!userFound) {
      registeredUsers.push({
        id: userId || `u-${Date.now()}`,
        email: email || '',
        password: newPassword,
        updated_at: new Date().toISOString()
      });
    }

    writeJsonFile(registeredUsersFile, registeredUsers);

    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      success: true,
      message: 'Password reset successfully',
      userId,
      email,
      supabaseUpdated,
      supabaseError
    }));
    return;
  }

  // 7. Static file streaming (uploaded videos in public/uploads/ or built assets in dist/)
  let candidateFile = path.join(distDir, pathname);
  if (pathname.startsWith('/uploads/reels/')) {
    const videoFile = pathname.replace('/uploads/reels/', '');
    candidateFile = path.join(uploadsDir, videoFile);
  } else if (!fs.existsSync(candidateFile) && fs.existsSync(path.join(rootDir, 'public', pathname))) {
    candidateFile = path.join(rootDir, 'public', pathname);
  }

  // Path traversal prevention: Verify target is strictly within authorized directories
  const resolvedCandidate = path.resolve(candidateFile);
  const isAuthorized = resolvedCandidate.startsWith(path.resolve(distDir)) ||
                       resolvedCandidate.startsWith(path.resolve(uploadsDir)) ||
                       resolvedCandidate.startsWith(path.resolve(rootDir, 'public'));

  if (!isAuthorized) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Forbidden');
    return;
  }

  if (fs.existsSync(candidateFile) && fs.statSync(candidateFile).isFile()) {
    const ext = path.extname(candidateFile).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(candidateFile).pipe(res);
    return;
  }

  // 8. Single Page App fallback (serve dist/index.html)
  const indexHtml = path.join(distDir, 'index.html');
  if (fs.existsSync(indexHtml)) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(indexHtml).pipe(res);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

server.listen(PORT, HOST, () => {
  console.log(`[Hostinger Server] Running in production at http://${HOST}:${PORT}`);
});
