/**
 * EG-Commerce Visual Page Builder & Theme Studio Schema
 * Adapted from Headless Boutique Architecture for Shopify-equivalent merchant customization.
 */

export const LUXURY_COLOR_PRESETS = [
  { label: 'Emerald Mint', hex: '#10b981' },
  { label: 'Deep Forest', hex: '#064e3b' },
  { label: 'Obsidian Slate', hex: '#09090b' },
  { label: 'Midnight Navy', hex: '#0f172a' },
  { label: 'Royal Gold', hex: '#d4af37' },
  { label: 'Warm Champagne', hex: '#faf6f0' },
  { label: 'Rose Pink', hex: '#ec4899' },
  { label: 'Crimson Flame', hex: '#e11d48' },
  { label: 'Pure White', hex: '#ffffff' },
  { label: 'Muted Zinc', hex: '#71717a' },
];

export const FREEFORM_TARGET_LABELS = {
  kicker: { en: 'Kicker Badge', ar: 'شارة العرض' },
  heading: { en: 'Main Title', ar: 'العنوان الرئيسي' },
  subtitle: { en: 'Subtitle / Description', ar: 'الوصف الفرعي' },
  'btn-primary': { en: 'Primary CTA Button', ar: 'الزر الرئيسي' },
  'btn-secondary': { en: 'Secondary CTA Button', ar: 'الزر الثانوي' },
  'buttons-row': { en: 'Buttons Container', ar: 'حاوية الأزرار' },
  'content-box': { en: 'Text Content Box', ar: 'صندوق المحتوى' },
  media: { en: 'Media / Visual Frame', ar: 'صورة أو فيديو العرض' },
  card: { en: 'Card Outer Frame', ar: 'إطار الكارت' },
  overlay: { en: 'Overlay Layer', ar: 'طبقة التعتيم' },
  glow: { en: 'Ambient Glow', ar: 'التوهج الجمالي' }
};

export const BUILTIN_DYNAMIC_TAGS = [
  { tag: '{{store_name}}', label: 'Store Brand Name', category: 'store', example: 'Eva Cosmetics' },
  { tag: '{{store_slug}}', label: 'Store URL Slug', category: 'store', example: 'eva-cosmetics' },
  { tag: '{{total_products}}', label: 'Total Products Count', category: 'store', example: '24' },
  { tag: '{{current_year}}', label: 'Current Year', category: 'store', example: '2026' },
  { tag: '{{bosta_shipping}}', label: 'Bosta Fast Delivery', category: 'trust', example: 'توصيل سريع خلال 24-48 ساعة' },
  { tag: '{{inspection_guarantee}}', label: 'Inspect Before Pay', category: 'trust', example: 'معاينة وفحص قبل الاستلام' },
];

