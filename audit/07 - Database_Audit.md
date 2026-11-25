# 07 - Database Integrity & Data Flow Audit

**Target System:** EG-Commerce  
**Database Engine:** PostgreSQL 15+ (Hosted via Supabase)  
**Schema Definition Source:** `supabase/migrations/` (0001 through 0006, Phase 4, Phase 5, Phase 6)  
**Scope:** Relational architecture, constraints, indexes, transaction boundaries, data flow validation, and persistence verification.

---

## 1. Database Schema & Relational Map

The PostgreSQL schema is structured around 14 primary relational tables:

```
[ auth.users ]
      │ (1:1)
      ▼
[ profiles ] ──(1:1)──► [ merchants ] ──(1:M)──► [ products ] ──(1:M)──► [ reel_products ] ◄──(M:1)── [ reels ]
      │                                                ▲                       │
      ├──(1:1)──► [ creators ]                        │ (M:1)                 ▼
      │               │ (1:M)                          │               [ reel_conversions ]
      │               ▼                                │                       ▲
      │       [ ugc_applications ]                     │                       │
      │               ▲                                │                       │
      │               │ (M:1)                          │                       │
      │       [ ugc_campaigns ]                        │                       │
      │                                                │                       │
      ├──(1:M)──► [ carts ] ──(1:M)──► [ cart_items ] ──┘                       │
      │                                                                        │
      ├──(1:M)──► [ orders ] ──(1:M)──► [ order_items ] ────────────────────────┘
      │
      └──(1:M)──► [ reward_transactions ]

[ platform_orders ] (Unconnected denormalized JSONB table)
```

---

## 2. Table-by-Table Schema Inspection

### 1. `profiles` Table
- **Primary Key:** `id` (`UUID REFERENCES auth.users(id) ON DELETE CASCADE`)
- **Key Columns:** `email`, `phone`, `name`, `role`, `reward_points_balance`, `username`
- **Integrity Status:** **SOUND**. Foreign key cascade to Supabase Auth is correctly configured. Check constraints enforce `reward_points_balance >= 0` and valid role enums.

### 2. `merchants` Table
- **Primary Key:** `id` (`UUID DEFAULT uuid_generate_v4()`)
- **Key Columns:** `user_id`, `store_name`, `slug`, `commission_rate`, `is_verified`
- **Integrity Status:** **SOUND RELATIONAL SCHEMA, BROKEN CLIENT MAPPING**. Schema mandates `id` as `UUID`. However, the frontend, seed files, and JSON backends consistently supply string IDs like `'m-01'`, `'14100000-0000-4000-8000-000000000001'`, or `m-${user.id}`.

### 3. `products` Table
- **Primary Key:** `id` (`UUID DEFAULT uuid_generate_v4()`)
- **Key Columns:** `merchant_id`, `title`, `slug`, `base_price`, `sale_price`, `stock_quantity`, `status`
- **Integrity Status:** **ACCEPTABLE**. Enforces non-negative prices and stock. Foreign key cascade to `merchants` ensures clean deletion.

### 4. `orders` & `order_items` Tables
- **Primary Keys:** `orders.id` (`UUID`), `order_items.id` (`UUID`)
- **Foreign Keys:**
  - `orders.user_id REFERENCES profiles(id) ON DELETE SET NULL`
  - `order_items.order_id REFERENCES orders(id) ON DELETE CASCADE`
  - `order_items.product_id REFERENCES products(id) ON DELETE SET NULL`
  - `order_items.merchant_id REFERENCES merchants(id) ON DELETE SET NULL`
- **Integrity Status:** **SEVERELY FRACTURED DATA FLOW**. See Section 3 below.

### 5. `platform_orders` Table
- **Primary Key:** `id` (`UUID DEFAULT uuid_generate_v4()`)
- **Key Columns:** `display_id` (`TEXT UNIQUE`), `merchant_id` (`TEXT`), `order_data` (`JSONB`), `shipping_status`, `payment_status`, `total_amount`
- **Integrity Status:** **DENORMALIZED ANTI-PATTERN**. Created in Phase 5 migration as a workaround for multi-subdomain sync. Contains denormalized order blobs with zero relational integrity to `products`, `merchants`, or `order_items`.

---

## 3. End-to-End Business Flow Trace & Persistence Verification

