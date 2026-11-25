# System Architecture, Entity-Relationship Diagram (ERD) & Full UML Specification

**Project:** EG-Commerce (Egyptian Multi-Tenant Social Commerce & Subdomain Boutique Engine)  
**Author:** Technical Architecture & DevSecOps Consultation Team  
**Date:** November 2026  
**Document Version:** 2.0.0 — Production Grade  
**Target Environments:** Hostinger Cloud Hosting / Hostinger hPanel DNS & SSL / Node.js Production Server / Supabase PostgreSQL

---

## 1. Executive Architectural Overview

EG-Commerce is an enterprise-grade, multi-tenant social commerce ecosystem engineered specifically for the Egyptian retail landscape. The platform bridges three distinct commercial pillars:
1. **Shoppable Short-Form Video Engine ("Reels")**: High-concurrency video feed with interactive product tags, synchronized double-tap engagement, and millisecond-level conversion attribution.
2. **Shopify-Style Independent Merchant Subdomains**: Automated autonomous provisioning of tenant storefronts under `*.egyptian-commerce.com` (and custom CNAMEs), featuring boutique theme customizers, Bosta logistics integration, and InstaPay / COD checkout.
3. **Creator Economy & UGC Escrow Marketplace**: Escrow-backed campaign contracts between merchants and creators with sample delivery tracking, automated video review cycles, and affiliate revenue shares.

```
                              ┌────────────────────────────────────────┐
                              │     Hostinger hPanel Wildcard DNS      │
                              │     (*.egyptian-commerce.com)          │
                              └──────────────────┬─────────────────────┘
                                                 │
                                                 ▼
                              ┌────────────────────────────────────────┐
                              │    Hostinger Nginx / Apache Gateway    │
                              │  (Node.js App Server & Reverse Proxy)  │
                              └─────────┬────────────────────┬─────────┘
                                        │                    │
              ┌─────────────────────────┴──────────┐         │
              ▼                                    ▼         ▼
┌───────────────────────────────┐  ┌───────────────────────────────────┐
│     Central Marketplace       │  │   Tenant Boutique Storefront      │
│  (Social Reels / UGC Studio)  │  │   (Isolated Theme / Custom Domain)│
│  - Multi-Merchant Cart        │  │   - Dedicated Store Catalog       │
│  - Creator Escrow Hub         │  │   - Custom Branding / Layouts     │
│  - SuperAdmin Operations      │  │   - Tenant-Specific Checkout      │
└─────────────┬─────────────────┘  └─────────────────┬─────────────────┘
              │                                      │
              └──────────────────┬───────────────────┘
                                 │
                                 ▼
              ┌────────────────────────────────────────┐
              │    React 19 Application Shell (SPA)    │
              │  - AppContext & Subdomain Router       │
              │  - Role-Based Interactive Onboarding   │
              │  - Realtime WebSocket Client           │
              └──────────────────┬─────────────────────┘
                                 │
                     ┌───────────┴───────────┐
                     ▼                       ▼
      ┌─────────────────────────────┐ ┌─────────────────────────────┐
      │  Supabase Managed Engine    │ │  Express / Microservice APIs│
      │  - Auth & RBAC (RLS)        │ │  - Order Splitting & Bosta  │
      │  - PostgreSQL 16 (18 Tables)│ │  - Telemetry & Stuck Tracker│
      │  - Realtime Changefeed (WAL)│ │  - Subdomain Provisioner    │
      └─────────────────────────────┘ └─────────────────────────────┘
```

---

## 2. Comprehensive Entity-Relationship Diagram (ERD)

The relational schema comprises **18 relational tables** hosted on PostgreSQL 16 via Supabase, with row-level security (RLS), multi-tenant isolation, cascade deletes, and check constraints enforcing financial integrity.