export const WIDGET_CATALOG = [
  {
    type: 'hero-slider',
    category: 'hero',
    title: { en: 'Cinematic Hero Slider', ar: 'سلايدر الهيرو السينمائي' },
    description: { en: 'Full-bleed luxury carousel with auto-sliding cards, badges, and dual CTA buttons.', ar: 'سلايدر عروض تفاعلي كبير مع شارات وبانرات وأزرار تسوق سريعة.' },
    badge: 'Popular'
  },
  {
    type: 'video-hero',
    category: 'hero',
    title: { en: 'Video Hero Cinema', ar: 'هيرو الفيديو السينمائي' },
    description: { en: 'Immersive looping video background with audio controls and high-impact headlines.', ar: 'خلفية فيديو سينمائي متحركة مع عناوين بارزة وأزرار شراء.' },
    badge: 'Video'
  },
  {
    type: 'featured-products',
    category: 'commerce',
    title: { en: 'Featured Products Showcase', ar: 'عرض المنتجات المميزة' },
    description: { en: 'Curated carousel or grid of store products with instant cart addition and size selectors.', ar: 'عرض منظم لمنتجات متجرك مع زر الإضافة السريعة للسلة.' },
    badge: 'Core'
  },
  {
    type: 'product-grid',
    category: 'commerce',
    title: { en: 'Full Catalog Product Grid', ar: 'شبكة المنتجات الكاملة' },
    description: { en: 'Interactive catalog browser with category filters, sorting, and pricing badges.', ar: 'تصفح شامل لكامل منتجات المتجر مع فلاتر التصنيف والشحن.' },
    badge: 'Essential'
  },
  {
    type: 'collections-bento',
    category: 'commerce',
    title: { en: 'Collections Bento Grid', ar: 'شبكة بينتو للمجموعات' },
    description: { en: 'Modern Apple-style bento grid featuring category banners with count tags and hover zoom.', ar: 'تصميم بينتو راقي لعرض أقسام المتجر وتشكيلاته بصور جاذبة.' },
    badge: 'Trending'
  },
  {
    type: 'trust-marquee',
    category: 'trust',
    title: { en: 'Trust & Logistics Marquee', ar: 'شريط الضمان وشحن بوسطة' },
    description: { en: 'Continuous rolling bar highlighting Bosta shipping, COD, inspection upon receipt, and genuine warranty.', ar: 'شريط متحرك يبرز سرعة التوصيل مع بوسطة، المعاينة عند الاستلام، والدفع عند الباب.' },
    badge: 'Trust'
  },
  {
    type: 'features-grid',
    category: 'trust',
    title: { en: 'Value Pillars (3-4 Cards)', ar: 'أعمدة الثقة ومميزات المتجر' },
    description: { en: 'Four structured benefit cards with luxury icons, titles, and reassuring guarantees.', ar: '4 بطاقات أنيقة توضح سياسات الاسترجاع، الدعم، الشحن، وجودة المنتجات.' },
  },
  {
    type: 'promo-banner',
    category: 'commerce',
    title: { en: 'Exclusive Promo Banner', ar: 'بنر التخفيضات والكوبونات' },
    description: { en: 'Split-screen or centered promo banner highlighting seasonal discount codes and countdowns.', ar: 'بنر ترويجي مميز لعرض كود الخصم ونسب التخفيض للعملاء.' },
  },
  {
    type: 'faq-accordion',
    category: 'content',
    title: { en: 'Store FAQ Accordion', ar: 'قسم الأسئلة الشائعة' },
    description: { en: 'Expandable questions addressing shipping times, payment methods, and return policies.', ar: 'قائمة تفاعلية بالأسئلة الشائعة حول الشحن، طرق الدفع، وسياسة الاستبدال.' },
  },
  {
    type: 'freeform-canvas',
    category: 'content',
    title: { en: 'Freeform Canvas (Drag & Drop)', ar: 'لوحة التصميم الحر' },
    description: { en: 'Pixel-perfect canvas where you can freely position badges, headings, text, and images.', ar: 'لوحة حرة تتيح لك وضع النصوص والشارات والأزرار في أي إحداثية تريدها.' },
    badge: 'Pro'
  }
];

export function pickLocaleText(value, locale, fallback = '') {
  if (!value) return fallback;
  if (typeof value === 'string') return value;
  return (locale === 'ar' ? value.ar || value.en : value.en || value.ar) || fallback;
}

