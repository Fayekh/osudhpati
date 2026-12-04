'use client';

import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  FileText,
  Flag,
  Minus,
  PackageCheck,
  Plus,
  Send,
} from 'lucide-react';
import { GROUNDED_SPRING, TAP_SCALE } from '@/lib/motion';
import { SectionErrorBoundary } from '@/components/ui/SectionErrorBoundary';
import { MANUFACTURERS } from '@/data/pharmacies';
import { ReturnStep } from '@/data/types';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  formatDateShort,
  formatNumber,
  formatTaka,
  pickText,
} from '@/i18n/format';
import { useStore } from '@/context/StoreContext';
import { MonthlyLossChart } from './MonthlyLossChart';

function stepIndex(step: ReturnStep): number {
  if (step === 'flagged') return 0;
  if (step === 'sent') return 1;
  return 2;
}

export function SuppliersRestockView() {
  const { lang, t } = useLanguage();
  const {
    batches,
    returnClaims,
    monthlyLoss,
    restockOrderMap,
    advanceReturnStep,
    setActiveReturnSheetId,
    toggleRestockOrder,
    submitRestockOrders,
  } = useStore();

  const lowStockBatches = useMemo(
    () =>
      batches
        .filter((b) => b.quantityStrips <= b.reorderLevel)
        .sort((a, b) => a.quantityStrips - b.quantityStrips),
    [batches]
  );

  const orderEntries = Object.entries(restockOrderMap).filter(
    ([, boxes]) => boxes > 0
  );

  const orderTotalTaka = orderEntries.reduce((sum, [batchId, boxes]) => {
    const batch = batches.find((b) => b.id === batchId);
    return sum + (batch ? batch.packCostTaka * boxes : 0);
  }, 0);

  return (
    <div className="space-y-8">
      {/* 01 Return List */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div className="flex items-start gap-3.5">
            <span className="font-display text-2xl font-semibold text-fern-500 tabular-nums leading-none pt-0.5">
              {t.suppliers.sec01Num}
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold text-fern-950 leading-tight">
                {t.suppliers.sec01Title}
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
                {t.suppliers.sec01Sub}
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            whileTap={TAP_SCALE}
            transition={GROUNDED_SPRING}
            onClick={() => setActiveReturnSheetId('mpo-all')}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-[8px] bg-fern-900 hover:bg-fern-700 text-white px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer shrink-0"
          >
            <FileText className="w-4 h-4" />
            <span>{t.suppliers.openGroupedReturnSheet}</span>
          </motion.button>
        </div>

        {returnClaims.length === 0 ? (
          <div className="rounded-[10px] bg-surface border border-border-subtle p-8 text-center text-sm text-ink-muted">
            {t.suppliers.noReturns}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {returnClaims.map((claim) => {
              const company = MANUFACTURERS[claim.manufacturerId];
              const idx = stepIndex(claim.step);

              const steps = [
                {
                  key: 'flagged',
                  label: t.suppliers.stepFlagged,
                  icon: Flag,
                  done: idx >= 0,
                  active: idx === 0,
                },
                {
                  key: 'sent',
                  label: t.suppliers.stepSent,
                  icon: Send,
                  done: idx >= 1,
                  active: idx === 1,
                },
                {
                  key: 'picked_up',
                  label: t.suppliers.stepPickedUp,
                  icon: PackageCheck,
                  done: idx >= 2,
                  active: idx === 2,
                },
              ];

              return (
                <div
                  key={claim.id}
                  className="rounded-[10px] bg-surface border border-border-subtle p-4 sm:p-5 flex flex-col justify-between gap-4"
                >
                  {/* Top Info */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs text-ink-muted tabular-nums">
                        {claim.claimNo} —{' '}
                        {formatDateShort(claim.createdDate, lang)}
                      </div>
                      <div className="font-display text-base font-semibold text-fern-950 mt-0.5 truncate">
                        {pickText(company.name, lang)}
                      </div>
                      <div className="text-xs text-ink-muted mt-0.5 truncate">
                        {claim.medicineNames
                          .map((m) => pickText(m, lang))
                          .join(', ')}{' '}
                        ({formatNumber(claim.totalStrips, lang)}{' '}
                        {t.units.strips})
                      </div>
                    </div>

                    <div className="font-display text-lg font-semibold text-fern-950 tabular-nums shrink-0">
                      {formatTaka(claim.totalValueTaka, lang)}
                    </div>
                  </div>

                  {/* Dotted 3-Step Indicator (Flagged — Sent ··· Picked Up) */}
                  <div className="py-2">
                    <div className="flex items-center">
                      {steps.map((st, sIdx) => {
                        const StepIcon = st.icon;
                        const nextDone =
                          sIdx === 0 ? idx >= 1 : sIdx === 1 ? idx >= 2 : false;
                        return (
                          <React.Fragment key={st.key}>
                            <div className="flex flex-col items-center gap-1.5 shrink-0">
                              <span
                                className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors ${
                                  st.done
                                    ? 'bg-fern-100 border-fern-300 text-fern-900'
                                    : 'bg-canvas border-border-subtle text-ink-muted'
                                }`}
                              >
                                <StepIcon className="w-3.5 h-3.5" />
                              </span>
                              <span
                                className={`text-[11px] font-medium whitespace-nowrap ${
                                  st.done ? 'text-fern-950' : 'text-ink-muted'
                                }`}
                              >
                                {st.label}
                              </span>
                            </div>

                            {sIdx < 2 && (
                              <div
                                className={`flex-1 mx-2 mb-5 h-0 border-t-2 ${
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
                  </div>

                  {/* Actions */}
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
                        className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-900 hover:bg-fern-700 text-white px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                      >
                        <span>
                          {claim.step === 'flagged'
                            ? t.suppliers.advanceToSent
                            : t.suppliers.advanceToPickedUp}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </motion.button>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-[8px] bg-fern-100 text-fern-700 px-3 py-1 text-xs font-semibold">
                        <Check className="w-3.5 h-3.5" />
                        <span>{t.suppliers.completedLabel}</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 02 Low-Stock Orders (Editorial Green Block) */}
      <section className="rounded-[10px] bg-fern-700 text-white p-5 sm:p-7">
        <div className="flex items-start gap-3.5 mb-5">
          <span className="font-display text-2xl font-semibold text-fern-100 tabular-nums leading-none pt-0.5">
            {t.suppliers.sec02Num}
          </span>
          <div>
            <h2 className="font-display text-xl font-semibold text-white leading-tight">
              {t.suppliers.sec02Title}
            </h2>
            <p className="text-xs sm:text-sm text-fern-100/90 mt-0.5">
              {t.suppliers.sec02Sub}
            </p>
          </div>
        </div>

        {lowStockBatches.length === 0 ? (
          <div className="rounded-[8px] bg-surface text-fern-950 p-6 text-center text-sm text-ink-muted">
            {t.suppliers.noLowStock}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {lowStockBatches.map((batch) => {
              const company = MANUFACTURERS[batch.manufacturerId];
              const qtyBoxes = restockOrderMap[batch.id] ?? 0;

              return (
                <div
                  key={batch.id}
                  className="rounded-[8px] bg-surface text-fern-950 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-display font-semibold text-base text-fern-950">
                        {pickText(batch.name, lang)}
                      </span>
                      <span className="rounded-[8px] bg-warn-bg text-warn-fg px-2 py-0.5 text-[11px] font-semibold shrink-0 tabular-nums">
                        {formatNumber(batch.quantityStrips, lang)}{' '}
                        {t.units.strips}
                      </span>
                    </div>
                    <div className="text-xs text-ink-muted mt-1">
                      {pickText(company.shortName, lang)} —{' '}
                      {pickText(batch.generic, lang)}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-border-subtle">
                    <div className="text-xs text-ink-muted tabular-nums">
                      <span className="font-semibold text-fern-950 text-sm">
                        {formatTaka(batch.packCostTaka, lang)}
                      </span>{' '}
                      {t.units.perBox}
                    </div>

                    {qtyBoxes > 0 ? (
                      <div className="inline-flex items-center gap-2 rounded-[8px] bg-fern-100 px-2 py-1">
                        <button
                          type="button"
                          onClick={() => toggleRestockOrder(batch.id, -1)}
                          aria-label="Decrease"
                          className="w-6 h-6 rounded-[8px] bg-surface text-fern-950 flex items-center justify-center hover:bg-canvas cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-semibold text-fern-950 tabular-nums min-w-[38px] text-center">
                          {formatNumber(qtyBoxes, lang)} {t.units.boxes}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleRestockOrder(batch.id, 1)}
                          aria-label="Increase"
                          className="w-6 h-6 rounded-[8px] bg-fern-900 text-white flex items-center justify-center hover:bg-fern-700 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleRestockOrder(batch.id, 2)}
                        aria-label={t.suppliers.addToOrder}
                        className="inline-flex items-center gap-1 rounded-[8px] bg-fern-900 hover:bg-fern-950 text-white px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{t.suppliers.addToOrder}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Order Summary Footer */}
        {orderEntries.length > 0 && (
          <div className="mt-5 rounded-[8px] bg-fern-900/90 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-fern-100 tabular-nums">
              <span className="font-semibold text-white">
                {formatNumber(orderEntries.length, lang)}{' '}
                {t.suppliers.selectedItems}
              </span>{' '}
              — {t.suppliers.totalEstimate}:{' '}
              <span className="font-semibold text-white">
                {formatTaka(orderTotalTaka, lang)}
              </span>
            </div>

            <motion.button
              type="button"
              whileTap={TAP_SCALE}
              transition={GROUNDED_SPRING}
              onClick={submitRestockOrders}
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-100 hover:bg-white text-fern-950 px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>{t.suppliers.placeOrder}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </motion.button>
          </div>
        )}
      </section>

      {/* 03 Monthly Loss Check */}
      <section>
        <div className="flex items-start gap-3.5 mb-4">
          <span className="font-display text-2xl font-semibold text-fern-500 tabular-nums leading-none pt-0.5">
            {t.suppliers.sec03Num}
          </span>
          <div>
            <h2 className="font-display text-xl font-semibold text-fern-950 leading-tight">
              {t.suppliers.sec03Title}
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
              {t.suppliers.sec03Sub}
            </p>
          </div>
        </div>

        <div className="rounded-[10px] bg-surface border border-border-subtle p-4 sm:p-6">
          <SectionErrorBoundary
            title={t.fallback.sectionErrorTitle}
            description={t.fallback.sectionErrorBody}
            retryLabel={t.fallback.retryButton}
          >
            <MonthlyLossChart data={monthlyLoss} />
          </SectionErrorBoundary>
        </div>
      </section>
    </div>
  );
}
