# 04 - Complete Route, API & Database Audit

**Target System:** EG-Commerce  
**Scope:** Inventory of all frontend application routes, backend API routes, route-to-database mappings, placeholder detection, and verified operational statuses.

---

## 1. Route Discovery & Architectural Routing Model

The application employs a **hybrid routing architecture**:
1. **Client-Side Tab State (`AppContext.jsx`):** Primary routing is managed in React state via `activeTab` (`AppContext.jsx` lines 146–200). 
2. **Synthetic URL Synchronization:** `window.history.pushState` and `window.addEventListener('popstate')` are manually wired in `AppContext.jsx` to map URL paths to tab state (e.g., `/shop`, `/product/:id`, `/store/:slug`).
3. **Subdomain Boutique Detection:** The hostname is inspected at runtime (`detectSubdomain()`). If a subdomain (e.g., `onefourone.localhost` or `?subdomain=talieska`) is detected, the entire application switches into "Boutique Mode," suppressing the main platform Header and BottomNav.
4. **Backend Server Routes:** Routes are served either through Vercel Serverless Functions (`api/commerce/*.js`), standalone Node HTTP server (`server/index.js`), or Hostinger Apache/PHP (`public/api/*.php`).

---

## 2. Complete Application Route Inventory

### A. Frontend Application Routes