```mermaid
erDiagram
    profiles ||--o| merchants : "provisions store"
    profiles ||--o| creators : "registers talent"
    profiles ||--o{ orders : "places"
    profiles ||--o{ carts : "owns"
    profiles ||--o{ follows : "follows"
    profiles ||--o{ comments : "writes"
    profiles ||--o{ reel_likes : "likes"
    profiles ||--o{ reel_saves : "saves"
    profiles ||--o{ reward_transactions : "earns/redeems"
    profiles ||--o{ onboarding_telemetry : "generates"

    merchants ||--o{ products : "catalogs"
    merchants ||--o{ ugc_campaigns : "sponsors"
    merchants ||--o{ order_items : "fulfills"

    creators ||--o{ reels : "publishes"
    creators ||--o{ ugc_applications : "applies"
    creators ||--o{ order_items : "earns commission"

    products ||--o{ reel_products : "tagged in"
    products ||--o{ ugc_campaigns : "featured in"
    products ||--o{ cart_items : "added to"
    products ||--o{ order_items : "purchased as"

    reels ||--o{ reel_products : "tags"
    reels ||--o{ comments : "receives"
    reels ||--o{ reel_likes : "receives"
    reels ||--o{ reel_conversions : "attributes"

    ugc_campaigns ||--o{ ugc_applications : "accepts"
    ugc_applications ||--o| reels : "produces"

    carts ||--o{ cart_items : "contains"
    orders ||--o{ order_items : "splits into"
    order_items ||--o| reel_conversions : "generates"

    profiles {
        uuid id PK "Matches auth.users(id)"
        string email UK "Unique identity"
        string phone "Egyptian MSISDN"
        string name "User full name"
        string display_name "Boutique/Creator name"
        string username UK "Handle identifier"
        string avatar_url "CDN profile picture"
        string cover_url "Profile banner"
        string role "buyer | merchant | creator | admin"
        boolean is_merchant "Tenant store owner flag"
        boolean is_creator "UGC creator flag"
        boolean is_verified "Identity badge"
        int reward_points_balance "Atomic loyalty ledger"
        timestamp created_at
        timestamp updated_at
    }

    merchants {
        uuid id PK "Tenant Primary Identifier"
        uuid user_id FK "References profiles(id)"
        string store_name "Display Storefront Name"
        string slug UK "Subdomain routing key"
        decimal commission_rate "Platform split %"
        boolean is_verified "Merchant verification status"
        string theme_config "JSON theme & layout settings"
        string layout_config "JSON widget visibility"
        string custom_domain "Optional CNAME mapping"
        string bosta_account "Bosta courier contract ID"
        string instapay_handle "Direct settlement IPA"
        timestamp created_at
        timestamp updated_at
    }

    creators {
        uuid id PK
        uuid user_id FK "References profiles(id)"
        string bio "Creator background & style"
        jsonb social_links "Instagram, TikTok, YouTube"
        decimal total_earnings "Cumulative commissions"
        decimal rating "Community rating (1-5)"
        timestamp created_at
        timestamp updated_at
    }

    products {
        uuid id PK
        uuid merchant_id FK "References merchants(id)"
        string title "Product Title (Ar/En)"
        string slug UK "Canonical product URL slug"
        text description "Detailed specifications"
        decimal base_price "Regular price (EGP)"
        decimal sale_price "Discounted price (EGP)"
        int stock_quantity "Live inventory count"
        decimal affiliate_commission_rate "UGC creator cut %"
        string status "draft | active | archived"
        string_array images "CDN image gallery URLs"
        string category_id "Fashion category reference"
        timestamp created_at
        timestamp updated_at
    }

    reels {
        uuid id PK
        uuid creator_id FK "References creators(id)"
        uuid merchant_id FK "References merchants(id)"
        uuid campaign_application_id FK "References ugc_applications(id)"
        string video_url "HLS / MP4 streaming source"
        string thumbnail_url "Optimized WebP poster"
        text caption "Video description & hashtags"
        int views_count "Video view counter"
        int likes_count "Engagement counter"
        int shares_count "Viral distribution count"
        int duration_ms "Playback duration"
        numeric quality_score "Algorithmic visual score"
        numeric engagement_score "Social velocity coefficient"
        string status "processing | active | flagged"
        timestamp created_at
        timestamp updated_at
    }

    reel_products {
        uuid id PK
        uuid reel_id FK "References reels(id)"
        uuid product_id FK "References products(id)"
        numeric tag_x "Interactive pin X coordinate %"
        numeric tag_y "Interactive pin Y coordinate %"
        boolean is_primary "Hero CTA product flag"
        int display_order "Carousel sequencing"
    }

    ugc_campaigns {
        uuid id PK
        uuid merchant_id FK "References merchants(id)"
        uuid product_id FK "References products(id)"
        string title "Campaign Objective"
        text brief_requirements "Content guidelines & DOs/DONTs"
        string reward_type "free_product | fixed_pay | hybrid"
        decimal fixed_reward_amount "Escrow budget (EGP)"
        int slots_available "Accepted creator quota"
        string status "draft | active | completed"
        timestamp created_at
        timestamp updated_at
    }

    ugc_applications {
        uuid id PK
        uuid campaign_id FK "References ugc_campaigns(id)"
        uuid creator_id FK "References creators(id)"
        string status "applied | product_shipped | approved"
        string draft_video_url "Pre-publication review link"
        text brand_feedback "Merchant revision notes"
        string payout_status "pending | escrowed | released"
        timestamp created_at
        timestamp updated_at
    }

    carts {
        uuid id PK
        uuid user_id FK "References profiles(id)"
        string status "active | abandoned | converted"
        timestamp created_at
        timestamp updated_at
    }

    cart_items {
        uuid id PK
        uuid cart_id FK "References carts(id)"
        uuid product_id FK "References products(id)"
        uuid merchant_id FK "References merchants(id)"
        int quantity "Item count"
        decimal unit_price "Price at addition (EGP)"
        timestamp created_at
        timestamp updated_at
    }

    orders {
        uuid id PK
        uuid user_id FK "References profiles(id)"
        string status "pending | paid | shipped | delivered"
        decimal subtotal "Raw cart value"
        decimal discount_amount "Voucher / Promo reduction"
        decimal shipping_amount "Aggregated courier fees"
        decimal total_amount "Net payable amount (EGP)"
        int reward_points_used "Redeemed loyalty points"
        int reward_points_earned "Accrued loyalty points"
        string payment_method "cod | instapay | card"
        string shipping_address "Egyptian delivery address"
        timestamp created_at
        timestamp updated_at
    }

    order_items {
        uuid id PK
        uuid order_id FK "References orders(id)"
        uuid product_id FK "References products(id)"
        uuid merchant_id FK "References merchants(id)"
        uuid creator_id FK "Attributed influencer"
        int quantity "Purchased units"
        decimal unit_price "Lock-in unit price"
        decimal commission_amount "Affiliate commission"
        string status "pending | shipped | delivered"
    }

    reward_transactions {
        uuid id PK
        uuid user_id FK "References profiles(id)"
        string type "earn | redeem | refund | admin"
        int points "Delta points (+/-)"
        string reference_type "order | referral | challenge"
        uuid reference_id "Originating entity ID"
        text description "Arabic/English receipt text"
        timestamp created_at
    }

    reel_conversions {
        uuid id PK
        uuid reel_id FK "References reels(id)"
        uuid order_item_id FK "References order_items(id)"
        uuid creator_id FK "References creators(id)"
        decimal commission_amount "Accrued payout (EGP)"
        string status "pending_fulfillment | credited"
        timestamp created_at
    }

    onboarding_telemetry {
        uuid id PK
        uuid user_id "User reference or session anonymous ID"
        string role "buyer | merchant | creator | admin | guest"
        string tour_key "Role onboarding workflow key"
        int step_index "Zero-based tour sequence step"
        string step_title "Tour milestone identifier"
        string event_type "started | completed | stuck | skipped"
        boolean is_stuck "True if idle > 45s or backtracking"
        string stuck_reason "idle_timeout | rapid_toggle | manual"
        int duration_ms "Dwell time on step in milliseconds"
        timestamp created_at
    }
```

