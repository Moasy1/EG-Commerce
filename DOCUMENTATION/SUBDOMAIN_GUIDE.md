# Independent Subdomain & Boutique Architecture Guide

**Project:** EG-Commerce Multi-Tenant Social Commerce Platform  
**Target Infrastructure:** Hostinger Cloud / VPS Hosting (`egyptian-commerce.com`)  
**Document Version:** 1.0.0 — Production Grade  
**Author:** Technical Architecture Consultation Team  

---

## 1. Executive Summary: What is the Subdomain Option?

In a standard e-commerce marketplace (like Amazon or Jumia), every seller is placed into a unified catalogue where competitors' products are displayed side-by-side. 

**The Subdomain Option transforms EG-Commerce into a hybrid between TikTok Shop and Shopify:**
1. **Central Marketplace (`egyptian-commerce.com`)**: Shoppable short-form video reels, multi-store discovery, and community interactions.
2. **Autonomous Merchant Boutiques (`<store-slug>.egyptian-commerce.com`)**: Every registered merchant receives an independent, white-labeled storefront with:
   - Dedicated branding, logo, banner, and theme color palette (Dark Luxury, Light Chic, Midnight).
   - Zero marketplace clutter (no competitor ads, no central navigation, no outside recommendations).
   - Dedicated boutique catalog, scoped shopping cart, and branded checkout.
   - Direct Bosta express courier shipping integration and InstaPay payment settlement.

---

## 2. Technical Mechanics: How Subdomain Routing Works

```
                                  Incoming Request
                                         │
                 ┌───────────────────────┴───────────────────────┐
                 ▼                                               ▼
         Host: egyptian-commerce.com            Host: drip-fit.egyptian-commerce.com
         (OR without ?subdomain parameter)      (OR with ?subdomain=drip-fit)
                 │                                               │
                 ▼                                               ▼
         isSubdomainMode = false                         isSubdomainMode = true
                 │                                               │
    ┌────────────┴────────────┐                     ┌────────────┴────────────┐
    ▼                         ▼                     ▼                         ▼
  Marketplace Header       Reels Video Feed       Isolated Header      Boutique Catalog
  Bottom Mobile Nav        Creator Studio         Scoped Cart          Branded Checkout
```

### A. Subdomain Detection Engine (`src/context/AppContext.jsx`)
The detection algorithm resolves the active tenant through a prioritized three-tier fallback:

```javascript
export function detectSubdomain() {
  const hostname = (window.location.hostname || '').toLowerCase().trim();
  const searchParams = new URLSearchParams(window.location.search);
  
  // Tier 1: Query parameter override (Development, Localhost, & Testing)
  // e.g., ?subdomain=drip-fit or ?store=onefourone
  const querySub = searchParams.get('subdomain') || searchParams.get('store');
  if (querySub) {
    return { isSubdomain: true, merchantSlug: querySub, merchantId: matched.id };
  }

  // Tier 2: Custom CNAME vanity domain mapping
  // e.g., shop.dripfitegypt.com pointing to Hostinger IP
  const customMatched = allKnown.find(m => m.customDomain && hostname.includes(m.customDomain));
  if (customMatched) {
    return { isSubdomain: true, merchantSlug: customMatched.slug, merchantId: customMatched.id };
  }

  // Tier 3: Hostname prefix on Hostinger production or localhost
  // e.g., drip-fit.egyptian-commerce.com or drip-fit.localhost:3000
  const parts = hostname.split('.');
  if (parts.length >= 3 && !ignored.includes(parts[0])) {
    return { isSubdomain: true, merchantSlug: parts[0], merchantId: matched.id };
  }

  return { isSubdomain: false, merchantSlug: null, merchantId: null };
}
```

### B. Layout Isolation Shell (`src/App.jsx`)
When `isSubdomainMode` evaluates to `true`:
- The central marketplace `<Header />` and mobile `<BottomNav />` are **completely unmounted**.
- The page renders exclusively inside the boutique layout:
  - `<MerchantStorefront />`: Dedicated hero cinema banner, announcement bar, trust pillars (Bosta 48h delivery, 100% inspection upon receipt), and verified badge.
  - `<ProductDetail />`: Scoped to the merchant's items.
  - `<UnifiedCart />` & `<Checkout />`: Pre-configured for direct delivery and merchant settlement.

