# 09 - Prioritized Critical & High-Impact Findings Register

**Target System:** EG-Commerce Platform  
**Purpose:** Consolidated, prioritized inventory of all verified Critical and High-Severity defects, architectural blockers, and security exposures requiring immediate remediation before production deployment.

---

## Priority Index

| ID | Finding Title | Category | Severity | CVSS | Estimated Complexity |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **CF-01** | Unauthenticated Remote Administrative Password Reset | Security | 🔴 CRITICAL | 9.8 | Low |
| **CF-02** | Plaintext User Credentials Exposed in Git and Web Root | Security | 🔴 CRITICAL | 9.8 | Low |
| **CF-03** | Client-Side Password Bypass via Empty Password String | Security | 🔴 CRITICAL | 9.1 | Low |
| **CF-04** | Unrestricted File Upload & Disk Exhaustion Vulnerability | Security | 🔴 CRITICAL | 9.1 | Medium |
| **CF-05** | Fabricated Financial Transactions & Payment Approvals | Integrity | 🔴 CRITICAL | N/A | High |
| **CF-06** | Broken Database Order Persistence (`order_items` Dropped) | Integrity | 🔴 CRITICAL | N/A | Medium |
| **CF-07** | Open Row-Level Security on Orders & PII | Security | 🟠 HIGH | 8.6 | Medium |
| **CF-08** | Insecure Static File Streaming Path Traversal | Security | 🟠 HIGH | 7.5 | Low |
| **CF-09** | Non-Atomic Loyalty Point Redemption (TOCTOU Race Condition)| Security | 🟠 HIGH | 7.5 | Medium |
| **CF-10** | Continuous 8-Second Polling Network Failure in Production | Reliability | 🟠 HIGH | N/A | Low |
| **CF-11** | Monolithic 1.54 MB JavaScript Bundle (Zero Code Splitting) | Performance | 🟠 HIGH | N/A | Medium |
| **CF-12** | Overly Permissive UGC Campaign RLS Modification | Security | 🟠 HIGH | 8.1 | Low |
| **CF-13** | Quadruple Backend Runtime Fragmentation & Synchronization | Architecture | 🟠 HIGH | N/A | High |

---

## Detailed Findings

---

### CF-01: Unauthenticated Remote Administrative Password Reset
- **Finding ID:** `CF-01` (Security SEC-CRIT-01)
- **Severity:** 🔴 **CRITICAL** (CVSS v3.1: 9.8)
- **Affected Components:**
  - `api/commerce/admin-reset-password.js` (lines 13–52)
  - `server/index.js` (lines 446–526)
  - `public/api/admin-reset-password.php` (lines 19–81)
- **Description:**  
  The administrative password reset endpoints take a target `userId` or `email` and a `newPassword` and immediately update the user's password in Supabase Auth (via the Service Role Key) or server storage without checking authorization headers, sessions, or admin permissions.
- **Technical Evidence:**  
  In `api/commerce/admin-reset-password.js`:
  ```javascript
  const body = await readJsonBody(request);
  const { userId, newPassword } = body;
  // ZERO check on authorization headers or caller role!
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase.auth.admin.updateUserById(userId, { password: newPassword });
  ```
- **Business / Operational Impact:** Complete hostile takeover of Superadmin, merchant, and customer accounts by any anonymous internet user.
- **Recommended Solution:**  
  1. Restrict the endpoint to authenticated Superadmin sessions by verifying caller JWT app_metadata (`role === 'superadmin'`).
  2. Implement a high-entropy secret bearer token check for server-to-server operations.
- **Estimated Complexity:** Low (2–4 hours)
- **Dependencies:** Supabase JWT verification middleware.
- **Verification Method:** Send `POST /api/commerce/admin-reset-password` without Authorization header; verify HTTP 401 response.

---

### CF-02: Plaintext User Credentials Exposed in Git and Web Root
- **Finding ID:** `CF-02` (Security SEC-CRIT-02)
- **Severity:** 🔴 **CRITICAL** (CVSS v3.1: 9.8)
- **Affected Components:**
  - `data/registered_users.json`
  - `public/data/registered_users.json`
  - `dist/data/registered_users.json`
  - `server/index.js` (lines 274–305)
