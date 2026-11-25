# 03 - Comprehensive Security Assessment & Findings Register

**Target System:** EG-Commerce Platform  
**Classification Standard:** OWASP Top 10 (2025/2021), CVSS v3.1 Scoring, CWE (Common Weakness Enumeration)  
**Assessment Scope:** Network, Server-Side, Application Logic, File Handling, Database RLS, and Cryptography.  
**Strict Safety Rule:** Zero destructive exploits executed; all findings verified through static code analysis and structural inspection.

---

## 1. Executive Security Posture Summary

The security posture of EG-Commerce is currently evaluated at **12 / 100 (CRITICAL RISK)**. 

The application suffers from severe design-level and implementation-level security deficiencies. Foremost among them are:
1. **Unauthenticated administrative endpoints** capable of altering database passwords across the entire user base.
2. **Plaintext credential storage** committed directly to version control and served publicly via web server document roots.
3. **Client-side authentication logic** that allows arbitrary privilege escalation and bypasses password verification.
4. **Unrestricted public file uploads** vulnerable to server disk exhaustion and potential path traversal.
5. **Overly permissive database Row-Level Security (RLS)** policies that expose customer orders, addresses, phone numbers, and UGC campaigns to unauthenticated or unauthorized callers.

---

## 2. Security Findings Register

### Summary Severity Breakdown

| Severity | Count | Primary CWEs Involved |
| :--- | :---: | :--- |
| **CRITICAL** | 6 | CWE-306 (Missing Authentication), CWE-256 (Plaintext Password Storage), CWE-200 (Information Exposure), CWE-434 (Unrestricted File Upload), CWE-287 (Improper Authentication) |
| **HIGH** | 7 | CWE-639 (Insecure Direct Object Reference), CWE-284 (Improper Access Control), CWE-362 (Race Condition / TOCTOU), CWE-359 (Exposure of Private Personal Info), CWE-22 (Path Traversal) |
| **MEDIUM** | 8 | CWE-942 (Permissive CORS), CWE-693 (Missing Security Headers), CWE-799 (Missing Rate Limiting), CWE-522 (Insufficiently Protected Credentials in Client Bundle) |
| **LOW / INFORMATIONAL** | 3 | CWE-548 (Directory Listing / Exposure of Backups), CWE-489 (Active Debug Scripts) |

---

### Detailed Findings Register

---

#### SEC-CRIT-01: Unauthenticated Remote Administrative Password Reset
- **Severity:** 🔴 **CRITICAL** (CVSS: 9.8 - `CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H`)
- **Affected Components:**
  - `api/commerce/admin-reset-password.js` (lines 13–52)
  - `server/index.js` (lines 446–526)
  - `public/api/admin-reset-password.php` (lines 19–81)
- **Description:**  
  The application exposes public administrative password reset endpoints (`POST /api/commerce/admin-reset-password`, `POST /api/admin-reset-password`, and `public/api/admin-reset-password.php`) intended for Superadmin password overrides. However, **none of these endpoints perform any authentication, session validation, or token checking**.
- **Technical Evidence:**  
  In `api/commerce/admin-reset-password.js`:
  ```javascript
  export default async function handler(request, response) {
    if (!requireMethod(request, response, ['POST'])) return;
    try {
      const body = await readJsonBody(request);
      const { userId, newPassword } = body; // Notice: No admin token or session check!
      
      const supabase = getSupabaseServerClient();
      // Uses the Service Role Key to reset any user password directly!
      const { data, error } = await supabase.auth.admin.updateUserById(userId, {
        password: newPassword
      });
  ```
  In `server/index.js`:
  ```javascript
  if (req.method === 'POST' && (pathname === '/api/commerce/admin-reset-password' || pathname === '/api/admin-reset-password')) {
    const body = await parseBody(req);
    const { userId, newPassword, email } = body || {};
    // Directly modifies user password without validating session or authorization header!
  ```
- **Business / Operational Impact:**  
  Any anonymous actor on the public internet can submit an unauthenticated HTTP POST with the UUID of the Superadmin or any merchant and reset their credentials, achieving full account takeover.
- **Remediation:**  
  1. Immediately delete or block public access to these endpoints.
  2. If an administrative reset API is required, enforce strict server-side authentication verifying the caller's JWT has `role === 'superadmin'` or require a cryptographically secure, high-entropy administrative secret passed via an authorization header.
