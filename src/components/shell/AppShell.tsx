'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  CalendarClock,
  Check,
  ChevronDown,
  LayoutGrid,
  MapPin,
  Plus,
  Truck,
} from 'lucide-react';
import { PHARMACY_BRANCHES } from '@/data/pharmacies';
import { PharmacyTab } from '@/data/types';
import { useLanguage } from '@/i18n/LanguageContext';
import { pickText } from '@/i18n/format';
import { useStore } from '@/context/StoreContext';
import { GROUNDED_SPRING, TAP_SCALE } from '@/lib/motion';
import { TopHeader } from './TopHeader';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { lang, t } = useLanguage();
  const {
    activeTab,
    setActiveTab,
    activePharmacy,
    setActivePharmacyId,
    openQuickSheet,
  } = useStore();

  const [branchMenuOpen, setBranchMenuOpen] = useState(false);
  const branchBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!branchMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        branchBoxRef.current &&
        !branchBoxRef.current.contains(e.target as Node)
      ) {
        setBranchMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBranchMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [branchMenuOpen]);

  const navItems: {
    id: PharmacyTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', label: t.navOverview, icon: LayoutGrid },
    { id: 'expiry', label: t.navExpiry, icon: CalendarClock },
    { id: 'suppliers', label: t.navSuppliers, icon: Truck },
    { id: 'register', label: t.navRegister, icon: BookOpen },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-canvas text-fern-950">
      {/* Desktop Left Sidebar Rail */}
      <aside
        data-no-print
        className="hidden lg:flex lg:w-[244px] lg:shrink-0 lg:flex-col lg:justify-between bg-fern-900 text-white px-4 py-6 sticky top-0 h-screen"
      >
        <div>
          {/* Brand Wordmark */}
          <div className="flex items-center gap-3 px-2 mb-8">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-fern-700 text-fern-100 shrink-0">
              <svg
                width="18"
                height="18"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="2"
                  y="2"
                  width="12"
                  height="12"
                  rx="3.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path
                  d="M8 5v6M5 8h6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <div className="min-w-0">
              <div className="font-display font-semibold text-lg leading-tight tracking-tight truncate">
                {t.brandName}
              </div>
              <div className="text-xs text-fern-300 truncate">{t.brandTag}</div>
            </div>
          </div>

          {/* Navigation */}
          <nav aria-label="Primary" className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[8px] text-sm font-medium transition-colors cursor-pointer text-left ${
                    isActive
                      ? 'text-white'
                      : 'text-fern-300 hover:bg-fern-700/40 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-pill"
                      transition={GROUNDED_SPRING}
                      className="absolute inset-0 rounded-[8px] bg-fern-700"
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-4 h-4 shrink-0 ${
                      isActive ? 'text-fern-100' : 'text-fern-300'
                    }`}
                  />
                  <span className="relative z-10 truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Active Pharmacy Switcher with Smooth Popover Animation */}
        <div ref={branchBoxRef} className="relative">
          <AnimatePresence>
            {branchMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.97 }}
                transition={GROUNDED_SPRING}
                className="absolute bottom-full left-0 right-0 mb-2 rounded-[10px] bg-surface text-fern-950 border border-border-subtle shadow-lg p-1.5 z-40 max-h-72 overflow-y-auto"
              >
                {PHARMACY_BRANCHES.map((branch) => {
                  const selected = branch.id === activePharmacy.id;
                  return (
                    <button
                      key={branch.id}
                      type="button"
                      onClick={() => {
                        setActivePharmacyId(branch.id);
                        setBranchMenuOpen(false);
                      }}
                      className={`relative w-full flex items-start justify-between gap-2 px-3 py-2 rounded-[8px] text-left text-xs transition-colors cursor-pointer ${
                        selected
                          ? 'text-fern-950 font-semibold'
                          : 'hover:bg-canvas text-fern-950'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="branch-active-pill"
                          transition={GROUNDED_SPRING}
                          className="absolute inset-0 rounded-[8px] bg-fern-100"
                        />
                      )}
                      <div className="relative z-10 min-w-0">
                        <div className="truncate">
                          {pickText(branch.name, lang)}
                        </div>
                        <div className="text-[11px] text-ink-muted truncate">
                          {pickText(branch.area, lang)}
                        </div>
                      </div>
                      {selected && (
                        <Check className="relative z-10 w-3.5 h-3.5 text-fern-700 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            whileTap={TAP_SCALE}
            transition={GROUNDED_SPRING}
            onClick={() => setBranchMenuOpen((o) => !o)}
            aria-expanded={branchMenuOpen}
            className="w-full rounded-[10px] bg-fern-950/60 hover:bg-fern-950/80 border border-fern-700/60 p-3.5 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[11px] text-fern-300">
                {t.switchBranch}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-fern-300 transition-transform ${
                  branchMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </div>
            <div className="text-sm font-medium text-white truncate">
              {pickText(activePharmacy.name, lang)}
            </div>
            <div className="flex items-center gap-1 text-xs text-fern-300 mt-0.5 truncate">
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate">
                {pickText(activePharmacy.area, lang)}
              </span>
            </div>
          </motion.button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <TopHeader />

        {/* Mobile Pharmacy Branch Switcher Strip */}
        <div
          data-no-print
          className="lg:hidden px-4 pt-3 flex items-center gap-2 overflow-x-auto strip-scroll"
        >
          {PHARMACY_BRANCHES.map((branch) => {
            const selected = branch.id === activePharmacy.id;
            return (
              <button
                key={branch.id}
                type="button"
                onClick={() => setActivePharmacyId(branch.id)}
                className={`relative shrink-0 px-3 py-1.5 rounded-[8px] text-xs font-medium border transition-colors cursor-pointer ${
                  selected
                    ? 'border-fern-300 text-fern-950 font-semibold'
                    : 'bg-surface border-border-subtle text-ink-muted'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="mobile-branch-pill"
                    transition={GROUNDED_SPRING}
                    className="absolute inset-0 rounded-[7px] bg-fern-100"
                  />
                )}
                <span className="relative z-10">
                  {pickText(branch.name, lang)}
                </span>
              </button>
            );
          })}
        </div>

        <motion.main
          key={lang}
          initial={{ opacity: 0.85 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.18 }}
          className="flex-1 px-4 py-5 pb-28 sm:px-6 lg:px-8 lg:py-7 lg:pb-12"
        >
          <div className="max-w-5xl mx-auto">{children}</div>
        </motion.main>
      </div>

      {/* Mobile Floating Bottom Navigation Dock */}
      <nav
        data-no-print
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-4 left-4 right-20 z-30 rounded-[12px] bg-surface border border-border-subtle shadow-sm px-2 py-1.5 flex items-center justify-around"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-label={item.label}
              className={`relative flex flex-col items-center justify-center px-3 py-1.5 rounded-[8px] transition-colors cursor-pointer ${
                isActive ? 'text-fern-900' : 'text-ink-muted'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="mt-1 h-0.5 w-4 relative">
                {isActive && (
                  <motion.span
                    layoutId="mobile-dock-indicator"
                    transition={GROUNDED_SPRING}
                    className="absolute inset-0 rounded-full bg-fern-900"
                  />
                )}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Floating #0A1412 + Button */}
      <motion.button
        data-no-print
        type="button"
        whileTap={TAP_SCALE}
        transition={GROUNDED_SPRING}
        onClick={() => openQuickSheet('scan')}
        aria-label={t.quickSheet.title}
        className="fixed bottom-4 right-4 lg:bottom-8 lg:right-8 z-30 w-14 h-14 rounded-[12px] bg-fern-950 hover:bg-fern-900 text-white shadow-md flex items-center justify-center transition-colors cursor-pointer"
      >
        <Plus className="w-6 h-6" />
      </motion.button>
    </div>
  );
}
