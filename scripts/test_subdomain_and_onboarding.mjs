/**
 * Verification Test Suite:
 * 1. Independent Subdomain Provisioning on Merchant Registration
 * 2. Shopify-Grade Theme Configuration & Starter Catalog Seeding
 * 3. Role-Based Onboarding & Real-Time Stuck-State Telemetry
 */

import { AuthService } from '../src/services/AuthService.js';
import { OnboardingService } from '../src/services/OnboardingService.js';

// Polyfill localStorage for Node environment testing
const storage = {};
global.localStorage = {
  getItem: (k) => storage[k] || null,
  setItem: (k, v) => { storage[k] = String(v); },
  removeItem: (k) => { delete storage[k]; },
  clear: () => { Object.keys(storage).forEach(k => delete storage[k]); }
};

// Polyfill window & dispatchEvent
global.window = {
  location: { hostname: 'localhost', search: '' },
  dispatchEvent: () => true
};
global.CustomEvent = class CustomEvent {
  constructor(type, init) { this.type = type; this.detail = init?.detail; }
};
global.Event = class Event {
  constructor(type) { this.type = type; }
};

let failures = 0;
function assert(condition, message) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    failures++;
  } else {
    console.log(`✅ PASSED: ${message}`);
  }
}

async function runTests() {
  console.log('\n======================================================');
  console.log('🧪 TEST SUITE: SUBDOMAIN PROVISIONING & ONBOARDING');
  console.log('======================================================\n');

  // TEST 1: Merchant Autonomous Subdomain Provisioning
  console.log('--- TEST 1: Merchant Registration & Subdomain Provisioning ---');
  const storeName = 'Al-Ahly Urban Fashion';
  const email = `alahly_${Date.now()}@egyptian-commerce.com`;
  
  const regResult = await AuthService.signUpWithEmail(email, 'Secret123!', 'merchant', storeName);
  
  assert(regResult.user !== null, 'User account created');
  assert(regResult.user.role === 'merchant', 'User assigned merchant role');
  assert(regResult.user.merchant_id !== null, 'Assigned clean UUID merchant_id');
  
  const merchant = regResult.merchant;
  assert(merchant !== null, 'Merchant record provisioned');
  assert(merchant.slug === 'al-ahly-urban-fashion', `Slug correctly generated: ${merchant.slug}`);
  assert(merchant.subdomain === 'al-ahly-urban-fashion.egyptian-commerce.com', `Subdomain allocated: ${merchant.subdomain}`);
  
  // Verify Shopify Theme Engine Settings
  assert(merchant.themeConfig !== undefined, 'ThemeConfig is defined');
  assert(merchant.themeConfig.themeMode === 'luxury_dark', 'Default luxury dark theme set');
  assert(merchant.themeConfig.accentColor === '#10b981', 'Emerald accent color set');
  assert(merchant.layoutConfig !== undefined, 'LayoutConfig is defined');
  assert(merchant.layoutConfig.trustBadges.length >= 4, '4 Trust Badges seeded (Bosta, 100% Cotton, Inspection)');
  assert(merchant.announcement.includes('بوسطة'), 'Bosta shipping announcement present');

  // Verify Starter Products Seeding
  const rawProds = localStorage.getItem('eg_custom_products');
  const customProds = rawProds ? JSON.parse(rawProds) : [];
  const storeProds = customProds.filter(p => p.merchantId === merchant.id);
  assert(storeProds.length === 2, `2 Starter boutique products seeded for store (Found: ${storeProds.length})`);
  assert(storeProds[0].title.includes('Signature Cotton Tee'), 'Starter SKU 1 is Signature Cotton Tee');
  assert(storeProds[1].title.includes('Tailored Urban Jacket'), 'Starter SKU 2 is Tailored Urban Jacket');

  // TEST 2: Role-Based Onboarding Tours
  console.log('\n--- TEST 2: Role-Based Onboarding Engine ---');
  const roles = ['merchant', 'buyer', 'creator', 'admin', 'guest'];
  roles.forEach(r => {
    const tour = OnboardingService.getTour(r);
    assert(tour.role === r, `Tour defined for role '${r}'`);
    assert(tour.steps.length >= 3, `Tour for '${r}' has ${tour.steps.length} sequential steps`);
    assert(tour.steps[0].stuckHintEn !== undefined, `Step 0 has stuck guidance in English`);
    assert(tour.steps[0].stuckHintAr !== undefined, `Step 0 has stuck guidance in Arabic`);
  });

  // TEST 3: Onboarding Progression & Telemetry
  console.log('\n--- TEST 3: Onboarding Progression & Stuck Telemetry ---');
  const testUserId = `test-user-${Date.now()}`;
  
  // Start tour
  let activeState = OnboardingService.startTour(testUserId, 'merchant', true);
  assert(activeState.isOpen === true, 'Tour started and activeState.isOpen is true');
  assert(activeState.currentStepIndex === 0, 'Tour starts at step index 0');

  // Advance step
  activeState = OnboardingService.nextStep(testUserId, 'merchant', 0);
  assert(activeState.currentStepIndex === 1, 'Advanced to step index 1');

  // Simulate Backtracking / Hesitation to test Stuck-State Detection
  activeState = OnboardingService.prevStep(testUserId, 'merchant', 1);
  activeState = OnboardingService.nextStep(testUserId, 'merchant', 0);
  activeState = OnboardingService.prevStep(testUserId, 'merchant', 1);
  activeState = OnboardingService.nextStep(testUserId, 'merchant', 0);
  
  assert(activeState.isStuck === true, `Stuck detection flagged on repeated hesitation: ${activeState.stuckReason}`);

  // Test Telemetry Logging & Reporting
  const summary = OnboardingService.getTelemetrySummary();
  assert(summary.totalStarted >= 1, `Telemetry recorded tour_started (Total: ${summary.totalStarted})`);
  assert(summary.stuckIncidents >= 1, `Telemetry recorded stuck incident (Total: ${summary.stuckIncidents})`);
  assert(summary.recentEvents.length >= 2, `Recent events stream populated (${summary.recentEvents.length} events)`);

  // Complete tour
  const completedState = OnboardingService.completeTour(testUserId, 'merchant');
  assert(completedState.isOpen === false, 'Tour closed upon completion');
  assert(completedState.isCompleted === true, 'Tour marked as completed');

  console.log('\n======================================================');
  if (failures === 0) {
    console.log('🎉 ALL TESTS PASSED CLEANLY (100% ACCURACY)!');
  } else {
    console.error(`💥 TEST SUITE COMPLETED WITH ${failures} FAILURES.`);
    process.exit(1);
  }
  console.log('======================================================\n');
}

runTests().catch(err => {
  console.error('Test execution error:', err);
  process.exit(1);
});
