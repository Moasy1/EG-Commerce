import React, { useState, useEffect, useRef } from 'react';
import { useApp, MERCHANTS_DATA } from '../../context/AppContext';
import { MerchantService } from '../../services/MerchantService';
import EgLogo from '../common/EgLogo';
import StorefrontThemeCustomizer from '../merchant/StorefrontThemeCustomizer';
import VisualThemeEditor from '../../builder/components/VisualThemeEditor.jsx';
import { ThemeStoreService } from '../../builder/services/ThemeStoreService.js';
import ProductFormModal from '../merchant/ProductFormModal';
import InvoiceModal from '../common/InvoiceModal';
import NotificationCenter from '../common/NotificationCenter';
import { printOrderInvoice } from '../../utils/invoiceGenerator';
import MerchantCampaign from '../../pages/MerchantCampaign';
import sharedReelsData from '../../../data/shared_reels.json';

export default function DesktopSellerDashboard({ initialNav = 'dashboard' }) {
  const { 
    setActiveTab, 
    orders, 
    setOrders, 
    updateOrderStatus, 
    selectedMerchantId, 
    setSelectedMerchantId, 
    merchants, 
    updateMerchant,
    products, 
    deleteProduct, 
    user,
    language,
    unreadNotifications,
    refreshNotificationCount
  } = useApp();
  const isAr = (language || 'ar') === 'ar';
  const [activeNav, setActiveNav] = useState(initialNav);
  const [designMode, setDesignMode] = useState('visual_studio'); // 'visual_studio' | 'quick_settings'
  const [isFullScreenEditor, setIsFullScreenEditor] = useState(false);
  const [contentSubTab, setContentSubTab] = useState('reels'); // 'reels' | 'images'

  useEffect(() => {
    if (initialNav) {
      setActiveNav(initialNav);
    }
  }, [initialNav]);
  const [selectedImagePreview, setSelectedImagePreview] = useState(null);
  const [copiedMediaUrl, setCopiedMediaUrl] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [timeframe, setTimeframe] = useState('الأسبوع الماضي');
  const [orderFilter, setOrderFilter] = useState('all');
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifBtnRef = useRef(null);
  const [stats, setStats] = useState({ revenue: 0, orders: 0, reach: 0, engagement: 0 });

  // Store Settings state
  const [storeNameInput, setStoreNameInput] = useState('');
  const [storeSubdomainInput, setStoreSubdomainInput] = useState('');
  const [storeLogoInput, setStoreLogoInput] = useState('');
  const [isCodEnabled, setIsCodEnabled] = useState(true);
  const [isBostaEnabled, setIsBostaEnabled] = useState(true);
  const [isPaymobEnabled, setIsPaymobEnabled] = useState(true);
  const [settingsSavedToast, setSettingsSavedToast] = useState(false);

  // Product CRUD modal state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState(null);
  const [activeInvoiceOrder, setActiveInvoiceOrder] = useState(null);

  const isSuperadmin = user?.role === 'superadmin' || user?.role === 'admin';
  const userMerchantFallback = (user && user.role === 'merchant') ? {
    id: user.merchant_id || `m-${user.id}`,
    user_id: user.id,
    name: user.store_name || user.name || 'متجري المعتمد',
    shortName: user.store_name || user.name || 'متجري',
    slug: user.store_slug || user.slug || 'my-store',
    handle: `@${user.store_slug || user.slug || 'store'}`,
    subdomain: `${user.store_slug || user.slug || 'my-store'}.egyptian-commerce.com`,
    verified: true,
    logo: user.avatar_url || '/images/brands/dripfit_logo.png',
    banner: '/images/products/the_sharp_v_yellow_1.webp'
  } : null;

  const fallbackMerchant = userMerchantFallback || ((merchants && merchants.length > 0) ? merchants[0] : (MERCHANTS_DATA?.[0] || {}));
  const currentMerchant = (merchants && merchants.length > 0)
    ? (
        (!isSuperadmin && user?.role === 'merchant')
          ? (merchants.find(m => 
              m.id === user?.merchant_id || 
              m.user_id === user?.id || 
              (user?.store_slug && m.slug === user.store_slug) ||
              (user?.slug && m.slug === user.slug)
            ) || userMerchantFallback || fallbackMerchant)
          : (merchants.find(m => m.id === selectedMerchantId || m.id === user?.merchant_id || m.user_id === user?.id) || fallbackMerchant)
      )
    : fallbackMerchant;

  const merchantProducts = (products || []).filter(p => p && (p.merchantId === currentMerchant?.id || p.merchant_id === currentMerchant?.id));
  const merchantOrders = (orders || []).filter(o => o && (o.merchantId === currentMerchant?.id || o.merchant_id === currentMerchant?.id));

  useEffect(() => {
    if (currentMerchant?.id) {
      MerchantService.getDashboardStats(currentMerchant.id).then(setStats);
      setStoreNameInput(currentMerchant.name || '');
      setStoreSubdomainInput(currentMerchant.subdomain?.replace('.egyptian-commerce.com', '').replace('.eg-commerce.com', '') || '');
      setStoreLogoInput(currentMerchant.logo || '');
      setIsCodEnabled(currentMerchant.codEnabled !== false);
      setIsBostaEnabled(currentMerchant.bostaEnabled !== false);
      setIsPaymobEnabled(currentMerchant.paymobEnabled !== false);
    }
  }, [currentMerchant?.id]);

  const handleSaveStoreSettings = async (e) => {
    if (e) e.preventDefault();
    if (!currentMerchant?.id) return;
    const cleanSub = storeSubdomainInput.trim().toLowerCase().replace(/[^a-z0-9-]/g, '') || currentMerchant.slug || 'store';
    const updates = {
      name: storeNameInput.trim() || currentMerchant.name,
      subdomain: `${cleanSub}.egyptian-commerce.com`,
      slug: cleanSub,
      logo: storeLogoInput || currentMerchant.logo,
      codEnabled: isCodEnabled,
      bostaEnabled: isBostaEnabled,
      paymobEnabled: isPaymobEnabled
    };
    try {
      if (updateMerchant) {
        await updateMerchant(currentMerchant.id, updates);
      }
      setSettingsSavedToast(true);
      setTimeout(() => setSettingsSavedToast(false), 3500);
    } catch (err) {
      console.error('Failed saving store settings:', err);
    }
  };

  const handleOpenAddProduct = () => {
    setProductToEdit(null);
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (prod) => {
    setProductToEdit(prod);
    setIsProductModalOpen(true);
  };

  const handleDeleteProduct = (prodId) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المنتج من متجرك نهائياً؟')) {
      deleteProduct(prodId);
    }
  };

  const filteredProducts = merchantProducts.filter(p => {
    if (!p) return false;
    const q = (searchQuery || '').toLowerCase();
    const titleMatch = String(p.title || p.name || '').toLowerCase().includes(q);
    const catMatch = String(p.category || '').toLowerCase().includes(q);
    const skuMatch = String(p.sku || '').toLowerCase().includes(q);
    return titleMatch || catMatch || skuMatch;
  });

  const merchantReel = (sharedReelsData || []).find(r => 
    (currentMerchant?.slug && r.storeSlug?.toLowerCase() === currentMerchant.slug.toLowerCase()) ||
    (currentMerchant?.id && r.merchantId === currentMerchant.id) ||
    (r.creatorHandle && currentMerchant?.slug && r.creatorHandle.toLowerCase().includes(currentMerchant.slug.toLowerCase()))
  ) || null;

  const merchantMediaImages = React.useMemo(() => {
    const list = [];
    (merchantProducts || []).forEach(prod => {
      if (prod.image) {
        list.push({
          id: `img-p-${prod.id}`,
          title: prod.title || prod.name || 'صورة منتج أساسية',
          type: 'صورة منتج أساسية (Main Product)',
          url: prod.image,
          price: prod.price,
          tag: 'HD WebP'
        });
      }
      if (prod.images && Array.isArray(prod.images)) {
        prod.images.forEach((imgUrl, idx) => {
          if (imgUrl && imgUrl !== prod.image) {
            list.push({
              id: `img-p-${prod.id}-${idx}`,
              title: `${prod.title || prod.name} (زاوية ${idx + 2})`,
              type: 'صورة إضافية (Angle)',
              url: imgUrl,
              price: prod.price,
              tag: 'HD WebP'
            });
          }
        });
      }
    });
    if (currentMerchant?.logo) {
      list.push({
        id: `img-logo-${currentMerchant.id}`,
        title: `شعار المتجر الرسمي (${currentMerchant.name})`,
        type: 'هوية المتجر (Brand Logo)',
        url: currentMerchant.logo,
        tag: 'Brand Asset'
      });
    }
    if (currentMerchant?.banner) {
      list.push({
        id: `img-banner-${currentMerchant.id}`,
        title: `بانر المتجر والواجهة (${currentMerchant.name})`,
        type: 'بانر الواجهة (Hero Banner)',
        url: currentMerchant.banner,
        tag: 'Wide Cover'
      });
    }
    return list;
  }, [merchantProducts, currentMerchant]);

  const topVideos = merchantReel ? [
    {
      id: merchantReel.id,
      title: (merchantReel.caption || 'فيديو ريلز المتجر').slice(0, 42) + '... 🔥',
      views: `${(merchantReel.likes ? (Number(merchantReel.likes) * 8.2) / 1000 : 14.8).toFixed(1)}K`,
      orders: '42',
      growth: '54%',
      duration: '0:15',
      img: merchantReel.thumbnail || merchantReel.avatar || '/images/products/the_sharp_v_yellow_1.webp'
    }
  ] : [];

  return (
    <div
      className={`w-full bg-white text-slate-900 flex flex-col md:flex-row font-sans min-h-[640px] md:h-auto overflow-hidden select-none ${isAr ? 'text-right' : 'text-left'}`}
      dir={isAr ? 'rtl' : 'ltr'}
    >
      {/* 1. SIDEBAR (Desktop Only) */}
      <aside className={`hidden md:flex w-48 bg-gray-50/80 ${isAr ? 'border-l' : 'border-r'} border-gray-200/80 p-3.5 flex-col justify-between shrink-0`}>
        <div className="space-y-4">
          <div className="flex items-center gap-2 px-2 py-1 cursor-pointer" onClick={() => setActiveTab('reels')}>
            <EgLogo className="w-7 h-7" color="#d00000" />
            <span className="font-black text-xs tracking-tight text-slate-900">EG-Commerce</span>
          </div>

          <nav className="space-y-1 text-xs font-bold">
            {[
              { id: 'dashboard', label: isAr ? 'لوحة التحكم' : 'Dashboard', icon: 'dashboard' },
              { id: 'products', label: isAr ? 'المنتجات' : 'Products', icon: 'inventory_2' },
              { id: 'orders', label: isAr ? 'الطلبات' : 'Orders', icon: 'receipt_long' },
              { id: 'customers', label: isAr ? 'العملاء' : 'Customers', icon: 'group' },
              { id: 'content', label: isAr ? 'المحتوى' : 'Content', icon: 'smart_display' },
              { id: 'analytics', label: isAr ? 'التحليلات' : 'Analytics', icon: 'trending_up' },
              { id: 'storefront_design', label: isAr ? 'تخصيص المتجر' : 'Theme Studio', icon: 'palette' },
              { id: 'marketing', label: isAr ? 'التسويق' : 'Marketing', icon: 'campaign' },
              { id: 'settings', label: isAr ? 'الإعدادات' : 'Settings', icon: 'settings' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveNav(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all ${
                  activeNav === item.id
                    ? 'bg-[#d00000] text-white font-bold shadow-xs'
                    : 'text-gray-600 hover:bg-gray-200/60 hover:text-slate-900'
                }`}
              >
                <span className="material-symbols-outlined text-[17px]">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className={`p-2.5 rounded-xl bg-gray-100/80 border border-gray-200 ${isAr ? 'text-right' : 'text-left'}`}>
          <span className="text-[10px] text-gray-500 block">{isAr ? 'المتجر الحالي:' : 'Active Store:'}</span>
          <span className="text-xs font-bold text-slate-800">{currentMerchant?.name || (isAr ? 'متجري' : 'My Store')}</span>
        </div>
      </aside>

      {/* MOBILE TOP NAV (Visible only on small screens) */}
      <div className="md:hidden flex flex-col shrink-0 bg-white border-b border-gray-200/80 sticky top-0 z-20 shadow-sm">
        <div className="flex overflow-x-auto no-scrollbar py-2 px-4 gap-2 hide-scroll">
          {[
            { id: 'dashboard', label: isAr ? 'لوحة التحكم' : 'Dashboard', icon: 'dashboard' },
            { id: 'products', label: isAr ? 'المنتجات' : 'Products', icon: 'inventory_2' },
            { id: 'orders', label: isAr ? 'الطلبات' : 'Orders', icon: 'receipt_long' },
            { id: 'customers', label: isAr ? 'العملاء' : 'Customers', icon: 'group' },
            { id: 'content', label: isAr ? 'المحتوى' : 'Content', icon: 'smart_display' },
            { id: 'analytics', label: isAr ? 'التحليلات' : 'Analytics', icon: 'trending_up' },
            { id: 'storefront_design', label: isAr ? 'تخصيص المتجر' : 'Theme Studio', icon: 'palette' },
            { id: 'marketing', label: isAr ? 'التسويق' : 'Marketing', icon: 'campaign' },
            { id: 'settings', label: isAr ? 'الإعدادات' : 'Settings', icon: 'settings' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveNav(item.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full whitespace-nowrap transition-all text-xs font-bold border ${
                activeNav === item.id
                  ? 'bg-[#d00000] text-white border-[#d00000] shadow-xs'
                  : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 2. MAIN DASHBOARD CONTENT */}
      <main className="flex-1 flex flex-col min-w-0 bg-white overflow-y-auto">
        {/* Top Header Bar */}
        <div className="px-4 md:px-6 py-3 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-black text-slate-900">{isAr ? 'لوحة التاجر' : 'Seller Hub'}</h1>
            <p className="text-xs text-gray-500">
              {isAr
                ? 'تابع أداء متجرك، وأدر منتجاتك، وحقق المزيد من المبيعات'
                : 'Track store performance, manage products, and grow your sales'}
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* Timeframe Filter Dropdown */}
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-bold text-gray-700 cursor-pointer focus:outline-none"
            >
              <option value="اليوم">{isAr ? 'اليوم' : 'Today'}</option>
              <option value="الأسبوع الماضي">{isAr ? 'الأسبوع الماضي' : 'Last 7 Days'}</option>
              <option value="آخر 30 يوماً">{isAr ? 'آخر 30 يوماً' : 'Last 30 Days'}</option>
            </select>

            {/* Notifications & Chat */}
            <div className="relative">
              <button 
                ref={notifBtnRef}
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="relative p-1 text-gray-500 hover:text-[#d00000] transition-colors"
                title={isAr ? 'تنبيهات المتجر والطلبات' : 'Store & Order Notifications'}
              >
                <span className="material-symbols-outlined text-[20px]">notifications</span>
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-0.5 rounded-full bg-[#d00000] text-white text-[9px] font-bold flex items-center justify-center animate-pulse">
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </span>
                )}
              </button>

              <NotificationCenter
                isOpen={isNotifOpen}
                onClose={() => {
                  setIsNotifOpen(false);
                  refreshNotificationCount();
                }}
                anchorRef={notifBtnRef}
              />
            </div>
            <button className="p-1 text-gray-500 hover:text-[#d00000]">
              <span className="material-symbols-outlined text-[20px]">chat</span>
            </button>

            {/* Profile */}
            <div className={`flex items-center gap-2 ${isAr ? 'pr-2 border-r' : 'pl-2 border-l'} border-gray-200`}>
              <div className={isAr ? 'text-right' : 'text-left'}>
                <span className="text-xs font-bold text-slate-900 block leading-tight">
                  {isAr ? 'أهلاً' : 'Welcome'} {user?.name || currentMerchant?.name || (isAr ? 'التاجر' : 'Merchant')}
                </span>
                <span className="text-[10px] text-gray-500 block">{isAr ? 'تاجر معتمد' : 'Verified Seller'}</span>
              </div>
              <img src="/images/reels/reel_1.jpg" alt="User" className="w-8 h-8 rounded-full object-cover ring-1 ring-gray-300" />
            </div>
          </div>
        </div>

        {/* Dashboard Workspace */}
        <div className="p-6 space-y-6">
          {activeNav === 'dashboard' && (
            <>
              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {/* KPI 1: Total Sales */}
                <div className="p-4 rounded-2xl bg-white border border-gray-200/90 shadow-xs space-y-2 relative overflow-hidden">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span className="font-bold">{isAr ? 'إجمالي المبيعات' : 'Total Revenue'}</span>
                    <span className="w-7 h-7 rounded-lg bg-red-50 text-[#d00000] flex items-center justify-center">
                      <span className="material-symbols-outlined text-[16px]">payments</span>
                    </span>
                  </div>
                  <div className="text-2xl font-black text-slate-900">
                    284,750 <span className="text-xs font-bold text-gray-500">{isAr ? 'ج.م' : 'EGP'}</span>
                  </div>
                  {/* Sparkline & Growth */}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
                      <span>18.5% ↑</span>
                      <span className="text-gray-400 font-normal">{isAr ? 'مقارنة بالأسبوع الماضي' : 'vs last week'}</span>
                    </span>
                    <svg className="w-16 h-5 text-[#d00000]" viewBox="0 0 60 20" fill="none">
                      <path d="M2 14 L15 16 L30 8 L45 11 L58 3" stroke="#d00000" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>

                {/* KPI 2: Total Orders */}
                <div className="p-4 rounded-2xl bg-white border border-gray-200/90 shadow-xs space-y-2 relative overflow-hidden">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span className="font-bold">{isAr ? 'إجمالي الطلبات' : 'Total Orders'}</span>
                    <span className="w-7 h-7 rounded-lg bg-red-50 text-[#d00000] flex items-center justify-center">
                      <span className="material-symbols-outlined text-[16px]">shopping_cart</span>
                    </span>
                  </div>
                  <div className="text-2xl font-black text-slate-900">
                    1,248
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
                      <span>22.3% ↑</span>
                      <span className="text-gray-400 font-normal">{isAr ? 'مقارنة بالأسبوع الماضي' : 'vs last week'}</span>
                    </span>
                    <svg className="w-16 h-5 text-[#d00000]" viewBox="0 0 60 20" fill="none">
                      <path d="M2 16 L15 12 L30 14 L45 6 L58 2" stroke="#d00000" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>

                {/* KPI 3: Total Views */}
                <div className="p-4 rounded-2xl bg-white border border-gray-200/90 shadow-xs space-y-2 relative overflow-hidden">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span className="font-bold">{isAr ? 'إجمالي المشاهدات' : 'Total Views'}</span>
                    <span className="w-7 h-7 rounded-lg bg-red-50 text-[#d00000] flex items-center justify-center">
                      <span className="material-symbols-outlined text-[16px]">visibility</span>
                    </span>
                  </div>
                  <div className="text-2xl font-black text-slate-900">
                    96,420
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
                      <span>37.8% ↑</span>
                      <span className="text-gray-400 font-normal">{isAr ? 'مقارنة بالأسبوع الماضي' : 'vs last week'}</span>
                    </span>
                    <svg className="w-16 h-5 text-[#d00000]" viewBox="0 0 60 20" fill="none">
                      <path d="M2 17 L15 13 L30 11 L45 5 L58 2" stroke="#d00000" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>

                {/* KPI 4: Conversion Rate */}
                <div className="p-4 rounded-2xl bg-white border border-gray-200/90 shadow-xs space-y-2 relative overflow-hidden">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span className="font-bold">{isAr ? 'معدل التحويل' : 'Conversion Rate'}</span>
                    <span className="w-7 h-7 rounded-lg bg-red-50 text-[#d00000] flex items-center justify-center">
                      <span className="material-symbols-outlined text-[16px]">percent</span>
                    </span>
                  </div>
                  <div className="text-2xl font-black text-slate-900">
                    2.4%
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
                      <span>0.8% ↑</span>
                      <span className="text-gray-400 font-normal">{isAr ? 'مقارنة بالأسبوع الماضي' : 'vs last week'}</span>
                    </span>
                    <svg className="w-16 h-5 text-[#d00000]" viewBox="0 0 60 20" fill="none">
                      <path d="M2 15 L15 14 L30 9 L45 8 L58 4" stroke="#d00000" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* TWO MAIN SECTIONS: Products Management (Left) & Content Performance (Right) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* PRODUCTS MANAGEMENT TABLE (7 Cols) */}
                <div className="lg:col-span-7 bg-white rounded-3xl border border-gray-200 p-5 shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-black text-slate-900">{isAr ? 'إدارة المنتجات' : 'Product Management'}</h3>
                      <p className="text-xs text-gray-500">{isAr ? 'أضف وأدر منتجاتك بسهولة' : 'Add and manage your catalog easily'}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setActiveTab('add_product')}
                        className="px-3.5 py-2 rounded-xl bg-[#d00000] text-white text-xs font-bold shadow-xs hover:brightness-110 transition-all flex items-center gap-1.5"
                      >
                        <span className="material-symbols-outlined text-[16px]">video_call</span>
                        <span>{isAr ? 'رفع فيديو منتج' : 'Upload Product Video'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Search Bar */}
                  <div className="w-full flex items-center gap-2 px-3.5 py-2 bg-gray-50 rounded-xl border border-gray-200 text-xs">
                    <span className="material-symbols-outlined text-[16px] text-gray-400">search</span>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={isAr ? 'ابحث في المنتجات...' : 'Search products...'}
                      className="w-full bg-transparent focus:outline-none text-xs text-slate-800"
                    />
                  </div>

                  {/* Products Table */}
                  <div className="overflow-x-auto">
                    <table className={`w-full ${isAr ? 'text-right' : 'text-left'} text-xs`}>
                      <thead>
                        <tr className="border-b border-gray-100 text-gray-400 text-[11px] font-bold">
                          <th className="pb-2.5">{isAr ? 'المنتج' : 'Product'}</th>
                          <th className="pb-2.5">{isAr ? 'السعر' : 'Price'}</th>
                          <th className="pb-2.5">{isAr ? 'المخزون' : 'Stock'}</th>
                          <th className="pb-2.5">{isAr ? 'الحالة' : 'Status'}</th>
                          <th className="pb-2.5 text-center">{isAr ? 'الإجراءات' : 'Actions'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {filteredProducts.map((p) => (
                          <tr key={p.id} className="hover:bg-gray-50/80 transition-colors">
                            <td className="py-3">
                              <div className="flex items-center gap-2.5">
                                <img src={p.image || p.img} alt={p.title || p.name} className="w-10 h-10 rounded-xl object-cover border border-gray-200" />
                                <div>
                                  <span className="font-bold text-slate-900 block leading-tight">{p.title || p.name}</span>
                                  <span className="text-[10px] text-gray-400 block">{p.category}</span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 font-bold text-slate-900">
                              {typeof p.price === 'number' ? `${p.price.toLocaleString()} ${isAr ? 'ج.م' : 'EGP'}` : p.price}
                            </td>
                            <td className="py-3 font-mono font-bold text-gray-600">{p.stock ?? '∞'}</td>
                            <td className="py-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${p.stock === 0 ? 'bg-red-50 text-red-600 border-red-200' : p.stock && p.stock < 10 ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-emerald-50 text-emerald-600 border-emerald-200'}`}>
                                {p.stock === 0 ? (isAr ? 'نفد المخزون' : 'Out of Stock') : p.stock && p.stock < 10 ? (isAr ? 'مخزون منخفض' : 'Low Stock') : (isAr ? 'متاح' : 'In Stock')}
                              </span>
                            </td>
                            <td className="py-3 text-center">
                              <div className="flex items-center justify-center gap-1 text-gray-400">
                                <button onClick={() => handleOpenEditProduct(p)} className="p-1 hover:text-slate-700" title={isAr ? 'تعديل' : 'Edit'}><span className="material-symbols-outlined text-[15px]">edit</span></button>
                                <button onClick={() => handleDeleteProduct(p.id)} className="p-1 hover:text-[#d00000]" title={isAr ? 'حذف' : 'Delete'}><span className="material-symbols-outlined text-[15px]">delete</span></button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* CONTENT PERFORMANCE WIDGET */}
                <div className="lg:col-span-5 bg-white rounded-3xl border border-gray-200 p-5 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[17px] text-[#d00000]">leaderboard</span>
                        <span>{isAr ? 'أداء المحتوى' : 'Content Performance'}</span>
                      </h3>
                      <p className="text-xs text-gray-500">{isAr ? 'أفضل الفيديوهات أداءً خلال 7 أيام' : 'Top performing videos (last 7 days)'}</p>
                    </div>
                  </div>

                  {/* Videos List */}
                  <div className="space-y-3">
                    {topVideos.map((video) => (
                      <div 
                        key={video.id}
                        className="flex items-center justify-between p-2.5 rounded-2xl border border-gray-100 hover:border-gray-200 hover:bg-gray-50/60 transition-all cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-14 rounded-xl overflow-hidden bg-gray-900 shrink-0">
                            <img src={video.img} alt={video.title} className="w-full h-full object-cover" />
                            <span className="absolute bottom-1 right-1 text-[8px] bg-black/70 text-white px-1 rounded font-mono">
                              {video.duration}
                            </span>
                          </div>
                          <div className={isAr ? 'text-right' : 'text-left'}>
                            <h4 className="text-xs font-bold text-slate-900 leading-tight">{video.title}</h4>
                            <div className="flex items-center gap-3 mt-1 text-[10px] text-gray-500">
                              <span className="flex items-center gap-0.5">
                                <span className="material-symbols-outlined text-[12px]">visibility</span>
                                <span>{video.views} {isAr ? 'مشاهدة' : 'views'}</span>
                              </span>
                              <span className="flex items-center gap-0.5">
                                <span className="material-symbols-outlined text-[12px]">shopping_cart</span>
                                <span>{video.orders} {isAr ? 'طلب' : 'orders'}</span>
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <span className="text-xs font-bold text-emerald-600">{video.growth} ↑</span>
                          <span className="material-symbols-outlined text-[16px] text-gray-300">{isAr ? 'chevron_left' : 'chevron_right'}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* View All Videos Button */}
                  <div className="pt-2">
                    <button 
                      onClick={() => setActiveTab('reels')}
                      className="w-full py-2.5 rounded-xl bg-red-50 text-[#d00000] text-xs font-bold hover:bg-red-100 transition-colors flex items-center justify-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[16px]">{isAr ? 'chevron_right' : 'chevron_left'}</span>
                      <span>{isAr ? 'عرض جميع الفيديوهات' : 'View All Videos'}</span>
                    </button>
                  </div>
                </div>

              </div>
            </>
          )}

          {activeNav === 'products' && (
            <div className="bg-white rounded-3xl border border-gray-200 p-5 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-black text-slate-900">{isAr ? 'إدارة المنتجات' : 'Product Management'}</h3>
                  <p className="text-xs text-gray-500">{isAr ? 'أضف وأدر منتجاتك بسهولة' : 'Add and manage your catalog easily'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleOpenAddProduct}
                    className="px-3.5 py-2 rounded-xl bg-[#d00000] text-white text-xs font-bold shadow-xs hover:brightness-110 transition-all flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[16px]">add</span>
                    <span>{isAr ? '+ إضافة منتج' : '+ Add Product'}</span>
                  </button>
                </div>
              </div>
              <div className="w-full flex items-center gap-2 px-3.5 py-2 bg-gray-50 rounded-xl border border-gray-200 text-xs">
                <span className="material-symbols-outlined text-[16px] text-gray-400">search</span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isAr ? 'ابحث في المنتجات...' : 'Search products...'}
                  className="w-full bg-transparent focus:outline-none text-xs text-slate-800"
                />
              </div>
              <div className="overflow-x-auto">
                <table className={`w-full ${isAr ? 'text-right' : 'text-left'} text-xs`}>
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 text-[11px] font-bold">
                      <th className="pb-2.5">{isAr ? 'المنتج' : 'Product'}</th>
                      <th className="pb-2.5">{isAr ? 'السعر' : 'Price'}</th>
                      <th className="pb-2.5">{isAr ? 'المخزون' : 'Stock'}</th>
                      <th className="pb-2.5">{isAr ? 'الحالة' : 'Status'}</th>
                      <th className="pb-2.5 text-center">{isAr ? 'الإجراءات' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-gray-50/80 transition-colors">
                        <td className="py-3">
                          <div className="flex items-center gap-2.5">
                            <img src={p.image || p.img} alt={p.title || p.name} className="w-10 h-10 rounded-xl object-cover border border-gray-200" />
                            <div>
                              <span className="font-bold text-slate-900 block leading-tight">{p.title || p.name}</span>
                              <span className="text-[10px] text-gray-400 block">{p.category}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 font-bold text-slate-900">
                          {typeof p.price === 'number' ? `${p.price.toLocaleString()} ${isAr ? 'ج.م' : 'EGP'}` : p.price}
                        </td>
                        <td className="py-3 font-mono font-bold text-gray-600">{p.stock ?? '∞'}</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${p.stock === 0 ? 'bg-red-50 text-red-600 border-red-200' : p.stock && p.stock < 10 ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-emerald-50 text-emerald-600 border-emerald-200'}`}>
                            {p.stock === 0 ? (isAr ? 'نفد المخزون' : 'Out of Stock') : p.stock && p.stock < 10 ? (isAr ? 'مخزون منخفض' : 'Low Stock') : (isAr ? 'متاح' : 'In Stock')}
                          </span>
                        </td>
                        <td className="py-3 text-center">
                          <div className="flex items-center justify-center gap-1 text-gray-400">
                            <button onClick={() => handleOpenEditProduct(p)} className="p-1 hover:text-slate-700" title={isAr ? 'تعديل' : 'Edit'}><span className="material-symbols-outlined text-[15px]">edit</span></button>
                            <button onClick={() => handleDeleteProduct(p.id)} className="p-1 hover:text-[#d00000]" title={isAr ? 'حذف' : 'Delete'}><span className="material-symbols-outlined text-[15px]">delete</span></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeNav === 'marketing' && (
            <div className="bg-white rounded-3xl border border-gray-200 p-2 sm:p-4 shadow-xs">
              <MerchantCampaign />
            </div>
          )}

          
          {activeNav === 'orders' && (() => {
            const getStatusBadge = (status) => {
              switch(status) {
                case 'ready_for_pickup':
                case 'pending_cod':
                case 'processing':
                  return { label: isAr ? 'قيد التجهيز' : 'Processing', color: 'bg-amber-50 text-amber-600 border-amber-200' };
                case 'in_transit':
                  return { label: isAr ? 'تم الشحن' : 'In Transit', color: 'bg-blue-50 text-blue-600 border-blue-200' };
                case 'delivered':
                  return { label: isAr ? 'مكتمل التوصيل' : 'Delivered', color: 'bg-emerald-50 text-emerald-600 border-emerald-200' };
                case 'returned':
                  return { label: isAr ? 'مرتجع' : 'Returned', color: 'bg-red-50 text-red-600 border-red-200' };
                default:
                  return { label: status, color: 'bg-gray-50 text-gray-600 border-gray-200' };
              }
            };

            const filteredOrders = merchantOrders.filter(o => {
              if (orderFilter === 'all') return true;
              if (orderFilter === 'pending') return ['ready_for_pickup', 'pending_cod', 'processing'].includes(o.shippingStatus);
              if (orderFilter === 'shipped') return o.shippingStatus === 'in_transit';
              if (orderFilter === 'completed') return o.shippingStatus === 'delivered';
              return true;
            });

            return (
              <div className="bg-white rounded-3xl border border-gray-200 p-5 shadow-xs space-y-4 min-h-[400px]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-black text-slate-900">{isAr ? 'إدارة الطلبات وشحن بوسطة' : 'Orders & Bosta Shipping'}</h3>
                    <p className="text-xs text-gray-500">{isAr ? 'تابع شحناتك وأوامر الدفع لحظة بلحظة' : 'Track shipments and payment orders in real time'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select 
                      value={orderFilter}
                      onChange={(e) => setOrderFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-bold text-gray-700 cursor-pointer focus:outline-none"
                    >
                      <option value="all">{isAr ? 'كل الحالات' : 'All Statuses'}</option>
                      <option value="pending">{isAr ? 'قيد التجهيز' : 'Processing'}</option>
                      <option value="shipped">{isAr ? 'تم الشحن' : 'In Transit'}</option>
                      <option value="completed">{isAr ? 'مكتمل التوصيل' : 'Delivered'}</option>
                    </select>
                  </div>
                </div>
                
                {filteredOrders.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                    <span className="material-symbols-outlined text-4xl mb-2">inbox</span>
                    <p className="text-xs">{isAr ? 'لا توجد طلبات بهذه الحالة' : 'No orders found for this filter'}</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className={`w-full ${isAr ? 'text-right' : 'text-left'} text-xs`}>
                      <thead>
                        <tr className="border-b border-gray-100 text-gray-400 text-[11px] font-bold">
                          <th className="pb-2.5">{isAr ? 'رقم الطلب / التاريخ' : 'Order ID / Date'}</th>
                          <th className="pb-2.5">{isAr ? 'العميل' : 'Customer'}</th>
                          <th className="pb-2.5">{isAr ? 'المنتج / الكمية' : 'Product / Qty'}</th>
                          <th className="pb-2.5">{isAr ? 'الإجمالي' : 'Total'}</th>
                          <th className="pb-2.5 w-36">{isAr ? 'تحديث الحالة' : 'Update Status'}</th>
                          <th className="pb-2.5 text-center w-28">{isAr ? 'إجراءات سريعة' : 'Quick Actions'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {filteredOrders.map((o) => {
                          const badge = getStatusBadge(o.shippingStatus);
                          return (
                            <tr key={o.id} className="hover:bg-gray-50/80 transition-colors">
                              <td className="py-3">
                                <span className="font-bold text-slate-900 block">{o.id}</span>
                                <span className="text-[10px] text-gray-400">{o.date || (isAr ? 'مؤخراً' : 'Recently')}</span>
                              </td>
                              <td className="py-3">
                                <span className="font-bold text-slate-800 block">{o.customerName || (isAr ? 'عميل' : 'Customer')}</span>
                                <span className="text-[10px] text-gray-500 font-mono" dir="ltr">{o.phone || '-'}</span>
                              </td>
                              <td className="py-3 text-gray-600 max-w-[150px] truncate" title={o.productTitle}>
                                {o.productTitle || (isAr ? 'منتج' : 'Product')} <br/> <span className="text-[10px] text-gray-400">({o.quantity || 1} {isAr ? 'قطعة' : 'pcs'})</span>
                              </td>
                              <td className="py-3 font-bold text-[#d00000]">
                                {(Number(o.amount ?? o.total_amount ?? 0)).toLocaleString()} {isAr ? 'ج.م' : 'EGP'}
                              </td>
                              <td className="py-3">
                                <div className="flex flex-col gap-1.5">
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border w-fit ${badge.color}`}>
                                    {badge.label}
                                  </span>
                                  <select 
                                    className="bg-white border border-gray-200 text-slate-700 text-[10px] rounded px-1 py-1 cursor-pointer focus:outline-none w-full shadow-sm"
                                    value={o.shippingStatus || 'ready_for_pickup'}
                                    onChange={async (e) => {
                                      const newStatus = e.target.value;
                                      setOrders(prev => prev.map(order => order.id === o.id ? { ...order, shippingStatus: newStatus } : order));
                                      if (updateOrderStatus) {
                                        await updateOrderStatus(o.id, newStatus);
                                      }
                                    }}
                                  >
                                    <option value="ready_for_pickup">{isAr ? 'قيد التجهيز' : 'Processing'}</option>
                                    <option value="in_transit">{isAr ? 'تم الشحن (بوسطة)' : 'In Transit (Bosta)'}</option>
                                    <option value="delivered">{isAr ? 'مكتمل التوصيل' : 'Delivered'}</option>
                                    <option value="returned">{isAr ? 'مرتجع' : 'Returned'}</option>
                                  </select>
                                </div>
                              </td>
                              <td className="py-3 text-center">
                                <div className="flex items-center justify-center gap-1">
                                  <button
                                    onClick={() => {
                                      const phone = String(o.phone || '').replace(/[^\d+]/g, '');
                                      const msg = encodeURIComponent(
                                        isAr
                                          ? `مرحباً ${o.customerName || ''}، بخصوص طلبك ${o.id} من متجر ${currentMerchant?.name || ''}`
                                          : `Hello ${o.customerName || ''}, regarding your order ${o.id} from ${currentMerchant?.name || ''}`
                                      );
                                      window.open(`https://wa.me/${phone.replace(/^\+/, '')}?text=${msg}`, '_blank', 'noopener,noreferrer');
                                    }}
                                    className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center hover:bg-emerald-100 transition-colors"
                                    title={isAr ? 'واتساب العميل' : 'WhatsApp Customer'}
                                  >
                                    <span className="material-symbols-outlined text-[15px]">chat</span>
                                  </button>
                                  <button
                                    onClick={async () => {
                                      const lines = [
                                        `Order: ${o.id}`,
                                        `Store: ${currentMerchant?.name || ''}`,
                                        `Customer: ${o.customerName || 'Customer'}`,
                                        `Phone: ${o.phone || '-'}`,
                                        `Address: ${o.address || '-'}`,
                                        `Items: ${o.productTitle || 'Product'}`,
                                        `Total: ${Number(o.amount ?? o.total_amount ?? 0)} EGP`,
                                        `Tracking: ${o.trackingNumber || '-'}`
                                      ];
                                      try {
                                        await navigator.clipboard.writeText(lines.join('\n'));
                                        alert(isAr ? 'تم نسخ تفاصيل الطلب!' : 'Order details copied!');
                                      } catch (e) {}
                                    }}
                                    className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-slate-200 transition-colors"
                                    title={isAr ? 'نسخ بيانات الطلب' : 'Copy Order Details'}
                                  >
                                    <span className="material-symbols-outlined text-[15px]">content_copy</span>
                                  </button>
                                  <button
                                    onClick={() => setActiveInvoiceOrder(o)}
                                    className="w-7 h-7 rounded-lg bg-red-50 text-[#d00000] flex items-center justify-center hover:bg-red-100 transition-colors"
                                    title={isAr ? 'معاينة الفاتورة الضريبية والبوليصة' : 'Preview Invoice & Waybill'}
                                  >
                                    <span className="material-symbols-outlined text-[15px]">receipt_long</span>
                                  </button>
                                  <button
                                    onClick={() => printOrderInvoice(o, currentMerchant)}
                                    className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center hover:bg-black transition-colors"
                                    title={isAr ? 'طباعة المستند الرسمي' : 'Print Official Invoice'}
                                  >
                                    <span className="material-symbols-outlined text-[15px]">print</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })()}
          {activeNav === 'content' && (
            <div className="bg-white rounded-3xl border border-gray-200 p-5 shadow-xs space-y-6">
              {/* Content Header with Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-slate-900">
                      {isAr ? 'إدارة المحتوى والوسائط (Content & Media)' : 'Content & Media Studio'}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-[#d00000] border border-red-100">
                      {currentMerchant?.name || (isAr ? 'المتجر' : 'Store')}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {isAr
                      ? 'استعرض وأدر فيديوهات الريلز 9:16 ومكتبة صور المنتجات الرسمية لمتجرك'
                      : 'Browse and manage 9:16 Reels videos and official store product media'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveNav('marketing')}
                    className="px-3.5 py-2 rounded-xl bg-surface-container-low border border-surface-container-high text-slate-800 text-xs font-bold shadow-xs hover:bg-gray-50 transition-all flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[16px] text-purple-600">campaign</span>
                    <span>{isAr ? 'طلب حملة UGC' : 'Request UGC Campaign'}</span>
                  </button>

                  <button
                    onClick={handleOpenAddProduct}
                    className="px-3.5 py-2 rounded-xl bg-[#d00000] text-white text-xs font-bold shadow-xs hover:brightness-110 transition-all flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[16px]">add_photo_alternate</span>
                    <span>{isAr ? '+ إضافة صور / منتج' : '+ Add Media / Product'}</span>
                  </button>
                </div>
              </div>

              {/* Subtabs: Reels vs Images */}
              <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                <button
                  onClick={() => setContentSubTab('reels')}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    contentSubTab === 'reels'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <span className="material-symbols-outlined text-[17px]">smart_display</span>
                  <span>{isAr ? `فيديوهات الريلز 9:16 (${merchantReel ? 1 : 0})` : `9:16 Reels (${merchantReel ? 1 : 0})`}</span>
                </button>

                <button
                  onClick={() => setContentSubTab('images')}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    contentSubTab === 'images'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <span className="material-symbols-outlined text-[17px]">photo_library</span>
                  <span>{isAr ? `مكتبة الصور والوسائط (${merchantMediaImages.length})` : `Media Library (${merchantMediaImages.length})`}</span>
                </button>
              </div>

              {/* Copied alert toast */}
              {copiedMediaUrl && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2 animate-fade-in">
                  <span className="material-symbols-outlined text-[16px]">check_circle</span>
                  <span>{isAr ? `تم نسخ الرابط بنجاح: ${copiedMediaUrl}` : `Link copied: ${copiedMediaUrl}`}</span>
                </div>
              )}

              {/* SUBTAB 1: REELS */}
              {contentSubTab === 'reels' && (
                <div>
                  {merchantReel ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 rounded-2xl bg-gray-50/70 border border-gray-200">
                      {/* 9:16 Video Player Container */}
                      <div className="lg:col-span-5 flex justify-center">
                        <div className="w-full max-w-[280px] sm:max-w-[310px] aspect-[9/16] rounded-3xl overflow-hidden shadow-2xl relative border-2 border-slate-800 bg-black">
                          <video
                            src={merchantReel.videoBg || merchantReel.video_url}
                            poster={merchantReel.thumbnail || merchantReel.avatar}
                            controls
                            playsInline
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold flex items-center gap-1 pointer-events-none">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                            <span>{isAr ? 'نشط في الفيد العام' : 'Live in Feed'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Video Intelligence & Actions */}
                      <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-[11px] font-bold font-mono">
                              9:16 Vertical Video • HD
                            </span>
                            <span className="text-xs text-gray-400 font-mono">
                              ID: {merchantReel.id}
                            </span>
                          </div>

                          <h4 className="text-sm md:text-base font-bold text-slate-900 leading-relaxed">
                            {merchantReel.caption}
                          </h4>

                          <div className="flex items-center gap-2 text-xs text-gray-500 bg-white p-2.5 rounded-xl border border-gray-200">
                            <span className="material-symbols-outlined text-[17px] text-red-500">audiotrack</span>
                            <span className="font-mono">{merchantReel.music || 'Original Audio'}</span>
                          </div>

                          {/* Real Performance Metrics */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                            <div className="p-3 bg-white rounded-xl border border-gray-200 text-center">
                              <span className="text-[10px] text-gray-400 block font-bold">{isAr ? 'المشاهدات' : 'Views'}</span>
                              <span className="text-base font-black text-slate-900">
                                {merchantReel.views || `${((merchantReel.likes || 1850) * 8.2 / 1000).toFixed(1)}K`}
                              </span>
                            </div>

                            <div className="p-3 bg-white rounded-xl border border-gray-200 text-center">
                              <span className="text-[10px] text-gray-400 block font-bold">{isAr ? 'الإعجابات' : 'Likes'}</span>
                              <span className="text-base font-black text-rose-600">
                                {(merchantReel.likes || 1850).toLocaleString()}
                              </span>
                            </div>

                            <div className="p-3 bg-white rounded-xl border border-gray-200 text-center">
                              <span className="text-[10px] text-gray-400 block font-bold">{isAr ? 'التعليقات' : 'Comments'}</span>
                              <span className="text-base font-black text-slate-900">
                                {merchantReel.comments || 24}
                              </span>
                            </div>

                            <div className="p-3 bg-white rounded-xl border border-gray-200 text-center">
                              <span className="text-[10px] text-gray-400 block font-bold">{isAr ? 'الحفظ' : 'Saves'}</span>
                              <span className="text-base font-black text-amber-600">
                                {merchantReel.saves || 430}
                              </span>
                            </div>
                          </div>

                          {/* Tagged Product Box */}
                          {merchantReel.products && merchantReel.products[0] && (
                            <div className="p-3 bg-white rounded-xl border border-gray-200 flex items-center justify-between gap-3">
                              <div className="flex items-center gap-2.5">
                                <img
                                  src={merchantReel.products[0].image}
                                  alt={merchantReel.products[0].title}
                                  className="w-12 h-12 rounded-xl object-cover border border-gray-200 shrink-0"
                                />
                                <div>
                                  <span className="text-[10px] text-gray-400 block font-bold">{isAr ? 'المنتج المربوط بالريلز:' : 'Tagged Product:'}</span>
                                  <span className="text-xs font-bold text-slate-900 block leading-tight">
                                    {merchantReel.products[0].title}
                                  </span>
                                  <span className="text-xs font-black text-[#d00000]">
                                    {merchantReel.products[0].price} {isAr ? 'ج.م' : 'EGP'}
                                  </span>
                                </div>
                              </div>

                              <button
                                onClick={() => setActiveTab('shop')}
                                className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-slate-700 text-xs font-bold transition-all whitespace-nowrap"
                              >
                                {isAr ? 'معاينة بالكتالوج' : 'View in Catalog'}
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Action buttons */}
                        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-gray-200">
                          <button
                            onClick={() => setActiveTab('reels')}
                            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
                          >
                            <span className="material-symbols-outlined text-[16px]">play_circle</span>
                            <span>{isAr ? 'معاينة في صفحة الريلز العامة' : 'Preview in Public Reels'}</span>
                          </button>

                          <button
                            onClick={() => {
                              const fullUrl = window.location.origin + (merchantReel.videoBg || '');
                              navigator.clipboard?.writeText(fullUrl);
                              setCopiedMediaUrl(fullUrl);
                              setTimeout(() => setCopiedMediaUrl(''), 3000);
                            }}
                            className="px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-slate-700 hover:bg-gray-50 text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
                          >
                            <span className="material-symbols-outlined text-[16px]">link</span>
                            <span>{isAr ? 'نسخ رابط الفيديو' : 'Copy Video URL'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200 space-y-3">
                      <span className="material-symbols-outlined text-4xl text-gray-400">videocam_off</span>
                      <h4 className="text-sm font-bold text-slate-800">{isAr ? 'لا يوجد فيديو ريلز لهذا المتجر حالياً' : 'No Reel Video Yet'}</h4>
                      <p className="text-xs text-gray-500 max-w-sm mx-auto">
                        {isAr
                          ? 'قم برفع فيديو عمودي 9:16 لمنتجاتك ليظهر في صفحة الريلز الرئيسية ويكتسب آلاف المشاهدات.'
                          : 'Upload a vertical 9:16 product video to appear in the main Reels feed and reach thousands of shoppers.'}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* SUBTAB 2: IMAGES & MEDIA */}
              {contentSubTab === 'images' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>
                      {isAr
                        ? `جميع صور المنتجات وهوية المتجر المعروضة للعملاء (${merchantMediaImages.length} ملف)`
                        : `All store product & brand assets (${merchantMediaImages.length} files)`}
                    </span>
                    <span className="text-[11px] font-mono text-emerald-600 font-bold">{isAr ? 'جاهزة للعرض والشحن ✓' : 'Ready for Storefront ✓'}</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {merchantMediaImages.map((media) => (
                      <div
                        key={media.id}
                        className="group rounded-2xl border border-gray-200 bg-white overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                      >
                        <div 
                          className="aspect-square relative overflow-hidden bg-gray-100 cursor-pointer"
                          onClick={() => setSelectedImagePreview(media)}
                        >
                          <img
                            src={media.url}
                            alt={media.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white text-[9px] font-bold">
                            {media.tag}
                          </div>
                        </div>

                        <div className="p-3 space-y-2">
                          <div>
                            <span className="text-[10px] text-gray-400 block font-medium">{media.type}</span>
                            <h5 className="text-xs font-bold text-slate-900 truncate leading-tight" title={media.title}>
                              {media.title}
                            </h5>
                          </div>

                          <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-gray-100">
                            <button
                              onClick={() => setSelectedImagePreview(media)}
                              className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-slate-700 text-xs transition-colors"
                              title="معاينة بالحجم الكامل"
                            >
                              <span className="material-symbols-outlined text-[15px]">fullscreen</span>
                            </button>

                            <button
                              onClick={() => {
                                const fullUrl = window.location.origin + media.url;
                                navigator.clipboard?.writeText(fullUrl);
                                setCopiedMediaUrl(fullUrl);
                                setTimeout(() => setCopiedMediaUrl(''), 3000);
                              }}
                              className="flex-1 py-1 px-2 rounded-lg bg-red-50 hover:bg-red-100 text-[#d00000] text-[11px] font-bold transition-colors flex items-center justify-center gap-1"
                              title="نسخ رابط الصورة"
                            >
                              <span className="material-symbols-outlined text-[13px]">content_copy</span>
                              <span>نسخ الرابط</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Lightbox Image Preview Modal */}
              {selectedImagePreview && (
                <div 
                  className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
                  onClick={() => setSelectedImagePreview(null)}
                >
                  <div 
                    className="relative max-w-2xl w-full bg-white rounded-3xl p-4 shadow-2xl space-y-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">{selectedImagePreview.title}</h4>
                        <span className="text-[11px] text-gray-400">{selectedImagePreview.type}</span>
                      </div>
                      <button
                        onClick={() => setSelectedImagePreview(null)}
                        className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-slate-600"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="max-h-[70vh] flex items-center justify-center overflow-hidden rounded-2xl bg-black/5 p-2">
                      <img
                        src={selectedImagePreview.url}
                        alt={selectedImagePreview.title}
                        className="max-h-[65vh] w-auto object-contain rounded-xl shadow-md"
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="font-mono text-gray-500 text-[11px] truncate max-w-md">{selectedImagePreview.url}</span>
                      <button
                        onClick={() => {
                          const fullUrl = window.location.origin + selectedImagePreview.url;
                          navigator.clipboard?.writeText(fullUrl);
                          setCopiedMediaUrl(fullUrl);
                          setTimeout(() => setCopiedMediaUrl(''), 3000);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-[#d00000] text-white font-bold text-xs hover:brightness-110 flex items-center gap-1 shadow-xs"
                      >
                        <span className="material-symbols-outlined text-[15px]">content_copy</span>
                        <span>{isAr ? 'نسخ الرابط المباشر' : 'Copy Direct Link'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          
          {activeNav === 'customers' && (() => {
            const uniqueCustomersMap = new Map();
            merchantOrders.forEach(o => {
              if (!o) return;
              const phoneKey = o.phone || o.customerName || `cust-${o.id}`;
              if (!uniqueCustomersMap.has(phoneKey)) {
                uniqueCustomersMap.set(phoneKey, {
                  name: o.customerName || 'عميل تجارة مصرية',
                  phone: o.phone || '-',
                  address: o.address || 'العنوان غير متوفر',
                  totalOrders: 0,
                  totalSpent: 0,
                  lastOrderDate: o.date || 'مؤخراً'
                });
              }
              const cust = uniqueCustomersMap.get(phoneKey);
              cust.totalOrders += 1;
              cust.totalSpent += Number(o.amount ?? o.total_amount ?? 0);
              cust.lastOrderDate = o.date || cust.lastOrderDate;
            });
            const uniqueCustomers = Array.from(uniqueCustomersMap.values());

            return (
              <div className="bg-white rounded-3xl border border-gray-200 p-5 shadow-xs space-y-4 min-h-[400px]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-black text-slate-900">{isAr ? 'إدارة العملاء' : 'Customer Management'}</h3>
                    <p className="text-xs text-gray-500">{isAr ? 'سجل بيانات عملائك وتاريخ طلباتهم' : 'Directory of your buyers and order history'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <span className={`material-symbols-outlined absolute ${isAr ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400 text-[18px]`}>search</span>
                      <input 
                        type="text" 
                        placeholder={isAr ? 'ابحث بالاسم أو رقم الهاتف...' : 'Search by name or phone...'} 
                        className={`${isAr ? 'pl-3 pr-9' : 'pr-3 pl-9'} py-1.5 rounded-xl border border-gray-200 bg-gray-50 text-xs text-slate-700 focus:outline-none focus:border-[#d00000] focus:ring-1 focus:ring-[#d00000] transition-all w-64`}
                      />
                    </div>
                  </div>
                </div>
                
                {uniqueCustomers.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                    <span className="material-symbols-outlined text-4xl mb-2">group</span>
                    <p className="text-xs">{isAr ? 'لا يوجد عملاء حتى الآن' : 'No customers yet'}</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className={`w-full ${isAr ? 'text-right' : 'text-left'} text-xs`}>
                      <thead>
                        <tr className="border-b border-gray-100 text-gray-400 text-[11px] font-bold">
                          <th className="pb-2.5">{isAr ? 'اسم العميل' : 'Customer Name'}</th>
                          <th className="pb-2.5">{isAr ? 'رقم الهاتف' : 'Phone'}</th>
                          <th className="pb-2.5">{isAr ? 'إجمالي الطلبات' : 'Total Orders'}</th>
                          <th className="pb-2.5">{isAr ? 'إجمالي المدفوعات' : 'Total Spent'}</th>
                          <th className="pb-2.5">{isAr ? 'آخر طلب' : 'Last Order'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {uniqueCustomers.map((c, i) => (
                          <tr key={i} className="hover:bg-gray-50/80 transition-colors">
                            <td className="py-3">
                              <span className="font-bold text-slate-900 block">{c.name}</span>
                              <span className="text-[10px] text-gray-400">{c.address}</span>
                            </td>
                            <td className="py-3 font-mono text-slate-700" dir="ltr">{c.phone}</td>
                            <td className="py-3 text-slate-700 font-bold">{c.totalOrders} {isAr ? 'طلب' : 'orders'}</td>
                            <td className="py-3 font-bold text-emerald-600">{(Number(c.totalSpent || 0)).toLocaleString()} {isAr ? 'ج.م' : 'EGP'}</td>
                            <td className="py-3 text-gray-500 text-[11px]">{c.lastOrderDate}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })()}

          {activeNav === 'analytics' && (() => {
            const totalRevenue = merchantOrders.reduce((sum, o) => sum + Number(o?.amount ?? o?.total_amount ?? 0), 0);
            const totalOrders = merchantOrders.length;
            const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;
            const conversionRate = totalOrders > 0 ? ((totalOrders / (totalOrders * 35)) * 100).toFixed(1) : 0;

            return (
              <div className="bg-white rounded-3xl border border-gray-200 p-5 shadow-xs space-y-6 min-h-[400px]">
                <div>
                  <h3 className="text-sm font-black text-slate-900">{isAr ? 'التحليلات والأداء' : 'Analytics & Performance'}</h3>
                  <p className="text-xs text-gray-500">{isAr ? 'نظرة شاملة على أداء متجرك خلال الفترة المحددة' : 'Comprehensive overview of your store performance'}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50 shadow-xs">
                    <div className="flex items-center justify-between text-gray-500 mb-2">
                      <span className="text-[11px] font-bold">{isAr ? 'إجمالي المبيعات' : 'Total Revenue'}</span>
                      <span className="material-symbols-outlined text-[16px] text-emerald-500">payments</span>
                    </div>
                    <div className="text-xl font-black text-slate-900">{(Number(totalRevenue || 0)).toLocaleString()} <span className="text-xs font-normal text-gray-500">{isAr ? 'ج.م' : 'EGP'}</span></div>
                    <div className="text-[10px] text-emerald-600 font-bold mt-1 flex items-center gap-0.5">
                      <span className="material-symbols-outlined text-[12px]">trending_up</span>
                      <span>{isAr ? '+15% من الشهر الماضي' : '+15% vs last month'}</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50 shadow-xs">
                    <div className="flex items-center justify-between text-gray-500 mb-2">
                      <span className="text-[11px] font-bold">{isAr ? 'عدد الطلبات' : 'Order Count'}</span>
                      <span className="material-symbols-outlined text-[16px] text-blue-500">local_shipping</span>
                    </div>
                    <div className="text-xl font-black text-slate-900">{totalOrders} <span className="text-xs font-normal text-gray-500">{isAr ? 'طلب' : 'orders'}</span></div>
                    <div className="text-[10px] text-emerald-600 font-bold mt-1 flex items-center gap-0.5">
                      <span className="material-symbols-outlined text-[12px]">trending_up</span>
                      <span>{isAr ? '+8% من الشهر الماضي' : '+8% vs last month'}</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50 shadow-xs">
                    <div className="flex items-center justify-between text-gray-500 mb-2">
                      <span className="text-[11px] font-bold">{isAr ? 'متوسط قيمة الطلب' : 'Average Order Value'}</span>
                      <span className="material-symbols-outlined text-[16px] text-amber-500">receipt_long</span>
                    </div>
                    <div className="text-xl font-black text-slate-900">{(Number(avgOrderValue || 0)).toLocaleString()} <span className="text-xs font-normal text-gray-500">{isAr ? 'ج.م' : 'EGP'}</span></div>
                    <div className="text-[10px] text-gray-400 font-bold mt-1 flex items-center gap-0.5">
                      <span className="material-symbols-outlined text-[12px]">trending_flat</span>
                      <span>{isAr ? 'ثابت نسبياً' : 'Relatively stable'}</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50 shadow-xs">
                    <div className="flex items-center justify-between text-gray-500 mb-2">
                      <span className="text-[11px] font-bold">{isAr ? 'معدل التحويل (Conversion)' : 'Conversion Rate'}</span>
                      <span className="material-symbols-outlined text-[16px] text-purple-500">touch_app</span>
                    </div>
                    <div className="text-xl font-black text-slate-900">{conversionRate}%</div>
                    <div className="text-[10px] text-emerald-600 font-bold mt-1 flex items-center gap-0.5">
                      <span className="material-symbols-outlined text-[12px]">trending_up</span>
                      <span>{isAr ? '+0.2% من الشهر الماضي' : '+0.2% vs last month'}</span>
                    </div>
                  </div>
                </div>

                {/* Simple CSS Chart */}
                <div className="p-5 rounded-2xl border border-gray-100 bg-white shadow-xs">
                  <h4 className="text-xs font-bold text-slate-800 mb-6">{isAr ? 'المبيعات خلال آخر 7 أيام' : 'Sales (Last 7 Days)'}</h4>
                  <div className="h-40 flex items-end justify-between gap-2 px-2">
                    {[35, 60, 45, 80, 55, 90, 70].map((val, i) => (
                      <div key={i} className="flex flex-col items-center flex-1 gap-2 group relative">
                        <div className="absolute -top-8 bg-slate-800 text-white text-[10px] py-0.5 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                          {val * 100} {isAr ? 'ج.م' : 'EGP'}
                        </div>
                        <div className="w-full max-w-[24px] bg-[#d00000]/20 rounded-t-md hover:bg-[#d00000]/40 transition-colors relative">
                          <div className="absolute bottom-0 w-full bg-[#d00000] rounded-t-md" style={{ height: `${val}%` }}></div>
                        </div>
                        <span className="text-[10px] text-gray-400 font-mono">1{i+2}/9</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {activeNav === 'storefront_design' && (
            <div className="space-y-4">
              {/* Studio Subnav Header */}
              <div className="bg-white rounded-2xl border border-gray-200 p-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-slate-950 flex items-center justify-center shadow-sm">
                    <span className="material-symbols-outlined text-[20px]">palette</span>
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                      <span>{isAr ? 'استوديو تخصيص واجهة المتجر' : 'Storefront Theme Studio'}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {isAr ? 'تجربة متقدمة' : 'Pro Studio'}
                      </span>
                    </h3>
                    <p className="text-[11px] text-gray-500">
                      {isAr
                        ? 'صمم متجرك بصرياً، رتب الأقسام، وخصص الألوان والخطوط مع معاينة فورية'
                        : 'Visually design your store, reorder sections, and customize colors & typography live'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* Mode switcher tabs */}
                  <div className="flex items-center bg-gray-100 p-1 rounded-xl text-xs font-bold">
                    <button
                      onClick={() => setDesignMode('visual_studio')}
                      className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                        designMode === 'visual_studio'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-gray-500 hover:text-slate-900'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[15px]">design_services</span>
                      <span>{isAr ? 'محرر الصفحات المرئي' : 'Visual Page Builder'}</span>
                    </button>
                    <button
                      onClick={() => setDesignMode('quick_settings')}
                      className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                        designMode === 'quick_settings'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-gray-500 hover:text-slate-900'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[15px]">tune</span>
                      <span>{isAr ? 'إعدادات الهوية السريعة' : 'Quick Brand Settings'}</span>
                    </button>
                  </div>

                  {/* Fullscreen Button */}
                  {designMode === 'visual_studio' && (
                    <button
                      onClick={() => setIsFullScreenEditor(true)}
                      className="px-3 py-1.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
                      title={isAr ? 'فتح المحرر في وضع ملء الشاشة الكاملة' : 'Open Editor in Fullscreen'}
                    >
                      <span className="material-symbols-outlined text-[16px]">fullscreen</span>
                      <span>{isAr ? 'شاشة كاملة' : 'Fullscreen'}</span>
                    </button>
                  )}

                  {/* Open Live Store Button */}
                  <button
                    onClick={() => {
                      const url = currentMerchant?.slug 
                        ? `/store/${currentMerchant.slug}` 
                        : (currentMerchant?.subdomain ? `https://${currentMerchant.subdomain}` : '/');
                      window.open(url, '_blank', 'noopener,noreferrer');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
                    title={isAr ? 'فتح المتجر الحي في تبويب جديد' : 'Open Live Storefront in New Tab'}
                  >
                    <span className="material-symbols-outlined text-[15px]">open_in_new</span>
                    <span>{isAr ? 'معاينة المتجر الحي' : 'Live Storefront'}</span>
                  </button>
                </div>
              </div>

              {/* Design Content */}
              {designMode === 'visual_studio' ? (
                <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-xs min-h-[700px]">
                  <VisualThemeEditor
                    merchant={currentMerchant}
                    products={merchantProducts}
                    locale={language || 'ar'}
                    onSave={async (savedData) => {
                      await ThemeStoreService.saveMerchantTheme(currentMerchant?.slug || currentMerchant?.id, savedData);
                      if (updateMerchant && currentMerchant?.id) {
                        await updateMerchant(currentMerchant.id, {
                          builderData: savedData,
                          themeConfig: {
                            ...(currentMerchant.themeConfig || {}),
                            accentColor: savedData.theme?.colors?.accent || currentMerchant.themeConfig?.accentColor,
                            themeMode: savedData.theme?.mode || currentMerchant.themeConfig?.themeMode
                          }
                        });
                      }
                    }}
                  />
                </div>
              ) : (
                <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-xs">
                  <StorefrontThemeCustomizer />
                </div>
              )}

              {/* Fullscreen Modal Overlay */}
              {isFullScreenEditor && (
                <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col animate-fade-in">
                  <div className="bg-slate-900 border-b border-slate-800 px-4 py-2 flex items-center justify-between text-white text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="font-bold">
                        {isAr ? 'استوديو الثيمات المباشر' : 'Live Theme Studio'} • {currentMerchant?.name || (isAr ? 'متجري' : 'My Store')}
                      </span>
                    </div>
                    <button
                      onClick={() => setIsFullScreenEditor(false)}
                      className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1 border border-slate-700"
                    >
                      <span className="material-symbols-outlined text-[16px]">fullscreen_exit</span>
                      <span>{isAr ? 'إنهاء ملء الشاشة' : 'Exit Fullscreen'}</span>
                    </button>
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <VisualThemeEditor
                      merchant={currentMerchant}
                      products={merchantProducts}
                      locale={language || 'ar'}
                      onSave={async (savedData) => {
                        await ThemeStoreService.saveMerchantTheme(currentMerchant?.slug || currentMerchant?.id, savedData);
                        if (updateMerchant && currentMerchant?.id) {
                          await updateMerchant(currentMerchant.id, {
                            builderData: savedData,
                            themeConfig: {
                              ...(currentMerchant.themeConfig || {}),
                              accentColor: savedData.theme?.colors?.accent || currentMerchant.themeConfig?.accentColor,
                              themeMode: savedData.theme?.mode || currentMerchant.themeConfig?.themeMode
                            }
                          });
                        }
                      }}
                      onClose={() => setIsFullScreenEditor(false)}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {activeNav === 'settings' && (
            <div className="bg-white rounded-3xl border border-gray-200 p-5 shadow-xs space-y-6 min-h-[400px]">
              {settingsSavedToast && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2 animate-fade-in">
                  <span className="material-symbols-outlined text-[18px]">check_circle</span>
                  <span>{isAr ? 'تم حفظ وتحديث إعدادات المتجر وبيانات الهوية بنجاح! 🚀' : 'Store settings and brand identity updated successfully! 🚀'}</span>
                </div>
              )}

              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <div>
                  <h3 className="text-sm font-black text-slate-900">{isAr ? 'إعدادات المتجر' : 'Store Settings'}</h3>
                  <p className="text-xs text-gray-500">{isAr ? 'إدارة هويتك وطرق الشحن والدفع' : 'Manage brand identity, shipping, and payments'}</p>
                </div>
                <button 
                  onClick={handleSaveStoreSettings}
                  className="px-4 py-2 bg-[#d00000] text-white text-xs font-bold rounded-xl shadow-xs hover:brightness-110 transition-all flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">save</span>
                  <span>{isAr ? 'حفظ التغييرات' : 'Save Changes'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-800">{isAr ? 'البيانات الأساسية' : 'Basic Details'}</h4>
                  
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-gray-600">{isAr ? 'اسم المتجر' : 'Store Name'}</label>
                    <input 
                      type="text" 
                      value={storeNameInput} 
                      onChange={(e) => setStoreNameInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-xs text-slate-700 focus:border-[#d00000] focus:ring-1 focus:ring-[#d00000] outline-none" 
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-gray-600">{isAr ? 'الرابط الفرعي (Subdomain)' : 'Subdomain'}</label>
                    <div className="flex items-center">
                      <input 
                        type="text" 
                        value={storeSubdomainInput} 
                        onChange={(e) => setStoreSubdomainInput(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-r-xl border border-gray-200 bg-gray-50 text-xs text-slate-700 focus:border-[#d00000] focus:ring-1 focus:ring-[#d00000] outline-none text-left" 
                        dir="ltr" 
                      />
                      <span className="px-3 py-2 bg-gray-100 border border-r-0 border-gray-200 rounded-l-xl text-xs text-gray-500 font-mono" dir="ltr">.egyptian-commerce.com</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-gray-600">{isAr ? 'لوجو المتجر' : 'Store Logo'}</label>
                    <div className="flex items-center gap-3 mt-1">
                      <img src={storeLogoInput || currentMerchant?.logo} className="w-12 h-12 rounded-lg border border-gray-200 object-cover" alt="Logo" />
                      <label className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-slate-700 hover:bg-gray-50 cursor-pointer">
                        <span>{isAr ? 'تغيير الصورة' : 'Change Image'}</span>
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const r = new FileReader();
                              r.onload = () => setStoreLogoInput(r.result);
                              r.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-800">{isAr ? 'طرق الدفع والشحن' : 'Payment & Shipping Methods'}</h4>
                  
                  <div className="flex items-center justify-between p-3 rounded-xl border border-gray-100 bg-gray-50">
                    <div>
                      <div className="text-xs font-bold text-slate-800">{isAr ? 'الدفع عند الاستلام (COD)' : 'Cash on Delivery (COD)'}</div>
                      <div className="text-[10px] text-gray-500 mt-0.5">{isAr ? 'السماح للعملاء بالدفع نقداً عند استلام الشحنة' : 'Allow customers to pay cash upon delivery'}</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={isCodEnabled} 
                        onChange={(e) => setIsCodEnabled(e.target.checked)}
                        className="sr-only peer" 
                      />
                      <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl border border-gray-100 bg-gray-50">
                    <div>
                      <div className="text-xs font-bold text-slate-800">{isAr ? 'تفعيل شحن بوسطة (Bosta)' : 'Enable Bosta Express'}</div>
                      <div className="text-[10px] text-gray-500 mt-0.5">{isAr ? 'إنشاء بوالص الشحن تلقائياً عند تأكيد الطلب' : 'Automatically generate AWBs upon order confirmation'}</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={isBostaEnabled} 
                        onChange={(e) => setIsBostaEnabled(e.target.checked)}
                        className="sr-only peer" 
                      />
                      <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#d00000]"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl border border-gray-100 bg-gray-50">
                    <div>
                      <div className="text-xs font-bold text-slate-800">{isAr ? 'تفعيل الدفع الإلكتروني (Paymob)' : 'Enable Online Payments (Paymob)'}</div>
                      <div className="text-[10px] text-gray-500 mt-0.5">{isAr ? 'قبول البطاقات، فوري، والمحافظ الإلكترونية' : 'Accept cards, Fawry, and mobile wallets'}</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={isPaymobEnabled} 
                        onChange={(e) => setIsPaymobEnabled(e.target.checked)}
                        className="sr-only peer" 
                      />
                      <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* Product CRUD Modal */}
      <ProductFormModal
        isOpen={isProductModalOpen}
        onClose={() => { setIsProductModalOpen(false); setProductToEdit(null); }}
        productToEdit={productToEdit}
      />

      {/* Official Tax Invoice & Waybill Modal */}
      <InvoiceModal
        isOpen={!!activeInvoiceOrder}
        onClose={() => setActiveInvoiceOrder(null)}
        order={activeInvoiceOrder}
        merchant={currentMerchant}
      />
    </div>
  );
}