- **Description:**  
  16 user and merchant credentials (with plaintext passwords) are committed to the public Git repository and copied into the web server static root during Vite build, allowing anyone to download the entire user database over HTTP.
- **Technical Evidence:**  
  - `git ls-files data/registered_users.json` confirms tracking.
  - `dist/data/registered_users.json` is generated on build.
  - `GET /api/users` in `server/index.js` returns the full JSON object with passwords.
- **Business / Operational Impact:** Massive data breach, loss of user trust, and non-compliance with data protection legislation.
- **Recommended Solution:**  
  1. Remove `data/` and `public/data/` from Git repository and add to `.gitignore`.
  2. Purge Git commit history using `git filter-repo` or BFG Repo-Cleaner.
  3. Force password resets across all accounts.
  4. Migrate user accounts to Supabase Auth using bcrypt/Argon2 password hashing.
- **Estimated Complexity:** Low (3–5 hours)
- **Dependencies:** Supabase Auth migration script.
- **Verification Method:** Fetch `http://<host>/data/registered_users.json`; verify HTTP 404 response.

---

### CF-03: Client-Side Password Bypass via Empty Password String
- **Finding ID:** `CF-03` (Security SEC-CRIT-03)
- **Severity:** 🔴 **CRITICAL** (CVSS v3.1: 9.1)
- **Affected Components:** `src/services/AuthService.js` (lines 353–379)
- **Description:**  
  `AuthService.signInWithEmail()` checks registered and demo accounts using `if (account.password && password && account.password !== password)`. When `password` is `""`, the condition evaluates to falsy, and the user is authenticated as Superadmin or Merchant without entering a password.
- **Technical Evidence:**  
  ```javascript
  const registeredAccount = getRegisteredAccounts()[cleanEmail];
  if (registeredAccount) {
    if (registeredAccount.password && password && registeredAccount.password !== password) {
      throw new Error('كلمة المرور غير صحيحة');
    }
    // Authenticated!
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(registeredAccount));
    return { user: registeredAccount };
  }
  ```
- **Business / Operational Impact:** Trivial authentication bypass allowing unauthenticated users to gain administrative control directly through the login modal.
- **Recommended Solution:** Eliminate client-side credential verification; authenticate exclusively against Supabase Auth. At minimum, enforce non-empty password checks.
- **Estimated Complexity:** Low (1 hour)
- **Dependencies:** None.
- **Verification Method:** Call `signInWithEmail('admin@eg-commerce.com', '')`; verify error is thrown.

---

### CF-04: Unrestricted File Upload & Disk Exhaustion Vulnerability
- **Finding ID:** `CF-04` (Security SEC-CRIT-04)
- **Severity:** 🔴 **CRITICAL** (CVSS v3.1: 9.1)
- **Affected Components:**
  - `server/index.js` (lines 184–214)
  - `public/api/upload-video.php` (lines 59–88)
- **Description:**  
  `POST /api/upload-video` accepts raw binary streams with arbitrary `x-filename` headers without authentication, file size constraints, or MIME type magic-byte verification.
- **Technical Evidence:**  
  ```javascript
  const writeStream = fs.createWriteStream(targetPath);
  req.pipe(writeStream); // Unbounded stream piped directly to disk!
  ```
- **Business / Operational Impact:** Server disk exhaustion (DoS) and potential execution of malicious files if web server misconfiguration allows script execution.
- **Recommended Solution:**  
  1. Enforce authentication and role verification for upload endpoints.
  2. Implement a strict size ceiling (50 MB) and validate video magic bytes.
  3. Migrate media storage to cloud object storage (S3 / Cloudflare R2 / Supabase Storage).
- **Estimated Complexity:** Medium (1–2 days)
- **Dependencies:** S3 / R2 bucket provisioning.
- **Verification Method:** Attempt upload without token; verify 401. Stream 100 MB; verify 413.

---