- **Complexity:** Medium  
- **Dependencies:** Supabase Auth JWT verification middleware.  
- **Verification Method:** Send unauthenticated `POST /api/commerce/admin-reset-password` via curl; verify request is rejected with `401 Unauthorized`.

---

#### SEC-CRIT-02: Public Exposure & Git Tracking of Plaintext User Credentials
- **Severity:** 🔴 **CRITICAL** (CVSS: 9.8 - `CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N`)
- **Affected Components:**
  - `data/registered_users.json` (tracked in Git)
  - `public/data/registered_users.json` (copied to web root)
  - `dist/data/registered_users.json` (deployed to CDN/production)
  - `server/index.js` (lines 274–305)
- **Description:**  
  The credentials of registered users and merchants are stored in plaintext JSON files (`data/registered_users.json`). These files are tracked in the Git repository and copied to `public/data/` and `dist/data/` during Vite build. In addition, `GET /api/users` dumps the entire contents of this file to any unauthenticated caller.
- **Technical Evidence:**  
  1. Git verification: `git ls-files data/registered_users.json` returns positive tracking.
  2. Public directory: `public/data/registered_users.json` is accessible over HTTP at `/data/registered_users.json`.
  3. API dump in `server/index.js`:
     ```javascript
     if (pathname === '/api/users' || pathname === '/api/auth/users') {
       const usersStore = readJsonFile(sharedUsersFile, {});
       if (req.method === 'GET') {
         res.writeHead(200, { 'Content-Type': 'application/json' });
         res.end(JSON.stringify(usersStore)); // Returns all passwords in plain text!
         return;
       }
     }
     ```
- **Business / Operational Impact:**  
  Complete exposure of all client and merchant passwords, emails, and phone numbers to both repository viewers and web visitors, violating Egyptian Data Protection Law (Law No. 151/2020) and international privacy standards.
- **Remediation:**  
  1. Remove `data/registered_users.json` and `public/data/` from Git tracking immediately using `git rm --cached`.
  2. Invalidate all stored passwords and trigger forced password resets.
  3. Delete `GET /api/users` endpoint or restrict it strictly to authenticated Superadmins while stripping `password` fields completely from output serialization.
- **Complexity:** Low  
- **Verification Method:** Request `http://localhost:3000/data/registered_users.json` and `GET /api/users`; verify 404/403 response.

---

#### SEC-CRIT-03: Client-Side Password Bypass via Empty Password String
- **Severity:** 🔴 **CRITICAL** (CVSS: 9.1 - `CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:N`)
- **Affected Components:** `src/services/AuthService.js` (lines 353–379)
- **Description:**  
  `AuthService.signInWithEmail()` checks local demo accounts and local registered accounts using a faulty conditional statement that does not require the password argument to be non-empty.
- **Technical Evidence:**  
  In `src/services/AuthService.js`:
  ```javascript
  const registeredAccount = getRegisteredAccounts()[cleanEmail];
  if (registeredAccount) {
    // BUG: If password is empty string "", (registeredAccount.password && password && ...) evaluates to false!
    if (registeredAccount.password && password && registeredAccount.password !== password) {
      throw new Error('كلمة المرور غير صحيحة');
    }
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(registeredAccount));
    return { user: registeredAccount, session: { access_token: 'reg-token' } };
  }
  ```
- **Business / Operational Impact:**  
  An attacker entering `admin@eg-commerce.com` or any merchant email with a blank password bypasses authentication entirely and is granted full Superadmin/Merchant session privileges.
- **Remediation:**  
  1. Refactor authentication to eliminate client-side credential verification. All authentication must be delegated to a secure identity provider (Supabase Auth).
  2. Add strict input validation: `if (!password || typeof password !== 'string' || password.trim().length === 0) throw new Error(...)`.
- **Complexity:** Low  
- **Verification Method:** Call `AuthService.signInWithEmail('admin@eg-commerce.com', '')`; ensure error is thrown.

---

#### SEC-CRIT-04: Unrestricted Public File Upload & Arbitrary Binary Streaming
- **Severity:** 🔴 **CRITICAL** (CVSS: 9.1 - `CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:H/A:H`)
- **Affected Components:**
  - `server/index.js` (lines 184–214)
  - `public/api/upload-video.php` (lines 59–88)
