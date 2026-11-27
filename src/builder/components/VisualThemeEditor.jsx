import React, { useState, useEffect } from 'react';
import {
  Monitor,
  Tablet,
  Smartphone,
  Undo2,
  Redo2,
  Save,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Palette,
  Type,
  Layers,
  Sparkles,
  ExternalLink,
  Check,
  X,
  Sliders,
  Store,
  RotateCcw
} from 'lucide-react';
import PageBuilderRenderer from './PageBuilderRenderer.jsx';
import {
  WIDGET_CATALOG,
  LUXURY_COLOR_PRESETS,
  createDefaultSection,
  createDefaultStoreBuilderData,
  pickLocaleText
} from '../schema/builderSchema.js';

export default function VisualThemeEditor({
  merchant = {},
  products = [],
  locale = 'ar',
  onSave = null,
  onClose = null
}) {
  const [storeData, setStoreData] = useState(() => {
    if (merchant?.builderData?.pages?.home) {
      return merchant.builderData;
    }
    return createDefaultStoreBuilderData(merchant);
  });

  const [activePageSlug] = useState('home');
  const [activeLocale, setActiveLocale] = useState(locale || 'ar');
  useEffect(() => {
    if (locale) setActiveLocale(locale);
  }, [locale]);
  const isAr = activeLocale === 'ar';

  const [viewportMode, setViewportMode] = useState('desktop'); // 'desktop' | 'tablet' | 'mobile'
  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const [inspectorTab, setInspectorTab] = useState('content'); // 'content' | 'style'
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyIdx, setHistoryIdx] = useState(-1);

  const sections = storeData?.pages?.[activePageSlug]?.sections || [];
  const selectedSection = sections.find((s) => s.id === selectedSectionId) || sections[0];

  // Push state to undo history
  const pushHistory = (newData) => {
    setHistory((prev) => [...prev.slice(0, historyIdx + 1), JSON.parse(JSON.stringify(newData))]);
    setHistoryIdx((prev) => prev + 1);
  };

  const handleUpdateSection = (sectionId, updater) => {
    setStoreData((prev) => {
      const page = prev.pages[activePageSlug];
      const nextSections = page.sections.map((sec) => {
        if (sec.id !== sectionId) return sec;
        return typeof updater === 'function' ? updater(sec) : { ...sec, ...updater };
      });
      const nextData = {
        ...prev,
        updatedAt: new Date().toISOString(),
        pages: {
          ...prev.pages,
          [activePageSlug]: {
            ...page,
            sections: nextSections
          }
        }
      };
      pushHistory(nextData);
      return nextData;
    });
  };

  const handleMoveSection = (idx, direction) => {
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= sections.length) return;

    setStoreData((prev) => {
      const page = prev.pages[activePageSlug];
      const nextSections = [...page.sections];
      const temp = nextSections[idx];
      nextSections[idx] = nextSections[targetIdx];
      nextSections[targetIdx] = temp;

      const nextData = {
        ...prev,
        pages: {
          ...prev.pages,
          [activePageSlug]: {
            ...page,
            sections: nextSections
          }
        }
      };
      pushHistory(nextData);
      return nextData;
    });
  };

  const handleToggleVisibility = (sectionId) => {
    handleUpdateSection(sectionId, (sec) => ({ ...sec, visible: !sec.visible }));
  };

  const handleDeleteSection = (sectionId) => {
    if (sections.length <= 1) {
      alert('يجب الإبقاء على قسم واحد على الأقل في المتجر.');
      return;
    }
    setStoreData((prev) => {
      const page = prev.pages[activePageSlug];
      const nextSections = page.sections.filter((s) => s.id !== sectionId);
      const nextData = {
        ...prev,
        pages: {
          ...prev.pages,
          [activePageSlug]: {
            ...page,
            sections: nextSections
          }
        }
      };
      pushHistory(nextData);
      return nextData;
    });
    if (selectedSectionId === sectionId) {
      setSelectedSectionId(null);
    }
  };

  const handleAddSection = (widgetType) => {
    const newSec = createDefaultSection(widgetType, merchant);
    setStoreData((prev) => {
      const page = prev.pages[activePageSlug];
      const nextSections = [...page.sections, newSec];
      const nextData = {
        ...prev,
        pages: {
          ...prev.pages,
          [activePageSlug]: {
            ...page,
            sections: nextSections
          }
        }
      };
      pushHistory(nextData);
      return nextData;
    });
    setSelectedSectionId(newSec.id);
    setIsAddModalOpen(false);
  };

  const handleApplyPreset = (presetName) => {
    const confirmMsg = isAr
      ? `هل تريد استبدال الأقسام الحالية بقالب "${presetName}"؟`
      : `Replace current sections with the "${presetName}" preset?`;
    if (!confirm(confirmMsg)) return;
    const fresh = createDefaultStoreBuilderData(merchant);
    setStoreData(fresh);
    pushHistory(fresh);
    setSelectedSectionId(fresh.pages.home.sections[0]?.id || null);
  };

  const handleSaveAndPublish = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      if (onSave) {
        await onSave(storeData);
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error('Error saving builder layout:', err);
      alert((isAr ? 'حدث خطأ أثناء حفظ الثيم: ' : 'Error saving theme: ') + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-60px)] bg-slate-950 text-slate-100 font-sans overflow-hidden" dir={isAr ? 'rtl' : 'ltr'}>
      {/* ── TOP CONTROL BAR ── */}
      <header className="h-14 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md px-4 flex items-center justify-between gap-4 z-40 shrink-0">
        {/* Left: Store identity & back */}
        <div className="flex items-center gap-3">
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              title={isAr ? 'إغلاق المحرر' : 'Close Editor'}
            >
              <X className="w-5 h-5" />
            </button>
          )}
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h1 className="text-xs sm:text-sm font-bold text-white truncate">
              {merchant.name || 'Store'} • Theme Studio
            </h1>
          </div>
          <span className="hidden md:inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            {merchant.subdomain || `${merchant.slug}.egyptian-commerce.com`}
          </span>
        </div>

        {/* Center: Viewport Switcher & Language Switcher */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-950 border border-slate-800 p-0.5 rounded-xl">
            <button
              onClick={() => setViewportMode('desktop')}
              className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewportMode === 'desktop'
                  ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title={isAr ? 'معاينة شاشة الكمبيوتر (Desktop)' : 'Desktop Preview'}
            >
              <Monitor className="w-4 h-4" />
              <span className="hidden sm:inline">Desktop</span>
            </button>
            <button
              onClick={() => setViewportMode('tablet')}
              className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewportMode === 'tablet'
                  ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title={isAr ? 'معاينة التابلت (Tablet)' : 'Tablet Preview'}
            >
              <Tablet className="w-4 h-4" />
              <span className="hidden sm:inline">Tablet</span>
            </button>
            <button
              onClick={() => setViewportMode('mobile')}
              className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewportMode === 'mobile'
                  ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title={isAr ? 'معاينة الموبايل (Mobile)' : 'Mobile Preview'}
            >
              <Smartphone className="w-4 h-4" />
              <span className="hidden sm:inline">Mobile</span>
            </button>
          </div>

          {/* Content Language Toggle (EN / AR) */}
          <div className="flex items-center bg-slate-950 border border-slate-800 p-0.5 rounded-xl text-[11px] font-bold">
            <button
              onClick={() => setActiveLocale('en')}
              className={`px-2.5 py-1.5 rounded-lg transition-all ${
                activeLocale === 'en' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
              title="Edit & Preview English Content"
            >
              EN
            </button>
            <button
              onClick={() => setActiveLocale('ar')}
              className={`px-2.5 py-1.5 rounded-lg transition-all ${
                activeLocale === 'ar' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
              title="تعديل ومعاينة المحتوى العربي"
            >
              AR
            </button>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleApplyPreset('Atelier Luxury')}
            className="hidden lg:flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors"
            title={isAr ? 'إعادة تعيين القالب الفاخر الافتراضي' : 'Reset to Default Luxury Preset'}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'قالب الأتيليه' : 'Atelier Preset'}</span>
          </button>

          <button
            onClick={handleSaveAndPublish}
            disabled={isSaving}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-emerald-500/25 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            {isSaving ? (
              <>
                <span className="material-symbols-outlined text-sm animate-spin">refresh</span>
                <span>{isAr ? 'جاري الحفظ...' : 'Saving...'}</span>
              </>
            ) : saveSuccess ? (
              <>
                <Check className="w-4 h-4 text-slate-950" />
                <span>{isAr ? 'تم النشر بنجاح!' : 'Published!'}</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4 text-slate-950" />
                <span>{isAr ? 'نشر التغييرات' : 'Publish'}</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* ── WORKSPACE BODY ── */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT DOCK: Sections List & Reordering */}
        <aside className="w-72 sm:w-80 border-r border-slate-800 bg-slate-900/95 flex flex-col shrink-0 overflow-y-auto">
          <div className="p-3.5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <h2 className="text-xs font-bold text-white uppercase tracking-wider">
                {isAr ? `أقسام المتجر (${sections.length})` : `Store Sections (${sections.length})`}
              </h2>
            </div>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="p-1 px-2.5 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/30 text-xs font-bold flex items-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'إضافة' : 'Add'}</span>
            </button>
          </div>

          {/* Section Items */}
          <div className="flex-1 p-2 space-y-1.5 overflow-y-auto">
            {sections.map((sec, idx) => {
              const isSelected = selectedSectionId === sec.id;
              return (
                <div
                  key={sec.id}
                  onClick={() => setSelectedSectionId(sec.id)}
                  className={`group p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-800 border-emerald-500 text-white shadow-md'
                      : 'bg-slate-950/60 border-slate-800/80 text-slate-300 hover:border-slate-700'
                  } ${!sec.visible ? 'opacity-40' : ''}`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                    <span className="font-bold truncate">
                      {pickLocaleText(sec.name, activeLocale, sec.type)}
                    </span>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveSection(idx, 'up');
                      }}
                      disabled={idx === 0}
                      className="p-1 rounded text-slate-400 hover:text-white disabled:opacity-20 transition-colors"
                      title={isAr ? 'تحريك لأعلى' : 'Move Up'}
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveSection(idx, 'down');
                      }}
                      disabled={idx === sections.length - 1}
                      className="p-1 rounded text-slate-400 hover:text-white disabled:opacity-20 transition-colors"
                      title={isAr ? 'تحريك لأسفل' : 'Move Down'}
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleVisibility(sec.id);
                      }}
                      className="p-1 rounded text-slate-400 hover:text-white transition-colors"
                      title={sec.visible ? (isAr ? 'إخفاء القسم' : 'Hide Section') : (isAr ? 'إظهار القسم' : 'Show Section')}
                    >
                      {sec.visible ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <EyeOff className="w-3.5 h-3.5 text-slate-500" />}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSection(sec.id);
                      }}
                      className="p-1 rounded text-slate-400 hover:text-red-400 transition-colors"
                      title={isAr ? 'حذف القسم' : 'Delete Section'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Section Trigger Button */}
          <div className="p-3 border-t border-slate-800">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-colors"
            >
              <Plus className="w-4 h-4 text-emerald-400" />
              <span>{isAr ? 'إضافة قسم جديد لمتجرك' : 'Add New Section'}</span>
            </button>
          </div>
        </aside>

        {/* CENTER STAGE: Live Interactive Preview Canvas */}
        <main className="flex-1 bg-slate-950 overflow-y-auto p-4 sm:p-6 flex items-start justify-center">
          <div
            className={`w-full transition-all duration-300 shadow-2xl rounded-3xl overflow-hidden border border-slate-800 bg-slate-900 ${
              viewportMode === 'mobile'
                ? 'max-w-[390px] min-h-[640px]'
                : viewportMode === 'tablet'
                ? 'max-w-[768px] min-h-[700px]'
                : 'max-w-6xl'
            }`}
          >
            <PageBuilderRenderer
              sections={sections}
              merchant={merchant}
              products={products}
              locale={activeLocale}
              isEditable={true}
              selectedSectionId={selectedSectionId}
              onSelectSection={(id) => setSelectedSectionId(id)}
            />
          </div>
        </main>

        {/* RIGHT DOCK: Section Inspector (Properties Panel) */}
        {selectedSection && (
          <aside className="w-80 sm:w-96 border-l border-slate-800 bg-slate-900/95 flex flex-col shrink-0 overflow-y-auto">
            {/* Inspector Header */}
            <div className="p-3.5 border-b border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider">
                  {isAr ? 'خصائص القسم المحدد' : 'Selected Section'} ({activeLocale.toUpperCase()})
                </span>
                <h3 className="text-xs sm:text-sm font-bold text-white">
                  {pickLocaleText(selectedSection.name, activeLocale, selectedSection.type)}
                </h3>
              </div>
              <button
                onClick={() => setSelectedSectionId(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Inspector Tabs */}
            <div className="flex border-b border-slate-800 text-xs">
              <button
                onClick={() => setInspectorTab('content')}
                className={`flex-1 py-2.5 font-bold flex items-center justify-center gap-1.5 transition-colors ${
                  inspectorTab === 'content'
                    ? 'border-b-2 border-emerald-400 text-emerald-400 bg-slate-800/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Type className="w-3.5 h-3.5" />
                <span>{isAr ? 'المحتوى والنصوص' : 'Content & Text'}</span>
              </button>
              <button
                onClick={() => setInspectorTab('style')}
                className={`flex-1 py-2.5 font-bold flex items-center justify-center gap-1.5 transition-colors ${
                  inspectorTab === 'style'
                    ? 'border-b-2 border-emerald-400 text-emerald-400 bg-slate-800/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>{isAr ? 'الألوان والأناقة' : 'Style & Colors'}</span>
              </button>
            </div>

            {/* Inspector Form Fields */}
            <div className="flex-1 p-4 space-y-4 overflow-y-auto text-xs">
              {inspectorTab === 'content' ? (
                <>
                  {/* HERO SLIDER SETTINGS */}
                  {selectedSection.type === 'hero-slider' && (
                    <div className="space-y-4">
                      <p className="font-bold text-slate-300">{isAr ? 'شرائح الهيرو (Slides):' : 'Hero Slides:'}</p>
                      {(selectedSection.settings?.slides || []).map((slide, sIdx) => (
                        <div key={slide.id || sIdx} className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                          <span className="text-[10px] text-emerald-400 font-bold uppercase">
                            {isAr ? `شريحة #${sIdx + 1}` : `Slide #${sIdx + 1}`}
                          </span>
                          <div>
                            <label className="text-[11px] text-slate-400 block mb-1">
                              {isAr ? 'العنوان الرئيسي:' : 'Headline:'}
                            </label>
                            <input
                              type="text"
                              value={slide.title?.[activeLocale] ?? slide.title?.en ?? slide.title?.ar ?? ''}
                              onChange={(e) => {
                                const newSlides = [...selectedSection.settings.slides];
                                newSlides[sIdx] = {
                                  ...newSlides[sIdx],
                                  title: { ...(newSlides[sIdx].title || {}), [activeLocale]: e.target.value }
                                };
                                handleUpdateSection(selectedSection.id, {
                                  settings: { ...selectedSection.settings, slides: newSlides }
                                });
                              }}
                              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white text-xs focus:border-emerald-500 outline-none"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] text-slate-400 block mb-1">
                              {isAr ? 'الوصف الفرعي:' : 'Subtitle:'}
                            </label>
                            <textarea
                              rows={2}
                              value={slide.subtitle?.[activeLocale] ?? slide.subtitle?.en ?? slide.subtitle?.ar ?? ''}
                              onChange={(e) => {
                                const newSlides = [...selectedSection.settings.slides];
                                newSlides[sIdx] = {
                                  ...newSlides[sIdx],
                                  subtitle: { ...(newSlides[sIdx].subtitle || {}), [activeLocale]: e.target.value }
                                };
                                handleUpdateSection(selectedSection.id, {
                                  settings: { ...selectedSection.settings, slides: newSlides }
                                });
                              }}
                              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white text-xs focus:border-emerald-500 outline-none resize-none"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] text-slate-400 block mb-1">
                              {isAr ? 'رابط صورة الخلفية:' : 'Background Image URL:'}
                            </label>
                            <input
                              type="text"
                              value={slide.imageUrl || ''}
                              onChange={(e) => {
                                const newSlides = [...selectedSection.settings.slides];
                                newSlides[sIdx] = { ...newSlides[sIdx], imageUrl: e.target.value };
                                handleUpdateSection(selectedSection.id, {
                                  settings: { ...selectedSection.settings, slides: newSlides }
                                });
                              }}
                              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white text-xs focus:border-emerald-500 outline-none font-mono"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* PROMO BANNER SETTINGS */}
                  {selectedSection.type === 'promo-banner' && (
                    <div className="space-y-3">
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">
                          {isAr ? 'عنوان العرض:' : 'Offer Headline:'}
                        </label>
                        <input
                          type="text"
                          value={selectedSection.settings?.headline?.[activeLocale] ?? selectedSection.settings?.headline?.en ?? selectedSection.settings?.headline?.ar ?? ''}
                          onChange={(e) => {
                            handleUpdateSection(selectedSection.id, {
                              settings: {
                                ...selectedSection.settings,
                                headline: { ...(selectedSection.settings?.headline || {}), [activeLocale]: e.target.value }
                              }
                            });
                          }}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-xs focus:border-emerald-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">
                          {isAr ? 'تفاصيل العرض والكوبون:' : 'Offer Details & Coupon:'}
                        </label>
                        <textarea
                          rows={2}
                          value={selectedSection.settings?.subheadline?.[activeLocale] ?? selectedSection.settings?.subheadline?.en ?? selectedSection.settings?.subheadline?.ar ?? ''}
                          onChange={(e) => {
                            handleUpdateSection(selectedSection.id, {
                              settings: {
                                ...selectedSection.settings,
                                subheadline: { ...(selectedSection.settings?.subheadline || {}), [activeLocale]: e.target.value }
                              }
                            });
                          }}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-xs focus:border-emerald-500 outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {/* FEATURED PRODUCTS SETTINGS */}
                  {selectedSection.type === 'featured-products' && (
                    <div className="space-y-3">
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">
                          {isAr ? 'عنوان قسم المنتجات:' : 'Products Section Title:'}
                        </label>
                        <input
                          type="text"
                          value={selectedSection.settings?.title?.[activeLocale] ?? selectedSection.settings?.title?.en ?? selectedSection.settings?.title?.ar ?? ''}
                          onChange={(e) => {
                            handleUpdateSection(selectedSection.id, {
                              settings: {
                                ...selectedSection.settings,
                                title: { ...(selectedSection.settings?.title || {}), [activeLocale]: e.target.value }
                              }
                            });
                          }}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-xs focus:border-emerald-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">
                          {isAr ? 'أقصى عدد منتجات للعرض:' : 'Max Products to Display:'}
                        </label>
                        <select
                          value={selectedSection.settings?.maxItems || 6}
                          onChange={(e) => {
                            handleUpdateSection(selectedSection.id, {
                              settings: { ...selectedSection.settings, maxItems: Number(e.target.value) }
                            });
                          }}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-xs focus:border-emerald-500 outline-none"
                        >
                          <option value={3}>{isAr ? '3 منتجات' : '3 products'}</option>
                          <option value={6}>{isAr ? '6 منتجات' : '6 products'}</option>
                          <option value={9}>{isAr ? '9 منتجات' : '9 products'}</option>
                          <option value={12}>{isAr ? '12 منتج' : '12 products'}</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {/* FAQ ACCORDION SETTINGS */}
                  {selectedSection.type === 'faq-accordion' && (
                    <div className="space-y-3">
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">
                          {isAr ? 'عنوان قسم الأسئلة:' : 'FAQ Section Title:'}
                        </label>
                        <input
                          type="text"
                          value={selectedSection.settings?.title?.[activeLocale] ?? selectedSection.settings?.title?.en ?? selectedSection.settings?.title?.ar ?? ''}
                          onChange={(e) => {
                            handleUpdateSection(selectedSection.id, {
                              settings: {
                                ...selectedSection.settings,
                                title: { ...(selectedSection.settings?.title || {}), [activeLocale]: e.target.value }
                              }
                            });
                          }}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-xs focus:border-emerald-500 outline-none"
                        />
                      </div>
                    </div>
                  )}
                </>
              ) : (
                /* STYLE & COLORS TAB */
                <div className="space-y-4">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1.5 font-bold">
                      {isAr ? 'لوحة ألوان فخمة وسريعة:' : 'Luxury Color Presets:'}
                    </label>
                    <div className="grid grid-cols-5 gap-2">
                      {LUXURY_COLOR_PRESETS.map((color) => (
                        <button
                          key={color.hex}
                          type="button"
                          onClick={() => {
                            handleUpdateSection(selectedSection.id, {
                              style: { ...selectedSection.style, primaryBtnBg: color.hex }
                            });
                          }}
                          style={{ backgroundColor: color.hex }}
                          className="w-8 h-8 rounded-lg border border-white/20 hover:scale-110 transition-transform shadow-md"
                          title={color.label}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1 font-bold">
                      {isAr ? 'سمة القسم (Theme Style):' : 'Section Theme Style:'}
                    </label>
                    <select
                      value={selectedSection.style?.theme || 'obsidian'}
                      onChange={(e) => {
                        handleUpdateSection(selectedSection.id, {
                          style: { ...selectedSection.style, theme: e.target.value }
                        });
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-xs focus:border-emerald-500 outline-none"
                    >
                      <option value="obsidian">{isAr ? 'Obsidian Dark (فاخر داكن)' : 'Obsidian Dark'}</option>
                      <option value="emerald">{isAr ? 'Emerald Forest (زمردي ملكي)' : 'Emerald Forest'}</option>
                      <option value="surface">{isAr ? 'Slate Surface (رمادي عصري)' : 'Slate Surface'}</option>
                      <option value="champagne">{isAr ? 'Warm Champagne (فاتح ناعم)' : 'Warm Champagne'}</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* ── ADD SECTION MODAL ── */}
      {isAddModalOpen && (
        <div
          onClick={(e) => e.target === e.currentTarget && setIsAddModalOpen(false)}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
        >
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">
                  {isAr ? 'كتالوج أقسام المتجر (Widgets)' : 'Store Section Catalog (Widgets)'}
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
              {WIDGET_CATALOG.map((widget) => (
                <div
                  key={widget.type}
                  onClick={() => handleAddSection(widget.type)}
                  className="p-4 rounded-2xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-emerald-500/50 transition-all cursor-pointer flex flex-col justify-between group space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-sm text-slate-100 group-hover:text-emerald-400 transition-colors">
                      {pickLocaleText(widget.title, activeLocale)}
                    </h4>
                    {widget.badge && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {widget.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2">
                    {pickLocaleText(widget.description, activeLocale)}
                  </p>
                  <div className="pt-2 flex items-center gap-1 text-xs font-bold text-emerald-400">
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isAr ? 'إدراج في المتجر' : 'Insert into Store'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