### CF-05: Fabricated Financial Transactions & Payment Approvals
- **Finding ID:** `CF-05` (Commerce Integrity)
- **Severity:** 🔴 **CRITICAL** (Business / Operational Risk)
- **Affected Components:**
  - `src/pages/Checkout.jsx` (lines 57–62)
  - `api/_lib/orderEngine.js` (lines 31–57)
- **Description:**  
  Credit Card and InstaPay payments are simulated via client-side `setTimeout` delays and automatically approved with `paymentStatus: 'paid'` and random reference strings (`Ref: Math.random()`).
- **Technical Evidence:**  
  ```javascript
  if (paymentMethodRaw === 'instapay') {
    return {
      paymentMethod: `InstaPay (تم التحقق • Ref: ${Math.floor(10000 + Math.random() * 90000)})`,
      paymentStatus: 'paid'
    };
  }
  ```
- **Business / Operational Impact:** Severe financial loss: orders are dispatched without merchant or platform collecting payment.
- **Recommended Solution:**  
  1. Integrate an authorized Egyptian Payment Gateway (PayMob, Fawry, or Stripe).
  2. Maintain orders in `pending_payment` until a verified webhook callback signs and confirms the transaction.
- **Estimated Complexity:** High (3–5 days)
- **Dependencies:** PayMob / Fawry merchant credentials and webhook listener.
- **Verification Method:** Verify orders cannot enter `paid` status without a signed gateway webhook.

---

### CF-06: Broken Database Order Persistence (`order_items` Dropped)
- **Finding ID:** `CF-06` (Database Integrity)
- **Severity:** 🔴 **CRITICAL** (Data Loss)
- **Affected Components:** `api/_lib/orderEngine.js` (lines 189–200)
- **Description:**  
  In `persistOrdersBestEffort()`, line items are filtered using `isUuid(order.merchantId)`. Because demo merchants and store configs use non-UUID identifiers (e.g. `'m-01'`), all items are dropped, and zero records are persisted to `order_items`.
- **Technical Evidence:**  
  ```javascript
  const uuidItems = order.items.filter(item => isUuid(item.productId) && isUuid(order.merchantId));
  if (dbOrderId && uuidItems.length > 0) {
    await supabase.from('order_items').insert(...); // NEVER EXECUTES for non-UUID merchants!
  }
  ```
- **Business / Operational Impact:** The relational database records orders with empty line items; merchant payouts and product sales history are permanently lost.
- **Recommended Solution:** Normalize all merchant and product identifiers to valid v4 UUIDs across schemas, seeds, and frontend stores.
- **Estimated Complexity:** Medium (1 day)
- **Dependencies:** Database seed data migration.
- **Verification Method:** Place an order; query PostgreSQL `SELECT COUNT(*) FROM order_items WHERE order_id = '<id>'`; verify count > 0.

---

### CF-07: Open Row-Level Security on Orders & PII
- **Finding ID:** `CF-07` (Security SEC-HIGH-02)
- **Severity:** 🟠 **HIGH** (CVSS v3.1: 8.6)
- **Affected Components:**
  - `supabase/migrations/phase5_platform_orders_sync.sql` (lines 29–40)
  - `supabase/migrations/phase6_multi_tenant_security_hardening.sql` (lines 124–143)
- **Description:**  
  `platform_orders` RLS policy grants `USING (true)` for public SELECT, exposing customer PII (full names, addresses, phone numbers) to unauthenticated API queries.
- **Business / Operational Impact:** Direct breach of customer personal identifiable information (PII).
- **Recommended Solution:** Replace open policy with strict ownership checks binding orders to `auth.uid()`.
- **Estimated Complexity:** Medium (4 hours)
- **Verification Method:** Perform unauthenticated REST query against `platform_orders`; verify 0 rows returned.

---

### CF-08: Insecure Static File Streaming Path Traversal
- **Finding ID:** `CF-08` (Security SEC-HIGH-01)
- **Severity:** 🟠 **HIGH** (CVSS v3.1: 7.5)
- **Affected Components:** `server/index.js` (lines 528–543)
- **Description:**  
  `path.join()` is used without boundary validation, allowing dot-dot-slash path traversal to access files outside the intended static root.