- **Description:**  
  The video upload endpoint accepts raw binary streams with arbitrary filenames supplied via the `x-filename` header. It implements no authentication, no disk quotas, no file size limits, and no validation of magic bytes (file signature).
- **Technical Evidence:**  
  In `server/index.js`:
  ```javascript
  if (req.method === 'POST' && pathname === '/api/upload-video') {
    const rawFilename = req.headers['x-filename'] || 'video.mp4';
    // ...
    const filename = `reel-${Date.now()}-${base}${ext}`;
    const targetPath = path.join(uploadsDir, filename);
    const writeStream = fs.createWriteStream(targetPath);
    req.pipe(writeStream); // Unbounded stream straight to local disk!
  ```
- **Business / Operational Impact:**  
  An attacker can fill the server's disk storage by streaming gigabytes of random data, causing complete server outage (Denial of Service), or upload malicious non-video files.
- **Remediation:**  
  1. Mandate authentication for all upload requests.
  2. Enforce a maximum file size limit (e.g., 50 MB) before piping request streams.
  3. Validate magic bytes (e.g., `ftypisom` for MP4, `\x1a\x45\xdf\xa3` for WebM) rather than relying solely on file extension.
  4. Offload media storage to Amazon S3, Cloudflare R2, or Supabase Storage with presigned URLs.
- **Complexity:** Medium  
- **Verification Method:** Attempt upload without Authorization header; verify 401. Stream file exceeding size limit; verify connection aborted with 413.

---

#### SEC-HIGH-01: Path Traversal Vulnerability in Static File Server
- **Severity:** 🟠 **HIGH** (CVSS: 7.5 - `CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N`)
- **Affected Components:** `server/index.js` (lines 528–543)
- **Description:**  
  The standalone Node server serves static files by joining the request `pathname` directly with server directories using `path.join()` without verifying that the resolved path remains within the intended root directory.
- **Technical Evidence:**  
  In `server/index.js`:
  ```javascript
  let candidateFile = path.join(distDir, pathname);
  if (pathname.startsWith('/uploads/reels/')) {
    const videoFile = pathname.replace('/uploads/reels/', '');
    candidateFile = path.join(uploadsDir, videoFile);
  } else if (!fs.existsSync(candidateFile) && fs.existsSync(path.join(rootDir, 'public', pathname))) {
    candidateFile = path.join(rootDir, 'public', pathname);
  }
  if (fs.existsSync(candidateFile) && fs.statSync(candidateFile).isFile()) {
    fs.createReadStream(candidateFile).pipe(res);
  }
  ```
  If `pathname` contains dot-dot-slash sequences (e.g. `/uploads/reels/../../package.json`), `candidateFile` resolves outside the uploads directory.
- **Business / Operational Impact:**  
  Potential read access to sensitive source code files, configurations, or system files.
- **Remediation:**  
  Sanitize all paths using `path.resolve()` and verify that the target path begins with the authorized directory path:
  ```javascript
  const resolved = path.resolve(uploadsDir, sanitizedFilename);
  if (!resolved.startsWith(uploadsDir)) {
    res.writeHead(403); res.end('Forbidden'); return;
  }
  ```
- **Complexity:** Low  
- **Verification Method:** Request `/uploads/reels/../../package.json`; verify 403 response.

---

#### SEC-HIGH-02: Overly Permissive Row-Level Security on Orders & PII
- **Severity:** 🟠 **HIGH** (CVSS: 8.6 - `CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:N`)
- **Affected Components:**
  - `supabase/migrations/phase5_platform_orders_sync.sql` (lines 29–40)
  - `supabase/migrations/0005_campaigns_and_auth_privileges.sql` (lines 48–71)
- **Description:**  
  RLS policies on `platform_orders` and `ugc_applications` allow public or unauthenticated read and write access (`USING (true)`).
- **Technical Evidence:**  
  In `phase5_platform_orders_sync.sql`:
  ```sql
  CREATE POLICY "Platform orders are readable by dashboard clients."
    ON platform_orders FOR SELECT
    USING (true);

  CREATE POLICY "Platform orders can update shipping state."
    ON platform_orders FOR UPDATE
    USING (true) WITH CHECK (true);
  ```
  Although `phase6_multi_tenant_security_hardening.sql` attempts to harden this, line 125 uses `auth.jwt() ->> 'role'`, which is not populated by Supabase default JWTs, causing legitimate admins to fail checks while `platform_orders` inserts remain open with `WITH CHECK (true)`.