---

## 3. High-Level System Architecture (C4 Component Diagram)

```mermaid
graph TD
    subgraph ClientLayer ["1. Client Interaction & Hostinger DNS Layer"]
        A1["Shopper Mobile Browser"]
        A2["Merchant Desktop Admin"]
        A3["Creator Mobile App"]
        DNS["Hostinger hPanel Wildcard DNS (*.egyptian-commerce.com)"]
    end

    subgraph RoutingLayer ["2. Multi-Tenant Subdomain Routing Engine"]
        R1["AppContext Subdomain Detector"]
        R2["Hostinger Web Server / .htaccess Rewrites"]
        R3["Node.js Reverse Proxy Gateway (Port 3000)"]
    end

    subgraph FrontendSPA ["3. React 19 Frontend SPA (Code-Split)"]
        SP1["MerchantStorefront Engine (Shopify-Style Boutique)"]
        SP2["DiscoverReels Engine (Shoppable Video Stream)"]
        SP3["Multi-Merchant Unified Cart & Checkout"]
        SP4["Role-Based Interactive Onboarding & Stuck Telemetry"]
        SP5["Creator Studio & UGC Marketplace Hub"]
        SP6["SuperAdmin Platform & Operations Dashboard"]
    end

    subgraph ServiceLayer ["4. Application Business Service Layer"]
        S_Auth["AuthService & Multi-Tenant Registry"]
        S_Prod["ProductService & Catalog Provisioner"]
        S_Ord["OrderService & Multi-Vendor Split Engine"]
        S_Onb["OnboardingService & Stuck-State Analyzer"]
        S_Rew["RewardService & Atomic Loyalty RPC"]
        S_Ugc["UgcService & Escrow Ledger"]
    end

    subgraph BackendAPI ["5. API & Microservices Tier (Port 3001)"]
        API_Auth["POST /api/auth/register"]
        API_Merch["GET/POST /api/merchants (Tenant Provisioning)"]
        API_Tele["POST /api/telemetry/onboarding (Stuck Tracking)"]
        API_Ord["POST /api/commerce/checkout (Order Splitting)"]
        API_Real["Supabase Realtime WebSocket Gateway"]
    end

    subgraph PersistenceTier ["6. Persistence & Third-Party Integration"]
        DB["Supabase Managed PostgreSQL 16 (RLS Hardened)"]
        BOSTA["Bosta Courier Logistics API (Waybills & Tracking)"]
        INSTA["InstaPay Egyptian Settlement Gateway"]
        S3["Object Storage (Products, Reels, Logos)"]
    end

    A1 --> DNS
    A2 --> DNS
    A3 --> DNS
    DNS --> R2
    R2 --> R3
    R3 --> R1

    R1 -->|Subdomain Detected e.g. talieska.domain| SP1
    R1 -->|Central Root Domain / Marketplace| SP2

    SP1 --> S_Prod
    SP1 --> S_Ord
    SP2 --> S_Prod
    SP2 --> S_Ugc
    SP3 --> S_Ord
    SP3 --> S_Rew
    SP4 --> S_Onb
    SP5 --> S_Ugc
    SP6 --> S_Auth

    S_Auth --> API_Auth
    S_Prod --> API_Merch
    S_Ord --> API_Ord
    S_Onb --> API_Tele
    S_Rew --> DB
    S_Ugc --> DB

    API_Auth --> DB
    API_Merch --> DB
    API_Tele --> DB
    API_Ord --> DB
    API_Ord --> BOSTA
    API_Ord --> INSTA
    API_Real <--> DB
    API_Real <--> SP1
    API_Real <--> SP2
```