---

## 3. Autonomous Merchant Provisioning Flow

When any new merchant registers via the signup form in `AuthModal.jsx`:

1. **Slug Allocation**: The store name (e.g., *"Al-Ahly Urban Fashion"*) is sanitized into a kebab-case slug: `al-ahly-urban-fashion`.
2. **Subdomain Reservation**: The platform assigns `al-ahly-urban-fashion.egyptian-commerce.com`.
3. **Shopify-Grade Theme Seeding**:
   - `themeMode`: `'luxury_dark'` with `#10b981` (emerald) accent.
   - `heroHeadline`: *"Al-Ahly Urban Fashion • تشكيلة حصرية فاخرة"*.
   - `trustBadges`: 4 pre-configured badges for Bosta express shipping, 100% genuine cotton guarantee, inspection on delivery, and direct WhatsApp support.
4. **Starter Catalog Seeding**: Two initial boutique SKUs are automatically added to the merchant's inventory:
   - `Signature Cotton Tee` (490 EGP, 35 units in stock, size/color variants).
   - `Tailored Urban Jacket` (890 EGP, 20 units in stock, size/color variants).
5. **Instant Celebration Modal**:
   The registration modal displays the provisioned subdomain link with a 1-click clipboard copy button, a direct *"Launch My Storefront"* button, and a link to the *"Merchant Dashboard"*.

---

## 4. Hostinger Hosting Configuration (hPanel Step-by-Step)

Because your platform is hosted on **Hostinger Cloud / Web Hosting (`egyptian-commerce.com`)**, setting up wildcard subdomains so every merchant store resolves automatically requires two simple configuration steps in Hostinger hPanel:

### Step 1: Add a Wildcard DNS Record in Hostinger hPanel
This ensures that **any** requested subdomain (e.g., `onefourone.egyptian-commerce.com`, `drip-fit.egyptian-commerce.com`, or any newly registered store) routes directly to your Hostinger server without needing to manually add DNS records for each new merchant.

1. Log in to **Hostinger hPanel** (`hpanel.hostinger.com`).
2. Navigate to **Domains** $\rightarrow$ select **`egyptian-commerce.com`** $\rightarrow$ **DNS / Nameservers**.
3. Under **Manage DNS records**, add a new record:
   - **Type:** `CNAME` (or `A`)
   - **Name:** `*` *(an asterisk represents all subdomains)*
   - **Points to:** `@` (or your Hostinger Server IP, e.g. `145.223.77.20`)
   - **TTL:** `14400`
4. Click **Add Record**.

```
Hostinger DNS Table Example:
Type    Name    Points to                   TTL
A       @       [Hostinger Server IP]       14400
CNAME   www     egyptian-commerce.com       14400
CNAME   *       egyptian-commerce.com       14400   <-- WILDCARD RECORD
```

### Step 2: Configure Web Server Subdomain Catch-All (`.htaccess`)
To instruct the Hostinger Apache/Nginx web server to route all wildcard subdomain traffic to your single React application root (`public_html/index.html`), ensure your `.htaccess` file in `public_html/` includes the SPA rewrite rules:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  
  # Forward API requests directly to Node.js backend
  RewriteRule ^api/(.*)$ http://127.0.0.1:3000/api/$1 [P,L]
  
  # Forward all other routes (including subdomains) to SPA index.html
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

*(Because the React SPA receives the full window URL, `detectSubdomain()` reads the subdomain from `window.location.hostname` and renders the correct boutique instantly!)*

### Step 3: SSL Certificate for Wildcard Subdomains
In **Hostinger hPanel $\rightarrow$ Websites $\rightarrow$ `egyptian-commerce.com` $\rightarrow$ Security $\rightarrow$ SSL**:
Hostinger's Let's Encrypt integration automatically issues lifetime Wildcard SSL for `*.egyptian-commerce.com`, ensuring all tenant storefronts display the secure green padlock (`https://`).

---

## 5. How to Test the Subdomain Option