- **Business / Operational Impact:**  
  Any anonymous internet user can query the Supabase REST API directly with the anon key and dump all customer names, phone numbers, delivery addresses, and order contents.
- **Remediation:**  
  Enforce strict tenant isolation:
  ```sql
  CREATE POLICY "Merchants view only own orders"
    ON platform_orders FOR SELECT
    TO authenticated
    USING (
      EXISTS (SELECT 1 FROM merchants WHERE merchants.id::text = platform_orders.merchant_id AND merchants.user_id = auth.uid())
    );
  ```
- **Complexity:** Medium  
- **Verification Method:** Query `platform_orders` via Supabase REST API with anonymous key; verify 0 rows returned.

---

#### SEC-HIGH-03: Time-of-Check to Time-of-Use (TOCTOU) Race Condition in Loyalty Points
- **Severity:** 🟠 **HIGH** (CVSS: 7.5 - `CVSS:3.1/AV:N/AC:H/PR:L/UI:N/S:U/C:N/I:H/A:N`)
- **Affected Components:** `src/services/RewardService.js` (lines 52–87)
- **Description:**  
  Point redemption reads the user's current point balance in one query and writes the updated balance in a subsequent query from the client side without database transaction locks or atomic decrement operations.
- **Technical Evidence:**  
  In `src/services/RewardService.js`:
  ```javascript
  const balance = await this.getBalance(userId);
  if (balance < pointsToRedeem) return { success: false };
  const newBalance = balance - pointsToRedeem;
  await supabase.from('profiles').update({ reward_points_balance: newBalance }).eq('id', userId);
  ```
- **Business / Operational Impact:**  
  A user can dispatch concurrent redemption requests (e.g., 5 simultaneous requests redeeming 500 points each from a 500-point balance). All 5 requests will read `balance = 500` before any update completes, allowing the user to redeem 2,500 points worth of discounts from a 500-point balance.
- **Remediation:**  
  Execute redemption exclusively via a server-side PostgreSQL function with `SELECT ... FOR UPDATE` or an atomic conditional decrement:
  ```sql
  UPDATE profiles 
  SET reward_points_balance = reward_points_balance - points_to_redeem
  WHERE id = user_id AND reward_points_balance >= points_to_redeem;
  ```
- **Complexity:** Medium  
- **Verification Method:** Concurrently send 5 redemption requests using identical point quantities; verify only 1 succeeds.

---

#### SEC-MED-01: Permissive CORS Wildcard on All Endpoints
- **Severity:** 🟡 **MEDIUM** (CVSS: 6.5 - `CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:U/C:H/I:N/A:N`)
- **Affected Components:**
  - `server/index.js` (lines 99–103)
  - `api/_lib/http.js` (lines 1–6)
  - `public/api/*.php`
- **Description:**  
  Every backend handler sets `Access-Control-Allow-Origin: *`.
- **Technical Evidence:**  
  ```javascript
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-filename');
  ```
- **Business / Operational Impact:**  
  Allows unauthorized third-party websites to make cross-origin requests to internal endpoints from an authenticated victim's browser context.
- **Remediation:**  
  Restrict `Access-Control-Allow-Origin` to authorized domain names (`https://eg-commerce.vercel.app`, `https://*.egyptian-commerce.com`).
- **Complexity:** Low  
- **Verification Method:** Send OPTIONS request with `Origin: https://malicious-site.com`; ensure header is not `*`.

---

#### SEC-MED-02: Hardcoded Production Anon Keys and Fallback URLs
- **Severity:** 🟡 **MEDIUM** (CVSS: 5.3 - `CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:L/A:N`)
- **Affected Components:**
  - `src/lib/supabase.js` (lines 5–8)
  - `server/index.js` (line 466)
- **Description:**  
  The Supabase URL (`https://dbufgbonhnoridenwjry.supabase.co`) and anon publishable key are hardcoded as fallbacks directly in source files.
- **Remediation:**  
  Require environment variables at build/runtime; throw an explicit error if missing rather than falling back to production keys.
- **Complexity:** Low  
- **Verification Method:** Verify absence of hardcoded API keys in git-tracked code.