---

## 4. Sequence Diagrams

### 4.1 Sequence 1: Merchant Registration & Subdomain Auto-Provisioning Flow
This diagram details the exact end-to-end lifecycle when a new merchant signs up: from identity validation and slug reservation, to automatic boutique theme initialization, starter catalog seeding, and instantaneous live routing.

```mermaid
sequenceDiagram
    autonumber
    actor Merchant as New Merchant
    participant UI as AuthModal (Registration)
    participant Auth as AuthService
    participant Prov as Tenant Provisioner
    participant API as Server /api/merchants
    participant DB as PostgreSQL (Supabase)
    participant App as AppContext (Subdomain Engine)

    Merchant->>UI: Enter Store Name ("Cairo Chic"), Email, Password, Role="merchant"
    UI->>Auth: signUpWithEmail(email, password, "merchant", "Cairo Chic")
    Auth->>Auth: Sanitize store_name -> slug="cairo-chic"
    Auth->>DB: Check slug collision in merchants table
    alt Slug exists
        Auth->>Auth: Append random salt e.g. "cairo-chic-4821"
    end
    Auth->>DB: supabase.auth.signUp() & insert profiles(role='merchant')
    Auth->>Prov: initializeTenantBoutique(merchantId, slug, "Cairo Chic")
    
    rect rgb(240, 248, 255)
        note over Prov: Shopify-Grade Auto-Provisioning
        Prov->>Prov: Generate themeConfig (Luxury Dark / Modern Light, Typography, Accent)
        Prov->>Prov: Generate layoutConfig (Hero banner, Trust badges, Reels feed, WhatsApp)
        Prov->>Prov: Seed 2 starter products ("Signature Oversized Tee", "Tailored Blazer")
    end

    Prov->>DB: INSERT INTO merchants (id, slug, subdomain, theme_config, is_verified)
    Prov->>DB: INSERT INTO products (merchant_id, title, base_price, stock) [Starter SKUs]
    Prov->>API: POST /api/merchants (Persist to shared server registry)
    Auth->>UI: Return { success: true, user, subdomain: "cairo-chic.egyptian-commerce.com", testParam: "?subdomain=cairo-chic" }
    
    UI->>Merchant: Display "Storefront Provisioned!" Celebration Screen with Live Subdomain Link
    Merchant->>UI: Click "Open My Storefront"
    UI->>App: navigateToSubdomain("cairo-chic")
    App->>App: detectSubdomain() -> flags isSubdomainMode=true, activeStoreSlug="cairo-chic"
    App-->>Merchant: Render isolated boutique storefront with customized theme & starter catalog!
```