### A. Local Development Testing
When testing on `localhost`, you can preview any merchant's isolated boutique using the built-in query parameter:
- **Drip Fit Official:** `http://localhost:5173/?subdomain=drip-fit`
- **One Four One:** `http://localhost:5173/?subdomain=onefourone`
- **Rakan Fragrances:** `http://localhost:5173/?subdomain=rakan`
- **Newly Registered Store:** `http://localhost:5173/?subdomain=<new-store-slug>`

### B. Hostinger Production Testing
Once deployed to Hostinger:
- **Direct Subdomain:** `https://onefourone.egyptian-commerce.com`
- **Parameter Fallback:** `https://egyptian-commerce.com/?subdomain=onefourone`
- Both URLs render the isolated boutique with zero central marketplace headers.

---

## 6. Summary Matrix: Marketplace vs. Subdomain Storefront

| Capability | Central Marketplace (`egyptian-commerce.com`) | Independent Boutique (`<slug>.egyptian-commerce.com`) |
| :--- | :--- | :--- |
| **Primary Audience** | General shoppers discovering trends | Dedicated brand customers & social followers |
| **Header & Nav** | Full marketplace nav (Reels, Hub, Categories) | Completely suppressed; clean boutique header |
| **Mobile Bottom Nav** | Visible (Feed, Shop, Cart, Profile) | Completely hidden for pure branded experience |
| **Product Catalog** | Aggregated from all 8+ verified Egyptian stores | Scoped 100% to this merchant's products |
| **Theme Customization**| Standard EG-Commerce red/slate design | Fully customizable (Luxury Dark, Emerald, Midnight) |
| **Trust Badges** | Global marketplace policies | Merchant-specific Bosta shipping & return terms |
| **Shopping Cart** | Multi-vendor combined cart | Focused single-merchant bag & checkout |

---

## 7. Autonomous Subdomain Provisioning on Hostinger (Zero Developer Intervention)

To achieve the true **Shopify-grade automated onboarding experience**, new merchants who register on `egyptian-commerce.com` must have their subdomain automatically created on Hostinger's servers without any manual intervention from developers or administrators.

### A. The End-to-End Registration Flow
```
1. Merchant Signs Up in AuthModal
   │
2. AuthService creates storeSlug & starter boutique products
   │
3. Server executes POST /api/subdomains/provision in background
   │
4. Server calls Hostinger REST API:
   POST https://api.hostinger.com/v1/hosting/websites/egyptian-commerce.com/domains
   Headers: Authorization: Bearer ${HOSTINGER_API_TOKEN}
   Body: { "type": "subdomain", "name": storeSlug, "usePublicDirectory": true }
   │
5. Hostinger creates VHost & DNS record in ~2 seconds
   │
6. Merchant is redirected to their live boutique:
   - Primary: https://{storeSlug}.egyptian-commerce.com
   - Immediate Gateway Fallback: https://egyptian-commerce.com/store/{storeSlug}
```

### B. Enabling Automated Hostinger API Provisioning in hPanel

To activate this automated background provisioner on your live Hostinger deployment:

1. **Generate your Hostinger API Token:**
   - Log in to your Hostinger hPanel ([hpanel.hostinger.com](https://hpanel.hostinger.com/)).
   - In the top right corner, click your **Profile icon** → **Account Settings**.
   - Navigate to the **API Tokens** (or **Access Tokens**) tab.
   - Click **Create Token**, give it a name (e.g. `EG-Commerce Subdomain Provisioner`), and select permissions (`Hosting: Manage` or `Full Access`).
   - Copy the generated token string.

2. **Add Token to Hostinger Web App Environment Variables:**
   - In Hostinger hPanel, navigate to your **Web App** (`egyptian-commerce.com`).
   - In the left sidebar, click **Environment variables** (right under *Deployments*).
   - Add a new variable:
     - **Name:** `HOSTINGER_API_TOKEN`
     - **Value:** `<paste_your_copied_token>`
   - Click **Save**.

3. **Verification:**
   - Any newly registered merchant will now trigger Hostinger's domain provisioning API immediately upon sign-up.
   - Hostinger registers the subdomain, points it to `public_html`, and provisions SSL certificates automatically.
   - If a customer visits the link before DNS propagates on their mobile network, the platform's instant gateway seamlessly routes them to the boutique without any 404 or downtime.

