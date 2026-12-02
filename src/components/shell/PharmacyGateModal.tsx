'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Store, Truck, X } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { useStore } from '@/context/StoreContext';
import { TAP_SCALE } from '@/lib/motion';

const GATE_SPRING = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 30,
  mass: 0.9,
};

export function PharmacyGateModal() {
  const { t } = useLanguage();
  const { pharmacyGateOpen, setPharmacyGateOpen, setRole } = useStore();
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(mql.matches);
    sync();
    mql.addEventListener('change', sync);
    return () => mql.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!pharmacyGateOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPharmacyGateOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pharmacyGateOpen, setPharmacyGateOpen]);

  const cardOneOffset = isDesktop ? { x: -110, y: 0 } : { x: 0, y: -90 };
  const cardTwoOffset = isDesktop ? { x: 110, y: 0 } : { x: 0, y: 90 };

  return (
    <AnimatePresence>
      {pharmacyGateOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={t.gate.heading}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => setPharmacyGateOpen(false)}
          className="fixed inset-0 z-50 backdrop-blur-md bg-[#0A1412]/40 flex flex-col items-center justify-center p-4 sm:p-6"
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={() => setPharmacyGateOpen(false)}
            aria-label={t.gate.close}
            className="fixed top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 rounded-full bg-surface/90 hover:bg-surface text-fern-950 border border-border-subtle flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Capsule 1: Pharmacy Owner */}
              <motion.button
                type="button"
                initial={{ ...cardOneOffset, opacity: 0 }}
                animate={{ x: 0, y: 0, opacity: 1 }}
                exit={{ ...cardOneOffset, opacity: 0 }}
                transition={GATE_SPRING}
                whileHover={{ scale: 1.015 }}
                whileTap={TAP_SCALE}
                onClick={() => {
                  setRole('pharmacy_owner');
                  setPharmacyGateOpen(false);
                }}
                className="gate-card text-left rounded-full bg-surface border border-border-subtle px-6 py-4 flex items-center gap-4 cursor-pointer"
              >
                <span className="w-12 h-12 rounded-full bg-fern-100 text-fern-900 flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5" />
                </span>

                <div className="min-w-0">
                  <div className="font-display text-base sm:text-lg font-semibold text-fern-950">
                    {t.gate.ownerTitle}
                  </div>
                  <p className="text-xs text-ink-subtle mt-0.5 leading-snug">
                    {t.gate.ownerSub}
                  </p>
                </div>
              </motion.button>

              {/* Capsule 2: Supplier */}
              <motion.button
                type="button"
                initial={{ ...cardTwoOffset, opacity: 0 }}
                animate={{ x: 0, y: 0, opacity: 1 }}
                exit={{ ...cardTwoOffset, opacity: 0 }}
                transition={GATE_SPRING}
                whileHover={{ scale: 1.015 }}
                whileTap={TAP_SCALE}
                onClick={() => {
                  setRole('supplier');
                  setPharmacyGateOpen(false);
                }}
                className="gate-card text-left rounded-full bg-surface border border-border-subtle px-6 py-4 flex items-center gap-4 cursor-pointer"
              >
                <span className="w-12 h-12 rounded-full bg-fern-100 text-fern-900 flex items-center justify-center shrink-0">
                  <Truck className="w-5 h-5" />
                </span>

                <div className="min-w-0">
                  <div className="font-display text-base sm:text-lg font-semibold text-fern-950">
                    {t.gate.supplierTitle}
                  </div>
                  <p className="text-xs text-ink-subtle mt-0.5 leading-snug">
                    {t.gate.supplierSub}
                  </p>
                </div>
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
