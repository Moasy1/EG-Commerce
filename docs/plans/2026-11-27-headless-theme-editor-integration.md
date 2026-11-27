# Shopify-Equivalent Visual Theme Editor & Headless Storefront Integration Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Integrate the advanced Headless Visual Page Builder & Theme Customizer from `C:\Users\hmanm\Downloads\4 u Gift Shop Headless Project` into `EG-Commerce`, providing every merchant with an isolated, Shopify-equivalent visual drag-and-drop theme editor in their merchant dashboard and rendering custom section layouts on their independent subdomains (`*.egyptian-commerce.com`) and direct boutique URLs (`/store/:slug`).

**Architecture:** Port the core modular engine (`page-builder-schema.ts`, `page-builder-renderer.tsx`, and `visual-page-builder.tsx`) into an optimized ES module structure (`src/builder/`) integrated with EG-Commerce's native product, cart, and merchant models. Add a dedicated "🎨 Theme Studio" tab inside `MerchantDashboard.jsx` for real-time visual editing (content, styling, 9-point positioning, mobile/tablet/desktop preview, section reordering) and render dynamic builder sections on `MerchantStorefront.jsx` backed by dual persistence (backend API + Supabase + local cache).

**Tech Stack:** React 19, Vite 6, Tailwind CSS, Lucide React (`lucide-react`), Supabase, Node.js backend.

---

### Task 1: Environment & Dependency Setup (`lucide-react` & `clsx`)

**Files:**
- Modify: `package.json`
- Create: `src/builder/utils/cn.js`

**Step 1: Install `lucide-react` and `clsx` for icon and styling utility support**
Run: `npm install lucide-react clsx`

**Step 2: Create utility helper `src/builder/utils/cn.js`**
```javascript
import { clsx } from 'clsx';

export function cn(...inputs) {
  return clsx(inputs);
}
```

**Step 3: Verify build compiles cleanly**
Run: `npm run build`
Expected: PASS

**Step 4: Commit**
```bash
git add package.json package-lock.json src/builder/utils/cn.js
git commit -m "feat(builder): install lucide-react and create class utility helper"
```

---

### Task 2: Port & Adapt the Page Builder Schema & Presets (`src/builder/schema/`)

**Files:**
- Create: `src/builder/schema/builderSchema.js`
- Test: Verify presets, section catalog, and template generator

**Step 1: Create `src/builder/schema/builderSchema.js`**
Adapt from `C:\Users\hmanm\Downloads\4 u Gift Shop Headless Project\src\lib\page-builder-schema.ts`:
- **Section Types:** `hero-atelier`, `hero-slider`, `video-hero`, `featured-products`, `product-grid`, `collections-bento`, `brands-marquee`, `trust-marquee`, `features-grid`, `editorial-journal`, `faq-accordion`, `custom-html`.
- **Positioning & Responsive Model:** 9-point position grid (`top-start`, `center-center`, `bottom-end`, etc.), freeform element overrides (x/y offset, scale, font size, colors) per viewport (desktop, tablet, mobile).
- **Template Generators:**
  - `atelier-luxury`: Classic high-end Egyptian atelier with hero podium, trust badges, and curated bento grid.
  - `urban-streetwear`: Bold high-contrast typography, product grid, dynamic marquee, and video hero.
  - `beauty-cosmetics`: Soft gradients, skincare spotlight, ingredients bento, and FAQ accordion.
  - `watch-jewelry`: Deep midnight theme, precision chronograph spotlight, and luxury guarantees.
- **Helper Functions:** `pickLocaleText(text, locale)`, `createDefaultSection(type)`, `createDefaultStoreBuilderData(merchant)`.

**Step 2: Test schema generation with a quick node test**
Run: `node -e "import('./src/builder/schema/builderSchema.js').then(m => console.log('Catalog sections count:', m.WIDGET_CATALOG.length))"`
Expected: Prints count (10+ sections) without error.

**Step 3: Commit**
```bash
git add src/builder/schema/builderSchema.js
git commit -m "feat(builder): implement builder schema, widget catalog, and boutique templates"
```

