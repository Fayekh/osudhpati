'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronRight, Search, Store, X } from 'lucide-react';
import { PATIENT_MEDICINES } from '@/data/medicines';
import { MANUFACTURERS } from '@/data/pharmacies';
import { PatientMedicine } from '@/data/types';
import { useLanguage } from '@/i18n/LanguageContext';
import { formatNumber, formatTakaDecimal, pickText } from '@/i18n/format';
import { useStore } from '@/context/StoreContext';
import { GROUNDED_SPRING, TAP_SCALE } from '@/lib/motion';
import { normalizeSearchQuery } from '@/lib/search';
import { MedicineDetailModal } from './MedicineDetailModal';

const INITIAL_BATCH_SIZE = 18;
const LOAD_STEP = 15;

export function HomeView() {
  const { lang, setLang, t } = useLanguage();
  const { setPharmacyGateOpen } = useStore();

  const [inputValue, setInputValue] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH_SIZE);
  const [isLoadingBatch, setIsLoadingBatch] = useState(false);
  const [selectedMedicineId, setSelectedMedicineId] = useState<string | null>(
    null
  );
  const [modalNearbyOpen, setModalNearbyOpen] = useState(false);

  const openMedicineDetails = (id: string) => {
    setSelectedMedicineId(id);
    setModalNearbyOpen(false);
  };

  const openMedicineNearby = (id: string) => {
    setSelectedMedicineId(id);
    setModalNearbyOpen(true);
  };

  const closeMedicineModal = () => {
    setSelectedMedicineId(null);
    setModalNearbyOpen(false);
  };

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadTimerRef = useRef<number | null>(null);

  // 150ms debounced search
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(inputValue);
      setVisibleCount(INITIAL_BATCH_SIZE);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [inputValue]);

  const filteredMedicines = useMemo(() => {
    const q = normalizeSearchQuery(debouncedQuery);
    if (!q) return PATIENT_MEDICINES;

    return PATIENT_MEDICINES.filter((med) => {
      const company = MANUFACTURERS[med.manufacturerId];
      const fields = [
        med.name.en,
        med.name.bn,
        med.generic.en,
        med.generic.bn,
        med.strength,
        company.name.en,
        company.name.bn,
        company.shortName.en,
        company.shortName.bn,
        ...med.searchAliases,
      ]
        .join(' ')
        .toLowerCase();
      return fields.includes(q);
    });
  }, [debouncedQuery]);

  const displayedMedicines = useMemo(
    () => filteredMedicines.slice(0, visibleCount),
    [filteredMedicines, visibleCount]
  );

  const hasMore = visibleCount < filteredMedicines.length;

  // IntersectionObserver progressive lazy loading
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || isLoadingBatch) return;

        setIsLoadingBatch(true);
        loadTimerRef.current = window.setTimeout(() => {
          setVisibleCount((prev) =>
            Math.min(prev + LOAD_STEP, filteredMedicines.length)
          );
          setIsLoadingBatch(false);
        }, 160);
      },
      { rootMargin: '140px' }
    );

    observer.observe(sentinel);
    return () => {
      observer.disconnect();
      if (loadTimerRef.current !== null) {
        window.clearTimeout(loadTimerRef.current);
      }
    };
  }, [filteredMedicines.length, hasMore, isLoadingBatch]);

  const selectedMedicine: PatientMedicine | null = useMemo(
    () => PATIENT_MEDICINES.find((m) => m.id === selectedMedicineId) ?? null,
    [selectedMedicineId]
  );

  const handleClear = () => {
    setInputValue('');
    setDebouncedQuery('');
    setVisibleCount(INITIAL_BATCH_SIZE);
  };

  return (
    <div className="min-h-screen bg-canvas text-fern-950 scroll-contain">
      {/* Minimal Sticky Top Bar */}
      <header className="sticky top-0 z-30 bg-canvas/95 backdrop-blur-xs">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-[7px] bg-fern-900 text-white shrink-0">
              <svg
                width="14"
                height="14"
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
            <span className="font-display text-lg font-semibold tracking-tight text-fern-950 truncate">
              {t.brandName}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Compact EN | বাংলা Toggle */}
            <div
              role="group"
              aria-label="Language"
              className="inline-flex items-center rounded-[8px] bg-surface border border-border-subtle p-0.5"
            >
              {(
                [
                  { id: 'en' as const, label: 'EN', minW: 'min-w-[34px]' },
                  { id: 'bn' as const, label: 'বাংলা', minW: 'min-w-[46px]' },
                ]
              ).map((opt) => {
                const active = lang === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLang(opt.id)}
                    className={`relative ${opt.minW} px-2 py-1 rounded-[6px] text-xs font-medium cursor-pointer transition-colors ${
                      active
                        ? 'text-fern-950 font-semibold'
                        : 'text-ink-muted hover:text-fern-950'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="home-lang-pill"
                        transition={GROUNDED_SPRING}
                        className="absolute inset-0 rounded-[6px] bg-fern-100"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Pharmacy Role Switcher Button */}
            <motion.button
              type="button"
              whileTap={TAP_SCALE}
              transition={GROUNDED_SPRING}
              onClick={() => setPharmacyGateOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-900 hover:bg-fern-700 text-white px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              <Store className="w-3.5 h-3.5 text-fern-100 shrink-0" />
              <span>{t.pharmacyButton}</span>
            </motion.button>
          </div>
        </div>

        {/* Sticky Full-Width Search Input */}
        <div className="max-w-6xl mx-auto px-4 pb-3">
          <div className="relative">
            <Search className="w-4 h-4 text-fern-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={t.home.searchPlaceholder}
              className="w-full rounded-[8px] bg-surface border border-border-subtle focus:border-fern-700 focus:outline-none pl-9 pr-9 py-2.5 text-sm text-fern-950 placeholder:text-ink-subtle transition-colors"
            />
            {inputValue.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                aria-label={t.home.clearSearch}
                className="w-7 h-7 rounded-[6px] hover:bg-canvas text-ink-muted hover:text-fern-950 flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Medicine Card Grid */}
      <motion.main
        key={lang}
        initial={{ opacity: 0.84 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.18 }}
        className="max-w-6xl mx-auto px-4 py-3 pb-10"
      >
        <div className="flex items-center justify-between text-xs text-ink-subtle mb-2 px-0.5 tabular-nums">
          <span>
            {formatNumber(filteredMedicines.length, lang)}{' '}
            {t.home.medicinesCount}
          </span>
        </div>

        {filteredMedicines.length === 0 ? (
          <div className="rounded-[8px] bg-surface border border-border-subtle p-8 text-center space-y-2.5">
            <h2 className="font-display text-base font-semibold text-fern-950">
              {t.home.noMatchTitle}
            </h2>
            <p className="text-xs sm:text-sm text-ink-subtle">
              {t.home.noMatchSub}
            </p>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center rounded-[8px] bg-fern-900 hover:bg-fern-700 text-white px-3.5 py-1.5 text-xs font-medium cursor-pointer"
            >
              {t.home.clearSearch}
            </button>
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedMedicines.map((med) => {
                const company = MANUFACTURERS[med.manufacturerId];
                const unitLabel =
                  med.dosageKind === 'syrup'
                    ? t.home.perBottle
                    : med.dosageKind === 'inhaler'
                      ? t.home.perInhaler
                      : t.home.perUnit;

                return (
                  <div
                    key={med.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => openMedicineDetails(med.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openMedicineDetails(med.id);
                      }
                    }}
                    className="med-row-cv bento-tile group rounded-[10px] bg-surface border border-border-subtle p-5 sm:p-6 min-h-[176px] flex flex-col justify-between gap-4 text-left cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base sm:text-lg font-semibold text-fern-950 leading-snug">
                            {pickText(med.name, lang)}
                          </span>
                          <span className="rounded-full bg-fern-100 text-fern-700 px-2.5 py-1 text-xs font-semibold leading-none shrink-0">
                            {med.strength}
                          </span>
                        </div>
                        <div className="text-xs sm:text-sm text-ink-muted truncate">
                          {pickText(med.generic, lang)} •{' '}
                          {pickText(med.dosageForm, lang)}
                        </div>
                        <div className="text-xs text-ink-subtle truncate">
                          {pickText(company.name, lang)}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="text-right tabular-nums">
                          <div className="font-display text-base sm:text-lg font-semibold text-fern-950 leading-tight">
                            {formatTakaDecimal(med.unitPriceTaka, lang)}
                          </div>
                          <div className="text-xs text-ink-subtle leading-tight mt-0.5">
                            {unitLabel}
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-fern-300 group-hover:text-fern-700 transition-transform group-hover:translate-x-0.5 shrink-0" />
                      </div>
                    </div>

                    <div className="pt-3.5 border-t border-border-subtle flex items-center justify-between gap-2">
                      <span className="text-xs text-ink-subtle truncate">
                        {t.home.tapForDetails}
                      </span>
                      <motion.button
                        type="button"
                        whileTap={TAP_SCALE}
                        transition={GROUNDED_SPRING}
                        onClick={(e) => {
                          e.stopPropagation();
                          openMedicineNearby(med.id);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-100/75 hover:bg-fern-100 text-fern-900 px-3 py-1.5 text-xs font-semibold transition-colors shrink-0 cursor-pointer"
                      >
                        <Store className="w-3.5 h-3.5 text-fern-700 shrink-0" />
                        <span>{t.home.nearbyPharmacy}</span>
                      </motion.button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Exact-height shimmer placeholders during progressive lazy mount */}
            {isLoadingBatch && (
              <div
                aria-label={t.home.loadingMore}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4"
              >
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="h-[176px] rounded-[10px] bg-surface border border-border-subtle p-5 sm:p-6 flex flex-col justify-between shimmer-bar"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-2.5 flex-1">
                        <div className="flex items-center gap-2">
                          <div className="h-4.5 w-28 rounded bg-border-subtle/70" />
                          <div className="h-5 w-14 rounded-full bg-fern-100/80" />
                        </div>
                        <div className="h-3.5 w-40 rounded bg-border-subtle/60" />
                        <div className="h-3 w-32 rounded bg-border-subtle/45" />
                      </div>
                      <div className="space-y-1.5 text-right">
                        <div className="h-4.5 w-14 rounded bg-border-subtle/70 ml-auto" />
                        <div className="h-3 w-12 rounded bg-border-subtle/50 ml-auto" />
                      </div>
                    </div>
                    <div className="pt-3.5 border-t border-border-subtle flex items-center justify-between gap-2">
                      <div className="h-3 w-32 rounded bg-border-subtle/50" />
                      <div className="h-7 w-28 rounded-[8px] bg-fern-100/70" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Bottom IntersectionObserver Sentinel */}
            {hasMore && (
              <div ref={sentinelRef} className="h-4 mt-2" aria-hidden="true" />
            )}
          </div>
        )}
      </motion.main>

      <MedicineDetailModal
        medicine={selectedMedicine}
        nearbyOpen={modalNearbyOpen}
        onToggleNearby={() => setModalNearbyOpen((o) => !o)}
        onClose={closeMedicineModal}
        onSwitchMedicine={(med) => setSelectedMedicineId(med.id)}
      />
    </div>
  );
}
