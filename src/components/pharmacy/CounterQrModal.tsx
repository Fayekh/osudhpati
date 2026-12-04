'use client';

import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Printer, ShieldCheck, Store, X } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { pickText } from '@/i18n/format';
import { useStore } from '@/context/StoreContext';
import { GROUNDED_SPRING, TAP_SCALE } from '@/lib/motion';

const MODAL_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 32,
  mass: 0.85,
};

export function CounterQrModal() {
  const { lang, t } = useLanguage();
  const { counterQrOpen, setCounterQrOpen, activePharmacy } = useStore();

  useEffect(() => {
    if (!counterQrOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCounterQrOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [counterQrOpen, setCounterQrOpen]);

  return (
    <AnimatePresence>
      {counterQrOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={t.counterQr.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => setCounterQrOpen(false)}
          className="fixed inset-0 z-50 backdrop-blur-xs bg-[#0A1412]/40 flex items-end sm:items-center justify-center sm:p-4"
        >
          <motion.div
            data-print-sheet
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={MODAL_SPRING}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md rounded-t-[12px] sm:rounded-[10px] bg-surface border border-border-subtle p-5 sm:p-6 shadow-2xl space-y-4"
          >
            {/* Header */}
            <div
              data-no-print
              className="flex items-center justify-between gap-3 pb-3 border-b border-border-subtle"
            >
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="font-display text-lg font-semibold text-fern-950 truncate">
                  {t.counterQr.title}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-[6px] bg-fern-100 text-fern-700 px-2 py-0.5 text-[11px] font-semibold shrink-0">
                  <ShieldCheck className="w-3 h-3" />
                  <span>{t.counterQr.shopLockedBadge}</span>
                </span>
              </div>

              <button
                type="button"
                onClick={() => setCounterQrOpen(false)}
                aria-label={t.counterQr.close}
                className="w-8 h-8 rounded-[8px] bg-canvas hover:bg-fern-100 text-fern-950 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Stand Card Preview */}
            <div className="rounded-[10px] bg-canvas border border-border-subtle p-5 text-center space-y-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-fern-700">
                  <Store className="w-3.5 h-3.5 shrink-0" />
                  <span>{pickText(activePharmacy.name, lang)}</span>
                </div>
                <div className="text-[11px] text-ink-muted tabular-nums">
                  {pickText(activePharmacy.area, lang)} • {t.licensePrefix}:{' '}
                  {activePharmacy.licenseNo}
                </div>
              </div>

              {/* Clean Midnight Fern QR Matrix Card */}
              <div className="mx-auto w-44 h-44 rounded-[10px] bg-surface border border-fern-300 p-3 flex items-center justify-center">
                <svg
                  viewBox="0 0 21 21"
                  className="w-full h-full text-fern-900"
                  aria-label={t.counterQr.title}
                >
                  {/* Top-left finder */}
                  <path
                    fill="currentColor"
                    d="M0 0h7v7H0V0zm1 1v5h5V1H1zm1 1h3v3H2V2z"
                  />
                  {/* Top-right finder */}
                  <path
                    fill="currentColor"
                    d="M14 0h7v7h-7V0zm1 1v5h5V1h-5zm1 1h3v3h-3V2z"
                  />
                  {/* Bottom-left finder */}
                  <path
                    fill="currentColor"
                    d="M0 14h7v7H0v-7zm1 1v5h5v-5H1zm1 1h3v3H2v-3z"
                  />
                  {/* Deterministic shop-locked code blocks */}
                  <path
                    fill="currentColor"
                    d="M8 1h1v2H8V1zm2 0h2v1h-2V1zm-1 3h1v2H9V4zm2 0h2v2h-2V4zm-3 3h2v1H8V7zm3 0h2v2h-2V7zM1 8h2v2H1V8zm3 1h2v1H4V9zm3 0h2v2H7V9zm3 1h1v2h-1v-2zm2-1h2v2h-2V9zm3 0h2v1h-2V9zm3 0h2v2h-2V9zM1 11h1v2H1v-2zm2 1h3v1H3v-1zm4 0h2v2H7v-2zm3-1h2v1h-2v-1zm3 1h2v2h-2v-2zm3-1h2v1h-2v-1zm3 1h1v2h-1v-2zM9 14h2v2H9v-2zm3 0h1v3h-1v-3zm2 1h2v1h-2v-1zm3-1h2v2h-2v-2zm-9 3h2v2H8v-2zm3 1h2v1h-2v-1zm3-1h2v2h-2v-2zm3 1h2v2h-2v-2z"
                  />
                </svg>
              </div>

              <div className="space-y-1.5">
                <p className="font-display text-sm font-semibold text-fern-950 leading-snug">
                  {t.counterQr.customerPrompt}
                </p>
                <p className="text-[11px] text-ink-muted leading-relaxed">
                  {t.counterQr.nonPoachingNote}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div
              data-no-print
              className="flex items-center justify-end gap-2.5 pt-1"
            >
              <button
                type="button"
                onClick={() => setCounterQrOpen(false)}
                className="rounded-[8px] bg-canvas hover:bg-border-subtle/50 text-fern-950 px-4 py-2 text-xs sm:text-sm font-medium cursor-pointer"
              >
                {t.counterQr.close}
              </button>
              <motion.button
                type="button"
                whileTap={TAP_SCALE}
                transition={GROUNDED_SPRING}
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-900 hover:bg-fern-700 text-white px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>{t.counterQr.printCard}</span>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
