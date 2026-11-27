import { supabase } from '../lib/supabase.js';
import { apiConfig } from '../config/apiConfig.js';

export function generateStoreSlug(name, email, id) {
  const latin = (name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (latin && latin.length >= 2) return latin;
  const emailPrefix = (email || '')
    .split('@')[0]
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (emailPrefix && emailPrefix.length >= 2) return `${emailPrefix}-boutique`;
  const cleanId = String(id || Date.now()).replace(/[^a-z0-9]/gi, '').slice(-6).toLowerCase();
  return `boutique-${cleanId || 'store'}`;
}

export const DEMO_USERS = {
  // Real Client Merchants
  merchant_onefourone: {
    id: '14100000-0000-4000-8000-000000000001',
    email: 'onefourone@egyptian-commerce.com',
    name: 'One Four One • ون فور ون',
    role: 'merchant',
    avatar_url: '/images/brands/onefourone_logo.jpg',
    merchant_id: '14100000-0000-4000-8000-000000000001',
    slug: 'onefourone',
    reward_points_balance: 1500,
    password: 'adminpassword'
  },
  merchant_4u_store: {
    id: '40000000-0000-4000-8000-000000000002',
    email: '4u@egyptian-commerce.com',
    name: '4U Store • فور يو',
    role: 'merchant',
    avatar_url: '/images/brands/4u_store_logo.webp',
    merchant_id: '40000000-0000-4000-8000-000000000002',
    slug: '4u-store',
    reward_points_balance: 1500,
    password: 'adminpassword'
  },
  merchant_drip_fit: {
    id: '171842bd-daed-40ef-853f-917eab2ed437',
    email: 'dripfit@egyptian-commerce.com',
    name: 'Drip Fit • دريب فيت',
    role: 'merchant',
    avatar_url: '/images/brands/dripfit_logo.png',
    merchant_id: '171842bd-daed-40ef-853f-917eab2ed437',
    slug: 'drip-fit',
    reward_points_balance: 1500,
    password: 'adminpassword'
  },
  merchant_dripfit: {
    id: '171842bd-daed-40ef-853f-917eab2ed437',
    email: 'dripfit@egyptian-commerce.com',
    name: 'Drip Fit • دريب فيت',
    role: 'merchant',
    avatar_url: '/images/brands/dripfit_logo.png',
    merchant_id: '171842bd-daed-40ef-853f-917eab2ed437',
    slug: 'drip-fit',
    reward_points_balance: 1500,
    password: 'adminpassword'
  },
  merchant_snugs: {
    id: '50000000-0000-4000-8000-000000000004',
    email: 'snugs@egyptian-commerce.com',
    name: 'Snugs • سناجز',
    role: 'merchant',
    avatar_url: '/images/brands/snugs_logo.jpg',
    merchant_id: '50000000-0000-4000-8000-000000000004',
    slug: 'snugs',
    reward_points_balance: 1500,
    password: 'adminpassword'
  },
  merchant_rakan_fragrances: {
    id: '60000000-0000-4000-8000-000000000005',
    email: 'rakan@egyptian-commerce.com',
    name: 'Rakan Fragrances • رَكان للعطور',
    role: 'merchant',
    avatar_url: '/images/brands/rakan_fragrances_logo.jpg',
    merchant_id: '60000000-0000-4000-8000-000000000005',
    slug: 'rakan-fragrances',
    reward_points_balance: 1500,
    password: 'adminpassword'
  },
  merchant_vermelle: {
    id: '70000000-0000-4000-8000-000000000006',
    email: 'vermelle@egyptian-commerce.com',
    name: 'Vermelle • فيرميل',
    role: 'merchant',
    avatar_url: '/images/brands/vermelle_logo.jpg',
    merchant_id: '70000000-0000-4000-8000-000000000006',
    slug: 'vermelle',
    reward_points_balance: 1500,
    password: 'adminpassword'
  },
  merchant_liminal: {
    id: '80000000-0000-4000-8000-000000000007',
    email: 'liminal@egyptian-commerce.com',
    name: 'liminal • ليمينال',
    role: 'merchant',
    avatar_url: '/images/brands/liminal_logo.jpg',
    merchant_id: '80000000-0000-4000-8000-000000000007',
    slug: 'liminal',
    reward_points_balance: 1500,
    password: 'adminpassword'
  },
  merchant_jk_perfumes: {
    id: '90000000-0000-4000-8000-000000000008',
    email: 'jkperfumes@egyptian-commerce.com',
    name: 'JK Perfumes • جي كي للعطور',
    role: 'merchant',
    avatar_url: '/images/brands/jk_perfumes_logo.jpg',
    merchant_id: '90000000-0000-4000-8000-000000000008',
    slug: 'jk-perfumes',
    reward_points_balance: 1500,
    password: 'adminpassword'
  },
  merchant_el_shaboury: {
    id: 'cb97e89b-06f4-43b2-bf3c-a36c06f05f00',
    email: 'elshaboury@egyptian-commerce.com',
    name: 'El Shaboury Watches • ساعات الشابوري',
    role: 'merchant',
    avatar_url: '/images/brands/dripfit_logo.png',
    merchant_id: 'cb97e89b-06f4-43b2-bf3c-a36c06f05f00',
    slug: 'el-shaboury-watches',
    reward_points_balance: 1500,
    password: 'adminpassword'
  },
  merchant_eva_cosmetics: {
    id: '4d4d7f54-db60-4715-9d43-bd80f6c4f6db',
    email: 'evacosmetics@egyptian-commerce.com',
    name: 'Eva Cosmetics • إيفا لمستحضرات التجميل',
    role: 'merchant',
    avatar_url: '/images/brands/dripfit_logo.png',
    merchant_id: '4d4d7f54-db60-4715-9d43-bd80f6c4f6db',
    slug: 'eva-cosmetics',
    reward_points_balance: 1500,
    password: 'adminpassword'
  },
  merchant: {
    id: '171842bd-daed-40ef-853f-917eab2ed437',
    email: 'dripfit@egyptian-commerce.com',
    name: 'Drip Fit • دريب فيت',
    role: 'merchant',
    avatar_url: '/images/brands/dripfit_logo.png',
    merchant_id: '171842bd-daed-40ef-853f-917eab2ed437',
    slug: 'drip-fit',
    reward_points_balance: 1500,
    password: 'adminpassword'
  },
  // Creators
  creator: {
    id: 'c0000000-0000-0000-0000-000000000001',
    email: 'yasmin@eg-commerce.com',
    name: 'ياسمين السيد • Yasmin Sayed',
    role: 'creator',
    avatar_url: '/images/reels/reel_2.jpg',
    creator_id: 'ce000000-0000-0000-0000-000000000001',
    handle: '@yasmin_style',
    total_earnings: 8450,
    reward_points_balance: 890
  },
  creator_yasmin: {
    id: 'c0000000-0000-0000-0000-000000000001',
    email: 'yasmin@eg-commerce.com',
    name: 'ياسمين السيد • Yasmin Sayed',
    role: 'creator',
    avatar_url: '/images/reels/reel_2.jpg',
    creator_id: 'ce000000-0000-0000-0000-000000000001',
    handle: '@yasmin_style',
    total_earnings: 8450,
    reward_points_balance: 890
  },
  creator_cairochic: {
    id: 'c0000000-0000-0000-0000-000000000002',
    email: 'cairochic@eg-commerce.com',
    name: 'سارة المهدي (كايرو شيك) • Cairo Chic',
    role: 'creator',
    avatar_url: '/images/reels/fashion_citrine_blazer_thumb.jpg',
    creator_id: 'ce000000-0000-0000-0000-000000000002',
    handle: '@cairo_chic',
    total_earnings: 12300,
    reward_points_balance: 1250
  },
  creator_salma: {
    id: 'c0000000-0000-0000-0000-000000000003',
    email: 'salma@eg-commerce.com',
    name: 'سلمى ستايلز • Salma Styles',
    role: 'creator',
    avatar_url: '/images/reels/fashion_oversized_shirt_thumb.jpg',
    creator_id: 'ce000000-0000-0000-0000-000000000003',
    handle: '@salma.styles',
    total_earnings: 5120,
    reward_points_balance: 670
  },

  // Buyers
  buyer: {
    id: 'b0000000-0000-0000-0000-000000000001',
    email: 'mariam@eg-commerce.com',
    name: 'مريم الشافعي • Mariam El-Shafei',
    role: 'buyer',
    avatar_url: '/images/reels/reel_1.jpg',
    reward_points_balance: 450
  },
  buyer_mariam: {
    id: 'b0000000-0000-0000-0000-000000000001',
    email: 'mariam@eg-commerce.com',
    name: 'مريم الشافعي • Mariam El-Shafei',
    role: 'buyer',
    avatar_url: '/images/reels/reel_1.jpg',
    reward_points_balance: 450
  },
  buyer_nourhan: {
    id: 'b0000000-0000-0000-0000-000000000002',
    email: 'nourhan@eg-commerce.com',
    name: 'نورهان كريم • Nourhan Karim',
    role: 'buyer',
    avatar_url: '/images/reels/reel_2.jpg',
    reward_points_balance: 310
  },

  // Admin
  admin: {
    id: 'a0000000-0000-0000-0000-000000000001',
    email: 'admin@eg-commerce.com',
    name: 'Egyptian Commerce SuperAdmin',
    role: 'admin',
    avatar_url: '/images/brands/dripfit_logo.png',
    reward_points_balance: 10000
  }
};

export const DEFAULT_CREATORS = [
  { id: 'c-1', handle: '@cairo_chic', name: 'Cairo Chic (Sara)', avatar: '/images/reels/fashion_citrine_blazer_thumb.jpg', role: 'creator', verified: true, slug: 'cairo_chic', bio: 'Stylist & Blazer UGC Lookbooks | Cairo, Egypt', followersCount: '48.2K', followingCount: '142' },
  { id: 'c-2', handle: '@salma.styles', name: 'Salma Styles', avatar: '/images/reels/fashion_oversized_shirt_thumb.jpg', role: 'creator', verified: true, slug: 'salma.styles', bio: 'Streetwear, linen & oversized styling | Alexandria, Egypt', followersCount: '32.1K', followingCount: '98' },
  { id: 'c-3', handle: '@yasmin_style', name: 'Yasmin Sayed', avatar: '/images/reels/reel_2.jpg', role: 'creator', verified: true, slug: 'yasmin_style', bio: 'Drip Fit brand ambassador & modest fashion | Cairo, Egypt', followersCount: '64.5K', followingCount: '210' },
  { id: 'c-4', handle: '@zeina_ootd', name: 'Zeina OOTD', avatar: '/images/reels/fashion_oneshoulder_top_thumb.jpg', role: 'creator', verified: true, slug: 'zeina_ootd', bio: 'Daily OOTD, luxury accessories & summer looks', followersCount: '27.8K', followingCount: '85' },
  { id: 'c-5', handle: '@karim.editorial', name: 'Karim Editorial', avatar: '/images/reels/fashion_vintage_watch_thumb.jpg', role: 'creator', verified: true, slug: 'karim.editorial', bio: 'Menswear, horology & bespoke artisan crafts', followersCount: '19.4K', followingCount: '62' },
  { id: 'c-6', handle: '@maya_accessories', name: 'Maya Accessories', avatar: '/images/reels/fashion_shoulder_bags_thumb.jpg', role: 'creator', verified: true, slug: 'maya_accessories', bio: 'Handcrafted Egyptian leather bags & jewelry', followersCount: '22.0K', followingCount: '115' },
];

const DEMO_STORAGE_KEY = 'eg_active_session';
const REGISTERED_ACCOUNTS_KEY = 'eg_registered_users_registry';

function getRegisteredAccounts() {
  try {
    const raw = localStorage.getItem(REGISTERED_ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function saveRegisteredAccount(email, userRecord) {
  try {
    const accounts = getRegisteredAccounts();
    accounts[email.toLowerCase().trim()] = userRecord;
    localStorage.setItem(REGISTERED_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch (e) {}
}

export const AuthService = {
  getRegisteredAccounts,

  updateUserPassword(email, newPassword) {
    try {
      const cleanEmail = (email || '').toLowerCase().trim();
      if (!cleanEmail) return false;
      const accounts = getRegisteredAccounts();
      if (accounts[cleanEmail]) {
        accounts[cleanEmail].password = newPassword;
        accounts[cleanEmail].updated_at = new Date().toISOString();
        localStorage.setItem(REGISTERED_ACCOUNTS_KEY, JSON.stringify(accounts));
      } else {
        accounts[cleanEmail] = {
          email: cleanEmail,
          password: newPassword,
          name: cleanEmail.split('@')[0],
          role: 'buyer',
          updated_at: new Date().toISOString()
        };
        localStorage.setItem(REGISTERED_ACCOUNTS_KEY, JSON.stringify(accounts));
      }

      // If active session belongs to this user, update active session password as well
      const stored = localStorage.getItem(DEMO_STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed && parsed.email && parsed.email.toLowerCase().trim() === cleanEmail) {
            parsed.password = newPassword;
            localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(parsed));
          }
        } catch (e) {}
      }
      return true;
    } catch (e) {
      console.warn('AuthService.updateUserPassword error:', e);
      return false;
    }
  },

  async getCurrentUser() {
    try {
      // 1. Check local active demo session first
      const stored = localStorage.getItem(DEMO_STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed && parsed.id) {
            // Verify if registered accounts registry has proper role
            if (parsed.email) {
              const registered = getRegisteredAccounts()[parsed.email.toLowerCase().trim()];
              if (registered && registered.role && parsed.role !== registered.role) {
                const synchronized = { ...parsed, ...registered };
                localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(synchronized));
                return synchronized;
              }
            }
            return parsed;
          }
        } catch (e) {
          localStorage.removeItem(DEMO_STORAGE_KEY);
        }
      }

      // 2. Otherwise check Supabase live auth
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error || !user) return null;
      
      // Fetch user profile securely
      let profile = null;
      try {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        profile = data;
      } catch (err) {
        console.warn('Could not fetch profile:', err);
      }
        
      // Default to profile role, then metadata role, then registered accounts registry, fallback to 'buyer'
      const cachedReg = getRegisteredAccounts()[user.email?.toLowerCase().trim()];
      let merchant_id = profile?.merchant_id || user.user_metadata?.merchant_id || cachedReg?.merchant_id || null;
      if (!merchant_id && role === 'merchant') {
        try {
          const { data: userMerchant } = await supabase.from('merchants').select('id').eq('user_id', user.id).maybeSingle();
          merchant_id = userMerchant?.id || `m-${user.id}`;
        } catch {
          merchant_id = `m-${user.id}`;
        }
      }
      const creator_id = profile?.creator_id || user.user_metadata?.creator_id || cachedReg?.creator_id || (role === 'creator' ? `cr-${user.id}` : null);
        
      const authenticatedUser = { 
        ...user, 
        name, 
        role, 
        merchant_id,
        creator_id,
        is_merchant: role === 'merchant',
        is_creator: role === 'creator',
        profile: { ...profile, role, name, merchant_id, creator_id } 
      };

      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(authenticatedUser));
      return authenticatedUser;
    } catch (e) {
      return null;
    }
  },

  async signInWithEmail(email, password) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPassword = (password || '').trim();

    if (!cleanEmail) {
      throw new Error('يرجى إدخال البريد الإلكتروني.');
    }
    if (!cleanPassword || cleanPassword.length < 6) {
      throw new Error('يرجى إدخال كلمة مرور صحيحة (6 أحرف على الأقل).');
    }

    // 1. Check local persistent registered accounts registry first (instant login)
    const registeredAccount = getRegisteredAccounts()[cleanEmail];
    if (registeredAccount) {
      if (!registeredAccount.password || registeredAccount.password !== cleanPassword) {
        throw new Error('كلمة المرور غير صحيحة. يرجى التأكد من كلمة المرور المدخلة.');
      }
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(registeredAccount));
      return { user: registeredAccount, session: { access_token: 'reg-token' } };
    }

    // 2. Match demo accounts (instant demo login)
    for (const [key, demo] of Object.entries(DEMO_USERS)) {
      const demoPrefix = demo.email.split('@')[0];
      const legacyEmail = `${demoPrefix}@eg-commerce.com`;
      const inputPrefix = cleanEmail.split('@')[0];

      if (cleanEmail === demo.email || cleanEmail === legacyEmail || inputPrefix === demoPrefix) {
        if (!demo.password || demo.password !== cleanPassword) {
          throw new Error('كلمة المرور غير صحيحة. يرجى التأكد من كلمة المرور المدخلة.');
        }
        const sessionUser = {
          ...demo,
          user_metadata: { name: demo.name, role: demo.role, merchant_id: demo.merchant_id }
        };
        localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(sessionUser));
        return { user: sessionUser, session: { access_token: 'demo-token' } };
      }
    }

    // 3. Check shared server backend for multi-device login (safe with 2000ms timeout)
    try {
      const serverLoginRes = await apiConfig.safeFetchJson('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password })
      }, 2000);

      if (serverLoginRes.ok && serverLoginRes.data?.user) {
        const serverUser = serverLoginRes.data.user;
        saveRegisteredAccount(cleanEmail, serverUser);
        localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(serverUser));
        console.log('[AuthService] Successfully logged in from shared server registry:', cleanEmail);
        return { user: serverUser, session: { access_token: serverLoginRes.data.token || 'server-session' } };
      } else if (serverLoginRes.status === 401) {
        throw new Error('كلمة المرور غير صحيحة. يرجى التأكد من كلمة المرور المدخلة.');
      }
    } catch (netErr) {
      if (netErr.message && netErr.message.includes('كلمة المرور غير صحيحة')) {
        throw netErr;
      }
      console.warn('[AuthService] Server login lookup notice:', netErr.message);
    }

    // 4. Try Supabase live auth
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password
      });

      if (!error && data?.user) {
        let profile = null;
        try {
          const { data: pData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();
          profile = pData;
        } catch (pErr) {}

        const role = profile?.role || data.user.user_metadata?.role || 'buyer';
        const name = profile?.name || data.user.user_metadata?.name || cleanEmail.split('@')[0];
        
        let merchantRecord = null;
        if (role === 'merchant') {
          try {
            const { data: mData } = await supabase
              .from('merchants')
              .select('*')
              .eq('user_id', data.user.id)
              .maybeSingle();
            if (mData) merchantRecord = mData;
          } catch (e) {}
        }

        const merchant_id = merchantRecord?.id || 
          profile?.merchant_id || 
          data.user.user_metadata?.merchant_id || 
          (role === 'merchant' ? `m-${data.user.id}` : null);
        const creator_id = profile?.creator_id || data.user.user_metadata?.creator_id || (role === 'creator' ? `cr-${data.user.id}` : null);
        const store_slug = merchantRecord?.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

        const authenticatedUser = {
          ...data.user,
          name,
          role,
          merchant_id,
          creator_id,
          store_slug: store_slug || merchantRecord?.slug || (role === 'merchant' ? name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : null),
          slug: store_slug || merchantRecord?.slug || (role === 'merchant' ? name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : null),
          store_name: merchantRecord?.store_name || name,
          is_merchant: role === 'merchant',
          is_creator: role === 'creator',
          profile: { ...(profile || {}), role, name, merchant_id, creator_id, store_slug, slug: store_slug }
        };

        localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(authenticatedUser));
        return { user: authenticatedUser, session: data.session };
      }
    } catch (supaErr) {
      console.warn('Supabase auth attempt returned error:', supaErr.message);
    }

    // 5. If account not found in any source
    throw new Error('الحساب غير موجود أو بيانات الدخول غير صحيحة. يرجى التأكد من البريد الإلكتروني وكلمة المرور أو إنشاء حساب جديد.');
  },

  async loginAsDemo(roleKey = 'merchant', callerUser = null) {
    const demo = DEMO_USERS[roleKey] || DEMO_USERS[roleKey?.replace('_dripfit', '_drip_fit')] || DEMO_USERS.merchant;
    if (!demo) {
      throw new Error('حساب العرض التجريبي غير متوفر');
    }
    const sessionUser = {
      ...demo,
      user_metadata: { name: demo.name, role: demo.role, merchant_id: demo.merchant_id }
    };
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(sessionUser));
    }
    return sessionUser;
  },

  async signUpWithEmail(email, password, requestedRole = 'buyer', name = '') {
    const cleanEmail = (email || '').trim().toLowerCase();
    const sanitizedRole = ['creator', 'merchant', 'admin'].includes(requestedRole) ? requestedRole : 'buyer';
    const defaultName = name || cleanEmail.split('@')[0];
    const generatedUserId = `usr-${Date.now()}`;
    
    // Standard UUID generator compatible with Postgres UUID columns
    const generateUuid = () => {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
      }
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    };

    let assignedMerchantId = sanitizedRole === 'merchant' ? generateUuid() : null;
    const generatedCreatorId = sanitizedRole === 'creator' ? `cr-${Date.now().toString(36)}` : null;
    const handle = sanitizedRole === 'creator' ? `@${defaultName.replace(/\s+/g, '_').toLowerCase()}` : undefined;
    const avatarUrl = sanitizedRole === 'merchant' 
      ? '/images/brands/dripfit_logo.png' 
      : sanitizedRole === 'creator' 
        ? '/images/reels/reel_2.jpg' 
        : '/images/reels/reel_1.jpg';

    let supaUser = null;
    let storeSlug = generateStoreSlug(defaultName, cleanEmail, assignedMerchantId);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            name: defaultName,
            role: sanitizedRole,
            merchant_id: assignedMerchantId,
            creator_id: generatedCreatorId,
            is_merchant: sanitizedRole === 'merchant',
            is_creator: sanitizedRole === 'creator'
          }
        }
      });
      
      if (!error && data?.user) {
        supaUser = data.user;
        try {
          await supabase.from('profiles').upsert([
            { 
              id: data.user.id, 
              name: defaultName, 
              role: sanitizedRole, 
              email: cleanEmail,
              avatar_url: avatarUrl,
              reward_points_balance: sanitizedRole === 'merchant' ? 500 : 200
            }
          ]);
        } catch (err) {
          console.warn('Could not auto-create profile in Supabase:', err);
        }

        // If merchant, insert merchant entry with clean UUID primary key
        if (sanitizedRole === 'merchant') {
          try {
            // First check if a merchant already exists for this user_id
            const { data: existingMerch } = await supabase
              .from('merchants')
              .select('id, store_name, slug')
              .eq('user_id', data.user.id)
              .maybeSingle();

            if (existingMerch && existingMerch.id) {
              assignedMerchantId = existingMerch.id;
              storeSlug = existingMerch.slug || storeSlug;
            } else {
              // Ensure storeSlug is unique in merchants table to avoid slug collisions
              let uniqueSlug = storeSlug;
              try {
                const { data: slugCheck } = await supabase
                  .from('merchants')
                  .select('id')
                  .eq('slug', uniqueSlug)
                  .maybeSingle();

                if (slugCheck) {
                  const suffix = String(Date.now()).slice(-4);
                  uniqueSlug = `${storeSlug}-${suffix}`;
                }
              } catch (sErr) {}
              storeSlug = uniqueSlug;

              const { data: insertedMerch, error: merchErr } = await supabase.from('merchants').insert([
                {
                  id: assignedMerchantId,
                  user_id: data.user.id,
                  store_name: defaultName,
                  slug: storeSlug,
                  is_verified: true
                }
              ]).select();

              if (!merchErr && insertedMerch && insertedMerch[0]) {
                assignedMerchantId = insertedMerch[0].id;
                storeSlug = insertedMerch[0].slug || storeSlug;
                console.log('[AuthService] ✅ Merchant record created in Supabase with UUID:', assignedMerchantId);
              } else if (merchErr) {
                console.warn('Could not auto-create merchant record in Supabase:', merchErr);
              }
            }
          } catch (merchErr) {
            console.warn('Could not auto-create merchant record in Supabase:', merchErr);
          }
        }
      }
    } catch (err) {
      console.warn('Supabase signUp error, proceeding with local persistent registration:', err.message);
    }

    // Persistent registered account object with real privileges
    const newRegisteredUser = {
      id: supaUser?.id || generatedUserId,
      email: cleanEmail,
      password, // retained locally so re-login works with 100% privilege preservation
      name: defaultName,
      role: sanitizedRole,
      merchant_id: sanitizedRole === 'merchant' ? assignedMerchantId : null,
      creator_id: generatedCreatorId,
      store_name: defaultName,
      store_slug: storeSlug,
      slug: storeSlug,
      handle,
      avatar_url: avatarUrl,
      is_merchant: sanitizedRole === 'merchant',
      is_creator: sanitizedRole === 'creator',
      reward_points_balance: sanitizedRole === 'merchant' ? 500 : 200,
      user_metadata: {
        name: defaultName,
        role: sanitizedRole,
        merchant_id: sanitizedRole === 'merchant' ? assignedMerchantId : null,
        creator_id: generatedCreatorId,
        store_name: defaultName,
        store_slug: storeSlug,
        slug: storeSlug
      },
      profile: {
        id: supaUser?.id || generatedUserId,
        email: cleanEmail,
        name: defaultName,
        role: sanitizedRole,
        merchant_id: sanitizedRole === 'merchant' ? assignedMerchantId : null,
        creator_id: generatedCreatorId,
        store_name: defaultName,
        store_slug: storeSlug,
        slug: storeSlug,
        avatar_url: avatarUrl
      }
    };

    // Save to persistent local registry (fallback for offline)
    saveRegisteredAccount(cleanEmail, newRegisteredUser);

    // ─── AWAIT backend write for user account (NOT fire-and-forget) ───
    // This is the critical step - must succeed for cross-device visibility
    let backendSaved = false;
    try {
      const registerRes = await apiConfig.safeFetchJson('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRegisteredUser)
      }, 5000);
      if (registerRes.ok) {
        backendSaved = true;
        console.log('[AuthService] ✅ Account saved to shared backend (multi-device ready):', cleanEmail);
      } else {
        console.warn('[AuthService] ⚠️ Backend register failed:', registerRes.status, registerRes.error);
      }
    } catch (apiErr) {
      console.warn('[AuthService] ⚠️ Backend unreachable during register:', apiErr?.message);
    }

    // ─── If merchant, AWAIT merchant record write & seed boutique storefront ───
    let provisionedMerchant = null;
    if (sanitizedRole === 'merchant') {
      const newMerchantRecord = {
        id: assignedMerchantId,
        user_id: supaUser?.id || generatedUserId,
        name: defaultName,
        shortName: defaultName,
        slug: storeSlug,
        handle: `@${storeSlug}`,
        subdomain: `${storeSlug}.egyptian-commerce.com`,
        customDomain: null,
        customDomainStatus: 'Active (SSL)',
        category: 'Egyptian Fashion & Retail',
        categoryAr: 'أزياء وتجارة مصرية معتمدة',
        bio: `🔥 متجر مصري موثق لـ ${defaultName} • تشكيلة أزياء حصرية وشحن سريع لجميع المحافظات`,
        established: '2026',
        rating: 5.0,
        reviewsCount: 1,
        verified: true,
        logo: avatarUrl,
        banner: '/images/products/the_sharp_v_yellow_1.webp',
        announcement: '🔥 متجرك الجديد متاح الآن • شحن سريع لجميع المحافظات مع بوسطة ومعاينة قبل الدفع',
        promoCode: `${storeSlug.toUpperCase().slice(0, 4)}10`,
        discountPct: 10,
        themeColor: '#0f172a',
        whatsapp: '+201000000000',
        instagram: `@${storeSlug}`,
        bostaAccount: `BST-EG-${storeSlug.toUpperCase().slice(0, 6)}`,
        instapayHandle: `${storeSlug}@instapay`,
        themeConfig: {
          themeMode: 'luxury_dark',
          accentColor: '#10b981',
          fontFamily: 'sans',
          borderRadius: 'rounded-2xl',
          heroStyle: 'wide_cinema',
          heroHeadline: `${defaultName} • تشكيلة حصرية فاخرة`,
          heroSubheadline: '🔥 أزياء عصرية بخامات قطنية ممتازة وتصاميم متميزة مع شحن لجميع أنحاء الجمهورية',
          heroCtaText: 'تسوق التشكيلة الآن',
          productsGridCols: 3,
          showRatings: true,
          showStockBadges: true
        },
        layoutConfig: {
          showAnnouncementBar: true,
          showHeroBanner: true,
          showTrustBadges: true,
          showProductsCatalog: true,
          showCommunityReels: true,
          showSocialMediaFeed: true,
          showTestimonials: true,
          showContactSection: true,
          showWhatsAppFloat: true,
          showAboutUsTab: true,
          trustBadges: [
            { id: 'b1', icon: 'local_shipping', title: 'شحن سريع لجميع المحافظات', desc: 'توصيل لباب بيتك خلال 24-48 ساعة عبر بوسطة' },
            { id: 'b2', icon: 'verified', title: 'منتجات أصلية 100%', desc: 'ضمان الجودة العالية والخامات الفاخرة' },
            { id: 'b3', icon: 'assignment_return', title: 'معاينة عند الاستلام', desc: 'حق الاستبدال والمعاينة قبل الدفع' },
            { id: 'b4', icon: 'support_agent', title: 'خدمة عملاء فورية', desc: 'دعم سريع ومباشر عبر واتساب' }
          ]
        }
      };
      provisionedMerchant = newMerchantRecord;

      // Always save to localStorage
      try {
        const rawMerchants = localStorage.getItem('eg_custom_merchants');
        let customMerchants = rawMerchants ? JSON.parse(rawMerchants) : [];
        customMerchants = [newMerchantRecord, ...customMerchants.filter(m => m.id !== assignedMerchantId && m.slug !== storeSlug)];
        localStorage.setItem('eg_custom_merchants', JSON.stringify(customMerchants));
      } catch (e) {}

      // Auto-seed 2 starter boutique products so the new store has an immediate live catalog
      const starterProducts = [
        {
          id: `prod-${assignedMerchantId.slice(0, 8)}-01`,
          merchantId: assignedMerchantId,
          merchant_id: assignedMerchantId,
          merchantName: defaultName,
          merchantSlug: storeSlug,
          storeSlug: storeSlug,
          title: `${defaultName} Signature Cotton Tee`,
          titleAr: `تيشيرت قطن مميز • ${defaultName}`,
          slug: `${storeSlug}-signature-tee`,
          price: 490,
          originalPrice: 650,
          base_price: 490,
          sale_price: 490,
          stock: 35,
          stock_quantity: 35,
          category: "Men's Fashion",
          categorySlug: 'men',
          description: 'تيشيرت صيفي قطني فاخر 100% مع قصة أوفرسايز مريحة مناسبة للارتداء اليومي.',
          image: '/images/products/the_sharp_v_yellow_1.webp',
          images: ['/images/products/the_sharp_v_yellow_1.webp', '/images/products/the_sharp_v_yellow_2.webp'],
          rating: 5.0,
          reviewsCount: 8,
          sizes: ['M', 'L', 'XL', '2XL'],
          colors: ['Yellow', 'Black', 'White'],
          isSyndicated: true,
          status: 'active'
        },
        {
          id: `prod-${assignedMerchantId.slice(0, 8)}-02`,
          merchantId: assignedMerchantId,
          merchant_id: assignedMerchantId,
          merchantName: defaultName,
          merchantSlug: storeSlug,
          storeSlug: storeSlug,
          title: `${defaultName} Tailored Urban Jacket`,
          titleAr: `جاكيت أنيق كاجوال • ${defaultName}`,
          slug: `${storeSlug}-urban-jacket`,
          price: 890,
          originalPrice: 1100,
          base_price: 890,
          sale_price: 890,
          stock: 20,
          stock_quantity: 20,
          category: "Men's Fashion",
          categorySlug: 'men',
          description: 'جاكيت خفيف بتطريز متقن وتصميم عصري يمنحك مظهراً جذاباً في كافة المناسبات.',
          image: '/images/products/fashion_citrine_blazer_1.webp',
          images: ['/images/products/fashion_citrine_blazer_1.webp'],
          rating: 4.9,
          reviewsCount: 12,
          sizes: ['M', 'L', 'XL'],
          colors: ['Navy', 'Black'],
          isSyndicated: true,
          status: 'active'
        }
      ];

      // Save starter products locally
      try {
        const rawProds = localStorage.getItem('eg_custom_products');
        let customProds = rawProds ? JSON.parse(rawProds) : [];
        starterProducts.forEach(sp => {
          if (!customProds.some(p => p.id === sp.id || p.slug === sp.slug)) {
            customProds.push(sp);
          }
        });
        localStorage.setItem('eg_custom_products', JSON.stringify(customProds));
      } catch (e) {}

      // Dispatch products to backend asynchronously
      starterProducts.forEach(sp => {
        apiConfig.safeFetchJson('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(sp)
        }, 3000).catch(() => {});
      });

      // AWAIT merchant backend write (critical for cross-device marketplace visibility)
      try {
        const merchantRes = await apiConfig.safeFetchJson('/api/merchants', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newMerchantRecord)
        }, 5000);
        if (merchantRes.ok) {
          console.log('[AuthService] ✅ Merchant boutique saved to backend (visible on all devices):', newMerchantRecord.name);
        } else {
          console.warn('[AuthService] ⚠️ Merchant backend write failed:', merchantRes.error);
        }
      } catch (mErr) {
        console.warn('[AuthService] ⚠️ Merchant backend endpoint unreachable:', mErr?.message);
      }

      // Auto-trigger Hostinger Subdomain Provisioning in background
      try {
        apiConfig.safeFetchJson('/api/subdomains/provision', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slug: storeSlug, storeName: defaultName })
        }, 5000).catch(err => {
          console.warn('[AuthService] Subdomain auto-provision notice:', err?.message);
        });
      } catch (provErr) {}
    }

    // If creator, save to localStorage
    if (sanitizedRole === 'creator') {
      try {
        const rawCreators = localStorage.getItem('eg_custom_creators');
        let customCreators = rawCreators ? JSON.parse(rawCreators) : [];
        const newCreatorRecord = {
          id: generatedCreatorId,
          user_id: supaUser?.id || generatedUserId,
          name: defaultName,
          handle: handle || `@${defaultName.replace(/\s+/g, '_').toLowerCase()}`,
          slug: defaultName.toLowerCase().replace(/\s+/g, '-'),
          avatar: avatarUrl,
          role: 'creator',
          verified: true,
          bio: `صانع محتوى أزياء مصري معتمد لـ ${defaultName}`,
          followersCount: '1.2K',
          followingCount: '45',
          reelsCount: 0
        };
        customCreators = [newCreatorRecord, ...customCreators.filter(c => c.id !== generatedCreatorId)];
        localStorage.setItem('eg_custom_creators', JSON.stringify(customCreators));
      } catch (e) {}
    }

    // Save active session safely
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(newRegisteredUser));
      }
    } catch (e) {}

    // Broadcast update event so any open tab on this machine refreshes data instantly
    try {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('eg_profiles_updated', {
          detail: { type: 'registration', role: sanitizedRole, email: cleanEmail }
        }));
      }
    } catch (e) {}

    return { 
      user: newRegisteredUser, 
      merchant: provisionedMerchant, 
      storeSlug, 
      subdomain: provisionedMerchant?.subdomain, 
      backendSaved 
    };
  },

  async getCreators() {
    let custom = [];
    try {
      const stored = localStorage.getItem('eg_custom_creators');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) custom = parsed;
      }
    } catch (e) {}

    // Also include any accounts from registered accounts registry with role === 'creator'
    const regAccounts = getRegisteredAccounts();
    Object.values(regAccounts).forEach(acc => {
      if (acc.role === 'creator' && !custom.some(c => c.id === acc.creator_id || c.handle === acc.handle)) {
        custom.push({
          id: acc.creator_id || acc.id,
          user_id: acc.id,
          name: acc.name,
          handle: acc.handle || `@${acc.name.replace(/\s+/g, '_').toLowerCase()}`,
          slug: acc.name.toLowerCase().replace(/\s+/g, '-'),
          avatar: acc.avatar_url || '/images/reels/reel_2.jpg',
          role: 'creator',
          verified: true,
          bio: `صانع محتوى أزياء مصري معتمد لـ ${acc.name}`,
          followersCount: '1.5K',
          followingCount: '50',
          reelsCount: 0
        });
      }
    });

    const creatorMap = new Map();
    DEFAULT_CREATORS.forEach(c => creatorMap.set(c.id, { ...c }));

    custom.forEach(cc => {
      const id = cc.id || cc.creator_id || `cr-${cc.name}`;
      creatorMap.set(id, {
        ...cc,
        id,
        handle: cc.handle?.startsWith('@') ? cc.handle : `@${cc.handle || cc.name}`,
        avatar: cc.avatar || cc.avatar_url || '/images/reels/reel_2.jpg',
        role: 'creator',
        verified: true
      });
    });

    // Supabase profiles where is_creator = true or role = 'creator'
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .or('is_creator.eq.true,role.eq.creator');
      if (!error && data && data.length > 0) {
        data.forEach(dbp => {
          const id = dbp.creator_id || dbp.id;
          const handle = dbp.username ? `@${dbp.username.replace(/^@/, '')}` : `@${dbp.name?.replace(/\s+/g, '_').toLowerCase()}`;
          creatorMap.set(id, {
            id,
            user_id: dbp.id,
            name: dbp.display_name || dbp.name,
            handle,
            slug: dbp.username || dbp.name?.toLowerCase().replace(/\s+/g, '-'),
            avatar: dbp.avatar_url || '/images/reels/reel_2.jpg',
            role: 'creator',
            verified: dbp.is_verified ?? true,
            bio: dbp.bio || 'صانع محتوى معتمد في EG-Commerce'
          });
        });
      }
    } catch (err) {}

    return Array.from(creatorMap.values());
  },

  async updateCurrentUser(updates = {}) {
    try {
      const currentUser = await this.getCurrentUser();
      if (!currentUser) throw new Error('No authenticated user to update');

      const userId = currentUser.id;
      const sanitizedUsername = updates.username ? updates.username.replace(/^@/, '').trim() : currentUser.username;
      
      const updatedFields = {
        name: updates.name !== undefined ? updates.name : currentUser.name,
        display_name: updates.name !== undefined ? updates.name : (currentUser.display_name || currentUser.name),
        phone: updates.phone !== undefined ? updates.phone : currentUser.phone,
        bio: updates.bio !== undefined ? updates.bio : currentUser.bio,
        avatar_url: updates.avatar_url !== undefined ? updates.avatar_url : currentUser.avatar_url,
        username: sanitizedUsername,
        location: updates.location !== undefined ? updates.location : currentUser.location,
        website: updates.website !== undefined ? updates.website : currentUser.website,
        updated_at: new Date().toISOString()
      };

      // 1. If real Supabase auth session, sync with Supabase
      try {
        const { data: { user: supaUser } } = await supabase.auth.getUser();
        if (supaUser && supaUser.id === userId) {
          // Update auth user metadata
          await supabase.auth.updateUser({
            data: {
              name: updatedFields.name,
              avatar_url: updatedFields.avatar_url,
              phone: updatedFields.phone,
              username: updatedFields.username
            }
          });

          // Update profiles database table safely
          try {
            const profilePayload = {
              name: updatedFields.name,
              avatar_url: updatedFields.avatar_url,
              phone: updatedFields.phone,
              updated_at: updatedFields.updated_at
            };
            const { error: supaErr } = await supabase
              .from('profiles')
              .update(profilePayload)
              .eq('id', userId);

            if (supaErr) {
              console.warn('Supabase profile update warning:', supaErr.message);
            }
          } catch (pErr) {}

          // If user is a merchant, synchronize with merchants table and backend
          if (currentUser.role === 'merchant' || currentUser.merchant_id) {
            const merchantId = currentUser.merchant_id;
            try {
              const merchDbUpdates = {
                store_name: updatedFields.name,
                updated_at: updatedFields.updated_at
              };
              if (merchantId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(merchantId)) {
                await supabase.from('merchants').update(merchDbUpdates).eq('id', merchantId);
              } else {
                await supabase.from('merchants').update(merchDbUpdates).eq('user_id', userId);
              }
            } catch (mErr) {
              console.warn('Supabase merchant profile sync notice:', mErr);
            }

            // Sync updated merchant boutique to shared backend API
            try {
              const fullMerchantPayload = {
                id: merchantId || `m-${userId}`,
                user_id: userId,
                name: updatedFields.name,
                shortName: updatedFields.name,
                slug: currentUser.store_slug || currentUser.slug,
                logo: updatedFields.avatar_url,
                bio: updatedFields.bio || `متجر مصري موثق لـ ${updatedFields.name}`,
                verified: true
              };
              apiConfig.safeFetchJson('/api/merchants', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(fullMerchantPayload)
              }, 3000).catch(() => {});
            } catch (bErr) {}
          }
        }
      } catch (authErr) {
        console.warn('Supabase auth sync warning:', authErr.message);
      }

      // 2. Update local storage session cache
      const mergedUser = {
        ...currentUser,
        ...updatedFields,
        user_metadata: {
          ...(currentUser.user_metadata || {}),
          ...updatedFields
        },
        profile: {
          ...(currentUser.profile || {}),
          ...updatedFields
        }
      };

      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(mergedUser));

      if (currentUser.merchant_id) {
        try {
          const settingsKey = `eg_merchant_settings_${currentUser.merchant_id}`;
          const existing = localStorage.getItem(settingsKey);
          const parsed = existing ? JSON.parse(existing) : {};
          localStorage.setItem(settingsKey, JSON.stringify({
            ...parsed,
            name: updatedFields.name,
            bio: updatedFields.bio,
            logo: updatedFields.avatar_url
          }));
        } catch (e) {}
      }

      try {
        window.dispatchEvent(new CustomEvent('eg_profiles_updated', { detail: { user: mergedUser } }));
        window.dispatchEvent(new CustomEvent('eg_merchant_updated', { detail: { user: mergedUser } }));
      } catch (e) {}

      return { success: true, user: mergedUser };
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  },

  async signOut() {
    localStorage.removeItem(DEMO_STORAGE_KEY);
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.warn('Supabase signOut error:', error);
    }
  }
};