export function createDefaultSection(type, merchant = {}) {
  const storeName = merchant.name || merchant.store_name || 'Egyptian Boutique';
  const slug = merchant.slug || merchant.storeSlug || 'boutique';
  const id = `sec_${type}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

  switch (type) {
    case 'hero-slider':
      return {
        id,
        type: 'hero-slider',
        name: { en: 'Cinematic Hero Slider', ar: 'سلايدر الهيرو السينمائي' },
        visible: true,
        style: {
          theme: 'obsidian',
          paddingY: 'none',
          headingFontSize: 44,
          headingFontWeight: '900',
          primaryBtnBg: merchant.themeConfig?.accentColor || '#10b981',
          primaryBtnText: '#ffffff'
        },
        settings: {
          autoplay: true,
          intervalMs: 5000,
          showArrows: true,
          showDots: true,
          slides: [
            {
              id: 'slide_1',
              badge: { en: 'EXCLUSIVE 2026 DROP', ar: 'تشكيلة حصرية 2026' },
              title: { en: `${storeName} • Signature Collection`, ar: `${storeName} • التشكيلة الحصرية الفاخرة` },
              subtitle: {
                en: 'Curated premium designs crafted with Egyptian excellence and expedited nationwide shipping via Bosta.',
                ar: 'أرقى التصاميم والمنتجات المصنوعة بأعلى جودة مع شحن سريع ومعاينة وفحص عند الاستلام.'
              },
              imageUrl: merchant.banner || '/images/products/the_sharp_v_yellow_1.webp',
              primaryCtaText: { en: 'Shop The Collection', ar: 'تسوق التشكيلة الآن' },
              primaryCtaHref: '#products',
              secondaryCtaText: { en: 'WhatsApp Inquiry', ar: 'استفسار عبر واتساب' },
              secondaryCtaHref: `https://wa.me/${merchant.whatsapp?.replace(/[^0-9]/g, '') || '201000000000'}`,
              align: 'start'
            },
            {
              id: 'slide_2',
              badge: { en: 'BOSTA FAST DISPATCH', ar: 'شحن سريع عبر بوسطة' },
              title: { en: 'Fast Delivery to Every Governorate', ar: 'توصيل لباب بيتك في كافة المحافظات' },
              subtitle: {
                en: 'Order today with complete peace of mind. Inspect your items thoroughly before cash on delivery.',
                ar: 'اطلب الآن مع حق فتح الشحنة والمعاينة قبل الدفع لضمان الرضا والجودة الكاملة.'
              },
              imageUrl: '/images/products/fashion_citrine_blazer_1.webp',
              primaryCtaText: { en: 'Browse Catalog', ar: 'تصفح الكتالوج' },
              primaryCtaHref: '#products',
              secondaryCtaText: { en: 'Special Offers', ar: 'العروض الخاصة' },
              secondaryCtaHref: '#promo',
              align: 'start'
            }
          ]
        }
      };

    case 'trust-marquee':
      return {
        id,
        type: 'trust-marquee',
        name: { en: 'Trust & Logistics Bar', ar: 'شريط الضمان وشحن بوسطة' },
        visible: true,
        style: {
          theme: 'emerald',
          paddingY: 'sm',
          customBgColor: '#0f172a',
          customTextColor: '#10b981'
        },
        settings: {
          speedSec: 25,
          badges: [
            { id: 'b1', icon: 'Truck', title: { en: 'Bosta Fast Shipping', ar: 'شحن سريع مع بوسطة' }, desc: { en: '24-48h Delivery', ar: 'توصيل خلال ٢٤-٤٨ ساعة' } },
            { id: 'b2', icon: 'ShieldCheck', title: { en: '100% Genuine Quality', ar: 'منتجات أصلية 100%' }, desc: { en: 'Guaranteed Materials', ar: 'خامات فاخرة ومضمونة' } },
            { id: 'b3', icon: 'RefreshCcw', title: { en: 'Inspect Before Payment', ar: 'معاينة وفحص قبل الدفع' }, desc: { en: 'Open parcel upon delivery', ar: 'حق الفحص والاستبدال' } },
            { id: 'b4', icon: 'Award', title: { en: 'Official Certified Merchant', ar: 'متجر مصري موثق' }, desc: { en: 'Verified by Egyptian Commerce', ar: 'معتمد من المنصة' } }
          ]
        }
      };

    case 'featured-products':
      return {
        id,
        type: 'featured-products',
        name: { en: 'Featured Boutique Catalog', ar: 'المنتجات المميزة والكتالوج' },
        visible: true,
        style: {
          theme: 'surface',
          paddingY: 'lg',
          headingFontSize: 32,
          headingFontWeight: '800'
        },
        settings: {
          title: { en: 'Trending & Best-Sellers', ar: 'التشكيلة الأكثر طلباً ومبيعاً' },
          subtitle: { en: 'Handpicked pieces selected for discerning Egyptian shoppers.', ar: 'قطع مختارة بعناية تجمع بين الأناقة والراحة والمتانة.' },
          columns: 3,
          maxItems: 6,
          showBadge: true,
          showStock: true
        }
      };

    case 'collections-bento':
      return {
        id,
        type: 'collections-bento',
        name: { en: 'Collections Bento Grid', ar: 'شبكة المجموعات (Bento Grid)' },
        visible: true,
        style: {
          theme: 'obsidian',
          paddingY: 'lg'
        },
        settings: {
          title: { en: 'Explore Curated Categories', ar: 'استكشف تشكيلات المتجر' },
          subtitle: { en: 'Browse by category designed for effortless shopping.', ar: 'تصفح سلس للمجموعات الحصرية.' },
          items: [
            { id: 'c1', title: { en: 'New Arrivals', ar: 'وصل حديثاً' }, badgeText: { en: 'NEW', ar: 'جديد' }, imageUrl: '/images/products/the_sharp_v_yellow_1.webp', href: '#products', colSpan: 2 },
            { id: 'c2', title: { en: 'Best Sellers', ar: 'الأكثر مبيعاً' }, badgeText: { en: 'TOP', ar: 'مميز' }, imageUrl: '/images/products/fashion_citrine_blazer_1.webp', href: '#products', colSpan: 1 },
            { id: 'c3', title: { en: 'Special Edition', ar: 'إصدار محدود' }, badgeText: { en: 'VIP', ar: 'خاص' }, imageUrl: '/images/products/4u_sunglasses_luxury.webp', href: '#products', colSpan: 1 },
            { id: 'c4', title: { en: 'Gifts & Accessories', ar: 'إكسسوارات وهدايا' }, badgeText: { en: 'GIFT', ar: 'هدايا' }, imageUrl: '/images/products/jk_butterfly_perfume.webp', href: '#products', colSpan: 2 },
          ]
        }
      };

    case 'promo-banner':
      return {
        id,
        type: 'promo-banner',
        name: { en: 'Promo Discount Banner', ar: 'بنر الخصم والعروض' },
        visible: true,
        style: {
          theme: 'emerald',
          paddingY: 'md',
          customBgColor: '#064e3b',
          customTextColor: '#ffffff'
        },
        settings: {
          badge: { en: 'LIMITED TIME OFFER', ar: 'عرض لفترة محدودة' },
          headline: { en: `Save 10% on your entire order with code: ${merchant.promoCode || 'SAVE10'}`, ar: `خصم 10% على إجمالي طلبك بكود: ${merchant.promoCode || 'SAVE10'}` },
          subheadline: { en: 'Enter promo code at checkout. Free shipping on orders over 750 EGP.', ar: 'استخدم كود الخصم عند الدفع، مع شحن مجاني للطلبات فوق 750 ج.م.' },
          ctaText: { en: 'Claim Discount', ar: 'تسوق واستفد من الخصم' },
          ctaHref: '#products'
        }
      };

    case 'faq-accordion':
      return {
        id,
        type: 'faq-accordion',
        name: { en: 'Store FAQ Accordion', ar: 'الأسئلة الشائعة' },
        visible: true,
        style: {
          theme: 'surface',
          paddingY: 'lg'
        },
        settings: {
          title: { en: 'Frequently Asked Questions', ar: 'الأسئلة المتكررة حول المتجر والطلبات' },
          subtitle: { en: 'Everything you need to know about ordering, shipping, and returns.', ar: 'كل ما تحتاج لمعرفته حول التوصيل، طرق الدفع، وسياسة المعاينة.' },
          items: [
            {
              id: 'faq1',
              question: { en: 'How does shipping work?', ar: 'كيف يتم الشحن وما هي مدة التوصيل؟' },
              answer: { en: 'Orders are shipped directly via Bosta courier across all Egyptian governorates within 24 to 48 hours.', ar: 'يتم شحن جميع الطلبات عبر شركة بوسطة إلى باب منزلك في كافة المحافظات خلال 24 إلى 48 ساعة فقط.' }
            },
            {
              id: 'faq2',
              question: { en: 'Can I inspect the package before paying?', ar: 'هل يمكنني فتح الشحنة ومعاينتها قبل الدفع؟' },
              answer: { en: 'Yes, absolutely! You have the full right to open and inspect your items with the courier before paying.', ar: 'نعم بالتأكيد! يحق لك فتح الطرد وفحص المنتج والتأكد من المقاس والجودة قبل سداد المبلغ لمندوب الشحن.' }
            },
            {
              id: 'faq3',
              question: { en: 'What payment methods do you accept?', ar: 'ما هي طرق الدفع المتاحة؟' },
              answer: { en: 'We accept Cash on Delivery (COD), InstaPay, and direct Mobile Wallets (Vodafone Cash, etc.).', ar: 'نوفر الدفع عند الاستلام (كاش)، والتحويل الفوري عبر إنستاباي (InstaPay)، ومحافظ فودافون كاش.' }
            }
          ]
        }
      };

    case 'video-hero':
      return {
        id,
        type: 'video-hero',
        name: { en: 'Cinematic Video Hero', ar: 'فيديو الهيرو السينمائي' },
        visible: true,
        style: { theme: 'obsidian', minHeightPx: 500 },
        settings: {
          videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-man-adjusting-his-luxury-watch-42874-large.mp4',
          posterUrl: merchant.banner || '/images/products/the_sharp_v_yellow_1.webp',
          badge: { en: 'CRAFTED WITH PRECISION', ar: 'صُنع بدقة وشغف مصري' },
          headline: { en: `${storeName} • Modern Heritage`, ar: `${storeName} • أصالة وجودة لا تضاهى` },
          subheadline: { en: 'A distinct visual experience designed for the modern lifestyle.', ar: 'تجربة تسوق فريدة صممت خصيصاً لتناسب أسلوب حياتك العصري.' },
          ctaText: { en: 'Explore Video Showcase', ar: 'شاهد المجموعة واطلب الآن' },
          ctaHref: '#products'
        }
      };

    default:
      return {
        id,
        type: 'trust-marquee',
        name: { en: 'Generic Section', ar: 'قسم جديد' },
        visible: true,
        style: { theme: 'surface', paddingY: 'md' },
        settings: {}
      };
  }
}

