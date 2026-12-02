'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  Flag,
  MapPin,
  Maximize2,
  Minimize2,
  PackageCheck,
  Send,
  Store,
} from 'lucide-react';
import { MANUFACTURERS, PHARMACY_BRANCHES } from '@/data/pharmacies';
import { AREA_SHORTAGES } from '@/data/suppliers';
import { ManufacturerId, ReturnStep } from '@/data/types';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  formatDateShort,
  formatNumber,
  formatTaka,
  pickText,
} from '@/i18n/format';
import { useStore } from '@/context/StoreContext';
import { GROUNDED_SPRING, TAP_SCALE } from '@/lib/motion';
import { CompanySelect } from '@/components/ui/CompanySelect';

function stepIndex(step: ReturnStep): number {
  if (step === 'flagged') return 0;
  if (step === 'sent') return 1;
  return 2;
}

type BentoTileKey = 'returns' | 'shortages' | 'requests';

export function SupplierView() {
  const { lang, setLang, t } = useLanguage();
  const {
    setRole,
    setPharmacyGateOpen,
    returnClaims,
    advanceReturnStep,
    setActiveReturnSheetId,
    supplierRequests,
    markSupplierRequestDispatched,
  } = useStore();

  const [companyFilter, setCompanyFilter] = useState<ManufacturerId | 'all'>(
    'all'
  );
  const [expandedTile, setExpandedTile] = useState<BentoTileKey | null>(null);

  const filteredClaims = useMemo(() => {
    if (companyFilter === 'all') return returnClaims;
    return returnClaims.filter((c) => c.manufacturerId === companyFilter);
  }, [companyFilter, returnClaims]);

  const filteredRequests = useMemo(() => {
    if (companyFilter === 'all') return supplierRequests;
    return supplierRequests.filter((r) => r.manufacturerId === companyFilter);
  }, [companyFilter, supplierRequests]);

  const filteredShortages = useMemo(() => {
    if (companyFilter === 'all') return AREA_SHORTAGES;
    return AREA_SHORTAGES.filter((s) => s.manufacturerId === companyFilter);
  }, [companyFilter]);

  const companyIds = Object.keys(MANUFACTURERS) as ManufacturerId[];

  const toggleExpand = (tile: BentoTileKey) => {
    setExpandedTile((prev) => (prev === tile ? null : tile));
  };

  return (
    <div className="min-h-screen bg-canvas text-fern-950">
      {/* Minimal Sticky Top Bar */}
      <header className="sticky top-0 z-20 bg-canvas/95 backdrop-blur-xs px-4 py-3 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <motion.button
              type="button"
              whileTap={TAP_SCALE}
              transition={GROUNDED_SPRING}
              onClick={() => setRole('home')}
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-surface hover:bg-fern-100 border border-border-subtle px-3 py-1.5 text-xs sm:text-sm font-medium text-fern-950 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-fern-700" />
              <span>{t.backToHome}</span>
            </motion.button>

            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-semibold text-fern-950 truncate">
                {t.supplierView.heading}
              </h1>
              <p className="text-xs text-ink-subtle truncate hidden sm:block">
                {t.supplierView.subheading}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPharmacyGateOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-surface hover:bg-fern-100 border border-border-subtle px-3 py-1.5 text-xs font-medium text-fern-950 cursor-pointer"
            >
              <Store className="w-3.5 h-3.5 text-fern-700" />
              <span>{t.switchRole}</span>
            </button>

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
                        layoutId="supplier-lang-pill"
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

      <motion.main
        key={lang}
        initial={{ opacity: 0.85 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.18 }}
        className="max-w-6xl mx-auto px-4 py-5 sm:px-6 lg:px-8 space-y-5 pb-12"
      >
        {/* Company Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CompanySelect
            value={companyFilter}
            onChange={setCompanyFilter}
            allLabel={t.supplierView.filterAllCompanies}
            companyIds={companyIds}
            ariaLabel={t.register.colCompany}
          />
        </div>

        {/* 12-Column Expandable Bento Grid Showing Full Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Bento Tile 1: 01 Incoming Return Sheets */}
          <motion.section
            layout
            transition={GROUNDED_SPRING}
            className={`${
              expandedTile === 'returns' ? 'lg:col-span-12' : 'lg:col-span-7'
            } rounded-[12px] bg-surface border border-border-subtle p-4 sm:p-5 space-y-4`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-display text-xl font-semibold text-fern-500 tabular-nums leading-none">
                  {t.suppliers.sec01Num}
                </span>
                <h2 className="font-display text-lg font-semibold text-fern-950 truncate">
                  {t.supplierView.incomingReturns}
                </h2>
                <span className="rounded-[6px] bg-fern-100 text-fern-700 px-2 py-0.5 text-xs font-semibold tabular-nums shrink-0">
                  {formatNumber(filteredClaims.length, lang)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => toggleExpand('returns')}
                className="hidden lg:inline-flex items-center gap-1.5 rounded-[8px] bg-canvas hover:bg-fern-100 border border-border-subtle px-2.5 py-1 text-xs font-medium text-fern-950 transition-colors cursor-pointer shrink-0"
              >
                {expandedTile === 'returns' ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5 text-fern-700" />
                    <span>{t.supplierView.collapseCard}</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5 text-fern-700" />
                    <span>{t.supplierView.expandCard}</span>
                  </>
                )}
              </button>
            </div>

            {filteredClaims.length === 0 ? (
              <div className="rounded-[8px] bg-canvas border border-border-subtle p-6 text-center text-sm text-ink-muted">
                {t.supplierView.noReturns}
              </div>
            ) : (
              <div
                className={`grid grid-cols-1 ${
                  expandedTile === 'returns' ? 'md:grid-cols-2' : ''
                } gap-3`}
              >
                <AnimatePresence initial={false}>
                  {filteredClaims.map((claim) => {
                    const company = MANUFACTURERS[claim.manufacturerId];
                    const idx = stepIndex(claim.step);
                    const steps = [
                      {
                        key: 'flagged',
                        label: t.suppliers.stepFlagged,
                        icon: Flag,
                        done: idx >= 0,
                      },
                      {
                        key: 'sent',
                        label: t.suppliers.stepSent,
                        icon: Send,
                        done: idx >= 1,
                      },
                      {
                        key: 'picked_up',
                        label: t.suppliers.stepPickedUp,
                        icon: PackageCheck,
                        done: idx >= 2,
                      },
                    ];

                    return (
                      <motion.div
                        layout
                        key={claim.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={GROUNDED_SPRING}
                        className="rounded-[10px] bg-canvas/70 border border-border-subtle p-4 flex flex-col justify-between gap-3.5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-[11px] text-ink-muted tabular-nums">
                              {claim.claimNo} —{' '}
                              {formatDateShort(claim.createdDate, lang)}
                            </div>
                            <div className="font-display text-sm sm:text-base font-semibold text-fern-950 mt-0.5 truncate">
                              {pickText(company.name, lang)}
                            </div>
                            <div className="text-xs text-ink-subtle mt-0.5 truncate">
                              {claim.medicineNames
                                .map((m) => pickText(m, lang))
                                .join(', ')}{' '}
                              ({formatNumber(claim.totalStrips, lang)}{' '}
                              {t.units.strips})
                            </div>
                          </div>
                          <div className="font-display text-base sm:text-lg font-semibold text-fern-900 tabular-nums shrink-0">
                            {formatTaka(claim.totalValueTaka, lang)}
                          </div>
                        </div>

                        <div className="flex items-center">
                          {steps.map((st, sIdx) => {
                            const StepIcon = st.icon;
                            const nextDone =
                              sIdx === 0 ? idx >= 1 : sIdx === 1 ? idx >= 2 : false;
                            return (
                              <React.Fragment key={st.key}>
                                <div className="flex flex-col items-center gap-1 shrink-0">
                                  <span
                                    className={`w-7 h-7 rounded-full flex items-center justify-center border ${
                                      st.done
                                        ? 'bg-fern-100 border-fern-300 text-fern-900'
                                        : 'bg-surface border-border-subtle text-ink-muted'
                                    }`}
                                  >
                                    <StepIcon className="w-3.5 h-3.5" />
                                  </span>
                                  <span className="text-[11px] font-medium text-fern-950">
                                    {st.label}
                                  </span>
                                </div>
                                {sIdx < 2 && (
                                  <div
                                    className={`flex-1 mx-2 mb-4 h-0 border-t-2 ${
                                      nextDone
                                        ? 'border-solid border-fern-700'
                                        : 'border-dotted border-fern-300'
                                    }`}
                                  />
                                )}
                              </React.Fragment>
                            );
                          })}
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-border-subtle">
                          <button
                            type="button"
                            onClick={() => setActiveReturnSheetId(claim.id)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-fern-700 hover:text-fern-950 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>{t.suppliers.openReturnSheet}</span>
                          </button>

                          {claim.step !== 'picked_up' ? (
                            <motion.button
                              type="button"
                              whileTap={TAP_SCALE}
                              transition={GROUNDED_SPRING}
                              onClick={() => advanceReturnStep(claim.id)}
                              className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-900 hover:bg-fern-700 text-white px-3 py-1.5 text-xs font-medium cursor-pointer"
                            >
                              <span>
                                {claim.step === 'flagged'
                                  ? t.suppliers.advanceToSent
                                  : t.suppliers.advanceToPickedUp}
                              </span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </motion.button>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-[6px] bg-fern-100 text-fern-700 px-2.5 py-1 text-xs font-semibold">
                              <Check className="w-3.5 h-3.5" />
                              <span>{t.suppliers.completedLabel}</span>
                            </span>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </motion.section>

          {/* Bento Tile 2: 03 Area Shortages (Dark Midnight Fern Bento Tile) */}
          <motion.section
            layout
            transition={GROUNDED_SPRING}
            className={`${
              expandedTile === 'shortages' ? 'lg:col-span-12' : 'lg:col-span-5'
            } rounded-[12px] bg-fern-900 text-white p-4 sm:p-5 space-y-4`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-display text-xl font-semibold text-fern-300 tabular-nums leading-none">
                  {t.suppliers.sec03Num}
                </span>
                <h2 className="font-display text-lg font-semibold text-white truncate">
                  {t.supplierView.areaShortages}
                </h2>
                <span className="rounded-[6px] bg-fern-700 text-fern-100 px-2 py-0.5 text-xs font-semibold tabular-nums shrink-0">
                  {formatNumber(filteredShortages.length, lang)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => toggleExpand('shortages')}
                className="hidden lg:inline-flex items-center gap-1.5 rounded-[8px] bg-fern-700/70 hover:bg-fern-700 px-2.5 py-1 text-xs font-medium text-fern-100 transition-colors cursor-pointer shrink-0"
              >
                {expandedTile === 'shortages' ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span>{t.supplierView.collapseCard}</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>{t.supplierView.expandCard}</span>
                  </>
                )}
              </button>
            </div>

            <div
              className={`grid grid-cols-1 ${
                expandedTile === 'shortages' ? 'md:grid-cols-2' : ''
              } gap-2.5`}
            >
              <AnimatePresence initial={false}>
                {filteredShortages.map((item) => {
                  const company = MANUFACTURERS[item.manufacturerId];
                  return (
                    <motion.div
                      layout
                      key={item.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={GROUNDED_SPRING}
                      className="rounded-[10px] bg-surface text-fern-950 p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-display text-sm font-semibold text-fern-950 truncate">
                            {pickText(item.medicineName, lang)}
                          </span>
                          <span
                            className={`rounded-[6px] px-2 py-0.5 text-[11px] font-semibold shrink-0 ${
                              item.severity === 'urgent'
                                ? 'bg-urgent-bg text-urgent-fg'
                                : 'bg-warn-bg text-warn-fg'
                            }`}
                          >
                            {item.severity === 'urgent'
                              ? t.supplierView.urgentShortage
                              : t.supplierView.watchShortage}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-ink-subtle truncate">
                          <MapPin className="w-3.5 h-3.5 text-fern-500 shrink-0" />
                          <span className="truncate">
                            {pickText(item.area, lang)} —{' '}
                            {pickText(company.shortName, lang)}
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0 tabular-nums">
                        <div className="font-display text-base font-semibold text-fern-900">
                          {formatNumber(item.stripsNeeded, lang)}
                        </div>
                        <div className="text-[11px] text-ink-subtle">
                          {t.supplierView.stripsNeeded}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </motion.section>

          {/* Bento Tile 3: 02 Restock Requests (Full-Width Editorial Green Bento Tile) */}
          <motion.section
            layout
            transition={GROUNDED_SPRING}
            className="lg:col-span-12 rounded-[12px] bg-fern-700 text-white p-4 sm:p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-display text-xl font-semibold text-fern-100 tabular-nums leading-none">
                  {t.suppliers.sec02Num}
                </span>
                <h2 className="font-display text-lg font-semibold text-white truncate">
                  {t.supplierView.restockRequests}
                </h2>
                <span className="rounded-[6px] bg-fern-900/60 text-fern-100 px-2 py-0.5 text-xs font-semibold tabular-nums shrink-0">
                  {formatNumber(filteredRequests.length, lang)}
                </span>
              </div>
            </div>

            {filteredRequests.length === 0 ? (
              <div className="rounded-[10px] bg-surface text-ink-muted p-6 text-center text-sm">
                {t.supplierView.noRequests}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <AnimatePresence initial={false}>
                  {filteredRequests.map((req) => {
                    const branch = PHARMACY_BRANCHES.find(
                      (p) => p.id === req.pharmacyId
                    );
                    const company = MANUFACTURERS[req.manufacturerId];
                    return (
                      <motion.div
                        layout
                        key={req.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={GROUNDED_SPRING}
                        className="rounded-[10px] bg-surface text-fern-950 p-4 flex flex-col justify-between gap-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-[11px] text-ink-muted tabular-nums">
                              {req.orderNo} —{' '}
                              {pickText(company.shortName, lang)}
                            </div>
                            <div className="font-display text-base font-semibold text-fern-950 mt-0.5">
                              {pickText(req.medicineName, lang)} {req.strength}
                            </div>
                            {branch && (
                              <div className="text-xs text-ink-subtle mt-0.5 truncate">
                                {pickText(branch.name, lang)} —{' '}
                                {pickText(branch.area, lang)}
                              </div>
                            )}
                          </div>

                          <div className="text-right shrink-0 tabular-nums">
                            <div className="font-display text-base font-semibold text-fern-900">
                              {formatTaka(req.estimateTaka, lang)}
                            </div>
                            <div className="text-xs text-ink-subtle">
                              {formatNumber(req.boxesRequested, lang)}{' '}
                              {t.units.boxes}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-end pt-2 border-t border-border-subtle">
                          {req.dispatched ? (
                            <span className="inline-flex items-center gap-1 rounded-[6px] bg-fern-100 text-fern-700 px-2.5 py-1 text-xs font-semibold">
                              <Check className="w-3.5 h-3.5" />
                              <span>{t.supplierView.dispatchedBadge}</span>
                            </span>
                          ) : (
                            <motion.button
                              type="button"
                              whileTap={TAP_SCALE}
                              transition={GROUNDED_SPRING}
                              onClick={() =>
                                markSupplierRequestDispatched(req.id)
                              }
                              className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-900 hover:bg-fern-950 text-white px-3.5 py-1.5 text-xs font-medium cursor-pointer"
                            >
                              <span>{t.supplierView.markDispatched}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </motion.button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </motion.section>
        </div>
      </motion.main>
    </div>
  );
}
