# 10 - Strategic Technical Remediation Roadmap

**Target System:** EG-Commerce Platform  
**Purpose:** Actionable, phased engineering roadmap to transition the platform from its current prototype / façade state into a secure, production-grade social commerce engine.

---

## Roadmap Phases Overview

```
[ PHASE 0: Immediate Security Containment ]  ──► (Days 1 - 3: Eliminate critical attack vectors)
                   │
                   ▼
[ PHASE 1: Core Commerce & Data Integrity ]   ──► (Weeks 1 - 2: Real payments, real DB persistence)
                   │
                   ▼
[ PHASE 2: Performance & Architecture ]       ──► (Weeks 3 - 4: Code splitting, unified API, WebSockets)
                   │
                   ▼
[ PHASE 3: Hardening & Enterprise Scale ]     ──► (Weeks 5 - 6: CI/CD, observability, load testing)
```

---

## Phase 0: Immediate Security Containment (P0 — Days 1 to 3)
*Objective: Neutralize all critical vulnerabilities capable of remote account takeover, arbitrary file uploads, and credential exposure.*

### Task P0-1: Decommission Unauthenticated Administrative Password Reset
- **Related Finding:** `CF-01`
- **Affected Files:** `api/commerce/admin-reset-password.js`, `server/index.js`, `public/api/admin-reset-password.php`
- **Implementation Steps:**
  1. Delete `public/api/admin-reset-password.php` completely.
  2. In `api/commerce/admin-reset-password.js`, introduce strict bearer token verification checking against an environment secret (`ADMIN_API_SECRET`), or verify that the caller's Supabase JWT contains `app_metadata.role === 'superadmin'`.
  3. Remove unauthenticated reset handling from `server/index.js`.
- **Estimated Effort:** 4 hours
- **Verification:** Dispatch unauthenticated curl POST to `/api/commerce/admin-reset-password`; verify immediate HTTP 401 response.

### Task P0-2: Purge Plaintext Credentials from Git & Web Roots
- **Related Finding:** `CF-02`
- **Affected Files:** `data/registered_users.json`, `public/data/`, `dist/data/`, `.gitignore`
- **Implementation Steps:**
  1. Add `data/` and `public/data/` to `.gitignore`.
  2. Execute `git rm -r --cached data/ public/data/` and commit the removal.
  3. Run BFG Repo-Cleaner or `git filter-repo` to permanently erase `registered_users.json` from git history.
  4. In `server/index.js`, remove `GET /api/users` or sanitize all returned records by removing `password` keys.
  5. Invalidate all existing passwords; prompt users to set new passwords via Supabase Auth email recovery.
- **Estimated Effort:** 4 hours
- **Verification:** Verify `http://localhost:3000/data/registered_users.json` and `GET /api/users` return 404 or sanitized output.

### Task P0-3: Fix Client-Side Authentication Bypass
- **Related Finding:** `CF-03`
- **Affected Files:** `src/services/AuthService.js` (lines 353–379)
- **Implementation Steps:**
  1. Refactor `signInWithEmail` to enforce that `password` must be a non-empty string.
  2. Deprecate client-side password matching in `DEMO_USERS` and `getRegisteredAccounts()`.
  3. Route all authentication requests directly through `supabase.auth.signInWithPassword()`.
- **Estimated Effort:** 3 hours
- **Verification:** Call `AuthService.signInWithEmail('admin@eg-commerce.com', '')`; confirm authentication fails.

### Task P0-4: Secure File Uploads & Restrict Local Streaming
- **Related Finding:** `CF-04` & `CF-08`
- **Affected Files:** `server/index.js`, `public/api/upload-video.php`
- **Implementation Steps:**
  1. Mandate authentication for `/api/upload-video`.
  2. Restrict maximum payload size to 50 MB in Node.js body stream.
  3. Validate file magic bytes (verifying MP4 `ftyp` or WebM header) before writing to disk.
  4. Sanitize filenames using `path.resolve()` to prevent path traversal outside `public/uploads/reels/`.
- **Estimated Effort:** 1 day
- **Verification:** Attempt upload without token -> 401; attempt upload of oversized file -> 413.

---

## Phase 1: Core Commerce & Data Integrity (P1 — Weeks 1 to 2)
*Objective: Replace all simulated financial and logistical flows with verified real-world services and fix relational database persistence.*

### Task P1-1: Integrate Genuine Egyptian Payment Gateway (PayMob / Fawry)
- **Related Finding:** `CF-05`
- **Affected Files:** `src/pages/Checkout.jsx`, `api/commerce/orders.js`, `api/_lib/orderEngine.js`
- **Implementation Steps:**
  1. Register for PayMob / Fawry Merchant sandbox accounts.
  2. Replace `setTimeout` simulation with PayMob Intention API call returning an iframe or checkout redirect URL.
  3. Create a secure webhook handler `api/commerce/payment-webhook.js` that verifies HMAC SHA-512 signatures before updating order `payment_status` to `'paid'`.
  4. Ensure orders remain in `pending_payment` until webhook validation succeeds.
- **Estimated Effort:** 4 days
- **Dependencies:** PayMob / Fawry API credentials.
- **Verification:** Complete end-to-end sandbox payment; verify order status transitions to `paid` only after signed webhook delivery.

### Task P1-2: Fix Relational Order Persistence (`order_items` Dropped)
- **Related Finding:** `CF-06`
- **Affected Files:** `api/_lib/orderEngine.js`, `src/data/storesData.js`, database seeds
- **Implementation Steps:**
  1. Standardize all merchant identifiers to valid RFC 4122 v4 UUIDs across frontend data (`storesData.js`) and database migrations.
  2. Refactor `persistOrdersBestEffort()` in `api/_lib/orderEngine.js` to execute relational inserts inside a PostgreSQL transaction.
  3. Verify that for every placed order, an `orders` row and corresponding `order_items` rows are persisted.
  4. Add database trigger to automatically decrement `products.stock_quantity`.
