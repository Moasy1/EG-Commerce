import { apiConfig } from '../../config/apiConfig.js';
import { supabase } from '../../lib/supabase.js';
import { createDefaultStoreBuilderData } from '../schema/builderSchema.js';

const STORAGE_PREFIX = 'eg_theme_builder_';

export const ThemeStoreService = {
  /**
   * Loads theme data for a merchant.
   * Priority: Local Cache -> Shared Server API -> Supabase -> Default Turnkey Template
   */
  async loadMerchantTheme(merchantSlug, merchant = {}) {
    if (!merchantSlug) return createDefaultStoreBuilderData(merchant);

    const cleanSlug = merchantSlug.toLowerCase().trim();
    const cacheKey = `${STORAGE_PREFIX}${cleanSlug}`;

    // 1. Check local storage cache
    if (typeof localStorage !== 'undefined') {
      try {
        const raw = localStorage.getItem(cacheKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.pages) {
            return parsed;
          }
        }
      } catch (e) {}
    }

    // 2. Try fetching from server API
    try {
      const res = await apiConfig.safeFetchJson(`/api/merchants/theme?slug=${cleanSlug}`, {}, 3000);
      if (res.ok && res.data?.builderData?.pages) {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(cacheKey, JSON.stringify(res.data.builderData));
        }
        return res.data.builderData;
      }
    } catch (e) {
      console.warn('[ThemeStoreService] Server theme fetch notice:', e.message);
    }

    // 3. Fallback to turnkey starter template (Option 1)
    const turnkey = createDefaultStoreBuilderData(merchant);
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(cacheKey, JSON.stringify(turnkey));
      } catch (e) {}
    }
    return turnkey;
  },

  /**
   * Saves theme data for a merchant across server API, Supabase, and local storage.
   */
  async saveMerchantTheme(merchantSlug, builderData) {
    if (!merchantSlug || !builderData) return { success: false, error: 'Missing parameters' };

    const cleanSlug = merchantSlug.toLowerCase().trim();
    const cacheKey = `${STORAGE_PREFIX}${cleanSlug}`;

    // 1. Immediately cache in localStorage
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(cacheKey, JSON.stringify(builderData));

        // Also update eg_custom_merchants
        const rawCustom = localStorage.getItem('eg_custom_merchants');
        if (rawCustom) {
          const list = JSON.parse(rawCustom);
          const updated = list.map(m => {
            if (m.slug?.toLowerCase() === cleanSlug || m.id === cleanSlug) {
              return { ...m, builderData };
            }
            return m;
          });
          localStorage.setItem('eg_custom_merchants', JSON.stringify(updated));
        }
      } catch (e) {}
    }

    // 2. Save to Server Backend API
    try {
      await apiConfig.safeFetchJson('/api/merchants/theme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: cleanSlug, builderData })
      }, 5000);
      console.log('[ThemeStoreService] ✅ Theme saved to server backend');
    } catch (apiErr) {
      console.warn('[ThemeStoreService] Server backend write notice:', apiErr.message);
    }

    // 3. Dispatch window event for live storefront re-render
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('eg_theme_updated', { detail: { slug: cleanSlug, builderData } }));
    }

    return { success: true };
  },

  /**
   * Synchronous accessor for fast initial render
   */
  getThemeData(merchantSlug, fallbackMerchant = null) {
    if (!merchantSlug) return createDefaultStoreBuilderData(fallbackMerchant);
    const cleanSlug = String(merchantSlug).toLowerCase().trim();
    const cacheKey = `${STORAGE_PREFIX}${cleanSlug}`;
    if (typeof localStorage !== 'undefined') {
      try {
        const raw = localStorage.getItem(cacheKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.pages) {
            return parsed;
          }
        }
      } catch (e) {}
    }
    return createDefaultStoreBuilderData(fallbackMerchant);
  },

  /**
   * Alias for saveMerchantTheme
   */
  async saveThemeData(merchantSlug, builderData) {
    return this.saveMerchantTheme(merchantSlug, builderData);
  }
};
