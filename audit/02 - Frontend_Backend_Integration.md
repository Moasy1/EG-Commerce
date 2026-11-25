# 02 - Frontend & Backend Integration Audit

**Target System:** EG-Commerce  
**Scope:** Complete verification of all client-to-server and server-to-database communications, service layers, state synchronization, and fallback behaviors.

---

## 1. Integration Architecture Overview

The EG-Commerce frontend communicates with backend services through three distinct layers:
1. **The `apiConfig` Client (`src/config/apiConfig.js`):** A custom HTTP wrapper using `fetch()` with an aggressive 2,500ms timeout (`safeFetchJson`) that checks for JSON content types.
2. **The Direct Supabase Client (`src/lib/supabase.js`):** Direct database querying from the client using `@supabase/supabase-js` with an 8,000ms timeout wrapper (`fetchWithTimeout`).
3. **The Multi-Backend Server Runtimes:**
   - **Runtime A:** Vercel Serverless Functions (`api/commerce/*.js`)
   - **Runtime B:** Standalone Node.js HTTP Server (`server/index.js`)
   - **Runtime C:** Hostinger PHP REST API (`public/api/*.php`)
   - **Runtime D:** Vite Dev Server API Plugin (`src/server/crossDeviceApiPlugin.js`)

### Critical Structural Discrepancy: Silent Fallback Masking
Throughout the application, integration failures do not surface to users or generate actionable telemetry. Instead, every service contains an automatic catch-and-fallback mechanism to `localStorage` or hardcoded static files. 

```
[ Frontend Action ] 
       │
       ▼
[ HTTP / DB Request ] ───( Network Error / 404 / 500 / Timeout )───┐
       │                                                           │
       ▼ (Success)                                                 ▼ (Silent Catch)
[ Update UI with Real Data ]                              [ Read localStorage / Mock Array ]
                                                                   │
                                                                   ▼
                                                          [ Return Synthetic "Success" to UI ]
```

As a consequence, **the user interface appears completely functional even when 100% of the backend infrastructure is down or disconnected.**

---

## 2. Frontend / Backend Integration Matrix

Below is the exhaustive matrix of all frontend-to-backend integrations discovered across the codebase:

| Integration ID | Frontend Component | Triggering Method / Service | Target Endpoint / Channel | Backend Controller & Runtime | Database Table / Storage Target | Status | Discrepancies & Audit Findings |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **INT-01** | `DiscoverReels.jsx`, `DesktopFeed.jsx` | `ReelsService.getReels()` / `feedService.js` | `GET /api/reels` | `server/index.js` (Node) & `public/api/reels.php` (PHP) | `data/shared_reels.json` & `reels` table | **PARTIALLY FUNCTIONAL** | Silently falls back to `data/shared_reels.json` and `localStorage` if API fails. Filtering by `merchantId` performed in-memory. |
| **INT-02** | `AddProductStudio.jsx`, `DesktopCreatorAnalytics.jsx` | `ReelsService.createReel()` | `POST /api/reels` | `server/index.js` (Node) & `public/api/reels.php` (PHP) | `data/shared_reels.json` & `reels` table | **PARTIALLY FUNCTIONAL** | Writes to JSON file; does not perform relational database insert into Supabase `reels` or `reel_products` tables. |
| **INT-03** | `DesktopCreatorAnalytics.jsx` | `ReelsService.deleteReel()` | `DELETE /api/reels/:id` | `server/index.js` (Node) & `public/api/reels.php` (PHP) | `data/shared_reels.json` | **PARTIALLY FUNCTIONAL** | Modifies JSON file only; does not clean up Supabase `reels` table or linked video files. |
| **INT-04** | `AddProductStudio.jsx`, `DesktopCreatorAnalytics.jsx` | Direct `fetch()` with `x-filename` | `POST /api/upload-video` | `server/index.js` (Node) & `public/api/upload-video.php` (PHP) | `public/uploads/reels/` (Filesystem) | **SECURITY RISK** | Streams arbitrary file data to disk without authentication, file size limits, or MIME byte verification. |
| **INT-05** | `DiscoverReels.jsx` | `commentService.js` | `GET /api/comments` | `server/index.js` (Node) & `public/api/comments.php` (PHP) | `data/shared_comments.json` | **DISCONNECTED** | Reads local JSON file; does not query or sync with Supabase `comments` relational table. |
| **INT-06** | `DiscoverReels.jsx` | `commentService.js` | `POST /api/comments` | `server/index.js` (Node) & `public/api/comments.php` (PHP) | `data/shared_comments.json` | **DISCONNECTED** | Writes to local JSON file; unauthenticated. Comments are lost when container restarts. |
| **INT-07** | `AuthModal.jsx`, `Header.jsx` | `AuthService.signInWithEmail()` | `POST /api/auth/login` | `server/index.js` (Node) & `crossDeviceApiPlugin.js` | `data/registered_users.json` | **SECURITY RISK** | Compares plaintext passwords stored in JSON; falls back to client `DEMO_USERS` allowing empty password bypass. |
| **INT-08** | `AuthModal.jsx` | `AuthService.register()` | `POST /api/auth/register` | `server/index.js` (Node) & `crossDeviceApiPlugin.js` | `data/registered_users.json` | **SECURITY RISK** | Writes plaintext passwords to JSON file on server; auto-provisions unverified merchant records. |
| **INT-09** | `AdminDashboard.jsx`, `ProductService.js` | `AuthService.getRegisteredAccounts()` | `GET /api/users` & `GET /api/auth/users` | `server/index.js` (Node) & `crossDeviceApiPlugin.js` | `data/registered_users.json` | **SECURITY RISK** | Completely unauthenticated; dumps entire user database including plaintext passwords to any caller. |
| **INT-10** | `AdminDashboard.jsx`, `Header.jsx` | `AdminService.resetUserPassword()` | `POST /api/commerce/admin-reset-password` | `api/commerce/admin-reset-password.js` (Vercel) & `server/index.js` | Supabase `auth.users` via Service Role Key | **CRITICAL SECURITY RISK** | Unauthenticated administrative endpoint. Anyone can reset any user's password in Supabase or server store. |
| **INT-11** | `AdminDashboard.jsx`, `ProductService.js` | `ProductService.getMerchants()` | `GET /api/merchants` | `server/index.js` (Node) & `crossDeviceApiPlugin.js` | `data/shared_merchants.json` | **PARTIALLY FUNCTIONAL** | Returns JSON file contents. If unreachable, falls back to hardcoded `MERCHANTS_DATA` in `storesData.js`. |
| **INT-12** | `AddProductStudio.jsx`, `MerchantDashboard.jsx` | `ProductService.addProduct()` | `POST /api/products` | `server/index.js` (Node) & `crossDeviceApiPlugin.js` | `data/shared_products.json` & Supabase `products` | **PARTIALLY FUNCTIONAL** | Inconsistent schema: `merchantId` (camelCase) stored in JSON vs `merchant_id` (snake_case) in PostgreSQL. |
| **INT-13** | `Checkout.jsx` | `OrderService.createOrder()` -> `CommerceApi.createOrder()` | `POST /api/commerce/orders` | `api/commerce/orders.js` (Vercel) | Supabase `platform_orders`, `orders`, `order_items` | **BROKEN / PLACEHOLDER** | Fabricates payment references (`Ref: Math.random()`); relational `order_items` fail to insert when `merchantId` is non-UUID. |
| **INT-14** | `AdminDashboard.jsx`, `MerchantDashboard.jsx` | `OrderService.getOrders()` | `GET /api/commerce/orders` | `api/commerce/orders.js` (Vercel) | None | **PLACEHOLDER** | Endpoint literally returns `{ ok: true, orders: [], note: 'Order reads are still client-fallback first...' }`. |
| **INT-15** | `OrderTracking.jsx`, `AdminDashboard.jsx` | `OrderService.updateOrderStatus()` | `POST/PATCH /api/commerce/order-status` | `api/commerce/order-status.js` (Vercel) | Supabase `orders` table | **PARTIALLY FUNCTIONAL** | Updates status only if order ID is a valid UUID; fails silently on legacy/mock orders (`EG-XXXX`). |
| **INT-16** | `AppContext.jsx` | `startSyncPolling()` (every 8s) | `GET /api/sync-status` | `src/server/crossDeviceApiPlugin.js` ONLY | In-memory timestamp | **BROKEN IN PRODUCTION** | Endpoint only exists in Vite dev plugin; in Node production server (`server/index.js`), it returns 404 every 8s. |
| **INT-17** | `CreatorStudio.jsx`, `MerchantCampaign.jsx` | `UgcService.getCampaigns()` | Client-to-Supabase | Direct Supabase SDK | Supabase `ugc_campaigns` | **SECURITY RISK** | Open RLS policy `USING (true)` allows any authenticated user to modify or delete any campaign. |
| **INT-18** | `CreatorStudio.jsx` | `UgcService.submitApplication()` | `POST /api/ugc/content` | `server/index.js` (Node) & `public/api/ugc.php` (PHP) | `data/shared_ugc_content.json` | **PARTIALLY FUNCTIONAL** | Writes application details to local JSON file instead of relational database table. |
| **INT-19** | `UnifiedCart.jsx`, `QuickBuyDrawer.jsx` | `CartService.getCartItems()` | Client-to-Supabase | Direct Supabase SDK | Supabase `carts`, `cart_items` | **PARTIALLY FUNCTIONAL** | Uses client-generated `gst_` session token for guests; falls back to `localStorage.getItem('eg_local_cart')`. |
| **INT-20** | `RewardsHub.jsx`, `Checkout.jsx` | `RewardService.redeemPoints()` | Client-to-Supabase | Direct Supabase SDK | Supabase `profiles`, `reward_transactions` | **BROKEN (TOCTOU)** | Non-atomic point deduction: reads balance, computes difference on client, updates profile. Vulnerable to race conditions. |
| **INT-21** | `DeliveryDashboard.jsx` | Inline state handlers | None (Internal State) | None | None | **PLACEHOLDER** | Delivery operations, OTP verification, and shipment assignments are held in component state only. |
| **INT-22** | `Settings.jsx` | Inline profile form | Direct Supabase SDK | Direct Supabase SDK | Supabase `profiles` | **PARTIALLY FUNCTIONAL** | Updates profile metadata in Supabase; falls back to `localStorage` without informing user of persistence failure. |