- **Estimated Effort:** 2 days
- **Verification:** Place a multi-merchant order; execute `SELECT count(*) FROM order_items WHERE order_id = :id`; confirm all items exist.

### Task P1-3: Harden Database Row-Level Security (RLS)
- **Related Finding:** `CF-07`, `CF-12`
- **Affected Files:** `supabase/migrations/phase6_multi_tenant_security_hardening.sql`, `0005_campaigns_and_auth_privileges.sql`
- **Implementation Steps:**
  1. Remove `USING (true)` policies on `platform_orders`, `ugc_campaigns`, and `ugc_applications`.
  2. Scope `platform_orders` SELECT policies strictly to:
     - The customer who placed the order (`user_id = auth.uid()`).
     - The merchant owning the order items (`merchants.user_id = auth.uid()`).
     - Verified superadmins (`auth.jwt() -> 'app_metadata' ->> 'role' = 'superadmin'`).
  3. Restrict campaign creation and mutation strictly to verified merchant accounts.
- **Estimated Effort:** 1.5 days
- **Verification:** Attempt cross-tenant queries with non-owner JWT; verify zero access.

### Task P1-4: Atomic Loyalty Points Redemption Function
- **Related Finding:** `CF-09`
- **Affected Files:** `src/services/RewardService.js`, Supabase SQL migration
- **Implementation Steps:**
  1. Deploy a PostgreSQL RPC function `redeem_loyalty_points(p_points int, p_user_id uuid)`.
  2. Inside the function, execute `SELECT reward_points_balance FROM profiles WHERE id = p_user_id FOR UPDATE`.
  3. If balance is sufficient, decrement balance and insert into `reward_transactions` within the same transaction.
  4. Update `RewardService.js` to call `supabase.rpc('redeem_loyalty_points')`.
- **Estimated Effort:** 1 day
- **Verification:** Execute concurrent point redemptions; ensure balance cannot drop below zero.

---

## Phase 2: Performance & Architecture Consolidation (P2 — Weeks 3 to 4)
*Objective: Unify fragmented backends, implement route-level code splitting, and eliminate polling overhead.*

### Task P2-1: Route-Level Code Splitting & Bundle Optimization
- **Related Finding:** `CF-11`
- **Affected Files:** `src/App.jsx`, `vite.config.js`
- **Implementation Steps:**
  1. Convert all static page imports in `src/App.jsx` to `React.lazy()`:
     ```javascript
     const DiscoverReels = React.lazy(() => import('./pages/DiscoverReels'));
     const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
     const CreatorStudio = React.lazy(() => import('./pages/CreatorStudio'));
     ```
  2. Wrap tab renderers in `<React.Suspense fallback={<LoadingSpinner />}>`.
  3. Configure Rollup manual chunks in `vite.config.js` to isolate vendor libraries (`vendor-react`, `vendor-supabase`).
  4. Compress `public/logo_eg_commerce.svg` from 1.7 MB to under 15 kB.
- **Estimated Effort:** 2 days
- **Verification:** Run `npm run build`; verify primary entry chunk is < 200 kB and total chunks are split.

### Task P2-2: Backend Consolidation & Deprecation of Standalone JSON Stores
- **Related Finding:** `CF-13`
- **Affected Files:** `server/index.js`, `public/api/`, `api/commerce/`
- **Implementation Steps:**
  1. Deprecate procedural PHP scripts in `public/api/`.
  2. Consolidate all API routes into a single framework (e.g. Express / Fastify / Next API routes) running in Node.js.
  3. Migrate all data read/write operations from local JSON files (`data/*.json`) to Supabase PostgreSQL.
- **Estimated Effort:** 5 days
- **Verification:** Remove `data/*.json` files; verify 100% of API endpoints operate reliably against PostgreSQL.

### Task P2-3: Replace 8-Second Polling with Supabase Realtime WebSockets
- **Related Finding:** `CF-10`
- **Affected Files:** `src/context/AppContext.jsx` (lines 770–786)
- **Implementation Steps:**
  1. Remove `setInterval` polling for `/api/sync-status`.
  2. Initialize a Supabase Realtime channel listening to table updates:
     ```javascript
     const channel = supabase
       .channel('public:merchants')
       .on('postgres_changes', { event: '*', schema: 'public', table: 'merchants' }, () => {
         loadData();
       })
       .subscribe();
     ```
  3. Clean up subscription on component unmount.
- **Estimated Effort:** 1 day
- **Verification:** Verify zero repeated HTTP GET requests in browser network monitor while cross-device updates reflect in real-time.

---

## Phase 3: Hardening & Enterprise Scalability (P3 — Weeks 5 to 6)
*Objective: Implement cloud object storage, real logistics APIs, and production CI/CD pipelines.*

### Task P3-1: Cloud Object Storage for Video Reels (S3 / Cloudflare R2)
- Transition video file uploads from local disk to Cloudflare R2 or Amazon S3 using presigned URLs.
- Implement asynchronous video transcoding pipeline to generate HLS streams (720p/1080p).

### Task P3-2: Bosta Express API Integration
- Connect Bosta REST API (`https://api.bosta.co/api/v0/deliveries`) to generate real Airway Bills (AWBs) and query real parcel tracking states.

### Task P3-3: Automated CI/CD & Security Scanning
- Establish GitHub Actions workflow with automated unit tests, linting, SAST vulnerability scanning (npm audit / Semgrep), and automated deployment to staging and production.