---

### 4.2 Sequence 2: Multi-Merchant Unified Cart & Checkout Execution
Illustrates how customer orders spanning multiple merchants are handled atomically: loyalty points deducted via database RPC, order partitioned per merchant, and courier fulfillment generated.

```mermaid
sequenceDiagram
    autonumber
    actor Shopper as Customer
    participant Reel as DiscoverReels / Storefront
    participant Cart as UnifiedCart (CartService)
    participant Check as Checkout.jsx
    participant RPC as redeem_loyalty_points (RPC)
    participant Engine as OrderEngine (api/_lib)
    participant DB as Supabase PostgreSQL
    participant Bosta as Bosta Shipping API

    Shopper->>Reel: Click "Buy Now" on interactive product tag
    Reel->>Cart: addToCart(product, merchantId, creatorId)
    Cart-->>Shopper: Cart counter updated (Stores: Talieska + Drip Fit)
    Shopper->>Check: Proceed to Checkout (Enter address, Choose COD / InstaPay, Apply 100 Points)
    Check->>RPC: SELECT redeem_loyalty_points(user_id, 100, order_id)
    alt Balance Insufficient
        RPC-->>Check: RAISE EXCEPTION "Insufficient balance"
        Check-->>Shopper: Display error notification
    else Balance Deducted Atomically
        RPC-->>Check: Returns success (Points subtracted, transaction logged)
    end

    Check->>Engine: processOrderPayload({ items, subtotal, discount, paymentMethod, address })
    Engine->>DB: INSERT INTO orders (user_id, status='pending_cod', total_amount)
    
    loop For each distinct merchant in cart
        Engine->>DB: INSERT INTO order_items (order_id, product_id, merchant_id, creator_id, price)
        Engine->>Bosta: createDeliveryAirwayBill(merchantPickupAddress, customerAddress)
        Bosta-->>Engine: Returns Bosta Tracking Code (BST-EG-XXXX)
    end

    alt Attributed to UGC Creator
        Engine->>DB: INSERT INTO reel_conversions (reel_id, order_item_id, creator_id, commission)
    end

    Engine-->>Check: Order Confirmed (Order ID, Bosta Tracking, Status: pending_cod)
    Check-->>Shopper: Redirect to OrderTracking.jsx with live delivery timeline
```