---

## 3. Disconnected and Unused Endpoints

1. **`GET /api/commerce/orders`:** Disconnected read path. Frontend reads orders directly from Supabase `platform_orders` or `localStorage`, while the Vercel serverless endpoint returns an empty array.
2. **`GET /api/orders` in `server/index.js`:** The frontend `OrderService.js` makes calls to `apiConfig.safeFetchJson('/api/orders')` (lines 107–112), but **no `/api/orders` route exists in `server/index.js`**. The call consistently 404s in standalone production mode.
3. **`GET /api/sync-status` in `server/index.js`:** Polled every 8,000ms by `AppContext.jsx` (lines 770–786). It is implemented only in `crossDeviceApiPlugin.js` for development. In production `server/index.js`, this produces continuous 404 errors in the background.

---

## 4. Inconsistent Data Models & Serialization Mismatches

### Mismatch A: Merchant Identifier Data Types
- **PostgreSQL Database Schema (`supabase/migrations/0001_initial_schema.sql`):** Defines `merchants.id` as `UUID`.
- **Seed & Hardcoded Data (`src/data/storesData.js`, `AdminService.js`):** Defines merchants with string identifiers like `'m-01'`, `'m-02'`, or sequential UUIDs like `'14100000-0000-4000-8000-000000000001'`.
- **Consequence:** In `api/_lib/orderEngine.js` line 189:
  ```javascript
  const uuidItems = order.items.filter(item => isUuid(item.productId) && isUuid(order.merchantId));
  if (dbOrderId && uuidItems.length > 0) {
    await supabase.from('order_items').insert(...);
  }
  ```
  When `order.merchantId` is `'m-01'`, `isUuid(order.merchantId)` evaluates to `false`. **The entire items array is dropped, and zero records are inserted into `order_items`.**

### Mismatch B: Reel Product Association
- **Supabase Relational Model:** Relies on the join table `reel_products` connecting `reels.id` and `products.id`.
- **Server JSON Model:** Embeds products directly as an inline array `reel.products = [{ id, title, price }]`.
- **Consequence:** Newly uploaded reels via `POST /api/reels` are never indexed in PostgreSQL `reel_products`, breaking all relational joins and attribution tracking for new items.

---

## 5. Error Propagation Assessment

The application systematically suppresses error propagation. In standard production systems, an unreachable database or failed payment returns an HTTP 500/502/503 with a structured error payload (`{ error: "Payment verification failed" }`), prompting the UI to alert the user.

In EG-Commerce:
1. `apiConfig.safeFetchJson()` catches network exceptions and returns `{ ok: false, error: err.message }` without throwing.
2. The calling services wrap `safeFetchJson` in `try...catch` blocks that ignore the failure and return cached local data.
3. As a result, **zero error boundaries are triggered during network, authentication, or database downtime**, completely masking infrastructure failures from operations teams.

