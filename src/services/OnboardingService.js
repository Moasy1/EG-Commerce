/**
 * Onboarding & Tutorial Service with Real-Time Stuck-State Detection
 * EG-Commerce Multi-Tenant Ecosystem
 * 
 * Supports roles: 'buyer', 'merchant', 'creator', 'admin', 'guest'
 * Features:
 *  - Multilingual steps (Arabic & English)
 *  - Automated dwell-time monitoring for stuck user detection
 *  - Repeated backtracking / hesitation detection
 *  - Contextual recovery guidance
 *  - Local persistence & backend telemetry logging
 */

const STORAGE_KEY = 'eg_onboarding_state_v2';
const TELEMETRY_KEY = 'eg_onboarding_telemetry_events';

// Configuration thresholds
const STUCK_DWELL_TIMEOUT_MS = 35000; // 35 seconds without user action flags stuck state
const HESITATION_THRESHOLD = 3;       // 3 back-and-forth switches flags confusion

export const TOUR_DEFINITIONS = {
  merchant: {
    role: 'merchant',
    titleEn: 'Merchant Launch Guide: Your Shopify-Style Boutique',
    titleAr: 'دليل التاجر: متجرك المستقل بالكامل على غرار شوبيفاي',
    badgeEn: 'Merchant Partner',
    badgeAr: 'شريك تجاري معتمد',
    steps: [
      {
        id: 'storefront_subdomain',
        titleEn: 'Your Autonomous Subdomain Storefront',
        titleAr: 'متجرك المستقل على نطاق فرعي مخصص',
        descEn: 'Congratulations! Your boutique is instantly provisioned at your dedicated subdomain (e.g. yourbrand.egyptian-commerce.com). Your store features full brand isolation, luxury layouts, and dedicated checkout.',
        descAr: 'مبروك! متجرك الآن يعمل تلقائياً على نطاق فرعي خاص بك (مثل yourbrand.egyptian-commerce.com). واجهة كاملة مستقلة بهويتك الخاصة دون تشتيت الماركت بليس مع دفع وشحن خاص.',
        target: '[data-tour="storefront-link"]',
        actionLabelEn: 'View Storefront',
        actionLabelAr: 'معاينة متجرك',
        actionTab: 'storefront',
        stuckHintEn: 'Having trouble finding your store link? You can always test it by adding ?subdomain=YOUR_SLUG or clicking "View Storefront" below.',
        stuckHintAr: 'هل تواجه صعوبة في العثور على رابط متجرك؟ يمكنك دوماً اختباره بإضافة ?subdomain=اسم_متجرك أو الضغط على زر معاينة المتجر بالأسفل.'
      },
      {
        id: 'theme_customizer',
        titleEn: 'Theme & Boutique Customization',
        titleAr: 'تخصيص المظهر وتصميم المتجر',
        descEn: 'Fine-tune your brand identity: select dark or light luxury themes, primary accent colors, hero cinema banners, and trust guarantee badges (Bosta express shipping, inspection on delivery).',
        descAr: 'تحكم في أدق تفاصيل علامتك التجارية: اختر بين النمط الفاخر الداكن أو الفاتح، لون التمييز، البانر السينمائي، وشارات الثقة (شحن بوسطة، المعاينة قبل الدفع).',
        target: '[data-tour="theme-settings"]',
        actionLabelEn: 'Open Studio Settings',
        actionLabelAr: 'تخصيص الهوية',
        actionTab: 'merchant-dashboard',
        stuckHintEn: 'Want to change colors? Head to Merchant Dashboard > Boutique Studio tab to tweak themes in real-time.',
        stuckHintAr: 'تريد تغيير الألوان والتصميم؟ توجه إلى لوحة تحكم التاجر > استوديو المتجر لتعديل الثيم فورياً.'
      },
      {
        id: 'product_studio',
        titleEn: 'Catalog & Inventory Studio',
        titleAr: 'إدارة المنتجات والمخزون',
        descEn: 'Add products, upload high-res imagery, manage size and color variants, control SKU stock, and set affiliate commission rates to incentivize video creators.',
        descAr: 'أضف منتجاتك بسهولة، ارفع صوراً عالية الدقة، أدر مقاسات وألوان القطع، وراقب المخزون، وحدد عمولة المسوقين لجذب صناع المحتوى.',
        target: '[data-tour="product-studio-link"]',
        actionLabelEn: 'Add First Product',
        actionLabelAr: 'إضافة منتج جديد',
        actionTab: 'add-product',
        stuckHintEn: 'We auto-seeded 2 starter boutique products for you! You can edit them or add your own fashion items now.',
        stuckHintAr: 'لقد قمنا بإضافة منتجين تجريبيين لمتجرك تلقائياً! يمكنك تعديلهما أو البدء بإضافة قطعك الحصرية الآن.'
      },
      {
        id: 'ugc_campaigns',
        titleEn: 'UGC Creator Marketing Engine',
        titleAr: 'شبكة صناع المحتوى والتسويق التفاعلي',
        descEn: 'Turn Egyptian creators into your sales force. Post campaigns, send sample products via Bosta, review shoppable videos, and pay commissions automatically upon validated delivery.',
        descAr: 'حوّل صناع المحتوى المصريين إلى قوة مبيعات لمتجرك! أنشئ حملات تسويقية، أرسل عينات عبر بوسطة، واعتمد فيديوهات الريلز مع ضمان دفع العمولات عند اكتمال الطلب.',
        target: '[data-tour="ugc-campaigns-link"]',
        actionLabelEn: 'Launch Campaign',
        actionLabelAr: 'إطلاق حملة تسويقية',
        actionTab: 'merchant-campaign',
        stuckHintEn: 'Need influencers? Post a campaign with free samples and creators will immediately apply with their proposals.',
        stuckHintAr: 'تحتاج تسويق لمنتجاتك؟ أطلق حملة عينات مجانية وسيقدم المبدعون طلباتهم فورياً للترويج لعلامتك.'
      }
    ]
  },

  buyer: {
    role: 'buyer',
    titleEn: 'Shopper Guide: Interactive Social Commerce',
    titleAr: 'دليل المتسوق: التجربة التفاعلية الأولى في مصر',
    badgeEn: 'Shopper',
    badgeAr: 'متسوق',
    steps: [
      {
        id: 'reels_discovery',
        titleEn: 'Shoppable Video Stream',
        titleAr: 'خلاصة الفيديوهات التفاعلية القابلة للشراء',
        descEn: 'Watch authentic styling videos from top Egyptian creators and brands. Swipe or scroll through the feed, double-tap to like, and tap sound to listen.',
        descAr: 'شاهد أحدث تنسيقات الأزياء الحقيقية من أشهر المبدعين والبراندات المصرية. تصفح الفيديوهات، اضغط مرتين للإعجاب، وشغّل الصوت للاستمتاع بالتنسيق.',
        target: '[data-tour="reels-feed"]',
        actionLabelEn: 'Explore Reels',
        actionLabelAr: 'تصفح الريلز',
        actionTab: 'reels',
        stuckHintEn: 'Click the sound icon on any reel to toggle audio, or tap any video to pause/play.',
        stuckHintAr: 'اضغط على أيقونة الصوت في أي فيديو لتشغيل الصوت، أو انقر في أي مكان للإيقاف المؤقت.'
      },
      {
        id: 'product_tags',
        titleEn: 'Direct In-Video Shopping Pins',
        titleAr: 'دبابيس الشراء المباشر داخل الفيديو',
        descEn: 'Notice the product tags pinned on the model! Tap any tag or the bottom product bar to view real-time sizes, prices, and fabric details without pausing the video.',
        descAr: 'انتبه للدبابيس المعلقة على الملابس داخل الفيديو! اضغط على أي منتج أو على الشريط السفلي لمعاينة المقاسات، الأسعار، والخامات فورياً.',
        target: '[data-tour="reel-product-card"]',
        actionLabelEn: 'View Products',
        actionLabelAr: 'معاينة المنتجات',
        actionTab: 'reels',
        stuckHintEn: 'Tap the bottom card with the product price to view full details and select your size.',
        stuckHintAr: 'انقر على البطاقة السفلية التي تعرض سعر المنتج لمعاينة كافة المقاسات والألوان المتوفرة.'
      },
      {
        id: 'unified_cart',
        titleEn: 'Multi-Brand Unified Cart',
        titleAr: 'عربة تسوق موحدة لكافة البراندات المصرية',
        descEn: 'Add pieces from multiple independent boutiques in a single bag. Enjoy transparent shipping via Bosta and pay with Cash on Delivery or InstaPay at checkout.',
        descAr: 'أضف قطعك المفضلة من عدة براندات مصرية مختلفة في سلة واحدة. تمتع بشحن سريع عبر بوسطة والدفع نقداً عند الاستلام أو عبر إنستاباي.',
        target: '[data-tour="header-cart-btn"]',
        actionLabelEn: 'View Bag',
        actionLabelAr: 'عربة التسوق',
        actionTab: 'cart',
        stuckHintEn: 'Your cart icon is at the top right of your screen. Items from multiple merchants are automatically organized.',
        stuckHintAr: 'أيقونة السلة متواجدة دائماً بأعلى الشاشة يميناً، ويتم فرز المنتجات تلقائياً حسب كل براند.'
      },
      {
        id: 'loyalty_rewards',
        titleEn: 'Loyalty Rewards & Points Hub',
        titleAr: 'برنامج الولاء ونقاط المكافآت',
        descEn: 'Every order and video interaction earns you loyalty points. Redeem your points directly at checkout for instant cash discounts on future orders!',
        descAr: 'كل طلب تشتريه أو فيديو تشاركه يمنحك نقاط ولاء ذهبية. استخدم نقاطك مباشرة عند إتمام الشراء للحصول على خصومات نقدية فورية!',
        target: '[data-tour="rewards-link"]',
        actionLabelEn: 'Open Rewards Hub',
        actionLabelAr: 'مركز المكافآت',
        actionTab: 'rewards',
        stuckHintEn: 'Check your points balance at the top of the screen or in Rewards Hub anytime.',
        stuckHintAr: 'يمكنك معرفة رصيدك من النقاط الذهبية أعلى الشاشة أو بزيارة صفحة المكافآت في أي وقت.'
      }
    ]
  },

  creator: {
    role: 'creator',
    titleEn: 'Creator Studio: Monetize Your Fashion Content',
    titleAr: 'استوديو صناع المحتوى: حوّل شغفك بالأزياء لأرباح حقيقية',
    badgeEn: 'UGC Creator',
    badgeAr: 'صانع محتوى معتمد',
    steps: [
      {
        id: 'browse_campaigns',
        titleEn: 'Brand Partnership Campaigns',
        titleAr: 'سوق حملات البراندات المصرية',
        descEn: 'Browse active campaigns from top Egyptian fashion, streetwear, and fragrance labels offering free product samples and guaranteed commissions.',
        descAr: 'استكشف الحملات المتاحة من أفضل براندات الأزياء، الستريت وير، والعطور المصرية التي تقدم عينات مجانية وعمولات بيع مضمونة.',
        target: '[data-tour="creator-campaigns"]',
        actionLabelEn: 'Browse Campaigns',
        actionLabelAr: 'استكشاف الحملات',
        actionTab: 'merchant-campaign',
        stuckHintEn: 'Look for campaigns marked "Free Sample + Commission" for the best revenue opportunities.',
        stuckHintAr: 'ابحث عن الحملات الموسومة بـ "عينة مجانية + عمولة" لأفضل فرصة لتحقيق دخل تصاعدي.'
      },
      {
        id: 'sample_applications',
        titleEn: 'Apply & Receive Free Samples',
        titleAr: 'التقديم واستلام العينات حتى باب منزلك',
        descEn: 'Submit your styling pitch with one click. Once approved by the brand, your sample package is dispatched via Bosta with real-time tracking.',
        descAr: 'قدّم فكرتك الإبداعية للبراند بضغطة زر. فور الموافقة، يتم شحن طرد المنتجات إليك عبر بوسطة مع كود تتبع مباشر.',
        target: '[data-tour="applications-tab"]',
        actionLabelEn: 'My Applications',
        actionLabelAr: 'طلباتي ومشاريعي',
        actionTab: 'merchant-campaign',
        stuckHintEn: 'Accepted applications will display your Bosta tracking number so you know when your sample arrives.',
        stuckHintAr: 'الطلبات المقبولة ستعرض لك رقم بوليصة بوسطة لمتابعة موعد وصول العينات للتصوير.'
      },
      {
        id: 'shoppable_upload',
        titleEn: 'Upload Shoppable Video Reels',
        titleAr: 'رفع الريلز وربط المنتجات التفاعلية',
        descEn: 'Film your authentic try-on haul, upload your video, and tag the exact product links. Your video will appear in the main marketplace reels feed.',
        descAr: 'صوّر ريلز التنسيق والتجربة، ارفع الفيديو، وحدد أماكن دبابيس المنتجات على الشاشة ليظهر الفيديو لآلاف المتسوقين في مصر.',
        target: '[data-tour="upload-reel-btn"]',
        actionLabelEn: 'Open Video Studio',
        actionLabelAr: 'استوديو الفيديو',
        actionTab: 'creator-studio',
        stuckHintEn: 'Make sure your video is vertical (9:16) for the best mobile viewing experience.',
        stuckHintAr: 'احرص أن يكون الفيديو رأسياً (9:16) لتوفير أفضل تجربة مشاهدة سلسة للمتسوقين.'
      },
      {
        id: 'earnings_ledger',
        titleEn: 'Escrow Earnings & Commission Payouts',
        titleAr: 'لوحة الأرباح والعمولات المضمونة',
        descEn: 'Track your video views, conversion clicks, and earned commissions in real-time. Payments are protected by platform escrow and settled smoothly.',
        descAr: 'تابع عدد المشاهدات، النقرات، ونسب التحويل وعمولاتك المستحقة فورياً. كافة المستحقات محمية بنظام الضمان المالي وتصلك بانتظام.',
        target: '[data-tour="creator-earnings"]',
        actionLabelEn: 'View Analytics',
        actionLabelAr: 'لوحة الأرباح',
        actionTab: 'social-profile',
        stuckHintEn: 'Commissions automatically move from "Pending" to "Available" once the customer delivery return period concludes.',
        stuckHintAr: 'تتحول العمولات تلقائياً من قيد الانتظار إلى رصيد قابل للسحب فور انتهاء فترة معاينة العميل للطلب.'
      }
    ]
  },

  admin: {
    role: 'admin',
    titleEn: 'Platform SuperAdmin Governance Tour',
    titleAr: 'جولة الإدارة العليا والتحكم في المنصة',
    badgeEn: 'SuperAdmin',
    badgeAr: 'مشرف النظام',
    steps: [
      {
        id: 'executive_cockpit',
        titleEn: 'Platform Executive Overview',
        titleAr: 'نظرة عامة على أداء المنصة الشامل',
        descEn: 'Monitor total Gross Merchandise Value (GMV), active independent boutiques, system health, and cross-merchant order volume across Egypt.',
        descAr: 'راقب إجمالي حجم المبيعات (GMV)، المتاجر المستقلة النشطة، كفاءة الخوادم، وحجم الطلبات المجمعة في جميع محافظات الجمهورية.',
        target: '[data-tour="admin-overview"]',
        actionLabelEn: 'Open Cockpit',
        actionLabelAr: 'لوحة التحكم',
        actionTab: 'admin-dashboard',
        stuckHintEn: 'Real-time metrics refresh automatically via Supabase Realtime WebSocket changes.',
        stuckHintAr: 'يتم تحديث المؤشرات تلقائياً فورياً عبر قنوات Supabase Realtime دون الحاجة لتحديث الصفحة.'
      },
      {
        id: 'subdomain_governance',
        titleEn: 'Tenant Verification & Subdomain Management',
        titleAr: 'اعتماد المتاجر وإدارة النطاقات الفرعية',
        descEn: 'Inspect newly registered merchant stores, verify business credentials, audit subdomains (*.egyptian-commerce.com), and inspect custom CNAME domains.',
        descAr: 'افحص طلبات تسجيل المتاجر الجديدة، تحقق من صحة المستندات، راقب النطاقات الفرعية (*.egyptian-commerce.com) والنطاقات المخصصة.',
        target: '[data-tour="admin-merchants"]',
        actionLabelEn: 'Manage Merchants',
        actionLabelAr: 'إدارة المتاجر',
        actionTab: 'admin-dashboard',
        stuckHintEn: 'You can toggle store verification badges and preview any merchant storefront with one click.',
        stuckHintAr: 'يمكنك تفعيل شارات التوثيق للمتاجر ومعاينة واجهة أي متجر مستقل بضغطة زر واحدة.'
      },
      {
        id: 'stuck_telemetry',
        titleEn: 'Onboarding & Stuck User Telemetry',
        titleAr: 'مراقبة تحركات المستخدمين وتتبع المتعثرين',
        descEn: 'Analyze live user onboarding funnel data. Identify specific steps where buyers, merchants, or creators experience drop-offs or get stuck in real-time.',
        descAr: 'حلل بيانات رحلة المستخدمين، وتعرف فورياً على المراحل أو الخطوات التي يتعثر فيها التجار أو صناع المحتوى لتقديم الدعم الفوري.',
        target: '[data-tour="admin-telemetry"]',
        actionLabelEn: 'View Telemetry',
        actionLabelAr: 'سجل التتبع والتعثر',
        actionTab: 'admin-dashboard',
        stuckHintEn: 'Telemetry events are logged to /api/telemetry/onboarding and persist across user sessions.',
        stuckHintAr: 'تسجل أحداث التعثر في الـ API وتحفظ تفاصيل الوقت المستغرق ونقاط الخروج لمعالجتها برمجياً.'
      }
    ]
  },

  guest: {
    role: 'guest',
    titleEn: 'Welcome to EG-Commerce',
    titleAr: 'مرحباً بك في منصة التجارة التفاعلية',
    badgeEn: 'Visitor',
    badgeAr: 'زائر جديد',
    steps: [
      {
        id: 'guest_welcome',
        titleEn: 'Egypt\'s Premier Social Commerce Ecosystem',
        titleAr: 'المنصة الأولى للتجارة التفاعلية في مصر',
        descEn: 'Experience Egyptian fashion, streetwear, and lifestyle like never before. Shop directly through engaging short videos and explore verified boutique stores.',
        descAr: 'اكتشف عالم الأزياء والستريت وير المصري بطريقة مبتكرة. تسوق مباشرة من خلال فيديوهات الريلز واستكشف أرقى المتاجر المستقلة.',
        target: '[data-tour="reels-feed"]',
        actionLabelEn: 'Explore Now',
        actionLabelAr: 'ابدأ الاستكشاف',
        actionTab: 'reels',
        stuckHintEn: 'Scroll up or down to discover more videos and trending streetwear brands.',
        stuckHintAr: 'مرر الشاشة لأعلى أو لأسفل لمشاهدة المزيد من الفيديوهات وتنسيقات البراندات المصرية.'
      },
      {
        id: 'guest_stores',
        titleEn: 'Independent Boutique Stores',
        titleAr: 'متاجر مستقلة بهويات حصرية',
        descEn: 'Discover exclusive Egyptian labels operating on independent subdomains with direct Bosta shipping and genuine cotton garments.',
        descAr: 'تعرف على أشهر المصممين والبراندات المصرية التي تمتلك متاجر مستقلة على المنصة مع شحن موثوق عبر بوسطة.',
        target: '[data-tour="marketplace-nav"]',
        actionLabelEn: 'View Boutiques',
        actionLabelAr: 'استعراض المتاجر',
        actionTab: 'marketplace',
        stuckHintEn: 'Click any brand logo to enter their isolated, customized storefront.',
        stuckHintAr: 'انقر على شعار أي براند للدخول إلى واجهة متجره المستقل بالكامل وتصفح منتجاته.'
      },
      {
        id: 'guest_join',
        titleEn: 'Join as Shopper, Merchant or Creator',
        titleAr: 'انضم إلينا واختر دورك: تاجر، صانع محتوى، أو متسوق',
        descEn: 'Create your account in seconds! Merchants receive an autonomous Shopify-style boutique with a free subdomain, creators get free sample products and video commissions, and shoppers earn 500 bonus loyalty points.',
        descAr: 'أنشئ حسابك في ثوانٍ! يحصل التجار على متجر متكامل مستقل فورياً على نطاق فرعي خاص، ويحصل صناع المحتوى على عينات مجانية وعمولات بيع مضمونة، ويحصل المتسوقون على 500 نقطة ولاء ترحيبية فورية.',
        target: '[data-tour="auth-btn"]',
        actionLabelEn: 'Create Free Account',
        actionLabelAr: 'إنشاء حساب جديد مجاناً',
        actionTab: 'auth',
        stuckHintEn: 'Click the "Create Free Account" button below or click "Login" in the header to register.',
        stuckHintAr: 'اضغط على زر "إنشاء حساب جديد مجاناً" بالأسفل أو زر "دخول" أعلى الشاشة لاختيار دورك والبدء فورياً.'
      }
    ]
  }
};

