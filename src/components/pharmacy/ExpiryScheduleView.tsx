'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronRight, FileText, PackageMinus, Tag } from 'lucide-react';
import { GROUNDED_SPRING, TAP_SCALE } from '@/lib/motion';
import { MANUFACTURERS } from '@/data/pharmacies';
import {
  ExpiryWindow,
  getDaysToExpiry,
  getExpiryBucket,
} from '@/data/types';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  formatDateShort,
  formatDayNumber,
  formatMonthShort,
  formatNumber,
  formatTaka,
  formatWeekdayShort,
  pickText,
} from '@/i18n/format';
import { useStore } from '@/context/StoreContext';

export function ExpiryScheduleView() {
  const { lang, t } = useLanguage();
  const {
    batches,
    expiryFilter,
    setExpiryFilter,
    createReturnSheetFromBatch,
    pullBatch,
    markPrioritySale,
  } = useStore();

  const [selectedDate, setSelectedDate] = useState<string>('all');
  const [expandedBatchId, setExpandedBatchId] = useState<string>('bat-01');

  const windowedBatches = useMemo(() => {
    return batches
      .filter((b) => {
        const bucket = getExpiryBucket(b.expiryDate);
        if (expiryFilter === 'all') return bucket !== 'safe';
        return bucket === expiryFilter;
      })
      .sort(
        (a, b) =>
          getDaysToExpiry(a.expiryDate) - getDaysToExpiry(b.expiryDate)
      );
  }, [batches, expiryFilter]);

  const dateStripDates = useMemo(() => {
    const unique = Array.from(
      new Set(windowedBatches.map((b) => b.expiryDate))
    );
    return unique.slice(0, 9);
  }, [windowedBatches]);

  const visibleBatches = useMemo(() => {
    if (selectedDate === 'all') return windowedBatches;
    return windowedBatches.filter((b) => b.expiryDate === selectedDate);
  }, [windowedBatches, selectedDate]);

  const filterButtons: { id: ExpiryWindow; label: string }[] = [
    { id: 'all', label: t.expiry.filterAll },
    { id: '90to120', label: `${t.expiry.filter90to120} · ${t.expiry.returnWindowTag}` },
    { id: '60to90', label: `${t.expiry.filter60to90} · ${t.expiry.urgentCutoffTag}` },
    { id: 'under60', label: `${t.expiry.filterUnder60} · ${t.expiry.clearanceRiskTag}` },
  ];

  return (
    <div className="space-y-6">
      {/* Top Controls: Month + Window Filter Pills */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="font-display text-lg font-semibold text-fern-950">
          {t.expiry.monthHeading}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto strip-scroll pb-1 sm:pb-0">
          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => {
                setExpiryFilter(btn.id);
                setSelectedDate('all');
              }}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                expiryFilter === btn.id
                  ? 'bg-fern-900 border-fern-900 text-white'
                  : 'bg-surface border-border-subtle text-ink-muted hover:text-fern-950'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Horizontal Date Strip */}
      <div className="flex items-center gap-2 overflow-x-auto strip-scroll pb-1">
        <button
          type="button"
          onClick={() => setSelectedDate('all')}
          className={`relative shrink-0 min-w-[58px] h-[74px] rounded-[8px] border px-3 flex flex-col items-center justify-center transition-colors cursor-pointer ${
            selectedDate === 'all'
              ? 'border-fern-900 text-white'
              : 'bg-surface border-border-subtle text-fern-950 hover:border-fern-300'
          }`}
        >
          {selectedDate === 'all' && (
            <motion.span
              layoutId="expiry-date-pill"
              transition={GROUNDED_SPRING}
              className="absolute inset-0 rounded-[8px] bg-fern-900"
            />
          )}
          <span
            className={`relative z-10 text-[11px] ${
              selectedDate === 'all' ? 'text-fern-300' : 'text-ink-muted'
            }`}
          >
            {t.units.batches}
          </span>
          <span className="relative z-10 font-display text-lg font-semibold tabular-nums mt-0.5">
            {t.expiry.allDates}
          </span>
        </button>

        {dateStripDates.map((isoDate) => {
          const isSelected = selectedDate === isoDate;
          return (
            <button
              key={isoDate}
              type="button"
              onClick={() => setSelectedDate(isoDate)}
              className={`relative shrink-0 min-w-[60px] h-[74px] rounded-[8px] border px-3 flex flex-col items-center justify-center transition-colors cursor-pointer ${
                isSelected
                  ? 'border-fern-900 text-white'
                  : 'bg-surface border-border-subtle text-fern-950 hover:border-fern-300'
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="expiry-date-pill"
                  transition={GROUNDED_SPRING}
                  className="absolute inset-0 rounded-[8px] bg-fern-900"
                />
              )}
              <span
                className={`relative z-10 text-[11px] ${
                  isSelected ? 'text-fern-300' : 'text-ink-muted'
                }`}
              >
                {formatWeekdayShort(isoDate, lang)}
              </span>
              <span className="relative z-10 font-display text-xl font-semibold tabular-nums leading-tight mt-0.5">
                {formatDayNumber(isoDate, lang)}
              </span>
              <span
                className={`relative z-10 text-[10px] ${
                  isSelected ? 'text-fern-300' : 'text-ink-muted'
                }`}
              >
                {formatMonthShort(isoDate, lang)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Vertical Batch Schedule */}
      {visibleBatches.length === 0 ? (
        <div className="rounded-[10px] bg-surface border border-border-subtle p-10 text-center text-sm text-ink-muted">
          {t.expiry.emptySchedule}
        </div>
      ) : (
        <div className="space-y-3">
          {visibleBatches.map((batch) => {
            const days = getDaysToExpiry(batch.expiryDate);
            const bucket = getExpiryBucket(batch.expiryDate);
            const isExpanded = expandedBatchId === batch.id;
            const company = MANUFACTURERS[batch.manufacturerId];
            const claimValue = batch.quantityStrips * batch.unitPriceTaka;

            const isClearance = bucket === 'under60';
            const isUrgentCutoff = bucket === '60to90';
            const cardSurface = isExpanded
              ? 'bg-fern-100 border-fern-300'
              : 'bg-surface border-border-subtle hover:border-fern-300';

            const gutterColor = isClearance
              ? 'text-urgent-fg'
              : isUrgentCutoff
                ? 'text-warn-fg'
                : 'text-fern-700';

            const tagClass = isClearance
              ? 'bg-urgent-bg text-urgent-fg'
              : isUrgentCutoff
                ? 'bg-warn-bg text-warn-fg'
                : 'bg-fern-100 text-fern-700';

            const tagLabel = isClearance
              ? t.expiry.clearanceRiskTag
              : isUrgentCutoff
                ? t.expiry.urgentCutoffTag
                : t.expiry.returnWindowTag;

            return (
              <div
                key={batch.id}
                className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-5"
              >
                {/* Left Time / Days-Left Gutter */}
                <div className="sm:w-28 shrink-0 sm:pt-4 flex sm:flex-col items-baseline sm:items-start justify-between gap-2">
                  <span
                    className={`font-display text-sm font-semibold tabular-nums ${gutterColor}`}
                  >
                    {days <= 0
                      ? t.units.expiredDays
                      : `${formatNumber(days, lang)} ${
                          days === 1 ? t.units.dayLeft : t.units.daysLeft
                        }`}
                  </span>
                  <span className="text-xs text-ink-muted tabular-nums">
                    {formatDateShort(batch.expiryDate, lang)}
                  </span>
                </div>

                {/* Right Batch Card */}
                <div
                  className={`flex-1 rounded-[10px] border transition-colors ${cardSurface}`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedBatchId(isExpanded ? '' : batch.id)
                    }
                    className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display font-semibold text-base text-fern-950">
                          {pickText(batch.name, lang)}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-[8px] px-2.5 py-0.5 text-[11px] font-semibold ${tagClass}`}
                        >
                          {tagLabel}
                        </span>
                        {batch.status === 'pulled' && (
                          <span className="rounded-[8px] bg-surface text-fern-700 px-2.5 py-0.5 text-[11px] font-semibold border border-border-subtle">
                            {t.expiry.pulledBadge}
                          </span>
                        )}
                        {batch.status === 'return_queued' && (
                          <span className="rounded-[8px] bg-fern-900 text-white px-2.5 py-0.5 text-[11px] font-semibold">
                            {t.expiry.returnQueued}
                          </span>
                        )}
                      </div>

                      <div className="text-xs sm:text-sm text-ink-muted mt-1">
                        {pickText(company.shortName, lang)} —{' '}
                        {t.expiry.batchLabel} {batch.batchNo}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-display text-base font-semibold text-fern-950 tabular-nums">
                        {formatTaka(claimValue, lang)}
                      </span>
                      <ChevronRight
                        className={`w-4 h-4 text-fern-700 transition-transform ${
                          isExpanded ? 'rotate-90' : ''
                        }`}
                      />
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-1 border-t border-fern-300/60">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3">
                        <div>
                          <div className="text-xs text-ink-muted">
                            {t.expiry.batchLabel}
                          </div>
                          <div className="text-sm font-semibold text-fern-950 tabular-nums mt-0.5">
                            {batch.batchNo}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-ink-muted">
                            {t.expiry.companyLabel}
                          </div>
                          <div className="text-sm font-semibold text-fern-950 mt-0.5">
                            {pickText(company.shortName, lang)}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-ink-muted">
                            {t.expiry.shelfLabel}
                          </div>
                          <div className="text-sm font-semibold text-fern-950 mt-0.5">
                            {batch.shelf}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-ink-muted">
                            {t.expiry.quantityLabel}
                          </div>
                          <div className="text-sm font-semibold text-fern-950 tabular-nums mt-0.5">
                            {formatNumber(batch.quantityStrips, lang)}{' '}
                            {t.units.strips}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
                        {isClearance ? (
                          <span className="text-xs font-medium text-urgent-fg">
                            {t.expiry.prioritySaleNote}
                          </span>
                        ) : (
                          <span />
                        )}

                        <div className="flex flex-wrap items-center justify-end gap-2.5">
                          {batch.status === 'active' && (
                            <button
                              type="button"
                              onClick={() => pullBatch(batch.id)}
                              className="inline-flex items-center gap-1.5 rounded-[8px] bg-surface hover:bg-canvas border border-border-subtle text-fern-950 px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                            >
                              <PackageMinus className="w-4 h-4 text-fern-700" />
                              <span>{t.expiry.pullOffShelf}</span>
                            </button>
                          )}
                          {isClearance ? (
                            <motion.button
                              type="button"
                              whileTap={TAP_SCALE}
                              transition={GROUNDED_SPRING}
                              onClick={() => markPrioritySale(batch.id)}
                              className="inline-flex items-center gap-1.5 rounded-[8px] bg-urgent-bg hover:bg-urgent-bg/80 border border-urgent-fg/20 text-urgent-fg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                            >
                              <Tag className="w-4 h-4" />
                              <span>{t.expiry.prioritySale}</span>
                            </motion.button>
                          ) : (
                            <motion.button
                              type="button"
                              whileTap={TAP_SCALE}
                              transition={GROUNDED_SPRING}
                              onClick={() => createReturnSheetFromBatch(batch.id)}
                              className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-900 hover:bg-fern-700 text-white px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                            >
                              <FileText className="w-4 h-4" />
                              <span>{t.expiry.makeReturnSheet}</span>
                            </motion.button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