---

### Task 3: Build the Live Section Rendering Engine (`PageBuilderRenderer`)

**Files:**
- Create: `src/builder/components/PageBuilderRenderer.jsx`
- Create: `src/builder/components/sections/HeroAtelierSection.jsx`
- Create: `src/builder/components/sections/HeroSliderSection.jsx`
- Create: `src/builder/components/sections/FeaturedProductsSection.jsx`
- Create: `src/builder/components/sections/CollectionsBentoSection.jsx`
- Create: `src/builder/components/sections/TrustMarqueeSection.jsx`
- Create: `src/builder/components/sections/FaqAccordionSection.jsx`

**Step 1: Implement Section Renderers**
- Each section renderer consumes:
  - `section`: section configuration (content, styling, overrides).
  - `merchant`: merchant metadata (branding, colors, theme).
  - `products`: merchant catalog products from `ProductService`.
  - `locale`: 'ar' or 'en' for bilingual rendering.
  - `isEditable`: true when inside builder canvas (enables hover outlines and click-to-edit).
  - `onSelectSection`: callback when clicked in preview.

**Step 2: Implement Main `PageBuilderRenderer`**
- Iterates over `page.sections`.
- Conditionally renders corresponding section component based on `section.type`.
- Handles section styling (padding, background colors, custom CSS classes, freeform overrides).

**Step 3: Test rendering with mock data**
Verify in build: `npm run build`
Expected: PASS

**Step 4: Commit**
```bash
git add src/builder/components/
git commit -m "feat(builder): implement modular PageBuilderRenderer and section components"
```

---

### Task 4: Build the Visual Theme Customizer Studio (`VisualThemeEditor`)

**Files:**
- Create: `src/builder/components/VisualThemeEditor.jsx`
- Create: `src/builder/components/editor/EditorSidebar.jsx`
- Create: `src/builder/components/editor/SectionInspector.jsx`
- Create: `src/builder/components/editor/AddSectionModal.jsx`
- Create: `src/builder/components/editor/ViewportToolbar.jsx`

**Step 1: Viewport & Canvas Toolbar (`ViewportToolbar.jsx`)**
- Device Switcher: Desktop (100%), Tablet (768px), Mobile (390px).
- Undo / Redo history stack.
- Template Switcher: One-click application of starter themes (Atelier, Streetwear, Cosmetics, Horology).
- Action Buttons: "معاينة حية (Live Preview)", "حفظ ونشر التغييرات (Publish to Storefront)".

**Step 2: Left Sidebar Navigation (`EditorSidebar.jsx`)**
- List of active sections with reorder controls (▲ / ▼), visibility toggle (👁️ / 👁️‍🗨️), duplicate, and delete.
- "إضافة قسم جديد (Add Section)" button launching `AddSectionModal` with visual thumbnails from `WIDGET_CATALOG`.

**Step 3: Section Inspector (`SectionInspector.jsx`)**
- Tab 1: **المحتوى (Content)** - Edit headlines, subheadlines, badge text, button labels, links, image URLs (with media picker / presets).
- Tab 2: **المظهر والألوان (Colors & Style)** - Background color, text color, accent color, padding (top/bottom), border radius.
- Tab 3: **الموضع والعناصر الحرة (Position & Overrides)** - 9-point alignment grid, responsive element offsets.

**Step 4: Main Controller (`VisualThemeEditor.jsx`)**
- Manages state: `activePage`, `selectedSectionId`, `history`, `viewportMode`, `isSaving`.
- Communicates with theme storage service.

**Step 5: Verify build**
Run: `npm run build`
Expected: PASS

**Step 6: Commit**
```bash
git add src/builder/components/
git commit -m "feat(builder): implement interactive visual theme editor with inspector and responsive preview"
```

---

### Task 5: Implement Backend & Client Persistence Layer

**Files:**
- Create: `src/builder/services/ThemeStoreService.js`
- Modify: `server/index.js` (add theme endpoints)
- Modify: `api/commerce/theme.js` (Hostinger serverless endpoint)