/**
 * Creates the complete turnkey initial builder layout for any merchant.
 * Fulfills Option 1 chosen by the user: automatically equips shops with a rich, fully populated theme.
 */
export function createDefaultStoreBuilderData(merchant = {}) {
  const heroSlider = createDefaultSection('hero-slider', merchant);
  const trustMarquee = createDefaultSection('trust-marquee', merchant);
  const collectionsBento = createDefaultSection('collections-bento', merchant);
  const featuredProducts = createDefaultSection('featured-products', merchant);
  const promoBanner = createDefaultSection('promo-banner', merchant);
  const faqAccordion = createDefaultSection('faq-accordion', merchant);

  const homePage = {
    slug: 'home',
    title: { en: 'Home Storefront', ar: 'الصفحة الرئيسية للمتجر' },
    description: { en: 'Default boutique layout', ar: 'واجهة المتجر الرئيسية' },
    updatedAt: new Date().toISOString(),
    sections: [
      heroSlider,
      trustMarquee,
      collectionsBento,
      featuredProducts,
      promoBanner,
      faqAccordion
    ]
  };

  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    announcementBar: {
      enabled: true,
      text: {
        en: `🔥 ${merchant.name || 'Store'} is now officially open! Expedited shipping to all governorates.`,
        ar: `🔥 مرحباً بكم في متجر ${merchant.name || 'المتجر'} الرسمي! شحن سريع لجميع المحافظات والدفع عند الاستلام.`
      },
      bgColor: merchant.themeConfig?.accentColor || '#10b981'
    },
    pages: {
      home: homePage
    }
  };
}