---

### 4.3 Sequence 3: Creator UGC Campaign Lifecycle & Escrow Settlement
Demonstrates how brand merchants launch promotional campaigns, creators apply, receive physical samples, publish shoppable videos, and receive guaranteed escrow payouts upon sales validation.

```mermaid
sequenceDiagram
    autonumber
    actor Merchant as Store Merchant
    actor Creator as UGC Creator
    participant Camp as UgcService (Campaigns)
    participant DB as PostgreSQL
    participant Feed as DiscoverReels
    participant Escrow as Escrow Settlement Engine

    Merchant->>Camp: createCampaign({ productId, brief, rewardType: "hybrid", fixedReward: 500, commission: 15% })
    Camp->>DB: INSERT INTO ugc_campaigns (status='active', fixed_reward_amount=500)
    Creator->>Camp: Browse Marketplace -> applyToCampaign(campaignId, proposalText)
    Camp->>DB: INSERT INTO ugc_applications (status='applied')
    Merchant->>Camp: approveApplication(applicationId)
    Camp->>DB: UPDATE ugc_applications SET status='product_shipped', payout_status='escrowed'
    
    note over Creator: Creator receives sample, films shoppable styling video
    Creator->>Camp: submitDraftVideo(applicationId, videoUrl)
    Camp->>DB: UPDATE ugc_applications SET status='content_submitted'
    Merchant->>Camp: approveVideo(applicationId)
    Camp->>DB: INSERT INTO reels (creator_id, merchant_id, video_url, status='active')
    Camp->>DB: INSERT INTO reel_products (reel_id, product_id, tag_x, tag_y)
    
    DB->>Feed: Realtime broadcast -> Reel visible in Shopper discovery stream
    note over Feed: Shoppers purchase through tagged video pin
    Feed->>Escrow: Order marked 'delivered' (3-day return window passed)
    Escrow->>DB: UPDATE ugc_applications SET payout_status='released'
    Escrow->>DB: UPDATE creators SET total_earnings = total_earnings + 500 + affiliateCommission
    Escrow-->>Creator: Send SMS / Notification "Earnings credited to your balance"
```

---

### 4.4 Sequence 4: Interactive Onboarding & Real-Time Stuck Detection Telemetry
Documents how the onboarding state engine observes user progress, flags friction points, logs telemetry, and proactively renders contextual guidance.

```mermaid
sequenceDiagram
    autonumber
    actor User as Newly Registered User (e.g. Merchant)
    participant Tour as OnboardingTour.jsx
    participant Engine as OnboardingService
    participant Tele as Telemetry Logger (/api/telemetry)
    participant Admin as Admin Dashboard (Insights)

    User->>Tour: Tour opens automatically (Step 0: "Your Subdomain & Storefront")
    Tour->>Engine: startTour(role, tourKey)
    Engine->>Tele: logEvent({ eventType: "tour_started", stepIndex: 0 })
    Engine->>Engine: startStepTimer(0)

    alt Normal Progression
        User->>Tour: Click "Next / التالي" within 15 seconds
        Tour->>Engine: completeStep(0)
        Engine->>Tele: logEvent({ eventType: "step_completed", stepIndex: 0, durationMs: 14200 })
        Tour->>Tour: Advance to Step 1: "Product Studio"
    else User Hesitates or Gets Confused (> 45s without action)
        Engine->>Engine: Timer triggers stuck threshold (durationMs >= 45000)
        Engine->>Engine: flagStuck(stepIndex=0, reason="idle_timeout")
        Engine->>Tele: logEvent({ eventType: "stuck_detected", stepIndex: 0, reason: "idle_timeout" })
        Tele->>Admin: Realtime stream updates "Stuck Users" metric
        Engine-->>Tour: State change: isStuck=true, hint="Need help? Click here to view sample store"
        Tour->>User: Display gentle, pulsing Assistance Badge & Quick Recovery Tip
    end

    alt User Abandons / Closes Tour Early
        User->>Tour: Click "Skip / تخطي" or Close
        Tour->>Engine: skipTour(currentStepIndex)
        Engine->>Tele: logEvent({ eventType: "tour_skipped", droppedAtStep: currentStepIndex })
        Tele->>Admin: Record drop-off funnel friction point
    end
```