**Step 1: Server Endpoints in `server/index.js`**
- `GET /api/merchants/:slug/theme`: Retrieves merchant's customized builder data (or returns default template if not yet customized).
- `POST /api/merchants/:slug/theme`: Validates and saves builder data into `public/data/shared_merchants.json` and merchant profile.

**Step 2: Client Service `ThemeStoreService.js`**
- `getThemeData(merchantSlug)`: Reads from server API with local storage cache fallback.
- `saveThemeData(merchantSlug, storeData)`: Saves to backend API and updates local storage.

**Step 3: Test endpoints with node command**
Run: `node -e "import('./src/builder/services/ThemeStoreService.js').then(m => console.log('ThemeStoreService loaded'))"`
Expected: PASS

**Step 4: Commit**
```bash
git add src/builder/services/ server/index.js
git commit -m "feat(builder): add dual persistence API for merchant theme layouts"
```

---

### Task 6: Integrate Theme Studio into `MerchantDashboard.jsx`

**Files:**
- Modify: `src/pages/MerchantDashboard.jsx`

**Step 1: Add "🎨 محرر المظهر الفاخر (Theme Studio)" Navigation Item**
- In the sidebar tabs of `MerchantDashboard.jsx`, add `theme-studio` alongside Orders, Products, and Analytics.
- When `theme-studio` is selected, embed `<VisualThemeEditor />` seamlessly with the logged-in merchant's active slug, products, and branding.

**Step 2: Add direct quick-access banner from Dashboard Home**
- "🎨 تخصيص واجهة متجرك: تحكم في الأقسام والبنرات والألوان في واجهة بيلدر شوبيفاي المتكاملة."

**Step 3: Verify build**
Run: `npm run build`
Expected: PASS

**Step 4: Commit**
```bash
git add src/pages/MerchantDashboard.jsx
git commit -m "feat(dashboard): integrate Theme Studio into merchant dashboard navigation"
```

---

### Task 7: Integrate `PageBuilderRenderer` into `MerchantStorefront.jsx` (Subdomain & Direct URL)

**Files:**
- Modify: `src/pages/MerchantStorefront.jsx`

**Step 1: Connect Dynamic Theme Sections**
- In `MerchantStorefront.jsx`:
  - Check if `currentMerchant.builderData` or `themeConfig.builderSections` exists.
  - If custom builder sections exist: render them via `<PageBuilderRenderer />` with the merchant's live products, cart drawer integration, and Bosta courier checkout.
  - If not yet customized: render the sleek default boutique template with an option for the store owner: *"تخصيص هذا المظهر في محرر الثيمات ✎"*.

**Step 2: Ensure 100% Subdomain Isolation**
- Verify that on `*.egyptian-commerce.com` or `/store/:slug`, the customized layout renders without platform headers or marketplace distractions.

**Step 3: Verify build and test**
Run: `npm run build`
Expected: PASS

**Step 4: Commit**
```bash
git add src/pages/MerchantStorefront.jsx
git commit -m "feat(storefront): render dynamic builder layouts on merchant subdomains and boutique URLs"
```

---

### Task 8: End-to-End Testing, Catalog Verification & Live Deployment

**Files:**
- Deploy to: Hostinger Web Hosting via `git push origin main`

**Step 1: Build & Validate Bundle**
Run: `npm run build`
Verify all assets, chunks, and CSS bundle without warnings.

**Step 2: Test User Flow**
- Merchant logs into dashboard -> clicks "Theme Studio".
- Customizes sections (changes hero banner, adds trust badge, reorders sections).
- Clicks "حفظ ونشر (Publish)".
- Opens direct boutique link (`https://egyptian-commerce.com/store/{slug}`) or subdomain (`https://{slug}.egyptian-commerce.com`).
- Verifies customized layout renders instantly with full cart, Bosta shipping, and checkout functionality.

**Step 3: Push to GitHub & Monitor Hostinger Auto-Deployment**
Run: `git push origin main`
Verify deployment status on Hostinger.
