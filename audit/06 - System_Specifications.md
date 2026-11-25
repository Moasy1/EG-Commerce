# 06 - System Specifications & Infrastructure Audit

**Target System:** EG-Commerce Platform  
**Scope:** Operating environments, hosting topologies, software dependencies, deployment pipelines, capacity limits, and operational infrastructure.

---

## 1. Audit Environment & Host Hardware Specifications

The following verified hardware and operating system parameters reflect the local host environment running the application and audit toolchain:

| Hardware / OS Parameter | Audited Specification |
| :--- | :--- |
| **CPU Model** | Intel(R) Core(TM) Ultra 7 155H |
| **Physical Cores / Logical Threads** | 16 Physical Cores / 22 Logical Processors |
| **Total Physical RAM** | 16.0 GB (16,119,148 KB allocated) |
| **Available Free Memory** | ~2.25 GB during audit |
| **Host Operating System** | Microsoft Windows 11 Pro (NT 10.0.26200.0) |
| **Node.js Runtime Version** | v24.11.1 |
| **Package Manager & CLI** | npm v11.6.2 |
| **Local Web Server Ports** | Port 3000 (`HOST=0.0.0.0`) |

---

## 2. Software Stack & Technology Inventory

### A. Frontend Layer
- **Framework:** React 19.0.0 (`react`, `react-dom`)
- **Build Tooling & Dev Server:** Vite 6.0.0 / 6.4.3 (`@vitejs/plugin-react` v4.3.4)
- **CSS Engine:** Tailwind CSS v3.4.17 with PostCSS 8.4.49 and Autoprefixer 10.4.20
- **Database Client:** `@supabase/supabase-js` v2.116.0
- **Routing Engine:** Custom React state router (`activeTab` in `AppContext.jsx`) with manual `history.pushState` binding
- **Icons & Fonts:** Google Material Symbols Outlined, system sans-serif typography

### B. Backend Layer (Fragmented Runtimes)
1. **Runtime 1 (Node.js Standalone):** Custom `http.createServer()` implementation in `server/index.js` using raw Node.js streams and synchronous JSON file I/O.
2. **Runtime 2 (PHP REST API):** Procedural PHP 7.4–8.3 scripts in `public/api/*.php` using `curl` and native file streams (`file_get_contents`, `stream_copy_to_stream`).
3. **Runtime 3 (Vercel Serverless):** Node.js serverless functions in `api/commerce/*.js` conforming to Vercel/Next API handler signatures `(request, response)`.
4. **Runtime 4 (Vite Middleware):** Vite dev server plugin `crossDeviceApiPlugin.js` in `src/server/`.

### C. Database & Persistence Layer
- **Managed Database Engine:** Supabase PostgreSQL 15+ (Hosted on AWS `dbufgbonhnoridenwjry.supabase.co`)
- **Extensions Enabled:** `uuid-ossp`
- **File & Media Storage:** Local filesystem storage (`public/uploads/reels/`) and static assets (`public/images/`)
- **Cache & Queue Infrastructure:** **NONE**. Redis, Memcached, RabbitMQ, BullMQ, and Celery are completely absent.

---

## 3. Deployment & Infrastructure Topologies

The codebase contains conflicting configuration files indicating three disjointed hosting targets:

```
[ Target 1: Vercel Deploy ]
  - Config: vercel.json
  - Rule: Rewrites /(.*) -> /index.html
  - Defect: Rewrites all API requests to the SPA HTML index unless explicitly routed.

[ Target 2: Hostinger Shared Apache / PHP ]
  - Config: public/.htaccess
  - Rule: ModRewrite maps /api/reels -> api/reels.php; enables 128MB uploads.
  - Defect: Exposes public/data/registered_users.json directly to web visitors.

[ Target 3: Hostinger VPS / Standalone Node.js ]
  - Config: package.json ("server": "node server/index.js")
  - Rule: Node listens on 0.0.0.0:3000; serves dist/ and data/*.json.
  - Defect: Missing /api/orders and /api/sync-status endpoints.
```

### Infrastructure Configuration Deficiencies:
1. **Absence of Containerization:** There are no `Dockerfile`, `docker-compose.yml`, or container manifests. Builds depend entirely on the host machine's global Node/PHP environments.
2. **Absence of CI/CD Pipelines:** No `.github/workflows/`, GitLab CI, or deployment scripts exist in the repository. Deployments are executed via manual file uploads or ad-hoc git pushes.
3. **Absence of Environment Separation:** Development, staging, and production environments share identical hardcoded Supabase project credentials.
4. **Absence of Health Checks:** There are no `/healthz`, `/ready`, or liveness endpoints in any backend runtime.

---

## 4. Capacity & Scalability Evaluation

### A. Concurrent User Handling
- **Filesystem Lock Contention:** Both `server/index.js` and `public/api/*.php` handle user registrations, comments, reels, and merchant data by reading and writing entire JSON files synchronously using `fs.writeFileSync()` and `file_put_contents()`.
- **Concurrency Limit:** Under concurrent writes (e.g., multiple users checking out or registering simultaneously), file write collisions will result in **file truncation, JSON syntax corruption, and total data loss**. The system cannot safely handle more than 5–10 concurrent write operations.

### B. Database Connection Pooling
- The frontend connects directly to Supabase via `@supabase/supabase-js` using standard REST PostgREST calls over HTTPS. 
- While PostgREST handles connection pooling on Supabase's managed tier, client-side direct queries bypass any central rate-limiting or application-level caching, exposing PostgreSQL directly to denial-of-service from client traffic spikes.

### C. Single Points of Failure (SPOF)
1. **Single File Data Stores:** `data/registered_users.json` and `data/shared_reels.json` are single points of failure. Corruption of either file halts authentication and the video feed.
2. **Local Disk Video Storage:** Uploaded videos are stored on the local container or server disk (`public/uploads/reels/`). If the server instance is redeployed, scaled horizontally, or replaced (as is standard in cloud container environments), all uploaded media is permanently lost.
3. **Absence of Queueing for Media Transcoding:** Uploaded videos are piped directly to disk without asynchronous queuing. Uploading several high-bitrate 4K mobile videos simultaneously will saturate server network bandwidth and CPU.

---

## 5. Infrastructure Score: 30 / 100
The current infrastructure setup is suitable only for a local prototype or single-server demonstration. It lacks the containerization, environment separation, queue processing, object storage, and automated deployment pipelines required for enterprise multi-tenant commerce.