---

## 5. State Machine Diagrams

### 5.1 State Machine 1: Multi-Tenant Order & Delivery Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Pending : Customer checks out (COD / InstaPay / Card)
    
    Pending --> PaymentPending : Card/InstaPay selected
    Pending --> Confirmed : COD selected or InstaPay screenshot submitted
    
    PaymentPending --> Paid : Payment gateway webhook confirmed
    PaymentPending --> Cancelled : Gateway timeout or user cancellation
    
    Confirmed --> BostaPickupScheduled : Order split to Merchant & Bosta API called
    BostaPickupScheduled --> OutForDelivery : Courier scans package at hub
    
    OutForDelivery --> Delivered : Customer receives shipment & signs
    OutForDelivery --> Returned : Customer refused delivery or failed contact
    
    Delivered --> CommissionReleased : 3-day inspection window passes
    Delivered --> ReturnRequested : Customer files defect claim within 48h
    
    ReturnRequested --> Refunded : Merchant confirms item returned
    CommissionReleased --> [*]
    Cancelled --> [*]
    Returned --> [*]
    Refunded --> [*]
```

---

### 5.2 State Machine 2: User Onboarding & Stuck-Telemetry Engine

```mermaid
stateDiagram-v2
    [*] --> NotStarted : User registers or logs in
    
    NotStarted --> StepActive : startTour(role) called
    
    state StepActive {
        [*] --> MonitoringDwellTime
        MonitoringDwellTime --> HealthyProgress : Action taken < 45s
        MonitoringDwellTime --> StuckDetected : Dwell time > 45s OR rapid tab toggle >= 3
    }

    StuckDetected --> AssistancePrompt : Trigger pulsing help badge & contextual tooltip
    
    AssistancePrompt --> HealthyProgress : User interacts with hint or clicks Next
    AssistancePrompt --> Abandoned : User closes tour / navigates away
    
    HealthyProgress --> NextStep : currentStep < totalSteps
    NextStep --> StepActive : Render next spotlight
    
    HealthyProgress --> Completed : currentStep == totalSteps
    
    Abandoned --> [*] : Log friction drop-off in telemetry
    Completed --> [*] : Grant 100 bonus loyalty points & log completion
```

---

### 5.3 State Machine 3: Merchant Subdomain & Storefront Provisioning

```mermaid
stateDiagram-v2
    [*] --> FormSubmitted : Merchant submits registration
    
    FormSubmitted --> SlugSanitization : Transform store_name to alphanumeric kebab-case
    SlugSanitization --> UniquenessCheck : Query PostgreSQL merchants table
    
    UniquenessCheck --> SlugSalted : Collision detected -> append unique suffix
    UniquenessCheck --> SlugConfirmed : Unique slug verified
    SlugSalted --> SlugConfirmed : Slug verified
    
    SlugConfirmed --> ThemeInitialization : Seed default luxury/modern themeConfig
    ThemeInitialization --> LayoutConfiguration : Enable hero, badges, catalog, reels widgets
    LayoutConfiguration --> StarterCatalogSeeding : Insert 2 starter boutique SKUs
    
    StarterCatalogSeeding --> ActiveSubdomain : Subdomain ready (slug.egyptian-commerce.com)
    ActiveSubdomain --> CustomDomainPending : Merchant inputs vanity CNAME (e.g. shop.cairochic.com)
    CustomDomainPending --> CustomDomainActive : DNS CNAME & SSL handshake verified
    
    ActiveSubdomain --> [*]
    CustomDomainActive --> [*]