/**
 * Onboarding Service Implementation
 */
export const OnboardingService = {
  // Active timer reference
  _dwellTimer: null,
  _currentStepStartTime: null,
  _recentStepHistory: [],
  _subscribers: new Set(),

  /**
   * Subscribe to state changes (isStuck, activeStep, tourOpen)
   */
  subscribe(callback) {
    this._subscribers.add(callback);
    return () => this._subscribers.delete(callback);
  },

  _notifySubscribers(state) {
    this._subscribers.forEach(cb => {
      try { cb(state); } catch (e) { console.warn('Onboarding subscriber error:', e); }
    });
  },

  /**
   * Get tour configuration for a given role
   */
  getTour(role = 'buyer') {
    const sanitizedRole = (role || 'buyer').toLowerCase().trim();
    return TOUR_DEFINITIONS[sanitizedRole] || TOUR_DEFINITIONS.buyer;
  },

  /**
   * Retrieve persistent user onboarding state
   */
  getStoredState(userId = 'guest', role = 'guest') {
    if (typeof localStorage === 'undefined') {
      return { completedTours: {}, dismissedTours: {}, currentStepIndex: 0, isDismissed: false };
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { completedTours: {}, dismissedTours: {}, currentStepIndex: 0, isDismissed: false };
      const parsed = JSON.parse(raw);
      const userState = parsed[userId] || {};
      return {
        completedTours: userState.completedTours || {},
        dismissedTours: userState.dismissedTours || {},
        currentStepIndex: userState.currentStepIndex || 0,
        isDismissed: !!userState.isDismissed,
        lastActiveRole: userState.lastActiveRole || role
      };
    } catch (e) {
      return { completedTours: {}, dismissedTours: {}, currentStepIndex: 0, isDismissed: false };
    }
  },

  /**
   * Check if a tour should auto-trigger for this user & role
   */
  shouldAutoStart(userId = 'guest', role = 'guest') {
    const state = this.getStoredState(userId, role);
    const tourKey = (role || 'guest').toLowerCase();
    // Auto-start if THIS role tour has never been completed or dismissed
    const isThisTourDismissed = state.dismissedTours?.[tourKey] || false;
    return !state.completedTours[tourKey] && !isThisTourDismissed;
  },

  /**
   * Start a tour session
   */
  startTour(userId = 'guest', role = 'buyer', forced = false) {
    const tour = this.getTour(role);
    const state = this.getStoredState(userId, role);
    const startIndex = forced ? 0 : (state.currentStepIndex || 0);

    this._recentStepHistory = [startIndex];
    this._startDwellMonitoring(userId, role, startIndex);

    this.logTelemetry({
      userId,
      role,
      tourKey: tour.role,
      stepIndex: startIndex,
      stepId: tour.steps[startIndex]?.id,
      eventType: 'tour_started',
      isStuck: false,
      timestamp: new Date().toISOString()
    });

    const activeState = {
      isOpen: true,
      role: tour.role,
      tour,
      currentStepIndex: startIndex,
      isStuck: false,
      stuckReason: null,
      totalSteps: tour.steps.length
    };

    this._notifySubscribers(activeState);
    return activeState;
  },

  /**
   * Advance to a specific step
   */
  goToStep(userId = 'guest', role = 'buyer', targetIndex = 0) {
    const tour = this.getTour(role);
    const boundedIndex = Math.max(0, Math.min(targetIndex, tour.steps.length - 1));

    // Check hesitation / backtracking
    this._recentStepHistory.push(boundedIndex);
    if (this._recentStepHistory.length > 6) {
      this._recentStepHistory.shift();
    }

    const isBacktracking = this._detectHesitation(this._recentStepHistory);

    this._startDwellMonitoring(userId, role, boundedIndex);

    // Save progress locally
    this._saveUserProgress(userId, { currentStepIndex: boundedIndex });

    this.logTelemetry({
      userId,
      role,
      tourKey: tour.role,
      stepIndex: boundedIndex,
      stepId: tour.steps[boundedIndex]?.id,
      eventType: 'step_viewed',
      isStuck: isBacktracking,
      stuckReason: isBacktracking ? 'repeated_hesitation' : null,
      timestamp: new Date().toISOString()
    });

    const activeState = {
      isOpen: true,
      role: tour.role,
      tour,
      currentStepIndex: boundedIndex,
      isStuck: isBacktracking,
      stuckReason: isBacktracking ? 'repeated_hesitation' : null,
      totalSteps: tour.steps.length
    };

    this._notifySubscribers(activeState);
    return activeState;
  },

  /**
   * Advance to the next step
   */
  nextStep(userId = 'guest', role = 'buyer', currentIndex = 0) {
    const tour = this.getTour(role);
    const nextIdx = currentIndex + 1;

    if (nextIdx >= tour.steps.length) {
      return this.completeTour(userId, role);
    }
    return this.goToStep(userId, role, nextIdx);
  },

  /**
   * Go back one step
   */
  prevStep(userId = 'guest', role = 'buyer', currentIndex = 0) {
    const prevIdx = Math.max(0, currentIndex - 1);
    return this.goToStep(userId, role, prevIdx);
  },

  /**
   * Mark tour as completed
   */
  completeTour(userId = 'guest', role = 'buyer') {
    this._clearDwellMonitoring();
    const tour = this.getTour(role);

    this._saveUserProgress(userId, {
      completedTours: { [tour.role]: true },
      currentStepIndex: 0,
      isDismissed: true
    });

    this.logTelemetry({
      userId,
      role,
      tourKey: tour.role,
      stepIndex: tour.steps.length - 1,
      eventType: 'tour_completed',
      isStuck: false,
      timestamp: new Date().toISOString()
    });

    const completedState = {
      isOpen: false,
      role: tour.role,
      tour,
      currentStepIndex: tour.steps.length - 1,
      isCompleted: true,
      isStuck: false
    };

    this._notifySubscribers(completedState);
    return completedState;
  },

  /**
   * Skip / dismiss tour early (flags drop-off step for telemetry!)
   */
  skipTour(userId = 'guest', role = 'buyer', currentStepIndex = 0) {
    this._clearDwellMonitoring();
    const tour = this.getTour(role);

    this._saveUserProgress(userId, {
      dismissedTours: { [tour.role]: true },
      isDismissed: true,
      currentStepIndex
    });

    this.logTelemetry({
      userId,
      role,
      tourKey: tour.role,
      stepIndex: currentStepIndex,
      stepId: tour.steps[currentStepIndex]?.id,
      eventType: 'tour_skipped',
      isStuck: true, // Dropping off is treated as a potential friction / stuck point
      stuckReason: 'user_abandonment',
      timestamp: new Date().toISOString()
    });

    const skippedState = {
      isOpen: false,
      role: tour.role,
      tour,
      currentStepIndex,
      isDismissed: true,
      isStuck: false
    };

    this._notifySubscribers(skippedState);
    return skippedState;
  },

  /**
   * Reset tour progress to allow re-taking
   */
  resetTour(userId = 'guest', role = 'buyer') {
    this._clearDwellMonitoring();
    this._saveUserProgress(userId, {
      completedTours: { [role]: false },
      currentStepIndex: 0,
      isDismissed: false
    });
    return this.startTour(userId, role, true);
  },

  // ─────────────────────────────────────────────────────────────
  // Internal Stuck-State Monitoring Engine
  // ─────────────────────────────────────────────────────────────

  _startDwellMonitoring(userId, role, stepIndex) {
    this._clearDwellMonitoring();
    this._currentStepStartTime = Date.now();

    this._dwellTimer = setTimeout(() => {
      // Dwell timeout elapsed without action -> User is stuck!
      const tour = this.getTour(role);
      const dwellDuration = Date.now() - (this._currentStepStartTime || Date.now());

      console.warn(`[OnboardingService] ⚠️ Stuck detected for ${role} on step ${stepIndex} (${dwellDuration}ms idle)`);

      this.logTelemetry({
        userId,
        role,
        tourKey: tour.role,
        stepIndex,
        stepId: tour.steps[stepIndex]?.id,
        eventType: 'stuck_detected',
        isStuck: true,
        stuckReason: 'idle_timeout',
        dwellMs: dwellDuration,
        timestamp: new Date().toISOString()
      });

      this._notifySubscribers({
        isOpen: true,
        role: tour.role,
        tour,
        currentStepIndex: stepIndex,
        isStuck: true,
        stuckReason: 'idle_timeout',
        totalSteps: tour.steps.length
      });
    }, STUCK_DWELL_TIMEOUT_MS);
  },

  _clearDwellMonitoring() {
    if (this._dwellTimer) {
      clearTimeout(this._dwellTimer);
      this._dwellTimer = null;
    }
    this._currentStepStartTime = null;
  },

  _detectHesitation(history = []) {
    if (history.length < 4) return false;
    // Check if user toggled back and forth >= 3 times recently (e.g. 0 -> 1 -> 0 -> 1)
    let flips = 0;
    for (let i = 1; i < history.length - 1; i++) {
      if (history[i - 1] === history[i + 1] && history[i] !== history[i - 1]) {
        flips++;
      }
    }
    return flips >= HESITATION_THRESHOLD;
  },

  _saveUserProgress(userId, updates = {}) {
    if (typeof localStorage === 'undefined') return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      const current = parsed[userId] || {};
      parsed[userId] = {
        ...current,
        ...updates,
        completedTours: {
          ...(current.completedTours || {}),
          ...(updates.completedTours || {})
        },
        dismissedTours: {
          ...(current.dismissedTours || {}),
          ...(updates.dismissedTours || {})
        },
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    } catch (e) {
      console.warn('Failed to save onboarding state:', e);
    }
  },

  // ─────────────────────────────────────────────────────────────
  // Telemetry Event Storage & Analytics Engine
  // ─────────────────────────────────────────────────────────────

  logTelemetry(event) {
    if (typeof localStorage === 'undefined') return;
    try {
      const raw = localStorage.getItem(TELEMETRY_KEY);
      const events = raw ? JSON.parse(raw) : [];
      events.push(event);

      // Keep up to 200 recent events in localStorage
      if (events.length > 200) events.shift();
      localStorage.setItem(TELEMETRY_KEY, JSON.stringify(events));

      // Attempt background dispatch to server
      if (typeof fetch !== 'undefined') {
        fetch('/api/telemetry/onboarding', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(event)
        }).catch(() => {
          // Silent catch for offline or non-server mode
        });
      }
    } catch (e) {}
  },

  /**
   * Aggregate stuck analytics & funnel metrics for Admin Dashboard
   */
  getTelemetrySummary() {
    if (typeof localStorage === 'undefined') {
      return { totalEvents: 0, stuckCount: 0, dropOffsByStep: {}, completionRate: '100%' };
    }
    try {
      const raw = localStorage.getItem(TELEMETRY_KEY);
      const events = raw ? JSON.parse(raw) : [];

      let totalStarted = 0;
      let totalCompleted = 0;
      let totalSkipped = 0;
      let stuckIncidents = 0;
      const dropOffsByStep = {};
      const stuckByRole = {};

      events.forEach(e => {
        if (e.eventType === 'tour_started') totalStarted++;
        if (e.eventType === 'tour_completed') totalCompleted++;
        if (e.eventType === 'tour_skipped') {
          totalSkipped++;
          const key = `${e.tourKey || 'general'}_step_${e.stepIndex ?? 'unknown'}`;
          dropOffsByStep[key] = (dropOffsByStep[key] || 0) + 1;
        }
        if (e.isStuck || e.eventType === 'stuck_detected') {
          stuckIncidents++;
          const rKey = e.role || 'unknown';
          stuckByRole[rKey] = (stuckByRole[rKey] || 0) + 1;
        }
      });

      const completionRate = totalStarted > 0 
        ? `${Math.round((totalCompleted / totalStarted) * 100)}%` 
        : '0%';

      return {
        totalEvents: events.length,
        totalStarted,
        totalCompleted,
        totalSkipped,
        stuckIncidents,
        completionRate,
        dropOffsByStep,
        stuckByRole,
        recentEvents: events.slice(-15).reverse()
      };
    } catch (e) {
      return { totalEvents: 0, stuckCount: 0, dropOffsByStep: {}, completionRate: '100%' };
    }
  }
};