| Route URL Path | Primary Component | Tab Key | Access Control | Role Requirements | Target Data Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/` or `/reels` | `DiscoverReels.jsx` | `reels` | Public | None | Hostinger API / Supabase / Mock JSON |
| `/shop` or `/marketplace` | `Marketplace.jsx` | `shop` | Public | None | Supabase `products` / `storesData.js` |
| `/category/:slug` | `CategoryPage.jsx` | `category` | Public | None | `ProductService.CATEGORIES_DATA` |
| `/product/:id` | `ProductDetail.jsx` | `product` | Public | None | `ProductService.getProductById()` |
| `/cart` | `UnifiedCart.jsx` | `cart` | Public | None (Guest session or User ID) | `CartService` (Supabase / localStorage) |
| `/checkout` | `Checkout.jsx` | `checkout` | Public | None (Collects customer contact info) | `OrderService.createOrder()` |
| `/tracking` | `OrderTracking.jsx` | `tracking` | Public | None (Can query by ID/AWB) | `OrderService.getOrders()` / `sessionStorage` |
| `/rewards` | `RewardsHub.jsx` | `rewards` | Public | None (Displays balance for active user) | `RewardService` (Supabase `profiles` / mock) |
| `/studio` or `/creator` | `CreatorStudio.jsx` | `studio` | Protected | `creator`, `merchant`, `admin`, `superadmin` | `UgcService` / `DesktopCreatorAnalytics` |
| `/dashboard` or `/merchant` | `MerchantDashboard.jsx` | `dashboard` | Protected | `merchant`, `admin`, `superadmin` | `MerchantService` / `DesktopSellerDashboard` |
| `/add-product` | `AddProductStudio.jsx` | `add_product` | Protected | `merchant`, `admin`, `superadmin` | `ProductService` / Video Upload API |
| `/merchant_campaign` | `MerchantCampaign.jsx` | `merchant_campaign` | Protected | `merchant`, `admin`, `superadmin` | `UgcService` (Supabase `ugc_campaigns`) |
| `/admin` or `/superadmin` | `AdminDashboard.jsx` | `admin` | Protected | `admin`, `superadmin` | `AdminService` / `OrderService` |
| `/delivery` | `DeliveryDashboard.jsx` | `delivery` | Protected | `driver`, `admin`, `superadmin` | Component state / mock orders |
| `/storefront` or `/store/:slug`| `MerchantStorefront.jsx` | `storefront`| Public | None | `ProductService` / `MERCHANTS_DATA` |
| `/profile/:handle` | `SocialProfile.jsx` | `profile` | Public | None | `socialService` / `SOCIAL_PROFILES` |
| `/closet` | `ProfileCloset.jsx` | `closet` | Public | None | `localStorage.getItem('eg_saved_reels')` |
| `/settings` | `Settings.jsx` | `settings` | Public | None | `AuthService` / Supabase `profiles` |
| `/showcase` | `ScreenShowcase.jsx` | `showcase` | Public | None | Static showcase screens |

---

### B. Backend API Route Inventory

| Route URL | HTTP Method | Runtime / Handler | Auth Required | Intended Database / Target | Verified Status |
| :--- | :---: | :--- | :--- | :--- | :--- |
| `/api/reels` | GET | `server/index.js` & `reels.php` | None | `data/shared_reels.json` | **PARTIALLY FUNCTIONAL** |
| `/api/reels` | POST | `server/index.js` & `reels.php` | None | `data/shared_reels.json` | **PARTIALLY FUNCTIONAL** |
| `/api/reels/:id` | DELETE | `server/index.js` & `reels.php` | None | `data/shared_reels.json` | **PARTIALLY FUNCTIONAL** |
| `/api/upload-video` | POST | `server/index.js` & `upload-video.php`| None | `public/uploads/reels/` | **SECURITY RISK** |
| `/api/comments` | GET | `server/index.js` & `comments.php` | None | `data/shared_comments.json` | **DISCONNECTED** |
| `/api/comments` | POST | `server/index.js` & `comments.php` | None | `data/shared_comments.json` | **DISCONNECTED** |
| `/api/ugc/content` | GET | `server/index.js` & `ugc.php` | None | `data/shared_ugc_content.json` | **PARTIALLY FUNCTIONAL** |
| `/api/ugc/content` | POST | `server/index.js` & `ugc.php` | None | `data/shared_ugc_content.json` | **PARTIALLY FUNCTIONAL** |
| `/api/users` | GET | `server/index.js` | None | `data/registered_users.json` | **SECURITY RISK** |
| `/api/users` | POST | `server/index.js` | None | `data/registered_users.json` | **SECURITY RISK** |
| `/api/auth/register` | POST | `server/index.js` | None | `data/registered_users.json` | **SECURITY RISK** |
| `/api/auth/login` | POST | `server/index.js` | None | `data/registered_users.json` | **SECURITY RISK** |
| `/api/merchants` | GET | `server/index.js` | None | `data/shared_merchants.json` | **PARTIALLY FUNCTIONAL** |
| `/api/merchants` | POST | `server/index.js` | None | `data/shared_merchants.json` | **PARTIALLY FUNCTIONAL** |
| `/api/products` | GET | `server/index.js` | None | `data/shared_products.json` | **PARTIALLY FUNCTIONAL** |
| `/api/products` | POST | `server/index.js` | None | `data/shared_products.json` | **PARTIALLY FUNCTIONAL** |
| `/api/commerce/admin-reset-password` | POST | `api/commerce/admin-reset-password.js` | **NONE** (Exploitable) | Supabase `auth.admin.updateUserById` | **SECURITY RISK** |
| `/api/admin-reset-password` | POST | `server/index.js` & `admin-reset-password.php` | **NONE** (Exploitable) | Supabase Auth REST / local JSON | **SECURITY RISK** |
| `/api/commerce/orders` | GET | `api/commerce/orders.js` | None | None (Returns hardcoded `[]`) | **PLACEHOLDER** |
| `/api/commerce/orders` | POST | `api/commerce/orders.js` | None | Supabase `platform_orders`, `orders` | **PARTIALLY FUNCTIONAL / BROKEN** |
| `/api/commerce/order-status` | POST/PATCH | `api/commerce/order-status.js` | None | Supabase `orders` table | **PARTIALLY FUNCTIONAL** |
| `/api/sync-status` | GET | `crossDeviceApiPlugin.js` ONLY | None | In-memory timestamp | **BROKEN IN PRODUCTION** |

---

## 3. Comprehensive Placeholder & Fallback Detection

The codebase was exhaustively scanned for mock responses, hardcoded datasets, fabricated success indicators, and silent failovers.

```
Total Discovered Placeholder Implementations: 14 distinct subsystems
Total Fallback Masks Identified: 8 service layers
```

### 1. Simulated Payment Gateway Delay & Fabricated Approval
- **Location:** `src/pages/Checkout.jsx` (lines 57–62) & `api/_lib/orderEngine.js` (lines 31–57)
- **Classification:** **Dangerous Fake Success / Placeholder**
- **Evidence:**
  ```javascript
  // In Checkout.jsx
  if (paymentMethod === 'card') {
    await new Promise(resolve => setTimeout(resolve, 1200)); // Simulating 3D secure
  } else if (paymentMethod === 'instapay') {
    await new Promise(resolve => setTimeout(resolve, 700)); // Simulating Instapay deep link verification
  }
  
  // In orderEngine.js
  if (paymentMethodRaw === 'instapay') {
    return {
      paymentMethod: `InstaPay (تم التحقق • Ref: ${Math.floor(10000 + Math.random() * 90000)})`,
      paymentStatus: 'paid'
    };
  }
  ```
- **Finding:** No interaction occurs with Visa, Meeza, PayMob, or InstaPay. All payments are automatically stamped as `"paid"` using random numbers.

### 2. Conceptual Bosta Logistics Integration & Fake Tracking Numbers
- **Location:** `api/_lib/orderEngine.js` (lines 133–134) & `src/pages/OrderTracking.jsx` (lines 135–182)
- **Classification:** **Simulated Fallback Content**
- **Evidence:**
  ```javascript
  courier: 'Bosta Express',
  trackingNumber: `BST-${Math.floor(10000000 + Math.random() * 90000000)}`,
  deliveryOtp: data.deliveryOtp || String(Math.floor(1000 + Math.random() * 9000)),
  ```
- **Finding:** No Bosta Express API calls are executed. Tracking milestones (confirmed -> processing -> in_transit -> delivered) are artificially calculated by adding fixed minute offsets (+25m, +180m, +1440m) to the order creation timestamp.

### 3. Disconnected Order Read Endpoint
- **Location:** `api/commerce/orders.js` (lines 8–15)
- **Classification:** **Documented Placeholder Implementation**
- **Evidence:**
  ```javascript
  if (request.method === 'GET') {
    sendJson(response, 200, {
      ok: true,
      orders: [],
      source: 'api',
      note: 'Order reads are still client-fallback first until authenticated merchant/user isolation is wired.'
    });
    return;
  }
  ```

### 4. Hardcoded Financial Analytics & Metrics
- **Location:** `src/services/AdminService.js` (lines 254–281) & `src/services/MerchantService.js` (lines 20–37)
- **Classification:** **Hardcoded Fallback Content**
- **Evidence:**
  ```javascript
  // In AdminService.js
  return {
    totalGMV: Number(metrics.total_revenue || 154000),
    platformRevenue: Number(metrics.platform_commission || 18480),
    totalOrders: Number(metrics.total_orders || 342),
    activeUsers: Number(metrics.active_users || 1240),
    activeStores: 4
  };
  
  // In MerchantService.js
  return {
    revenue: (orderCount || 5) * 1450,
    orders: orderCount || 12,
    productCount: productCount || 3,
    reach: 24800,
    engagement: 4.8
  };
  ```

### 5. Client-Side UGC Campaign Escrow Simulation
- **Location:** `src/services/UgcService.js` (lines 6–100)
- **Classification:** **Client-Side Storage Fallback**
- **Evidence:** Creator profiles, campaign budgets (`budgetEgp: 4500`), commission rates, and escrow payouts are stored entirely in `localStorage` under keys `eg_creator_profile_v1` and `eg_ugc_applications_v1`.

### 6. Static Admin GMV Chart Data
- **Location:** `src/pages/AdminDashboard.jsx` (lines 55–63)
- **Classification:** **Static Placeholder Content**
- **Evidence:**
  ```javascript
  const chartData = [
    { name: 'Mon', labelAr: 'الإثنين', GMV: 12000 },
    { name: 'Tue', labelAr: 'الثلاثاء', GMV: 19000 },
    // ...
    { name: 'Sun', labelAr: 'الأحد', GMV: 24000 },
  ];
  ```

---

## 4. Route Audit Matrix (Evidence-Based Verification)

| Route Path | Type | Backend Target | Relational DB Status | Verified Audit Status | Technical Evidence & Failure Mode |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/` (`reels`) | Frontend | `GET /api/reels` | Fallback to JSON | **PARTIALLY FUNCTIONAL** | Renders reels; falls back to static JSON if server is down. |
| `/shop` | Frontend | Direct Supabase | `products` table | **PARTIALLY FUNCTIONAL** | Queries Supabase; falls back to `storesData.js` on failure. |
| `/cart` | Frontend | Direct Supabase | `carts`, `cart_items` | **PARTIALLY FUNCTIONAL** | Connects to DB with guest session; falls back to `localStorage`. |
| `/checkout` | Frontend | `POST /api/commerce/orders` | `platform_orders` | **BROKEN / PLACEHOLDER** | Simulates payments; `order_items` fail insert for non-UUID merchants. |
| `/tracking` | Frontend | Direct Supabase | `platform_orders` | **PARTIALLY FUNCTIONAL** | Queries DB by display ID; tracking steps are simulated offsets. |
| `/dashboard` | Frontend | Direct Supabase | `products`, `order_items`| **PLACEHOLDER** | Financial figures (revenue, reach, engagement) are hardcoded. |
| `/admin` | Frontend | Multi-backend | `profiles`, `merchants` | **SECURITY RISK / PLACEHOLDER**| Insecure password reset; GMV charts and stats are hardcoded. |
| `/delivery` | Frontend | None (Local State) | None | **PLACEHOLDER** | Entire driver workflow exists purely in temporary component state. |
| `POST /api/upload-video`| API | Filesystem Stream | None | **SECURITY RISK** | Unrestricted file upload; no auth; no size limit; potential DoS. |
| `POST /api/commerce/admin-reset-password` | API | Supabase Admin API | `auth.users` | **SECURITY RISK** | Unauthenticated remote password reset. |
| `GET /api/commerce/orders` | API | None | None | **PLACEHOLDER** | Explicitly returns `{ orders: [], note: '...client-fallback...' }`. |
| `GET /api/sync-status` | API | Vite Plugin | None | **BROKEN** | Missing in `server/index.js`; polls and 404s continuously. |
| `GET /api/users` | API | Local JSON File | None | **SECURITY RISK** | Dumps plaintext user database to unauthenticated callers. |
| `POST /api/auth/login` | API | Local JSON File | None | **SECURITY RISK** | Evaluates passwords client-side with empty-string bypass flaw. |

