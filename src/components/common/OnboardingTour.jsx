import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { OnboardingService } from '../../services/OnboardingService';

export default function OnboardingTour() {
  const { user, role, isAr, setActiveTab, openStorefront } = useApp();
  
  const [tourState, setTourState] = useState({
    isOpen: false,
    role: null,
    tour: null,
    currentStepIndex: 0,
    isStuck: false,
    stuckReason: null,
    totalSteps: 0
  });

  // Subscribe to OnboardingService events
  useEffect(() => {
    const unsubscribe = OnboardingService.subscribe((updatedState) => {
      setTourState(prev => ({ ...prev, ...updatedState }));
    });
    return () => unsubscribe();
  }, []);

  // Auto-start tour if first time for this role
  useEffect(() => {
    const currentUserId = user?.id || 'guest';
    const activeRole = role || user?.role || 'guest';

    if (OnboardingService.shouldAutoStart(currentUserId, activeRole)) {
      // Small timeout to allow UI rendering
      const timer = setTimeout(() => {
        OnboardingService.startTour(currentUserId, activeRole);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [user?.id, role]);

  // When step changes, highlight target element if present in DOM
  useEffect(() => {
    if (!tourState.isOpen || !tourState.tour) return;
    const currentStep = tourState.tour.steps[tourState.currentStepIndex];
    if (!currentStep?.target) return;

    try {
      const el = document.querySelector(currentStep.target);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('ring-4', 'ring-emerald-500/60', 'transition-all', 'duration-500');
        return () => {
          el.classList.remove('ring-4', 'ring-emerald-500/60');
        };
      }
    } catch (e) {}
  }, [tourState.isOpen, tourState.currentStepIndex, tourState.tour]);

  if (!tourState.isOpen || !tourState.tour) {
    return null;
  }

  const currentUserId = user?.id || 'guest';
  const activeRole = role || user?.role || 'guest';
  const tour = tourState.tour;
  const currentStep = tour.steps[tourState.currentStepIndex] || tour.steps[0];
  const isLastStep = tourState.currentStepIndex >= tour.steps.length - 1;
  const progressPercent = Math.round(((tourState.currentStepIndex + 1) / tour.steps.length) * 100);

  const handleNext = () => {
    OnboardingService.nextStep(currentUserId, activeRole, tourState.currentStepIndex);
  };

  const handlePrev = () => {
    OnboardingService.prevStep(currentUserId, activeRole, tourState.currentStepIndex);
  };

  const handleSkip = () => {
    OnboardingService.skipTour(currentUserId, activeRole, tourState.currentStepIndex);
  };

  const handleStepAction = () => {
    if (!currentStep?.actionTab) return;
    
    if (currentStep.actionTab === 'storefront') {
      const slug = user?.store_slug || user?.slug || 'drip-fit';
      openStorefront(slug);
    } else {
      setActiveTab(currentStep.actionTab);
    }

    // Automatically advance after clicking the primary action
    setTimeout(() => {
      handleNext();
    }, 400);
  };

  return (
    <aside 
      aria-label={isAr ? "الجولة الإرشادية للمستخدم" : "User Onboarding Tour"}
      className="fixed bottom-6 right-6 left-6 sm:left-auto sm:w-[440px] z-[9999] pointer-events-auto transition-all duration-300"
    >
      <div className={`relative bg-slate-900/95 backdrop-blur-xl text-white rounded-3xl p-6 shadow-2xl border transition-all duration-300 ${
        tourState.isStuck 
          ? 'border-amber-400 shadow-amber-500/20 ring-2 ring-amber-400/50' 
          : 'border-slate-700/80 shadow-black/40'
      }`}>
        
        {/* Top Header: Badge, Step Counter, and Close */}
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              {isAr ? tour.badgeAr : tour.badgeEn}
            </span>
            <span className="text-xs text-slate-400 font-medium">
              {isAr 
                ? `الخطوة ${tourState.currentStepIndex + 1} من ${tour.steps.length}`
                : `Step ${tourState.currentStepIndex + 1} of ${tour.steps.length}`
              }
            </span>
          </div>

          <button
            onClick={handleSkip}
            className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800 transition-colors"
            title={isAr ? 'إغلاق الجولة' : 'Dismiss Tour'}
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mb-4">
          <div 
            className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Step Title & Description */}
        <div className="mb-4">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2 mb-1.5">
            <span className="text-emerald-400 text-base">✦</span>
            {isAr ? currentStep.titleAr : currentStep.titleEn}
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            {isAr ? currentStep.descAr : currentStep.descEn}
          </p>
        </div>

        {/* Proactive Stuck-State Banner (Displayed automatically if idle or confused) */}
        {tourState.isStuck && (
          <div className="mb-4 p-3.5 rounded-2xl bg-amber-950/60 border border-amber-500/40 text-amber-200 text-xs animate-fadeIn">
            <div className="flex items-start gap-2.5">
              <span className="material-symbols-outlined text-amber-400 text-lg flex-shrink-0 mt-0.5">
                lightbulb
              </span>
              <div className="space-y-1.5">
                <p className="font-semibold text-amber-300">
                  {isAr ? 'هل تواجه صعوبة في هذه الخطوة؟' : 'Need help with this step?'}
                </p>
                <p className="text-amber-200/90 leading-snug">
                  {isAr ? currentStep.stuckHintAr : currentStep.stuckHintEn}
                </p>
                {currentStep.actionTab && (
                  <button
                    onClick={handleStepAction}
                    className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-amber-400 hover:text-amber-300 underline"
                  >
                    <span>{isAr ? 'وجّهني للمكان المطلوب تلقائياً' : 'Take me there now'}</span>
                    <span className="material-symbols-outlined text-xs">arrow_forward</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Navigation & Action Footer */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
          
          {/* Skip / Secondary */}
          <button
            onClick={handleSkip}
            className="text-xs text-slate-400 hover:text-slate-200 py-2 px-3 rounded-xl hover:bg-slate-800/60 transition-colors font-medium"
          >
            {isAr ? 'تخطي الجولة' : 'Skip'}
          </button>

          <div className="flex items-center gap-2">
            {/* Back Button */}
            {tourState.currentStepIndex > 0 && (
              <button
                onClick={handlePrev}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-all flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-sm">
                  {isAr ? 'arrow_forward' : 'arrow_back'}
                </span>
                <span>{isAr ? 'السابق' : 'Back'}</span>
              </button>
            )}

            {/* Direct Action Link (e.g. "View Storefront") */}
            {currentStep.actionTab && (
              <button
                onClick={handleStepAction}
                className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10 transition-all flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-sm">launch</span>
                <span>{isAr ? currentStep.actionLabelAr : currentStep.actionLabelEn}</span>
              </button>
            )}

            {/* Primary Next / Complete Button */}
            <button
              onClick={handleNext}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 hover:brightness-110 shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-1.5"
            >
              <span>
                {isLastStep 
                  ? (isAr ? 'إنهاء الجولة' : 'Finish') 
                  : (isAr ? 'التالي' : 'Next')
                }
              </span>
              <span className="material-symbols-outlined text-sm">
                {isLastStep ? 'check_circle' : (isAr ? 'arrow_back' : 'arrow_forward')}
              </span>
            </button>
          </div>
        </div>

      </div>
    </aside>
  );
}