We traced the primary e-commerce transaction flow from frontend action through backend processing to PostgreSQL persistence:

### Trace: Multi-Merchant Checkout Flow
```
Step 1: User adds item to cart in `DiscoverReels.jsx` or `ProductDetail.jsx`
        └── Saved to `localStorage.getItem('eg_local_cart')`
        └── Supabase `cart_items` write attempted; fails silently if guest has no DB session.

Step 2: User proceeds to `/checkout` and clicks "Confirm Order"
        └── Simulated payment verification delay executes (700ms - 1200ms `setTimeout`).
        └── `OrderService.createOrder()` called with cart payload.

Step 3: Execution passes to `api/commerce/orders.js` & `api/_lib/orderEngine.js`
        └── Payment status automatically stamped as 'paid' with random Ref string.
        └── Random display ID generated: `EG-${Math.floor(1000 + Math.random() * 9000)}`.
        └── Random Bosta tracking number generated: `BST-${Math.floor(10000000 + Math.random() * 90000000)}`.

Step 4: Persistence to PostgreSQL executed via `persistOrdersBestEffort()`:
        ├── Write 1: Upserts into `platform_orders` (SUCCESS - stores denormalized JSON).
        ├── Write 2: Inserts into `orders` (SUCCESS - creates master order record).
        └── Write 3: Inserts into `order_items`:
            ```javascript
            // Code from api/_lib/orderEngine.js line 189:
            const uuidItems = order.items.filter(item => isUuid(item.productId) && isUuid(order.merchantId));
            if (dbOrderId && uuidItems.length > 0) {
              await supabase.from('order_items').insert(...);
            }
            ```
            CRITICAL FAILURE:
            When `order.merchantId` is 'm-01' or string slug, `isUuid(order.merchantId)` evaluates to FALSE.
            `uuidItems` is an EMPTY ARRAY (`length === 0`).
            ZERO records are inserted into `order_items`!

Step 5: Frontend Receives Response
        └── Response returns `{ ok: true, orders: [...] }`.
        └── Frontend stores order in `sessionStorage` and `localStorage`.
        └── User redirected to `/tracking` showing active progress.
```

### Persistence Verification Verdict: **FAILED**
Although the user receives a success screen with an order tracking code (`EG-XXXX`) and thermal invoice, **the relational order database is corrupted: the `orders` record has zero associated line items (`order_items`), vendor settlements cannot be calculated, and inventory stock is never decremented in PostgreSQL**.

---

## 4. Database Integrity Weaknesses & Anti-Patterns

### 1. Absence of Database Transactions
In `RewardService.js` (lines 72–86) and `api/_lib/orderEngine.js` (lines 165–202), multiple related SQL queries are executed sequentially over HTTP REST without a wrapping PostgreSQL transaction (`BEGIN ... COMMIT`). If a network interruption occurs between creating the order and deducting inventory/points, the database is left in a partially mutated state.

### 2. Missing Database-Level Inventory Decrementing
Neither `api/commerce/orders.js` nor `OrderService.js` decrements `products.stock_quantity`. Stock numbers remain unchanged in PostgreSQL regardless of how many orders are completed, leading to unconstrained overselling.

### 3. Missing Foreign Key Constraints on `platform_orders`
`platform_orders.merchant_id` is defined as `TEXT NOT NULL` rather than `UUID REFERENCES merchants(id)`. It allows arbitrary orphaned merchant identifiers that do not exist in the `merchants` table.

### 4. Overly Permissive Row-Level Security
- In `supabase/migrations/0005_campaigns_and_auth_privileges.sql`:
  `CREATE POLICY "Authenticated users can update campaigns" ON ugc_campaigns FOR UPDATE USING (true);`
  Any authenticated user can update any merchant's campaign.
- In `supabase/migrations/phase5_platform_orders_sync.sql`:
  `CREATE POLICY "Platform orders can update shipping state." ON platform_orders FOR UPDATE USING (true);`
  Any user (authenticated or anonymous) can update the shipping status of any order in the platform.

---

## 5. Database Score: 42 / 100
While PostgreSQL schema tables and relational concepts are well-conceived, actual runtime operations bypass relational constraints, fail to persist line items, lack transaction boundaries, and leave customer order tables vulnerable to unauthorized updates.

