'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, QrCode, Store } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { pickText } from '@/i18n/format';
import { useStore } from '@/context/StoreContext';
import { GROUNDED_SPRING } from '@/lib/motion';

export function TopHeader() {
  const { lang, setLang, t } = useLanguage();
  const {
    setRole,
    setPharmacyGateOpen,
    setCounterQrOpen,
    activeTab,
    activePharmacy,
  } = useStore();

  const heading =
    activeTab === 'overview'
      ? t.navOverview
      : activeTab === 'expiry'
        ? t.navExpiry
        : activeTab === 'suppliers'
          ? t.navSuppliers
          : t.navRegister;

  return (
    <header
      data-no-print
      className="sticky top-3 z-20 px-4 sm:px-6 lg:px-8 pointer-events-none"
    >
      <div className="pointer-events-auto max-w-5xl mx-auto rounded-[12px] bg-surface/75 backdrop-blur-md border border-border-subtle/80 shadow-[0_8px_24px_-14px_rgba(10,20,18,0.12)] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 lg:hidden mb-1">
            <button
              type="button"
              onClick={() => setRole('home')}
              className="inline-flex items-center gap-1 rounded-[8px] bg-surface border border-border-subtle px-2.5 py-1 text-xs font-medium text-fern-950 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-fern-700" />
              <span>{t.backToHome}</span>
            </button>
            <span className="font-display font-semibold text-sm text-fern-950 truncate">
              {t.brandName}
            </span>
          </div>
          <h1 className="font-display text-lg sm:text-2xl font-semibold tracking-tight text-fern-950 truncate">
            {heading}
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted truncate">
            {pickText(activePharmacy.name, lang)} —{' '}
            {pickText(activePharmacy.area, lang)}
          </p>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setRole('home')}
            className="hidden lg:inline-flex items-center gap-1.5 rounded-[8px] bg-surface hover:bg-fern-100 border border-border-subtle px-3 py-1.5 text-xs sm:text-sm font-medium text-fern-950 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-fern-700" />
            <span>{t.backToHome}</span>
          </button>

          <button
            type="button"
            onClick={() => setCounterQrOpen(true)}
            aria-label={t.counterQr.buttonLabel}
            className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-100/80 hover:bg-fern-100 border border-fern-300/80 px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium text-fern-900 transition-colors cursor-pointer"
          >
            <QrCode className="w-3.5 h-3.5 text-fern-700 shrink-0" />
            <span className="hidden sm:inline">{t.counterQr.buttonLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => setPharmacyGateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-[8px] bg-surface hover:bg-fern-100 border border-border-subtle px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium text-fern-950 transition-colors cursor-pointer"
          >
            <Store className="w-3.5 h-3.5 text-fern-700 shrink-0" />
            <span className="hidden sm:inline">{t.switchRole}</span>
          </button>

          {/* Language Switcher */}
          <div
            role="group"
            aria-label="Language"
            className="inline-flex items-center rounded-[8px] bg-surface border border-border-subtle p-0.5 sm:p-1"
          >
            {(
              [
                {
                  id: 'en' as const,
                  label: 'EN',
                  minW: 'min-w-[36px] sm:min-w-[42px]',
                },
                {
                  id: 'bn' as const,
                  label: 'বাংলা',
                  minW: 'min-w-[46px] sm:min-w-[54px]',
                },
              ]
            ).map((opt) => {
              const active = lang === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLang(opt.id)}
                  className={`relative ${opt.minW} px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-[6px] text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
                    active
                      ? 'text-fern-950 font-semibold'
                      : 'text-ink-muted hover:text-fern-950'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="owner-lang-pill"
                      transition={GROUNDED_SPRING}
                      className="absolute inset-0 rounded-[6px] bg-fern-100"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
