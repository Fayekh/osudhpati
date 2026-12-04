'use client';

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { useStore } from '@/context/StoreContext';
import { GROUNDED_SPRING } from '@/lib/motion';
import { AppShell } from '@/components/shell/AppShell';
import { PharmacyGateModal } from '@/components/shell/PharmacyGateModal';
import { HomeView } from '@/components/home/HomeView';
import { SupplierView } from '@/components/supplier/SupplierView';
import { OverviewView } from '@/components/pharmacy/OverviewView';
import { ExpiryScheduleView } from '@/components/pharmacy/ExpiryScheduleView';
import { SuppliersRestockView } from '@/components/pharmacy/SuppliersRestockView';
import { MedicineRegisterView } from '@/components/pharmacy/MedicineRegisterView';
import { QuickActionSheet } from '@/components/pharmacy/QuickActionSheet';
import { ReturnSheetModal } from '@/components/pharmacy/ReturnSheetModal';
import { CounterQrModal } from '@/components/pharmacy/CounterQrModal';
import { SectionErrorBoundary } from '@/components/ui/SectionErrorBoundary';

export default function HomePage() {
  const { t } = useLanguage();
  const { role, activeTab, toastMessage } = useStore();

  return (
    <>
      <AnimatePresence mode="wait">
        {role === 'home' && (
          <motion.div
            key="role-home"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <HomeView />
          </motion.div>
        )}

        {role === 'supplier' && (
          <motion.div
            key="role-supplier"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <SupplierView />
          </motion.div>
        )}

        {role === 'pharmacy_owner' && (
          <motion.div
            key="role-owner"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <AppShell>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  {activeTab === 'overview' && <OverviewView />}
                  {activeTab === 'expiry' && <ExpiryScheduleView />}
                  {activeTab === 'suppliers' && <SuppliersRestockView />}
                  {activeTab === 'register' && <MedicineRegisterView />}
                </motion.div>
              </AnimatePresence>

              <SectionErrorBoundary
                title={t.fallback.sectionErrorTitle}
                description={t.fallback.sectionErrorBody}
                retryLabel={t.fallback.retryButton}
              >
                <QuickActionSheet />
              </SectionErrorBoundary>
            </AppShell>
          </motion.div>
        )}
      </AnimatePresence>

      <PharmacyGateModal />
      <ReturnSheetModal />
      <CounterQrModal />

      {/* Global Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            data-no-print
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={GROUNDED_SPRING}
            className="fixed top-20 right-4 left-4 sm:left-auto lg:right-8 z-50 rounded-[10px] bg-fern-950 text-white px-4 py-2.5 text-xs sm:text-sm font-medium shadow-md flex items-center justify-center sm:justify-start gap-2"
          >
            <Check className="w-4 h-4 text-fern-300 shrink-0" />
            <span className="truncate">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
