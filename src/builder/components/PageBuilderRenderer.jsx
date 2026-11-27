import React, { useState, useEffect } from 'react';
import { 
  Award, 
  Layers, 
  Truck, 
  RefreshCcw, 
  ShieldCheck, 
  Sparkles, 
  Gift, 
  Clock, 
  Heart,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ShoppingBag,
  ExternalLink,
  Tag,
  ArrowRight,
  CheckCircle,
  HelpCircle,
  Play,
  Pause
} from 'lucide-react';
import { pickLocaleText } from '../schema/builderSchema.js';

const ICON_MAP = {
  Award,
  Layers,
  Truck,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  Gift,
  Clock,
  Heart
};

/**
 * Hero Slider Section Component
 */
function HeroSliderSection({ section, merchant, locale, isEditable, onSelect }) {
  const settings = section.settings || {};
  const slides = settings.slides || [];
  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    if (!settings.autoplay || slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % slides.length);
    }, settings.intervalMs || 5000);
    return () => clearInterval(timer);
  }, [settings.autoplay, settings.intervalMs, slides.length]);

  if (slides.length === 0) return null;
  const slide = slides[currentIdx] || slides[0];

  return (
    <div className="relative w-full overflow-hidden bg-slate-950 text-white min-h-[440px] sm:min-h-[520px] flex items-center">
      {/* Background Image with Dark & Emerald Vignette */}
      <div className="absolute inset-0 z-0">
        <img
          src={slide.imageUrl || merchant?.banner || '/images/products/the_sharp_v_yellow_1.webp'}
          alt={pickLocaleText(slide.title, locale)}
          className="w-full h-full object-cover opacity-45 scale-105 transition-transform duration-1000 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
        <div className="absolute inset-0 bg-radial-at-c from-transparent via-slate-950/40 to-slate-950" />
      </div>

      {/* Slide Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 w-full">
        <div className="max-w-2xl space-y-4 animate-fade-in" key={slide.id || currentIdx}>
          {slide.badge && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold tracking-wider uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>{pickLocaleText(slide.badge, locale)}</span>
            </div>
          )}

          <h2 className="text-3xl sm:text-5xl font-black text-white leading-tight tracking-tight drop-shadow-md">
            {pickLocaleText(slide.title, locale)}
          </h2>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
            {pickLocaleText(slide.subtitle, locale)}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-4">
            {slide.primaryCtaText && (
              <a
                href={slide.primaryCtaHref || '#products'}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-xs sm:text-sm shadow-xl shadow-emerald-500/25 transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>{pickLocaleText(slide.primaryCtaText, locale)}</span>
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </a>
            )}

            {slide.secondaryCtaText && (
              <a
                href={slide.secondaryCtaHref || '#'}
                target={slide.secondaryCtaHref?.startsWith('http') ? '_blank' : '_self'}
                rel="noopener noreferrer"
                className="px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs sm:text-sm backdrop-blur-md border border-white/20 transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>{pickLocaleText(slide.secondaryCtaText, locale)}</span>
                <span className="material-symbols-outlined text-sm">open_in_new</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Slider Controls */}
      {slides.length > 1 && (
        <>
          <button
            onClick={() => setCurrentIdx((prev) => (prev - 1 + slides.length) % slides.length)}
            aria-label="Previous Slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center backdrop-blur-sm border border-white/10 z-20 transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => setCurrentIdx((prev) => (prev + 1) % slides.length)}
            aria-label="Next Slide"
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center backdrop-blur-sm border border-white/10 z-20 transition-all"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20">
            {slides.map((s, idx) => (
              <button
                key={s.id || idx}
                onClick={() => setCurrentIdx(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === currentIdx ? 'w-6 bg-emerald-400' : 'w-2 bg-white/30'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Trust Marquee Section Component
 */
function TrustMarqueeSection({ section, locale }) {
  const settings = section.settings || {};
  const badges = settings.badges || [];

  return (
    <div className="w-full bg-slate-900 border-y border-slate-800 text-slate-200 py-3.5 px-4 overflow-hidden">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-around gap-4 sm:gap-6 text-xs">
        {badges.map((b) => {
          const IconComponent = ICON_MAP[b.icon] || ShieldCheck;
          return (
            <div key={b.id} className="flex items-center gap-2.5 shrink-0">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
                <IconComponent className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-slate-100 text-[11px] sm:text-xs">
                  {pickLocaleText(b.title, locale)}
                </p>
                <p className="text-[10px] text-slate-400">
                  {pickLocaleText(b.desc, locale)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Collections Bento Grid Component
 */
function CollectionsBentoSection({ section, locale }) {
  const isAr = locale === 'ar';
  const settings = section.settings || {};
  const items = settings.items || [];

  return (
    <div className="w-full py-12 px-4 sm:px-6 bg-slate-950 text-white">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {pickLocaleText(settings.title, locale, isAr ? 'استكشف التشكيلات' : 'Explore Collections')}
          </h3>
          <p className="text-xs sm:text-sm text-slate-400">
            {pickLocaleText(settings.subtitle, locale, isAr ? 'تصاميم مختارة بعناية' : 'Curated Designs')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {items.map((it) => (
            <div
              key={it.id}
              className={`relative rounded-3xl overflow-hidden group min-h-[220px] sm:min-h-[260px] border border-slate-800 bg-slate-900 ${
                it.colSpan === 2 ? 'sm:col-span-2' : 'sm:col-span-1'
              }`}
            >
              <img
                src={it.imageUrl}
                alt={pickLocaleText(it.title, locale)}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
              <div className="absolute bottom-5 inset-x-5 flex items-end justify-between z-10">
                <div>
                  {it.badgeText && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-slate-950 uppercase mb-1.5 inline-block">
                      {pickLocaleText(it.badgeText, locale)}
                    </span>
                  )}
                  <h4 className="text-lg font-bold text-white leading-snug">
                    {pickLocaleText(it.title, locale)}
                  </h4>
                </div>
                <a
                  href={it.href || '#products'}
                  className="w-9 h-9 rounded-full bg-white/20 hover:bg-emerald-500 hover:text-slate-950 text-white flex items-center justify-center backdrop-blur-md transition-all shadow-md shrink-0"
                >
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Featured Products Section Component
 */
function FeaturedProductsSection({ section, products, merchant, locale, onProductClick, onAddToCart }) {
  const isAr = locale === 'ar';
  const settings = section.settings || {};
  const maxItems = Number(settings.maxItems) || 6;
  const storeProds = (products || []).slice(0, maxItems);

  return (
    <div id="products" className="w-full py-12 px-4 sm:px-6 bg-slate-900 text-white">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-100">
              {pickLocaleText(settings.title, locale, isAr ? 'المنتجات المميزة' : 'Featured Products')}
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {pickLocaleText(settings.subtitle, locale, isAr ? 'تشكيلة حصرية من المتجر الرسمي' : 'Exclusive collection from the official store')}
            </p>
          </div>
          <span className="text-xs text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full self-start sm:self-auto">
            {storeProds.length} {isAr ? 'منتجات متاحة' : 'products available'}
          </span>
        </div>

        {storeProds.length === 0 ? (
          <div className="py-12 text-center text-slate-500 bg-slate-950 rounded-3xl border border-slate-800 p-8">
            <ShoppingBag className="w-10 h-10 mx-auto text-slate-600 mb-2" />
            <p className="text-sm font-bold">
              {isAr ? 'جاري تحميل المنتجات أو الكتالوج قيد التحديث...' : 'Loading products or catalog is being updated...'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
            {storeProds.map((prod) => (
              <div
                key={prod.id}
                className="bg-slate-950 rounded-2xl sm:rounded-3xl border border-slate-800/80 overflow-hidden group hover:border-emerald-500/40 transition-all shadow-lg flex flex-col justify-between"
              >
                <div 
                  className="relative aspect-square overflow-hidden bg-slate-900 cursor-pointer"
                  onClick={() => onProductClick && onProductClick(prod)}
                >
                  <img
                    src={prod.image || prod.images?.[0] || '/images/products/the_sharp_v_yellow_1.webp'}
                    alt={prod.title || prod.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {prod.originalPrice > prod.price && (
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white">
                      {isAr ? 'خصم' : 'Save'} {Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100)}%
                    </span>
                  )}
                  <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-black/60 backdrop-blur-md text-emerald-300 border border-white/10">
                    {isAr ? 'بوسطة ٢٤-٤٨ س' : 'Bosta 24-48h'}
                  </span>
                </div>

                <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h4 
                      onClick={() => onProductClick && onProductClick(prod)}
                      className="font-bold text-xs sm:text-sm text-slate-100 line-clamp-2 hover:text-emerald-400 cursor-pointer transition-colors"
                    >
                      {locale === 'en' ? (prod.title || prod.name) : (prod.titleAr || prod.title || prod.name)}
                    </h4>
                    <p className="text-[11px] text-slate-400 line-clamp-1 mt-1">
                      {prod.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/60">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-base sm:text-lg font-black text-emerald-400">
                          {prod.price || prod.sale_price || prod.base_price} {isAr ? 'ج.م' : 'EGP'}
                        </span>
                        {prod.originalPrice > prod.price && (
                          <span className="text-[11px] text-slate-500 line-through">
                            {prod.originalPrice} {isAr ? 'ج.م' : 'EGP'}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onAddToCart && onAddToCart(prod)}
                      className="p-2 sm:px-3 sm:py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shrink-0 cursor-pointer"
                      title={isAr ? 'إضافة للسلة' : 'Add to Cart'}
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span className="hidden sm:inline">{isAr ? 'أضف للسلة' : 'Add to Cart'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Promo Banner Section Component
 */
function PromoBannerSection({ section, locale }) {
  const settings = section.settings || {};

  return (
    <div id="promo" className="w-full bg-gradient-to-r from-emerald-950 via-slate-950 to-teal-950 py-10 px-4 sm:px-6 border-y border-emerald-900/40 text-white">
      <div className="max-w-4xl mx-auto text-center space-y-3">
        {settings.badge && (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider inline-block">
            {pickLocaleText(settings.badge, locale)}
          </span>
        )}
        <h3 className="text-2xl sm:text-4xl font-black text-white leading-tight">
          {pickLocaleText(settings.headline, locale)}
        </h3>
        <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
          {pickLocaleText(settings.subheadline, locale)}
        </p>
        {settings.ctaText && (
          <div className="pt-2">
            <a
              href={settings.ctaHref || '#products'}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm transition-all shadow-lg shadow-emerald-500/25 cursor-pointer"
            >
              <span>{pickLocaleText(settings.ctaText, locale)}</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * FAQ Accordion Section Component
 */
function FaqAccordionSection({ section, locale }) {
  const settings = section.settings || {};
  const items = settings.items || [];
  const [openIds, setOpenIds] = useState(['faq1']);

  const toggle = (id) => {
    setOpenIds((prev) => 
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  return (
    <div className="w-full py-12 px-4 sm:px-6 bg-slate-950 text-white">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {pickLocaleText(settings.title, locale, locale === 'ar' ? 'الأسئلة الشائعة' : 'Frequently Asked Questions')}
          </h3>
          <p className="text-xs sm:text-sm text-slate-400">
            {pickLocaleText(settings.subtitle, locale)}
          </p>
        </div>

        <div className="space-y-3">
          {items.map((item) => {
            const isOpen = openIds.includes(item.id);
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggle(item.id)}
                  className="w-full p-4 sm:p-5 text-start flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-slate-200 hover:text-emerald-400"
                >
                  <span>{pickLocaleText(item.question, locale)}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-emerald-400' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/60 pt-3">
                    {pickLocaleText(item.answer, locale)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * Master Page Builder Renderer Component
 * Renders any saved dynamic section sequence with interactive editing support.
 */
export default function PageBuilderRenderer({
  sections = [],
  merchant = {},
  products = [],
  locale = 'ar',
  isEditable = false,
  selectedSectionId = null,
  onSelectSection = null,
  onProductClick = null,
  onAddToCart = null
}) {
  if (!sections || sections.length === 0) {
    return null;
  }

  return (
    <div className="w-full flex flex-col font-sans" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      {sections.map((section) => {
        if (!section.visible && !isEditable) return null;

        const isSelected = isEditable && selectedSectionId === section.id;

        return (
          <div
            key={section.id}
            onClick={() => isEditable && onSelectSection && onSelectSection(section.id)}
            className={`relative transition-all ${
              isEditable
                ? `cursor-pointer hover:ring-2 hover:ring-emerald-500/60 ${
                    isSelected ? 'ring-4 ring-emerald-500 shadow-2xl z-20' : ''
                  }`
                : ''
            } ${!section.visible ? 'opacity-40 grayscale' : ''}`}
          >
            {/* Editor Label Badge */}
            {isEditable && (
              <div className="absolute top-2 left-2 z-30 pointer-events-none flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900/90 text-emerald-300 text-[10px] font-mono font-bold border border-emerald-500/40 backdrop-blur-md shadow-md">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>{pickLocaleText(section.name, locale, section.type)}</span>
                {!section.visible && <span className="text-amber-400">{locale === 'ar' ? '(مخفي)' : '(Hidden)'}</span>}
              </div>
            )}

            {/* Dynamic Section Component Dispatch */}
            {section.type === 'hero-slider' && (
              <HeroSliderSection section={section} merchant={merchant} locale={locale} />
            )}

            {section.type === 'trust-marquee' && (
              <TrustMarqueeSection section={section} locale={locale} />
            )}

            {section.type === 'collections-bento' && (
              <CollectionsBentoSection section={section} locale={locale} />
            )}

            {section.type === 'featured-products' && (
              <FeaturedProductsSection
                section={section}
                products={products}
                merchant={merchant}
                locale={locale}
                onProductClick={onProductClick}
                onAddToCart={onAddToCart}
              />
            )}

            {section.type === 'promo-banner' && (
              <PromoBannerSection section={section} locale={locale} />
            )}

            {section.type === 'faq-accordion' && (
              <FaqAccordionSection section={section} locale={locale} />
            )}
          </div>
        );
      })}
    </div>
  );
}