```

---

## 6. Class & Domain Model Diagram

```mermaid
classDiagram
    class AuthService {
        +getRegisteredAccounts() Object
        +getCurrentUser() User
        +signInWithEmail(email, password) AuthResponse
        +signUpWithEmail(email, password, role, name) AuthResponse
        +logout() void
        +updateUserPassword(email, newPassword) boolean
        -generateStoreSlug(name, email, merchantId) string
        -initializeBoutique(merchantRecord) void
    }

    class ProductService {
        +getProducts() Product[]
        +getMerchants() Merchant[]
        +getMerchantById(merchantId) Merchant
        +getMerchantBySlug(slug) Merchant
        +updateMerchantTheme(merchantId, themeConfig) void
        +saveProduct(productData) Product
        +deleteProduct(productId) boolean
    }

    class OrderService {
        +createOrder(orderPayload) Order
        +getOrdersByUser(userId) Order[]
        +getOrdersByMerchant(merchantId) Order[]
        +updateOrderStatus(orderId, status) boolean
        -splitOrderItemsByMerchant(items) Map
        -dispatchBostaShipment(merchantId, items, address) string
    }

    class OnboardingService {
        +getTourSteps(role) TourStep[]
        +startTour(role, tourKey) TourState
        +recordStepView(stepIndex) void
        +completeStep(stepIndex) void
        +skipTour(currentStep) void
        +checkStuckState(stepIndex, dwellTimeMs) boolean
        +getTelemetrySummary() TelemetryReport
        -sendTelemetry(eventPayload) void
    }

    class UgcService {
        +getCampaigns(filters) Campaign[]
        +createCampaign(campaignData) Campaign
        +applyToCampaign(campaignId, proposal) Application
        +approveApplication(applicationId) void
        +submitReelContent(applicationId, reelData) Reel
        +settleEscrowCommission(conversionId) void
    }

    class RewardService {
        +getUserBalance(userId) int
        +redeemPoints(userId, points, orderId) boolean
        +awardPoints(userId, points, reason) void
        +getTransactions(userId) RewardTransaction[]
    }

    class CartService {
        +getCart(userId) Cart
        +addToCart(product, quantity, merchantId, creatorId) void
        +removeFromCart(cartItemId) void
        +updateQuantity(cartItemId, quantity) void
        +clearCart(cartId) void
        +getGroupedByMerchant() Map
    }

    class AppContext {
        +user User
        +role string
        +isSubdomainMode boolean
        +activeStoreSlug string
        +selectedMerchantId string
        +detectSubdomain() SubdomainInfo
        +openStorefront(slug) void
        +navigateToSubdomain(slug) void
    }

    AuthService ..> AppContext : authenticates
    OnboardingService ..> AppContext : synchronizes role tour
    ProductService ..> AppContext : feeds merchant catalog
    OrderService ..> CartService : consumes cart items
    OrderService ..> RewardService : deducts points
    UgcService ..> ProductService : references tagged products
```

---

## 7. Compliance, Traceability & Architectural Guarantees

1. **Subdomain Isolation Guarantee**:
   Each merchant storefront running on `*.egyptian-commerce.com` or `?subdomain=<slug>` executes in an isolated layout shell, suppressing global navigation while preserving its individual theme tokens, product inventory, and brand trust pillars.
2. **Onboarding Telemetry Reliability**:
   The telemetry tracker records user actions locally in `localStorage` (`eg_onboarding_telemetry`) and attempts backend synchronization to `/api/telemetry/onboarding`. If the user is offline or disconnected, telemetry logs are queued and flushed upon reconnection, guaranteeing zero lost stuck-user events.
3. **Database Consistency & Atomicity**:
   All financial operations (escrow release, loyalty redemption, and order item splitting) utilize transactional SQL commands and stored procedures (`redeem_loyalty_points`), preventing race conditions and double-spending.
