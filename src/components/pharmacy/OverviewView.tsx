'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Clock,
  Mic,
  PackageCheck,
  ScanLine,
  ShoppingBag,
} from 'lucide-react';
import { GROUNDED_SPRING, TAP_SCALE } from '@/lib/motion';
import { MANUFACTURERS } from '@/data/pharmacies';
import { getDaysToExpiry, getExpiryBucket } from '@/data/types';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  formatNumber,
  formatTaka,
  pickText,
} from '@/i18n/format';
import { useStore } from '@/context/StoreContext';

type ActionFilter = 'all' | 'expiring' | 'low_stock' | 'holds';

export function OverviewView() {
  const { lang, t } = useLanguage();
  const {
    batches,
    returnClaims,
    patientHolds,
    completedActionIds,
    restockOrderMap,
    setActiveTab,
    setExpiryFilter,
    pullBatch,
    markPrioritySale,
    toggleRestockOrder,
    updatePatientHoldStatus,
    toggleActionDone,
    openQuickSheet,
  } = useStore();

  const [actionFilter, setActionFilter] = useState<ActionFilter>('all');

  const settledClaims = returnClaims.filter((c) => c.step === 'picked_up');
  const settledValue = settledClaims.reduce(
    (sum, c) => sum + c.totalValueTaka,
    0
  );
  // Base savings from pulled/prevented waste this month + settled claims
  const savedThisMonthTaka = 18400 + settledValue;
  const totalClaims = returnClaims.length || 1;
  const claimProgressPct = Math.round(
    (settledClaims.length / totalClaims) * 100
  );

  const windowStats = useMemo(() => {
    const activeBatches = batches.filter((b) => b.status !== 'pulled');
    const win90to120 = activeBatches.filter(
      (b) => getExpiryBucket(b.expiryDate) === '90to120'
    );
    const win60to90 = activeBatches.filter(
      (b) => getExpiryBucket(b.expiryDate) === '60to90'
    );
    const winUnder60 = activeBatches.filter(
      (b) => getExpiryBucket(b.expiryDate) === 'under60'
    );

    const calc = (list: typeof activeBatches) => ({
      count: list.length,
      value: list.reduce(
        (sum, b) => sum + b.quantityStrips * b.unitPriceTaka,
        0
      ),
    });

    const w1 = calc(win90to120);
    const w2 = calc(win60to90);
    const w3 = calc(winUnder60);
    const maxVal = Math.max(w1.value, w2.value, w3.value, 1);

    return [
      {
        key: '90to120' as const,
        rangeLabel: t.overview.window90to120,
        statusLabel: t.overview.window90to120Label,
        count: w1.count,
        value: w1.value,
        pct: Math.max(18, Math.round((w1.value / maxVal) * 100)),
        badgeClass: 'bg-fern-100 text-fern-700',
        barClass: 'bg-fern-700',
      },
      {
        key: '60to90' as const,
        rangeLabel: t.overview.window60to90,
        statusLabel: t.overview.window60to90Label,
        count: w2.count,
        value: w2.value,
        pct: Math.max(18, Math.round((w2.value / maxVal) * 100)),
        badgeClass: 'bg-warn-bg text-warn-fg',
        barClass: 'bg-warn-fg',
      },
      {
        key: 'under60' as const,
        rangeLabel: t.overview.windowUnder60,
        statusLabel: t.overview.windowUnder60Label,
        count: w3.count,
        value: w3.value,
        pct: Math.max(18, Math.round((w3.value / maxVal) * 100)),
        badgeClass: 'bg-urgent-bg text-urgent-fg',
        barClass: 'bg-urgent-fg',
      },
    ];
  }, [batches, t]);

  const expiringPullItems = useMemo(
    () =>
      batches
        .filter(
          (b) =>
            b.status === 'active' &&
            getExpiryBucket(b.expiryDate) !== 'safe'
        )
        .sort(
          (a, b) =>
            getDaysToExpiry(a.expiryDate) - getDaysToExpiry(b.expiryDate)
        )
        .slice(0, 5),
    [batches]
  );

  const lowStockItems = useMemo(
    () =>
      batches
        .filter((b) => b.quantityStrips <= b.reorderLevel)
        .sort((a, b) => a.quantityStrips - b.quantityStrips),
    [batches]
  );

  const activeHolds = useMemo(
    () => patientHolds.filter((h) => h.status !== 'collected'),
    [patientHolds]
  );

  const showExpiring = actionFilter === 'all' || actionFilter === 'expiring';
  const showLowStock = actionFilter === 'all' || actionFilter === 'low_stock';
  const showHolds = actionFilter === 'all' || actionFilter === 'holds';

  const visibleCount =
    (showExpiring ? expiringPullItems.length : 0) +
    (showLowStock ? lowStockItems.length : 0) +
    (showHolds ? activeHolds.length : 0);

  return (
    <div className="space-y-6">
      {/* Dark #17322E Summary Card + Quick Counter Triggers */}
      <section className="rounded-[10px] bg-fern-900 text-white p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <p className="text-sm text-fern-300">{t.overview.savedThisMonth}</p>
            <p className="mt-1 font-display text-4xl sm:text-5xl font-semibold tracking-tight tabular-nums">
              {formatTaka(savedThisMonthTaka, lang)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <motion.button
              type="button"
              whileTap={TAP_SCALE}
              transition={GROUNDED_SPRING}
              onClick={() => openQuickSheet('scan')}
              className="inline-flex items-center gap-2 rounded-[8px] bg-fern-700 hover:bg-fern-500 text-white px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              <ScanLine className="w-4 h-4" />
              <span>{t.quickSheet.tabScanBill}</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={TAP_SCALE}
              transition={GROUNDED_SPRING}
              onClick={() => openQuickSheet('voice')}
              className="inline-flex items-center gap-2 rounded-[8px] bg-fern-950/60 hover:bg-fern-950 text-fern-100 border border-fern-700 px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              <Mic className="w-4 h-4" />
              <span>{t.quickSheet.tabVoiceOut}</span>
            </motion.button>
          </div>
        </div>

        {/* Return Claims Progress Bar */}
        <div className="mt-6 pt-5 border-t border-fern-700/70">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-2.5">
            <span className="text-fern-100 font-medium">
              {t.overview.returnProgress}
            </span>
            <span className="text-fern-300 tabular-nums">
              {formatNumber(settledClaims.length, lang)} /{' '}
              {formatNumber(returnClaims.length, lang)}{' '}
              {t.overview.settledClaims}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex-1 h-2 rounded-[8px] bg-fern-300/30 overflow-hidden">
              <div
                className="h-full rounded-[8px] bg-fern-100 transition-transform"
                style={{ width: `${claimProgressPct}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('suppliers')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-fern-100 hover:text-white shrink-0 cursor-pointer"
            >
              <span>{t.overview.viewReturns}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Horizontal Expiry Window Strip */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-semibold text-fern-950">
            {t.overview.expiryWindowsHeading}
          </h2>
          <button
            type="button"
            onClick={() => {
              setExpiryFilter('all');
              setActiveTab('expiry');
            }}
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-fern-700 hover:text-fern-950 cursor-pointer"
          >
            <span>{t.navExpiry}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {windowStats.map((win) => (
            <button
              key={win.key}
              type="button"
              onClick={() => {
                setExpiryFilter(win.key);
                setActiveTab('expiry');
              }}
              className="text-left rounded-[10px] bg-surface border border-border-subtle hover:border-fern-300 p-4 sm:p-5 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1 text-xs font-semibold ${win.badgeClass}`}
                >
                  <span className="tabular-nums">{win.rangeLabel}</span>
                  <span>·</span>
                  <span>{win.statusLabel}</span>
                </span>
                <span className="text-xs text-ink-muted tabular-nums">
                  {formatNumber(win.count, lang)} {t.units.batches}
                </span>
              </div>

              <div className="font-display text-2xl font-semibold text-fern-950 tabular-nums">
                {formatTaka(win.value, lang)}
              </div>
              <div className="text-xs text-ink-muted mt-0.5">
                {t.overview.atRiskLabel}
              </div>

              <div className="mt-4 h-1.5 w-full rounded-[8px] bg-canvas overflow-hidden">
                <div
                  className={`h-full rounded-full ${win.barClass}`}
                  style={{ width: `${win.pct}%` }}
                />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Today's Actions */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-display text-lg font-semibold text-fern-950">
              {t.overview.todaysActionsHeading}
            </h2>
            <span className="text-xs text-ink-muted tabular-nums">
              {formatNumber(visibleCount, lang)} {t.overview.pendingCount}
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto strip-scroll pb-1 sm:pb-0">
            {(
              [
                { id: 'all', label: t.overview.filterAll },
                { id: 'expiring', label: t.overview.filterExpiring },
                { id: 'low_stock', label: t.overview.filterLowStock },
                { id: 'holds', label: t.overview.filterHolds },
              ] as const
            ).map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setActionFilter(chip.id)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  actionFilter === chip.id
                    ? 'bg-fern-900 border-fern-900 text-white'
                    : 'bg-surface border-border-subtle text-ink-muted hover:text-fern-950'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[10px] bg-surface border border-border-subtle divide-y divide-border-subtle overflow-hidden">
          {visibleCount === 0 && (
            <div className="p-8 text-center text-sm text-ink-muted">
              {t.overview.emptyActions}
            </div>
          )}

          {/* Expiring & Clearance Batches */}
          {showExpiring &&
            expiringPullItems.map((batch) => {
              const days = getDaysToExpiry(batch.expiryDate);
              const bucket = getExpiryBucket(batch.expiryDate);
              const isClearance = bucket === 'under60';
              const isUrgentCutoff = bucket === '60to90';
              const done =
                completedActionIds.includes(`pull-${batch.id}`) ||
                completedActionIds.includes(`priority-${batch.id}`);
              const badgeStyle = isClearance
                ? 'bg-urgent-bg text-urgent-fg'
                : isUrgentCutoff
                  ? 'bg-warn-bg text-warn-fg'
                  : 'bg-fern-100 text-fern-700';

              return (
                <div
                  key={`pull-${batch.id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => pullBatch(batch.id)}
                      aria-label={t.overview.actionPullBatch}
                      className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        done
                          ? 'bg-fern-900 border-fern-900 text-white'
                          : 'border-fern-300 hover:border-fern-700 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-sm text-fern-950 truncate">
                          {pickText(batch.name, lang)}
                        </span>
                        <span
                          className={`rounded-[8px] px-2 py-0.5 text-[11px] font-semibold tabular-nums ${badgeStyle}`}
                        >
                          {days <= 0
                            ? t.units.expiredDays
                            : `${formatNumber(days, lang)} ${
                                days === 1 ? t.units.dayLeft : t.units.daysLeft
                              }`}
                        </span>
                      </div>
                      <div className="text-xs text-ink-muted mt-0.5">
                        {isClearance
                          ? t.expiry.clearanceRiskTag
                          : isUrgentCutoff
                            ? t.expiry.urgentCutoffTag
                            : t.expiry.returnWindowTag}{' '}
                        — {t.overview.shelfLabel} {batch.shelf} (
                        {formatNumber(batch.quantityStrips, lang)}{' '}
                        {t.units.strips})
                      </div>
                    </div>
                  </div>

                  {isClearance ? (
                    <button
                      type="button"
                      onClick={() => markPrioritySale(batch.id)}
                      className="shrink-0 rounded-[8px] px-3 py-1.5 text-xs font-semibold bg-urgent-bg hover:bg-urgent-bg/80 text-urgent-fg transition-colors cursor-pointer"
                    >
                      {t.expiry.prioritySale}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setExpiryFilter(
                          bucket === '60to90' ? '60to90' : '90to120'
                        );
                        setActiveTab('expiry');
                      }}
                      className="shrink-0 rounded-[8px] px-3 py-1.5 text-xs font-medium bg-canvas hover:bg-fern-100 text-fern-900 transition-colors cursor-pointer"
                    >
                      {t.expiry.makeReturnSheet}
                    </button>
                  )}
                </div>
              );
            })}

          {/* Low-Stock Items to Reorder */}
          {showLowStock &&
            lowStockItems.map((batch) => {
              const orderedBoxes = restockOrderMap[batch.id] ?? 0;
              const done =
                orderedBoxes > 0 ||
                completedActionIds.includes(`low-${batch.id}`);
              return (
                <div
                  key={`low-${batch.id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleActionDone(`low-${batch.id}`)}
                      aria-label={t.overview.actionReorderItem}
                      className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        done
                          ? 'bg-fern-900 border-fern-900 text-white'
                          : 'border-border-subtle hover:border-fern-700 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-sm text-fern-950 truncate">
                          {pickText(batch.name, lang)}
                        </span>
                        <span className="rounded-[8px] bg-warn-bg text-warn-fg px-2 py-0.5 text-[11px] font-semibold tabular-nums">
                          {formatNumber(batch.quantityStrips, lang)}{' '}
                          {t.units.strips} {t.overview.remainingLabel}
                        </span>
                      </div>
                      <div className="text-xs text-ink-muted mt-0.5">
                        {t.overview.actionReorderItem} —{' '}
                        {pickText(
                          MANUFACTURERS[batch.manufacturerId].shortName,
                          lang
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleRestockOrder(batch.id)}
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      orderedBoxes > 0
                        ? 'bg-fern-100 text-fern-950'
                        : 'bg-canvas hover:bg-fern-100 text-fern-900'
                    }`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>
                      {orderedBoxes > 0
                        ? t.suppliers.inOrder
                        : t.suppliers.addToOrder}
                    </span>
                  </button>
                </div>
              );
            })}

          {/* Pending 30-Minute Patient Holds */}
          {showHolds &&
            activeHolds.map((hold) => (
              <div
                key={hold.id}
                className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-6 h-6 rounded-[8px] bg-fern-100 text-fern-700 flex items-center justify-center shrink-0">
                    <Clock className="w-3.5 h-3.5" />
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-sm text-fern-950 truncate">
                        {pickText(hold.medicineName, lang)}
                      </span>
                      <span className="rounded-[8px] bg-canvas border border-border-subtle text-fern-950 px-2 py-0.5 text-[11px] font-semibold tabular-nums">
                        {hold.pickupCode}
                      </span>
                      <span className="rounded-[8px] bg-fern-100 text-fern-700 px-2 py-0.5 text-[11px] font-semibold tabular-nums">
                        {formatNumber(hold.expiresInMinutes, lang)}{' '}
                        {t.units.minLeft}
                      </span>
                    </div>
                    <div className="text-xs text-ink-muted mt-0.5">
                      {t.overview.actionHoldRequest} —{' '}
                      {pickText(hold.patientName, lang)} (
                      {formatNumber(hold.quantityStrips, lang)}{' '}
                      {t.units.strips})
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-9 sm:ml-0">
                  {hold.status === 'pending' ? (
                    <button
                      type="button"
                      onClick={() => updatePatientHoldStatus(hold.id, 'ready')}
                      className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-900 hover:bg-fern-700 text-white px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                    >
                      <PackageCheck className="w-3.5 h-3.5" />
                      <span>{t.overview.markReady}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        updatePatientHoldStatus(hold.id, 'collected')
                      }
                      className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-100 hover:bg-fern-300/40 text-fern-950 px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{t.overview.markCollected}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