- **Recommended Solution:** Sanitize path and verify `path.resolve(candidate).startsWith(baseDir)`.
- **Estimated Complexity:** Low (1 hour)
- **Verification Method:** Request `/uploads/reels/../../package.json`; verify 403 Forbidden.

---

### CF-09: Non-Atomic Loyalty Point Redemption (TOCTOU Race Condition)
- **Finding ID:** `CF-09` (Security SEC-HIGH-03)
- **Severity:** 🟠 **HIGH** (CVSS v3.1: 7.5)
- **Affected Components:** `src/services/RewardService.js` (lines 52–87)
- **Description:**  
  Point balance is read on the client and written back via a separate update query without database locking, allowing concurrent double-spending of reward discounts.
- **Recommended Solution:** Implement an atomic PostgreSQL RPC function (`redeem_points(user_id, amount)`).
- **Estimated Complexity:** Medium (4 hours)
- **Verification Method:** Send 5 concurrent redemption requests for identical balance; verify only 1 succeeds.

---

### CF-10: Continuous 8-Second Polling Network Failure in Production
- **Finding ID:** `CF-10` (Reliability)
- **Severity:** 🟠 **HIGH** (Operational Failure)
- **Affected Components:** `src/context/AppContext.jsx` (lines 770–786)
- **Description:**  
  A client `setInterval` polls `/api/sync-status` every 8 seconds. This route is absent in `server/index.js`, generating continuous 404 errors on every active client session.
- **Recommended Solution:** Remove HTTP polling and replace with Supabase Realtime WebSocket subscription.
- **Estimated Complexity:** Low (2 hours)
- **Verification Method:** Monitor network tab in production; verify absence of repeated 404s.

---

### CF-11: Monolithic 1.54 MB JavaScript Bundle (Zero Code Splitting)
- **Finding ID:** `CF-11` (Performance)
- **Severity:** 🟠 **HIGH** (User Experience / Mobile Latency)
- **Affected Components:** `src/App.jsx`, `vite.config.js`
- **Description:**  
  All 19 application routes and heavy analytics dashboards are statically bundled into a single 1.54 MB chunk (`dist/assets/index-CIQeOCiO.js`).
- **Recommended Solution:** Implement `React.lazy()` for all route components in `App.jsx` and configure Rollup `manualChunks`.
- **Estimated Complexity:** Medium (1 day)
- **Verification Method:** Run `npm run build`; verify main bundle size < 200 kB.

---

### CF-12: Overly Permissive UGC Campaign RLS Modification
- **Finding ID:** `CF-12` (Security)
- **Severity:** 🟠 **HIGH** (CVSS v3.1: 8.1)
- **Affected Components:** `supabase/migrations/0005_campaigns_and_auth_privileges.sql` (lines 58–71)
- **Description:**  
  RLS policies on `ugc_campaigns` and `ugc_applications` permit any authenticated user to update or delete any campaign or application (`USING (true)`).
- **Recommended Solution:** Enforce `merchant_id` ownership checks on campaign mutations.
- **Estimated Complexity:** Low (2 hours)
- **Verification Method:** Attempt to modify another merchant's campaign using a different user JWT; verify failure.

---

### CF-13: Quadruple Backend Runtime Fragmentation
- **Finding ID:** `CF-13` (Architecture)
- **Severity:** 🟠 **HIGH** (Maintainability / Scalability)
- **Affected Components:** `server/index.js`, `public/api/*.php`, `api/commerce/*.js`, `crossDeviceApiPlugin.js`
- **Description:**  
  Four incompatible backends run in parallel, writing to divergent JSON files and database tables with conflicting schemas.
- **Recommended Solution:** Standardize on a single backend architecture: deprecate PHP scripts and standalone JSON files, migrating all API routes to unified Node.js / Serverless API handlers connected to PostgreSQL.
- **Estimated Complexity:** High (1–2 weeks)
- **Verification Method:** Verify all endpoints route through a single server framework with zero local JSON dependencies.

