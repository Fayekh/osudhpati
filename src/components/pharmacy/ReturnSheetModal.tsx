'use client';

import React, { useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Building2, Share2, X } from 'lucide-react';
import { MANUFACTURERS } from '@/data/pharmacies';
import {
  ManufacturerId,
  MedicineBatch,
  getDaysToExpiry,
  getExpiryBucket,
} from '@/data/types';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  formatDateShort,
  formatNumber,
  formatTaka,
  pickText,
} from '@/i18n/format';
import { useStore } from '@/context/StoreContext';
import { GROUNDED_SPRING, TAP_SCALE } from '@/lib/motion';

const MODAL_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 32,
  mass: 0.85,
};

export function ReturnSheetModal() {
  const { lang, t } = useLanguage();
  const {
    activeReturnSheetId,
    setActiveReturnSheetId,
    returnClaims,
    batches,
    activePharmacy,
    showToast,
  } = useStore();

  useEffect(() => {
    if (!activeReturnSheetId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveReturnSheetId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeReturnSheetId, setActiveReturnSheetId]);

  const claim = useMemo(
    () =>
      activeReturnSheetId && activeReturnSheetId !== 'mpo-all'
        ? returnClaims.find((c) => c.id === activeReturnSheetId) ?? null
        : null,
    [activeReturnSheetId, returnClaims]
  );

  // Group all returnable 90–120d batches (plus any urgent 60–90d batch on the active claim) by manufacturer
  const manufacturerGroups = useMemo(() => {
    const activeBatchIdsOnClaim = new Set(claim?.batchIds ?? []);
    const eligible = batches
      .filter((b) => {
        if (b.status === 'pulled') return false;
        const bucket = getExpiryBucket(b.expiryDate);
        return bucket === '90to120' || activeBatchIdsOnClaim.has(b.id);
      })
      .sort(
        (a, b) =>
          getDaysToExpiry(a.expiryDate) - getDaysToExpiry(b.expiryDate)
      );

    const grouped = new Map<ManufacturerId, MedicineBatch[]>();
    for (const batch of eligible) {
      const list = grouped.get(batch.manufacturerId) ?? [];
      list.push(batch);
      grouped.set(batch.manufacturerId, list);
    }

    const entries = Array.from(grouped.entries()).map(([mId, items]) => {
      const subtotalTaka = items.reduce(
        (sum, b) => sum + b.quantityStrips * b.unitPriceTaka,
        0
      );
      const totalStrips = items.reduce((sum, b) => sum + b.quantityStrips, 0);
      return {
        manufacturerId: mId,
        company: MANUFACTURERS[mId],
        items,
        subtotalTaka,
        totalStrips,
        isHighlighted: claim?.manufacturerId === mId,
      };
    });

    // Put the selected claim's manufacturer group first if opened from a specific claim
    return entries.sort((a, b) => {
      if (a.isHighlighted !== b.isHighlighted) return a.isHighlighted ? -1 : 1;
      return b.subtotalTaka - a.subtotalTaka;
    });
  }, [batches, claim]);

  const grandTotalTaka = manufacturerGroups.reduce(
    (sum, g) => sum + g.subtotalTaka,
    0
  );

  const handleExportShare = () => {
    showToast('returnShared');
    window.print();
  };

  return (
    <AnimatePresence>
      {activeReturnSheetId && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={t.returnModal.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => setActiveReturnSheetId(null)}
          className="fixed inset-0 z-50 backdrop-blur-xs bg-[#0A1412]/40 flex items-end sm:items-center justify-center sm:p-4"
        >
          <motion.div
            data-print-sheet
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={MODAL_SPRING}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-[12px] sm:rounded-[10px] bg-surface border border-border-subtle p-5 sm:p-6 shadow-2xl space-y-4"
          >
            {/* Header */}
            <div
              data-no-print
              className="flex items-start justify-between gap-3 pb-3.5 border-b border-border-subtle"
            >
              <div className="min-w-0">
                <h2 className="font-display text-lg sm:text-xl font-semibold text-fern-950">
                  {t.returnModal.title}
                </h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  {t.returnModal.groupedHeading}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveReturnSheetId(null)}
                aria-label={t.returnModal.close}
                className="w-9 h-9 rounded-[8px] bg-canvas hover:bg-fern-100 text-fern-950 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Pharmacy Info + Handover Note */}
            <div className="rounded-[8px] bg-canvas border border-border-subtle p-3.5 sm:p-4 space-y-2 text-xs sm:text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-fern-950">
                  {pickText(activePharmacy.name, lang)} —{' '}
                  {pickText(activePharmacy.area, lang)}
                </span>
                <span className="text-xs text-ink-muted tabular-nums">
                  {t.licensePrefix}: {activePharmacy.licenseNo}
                </span>
              </div>

              {claim && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-subtle text-xs">
                  <span className="text-ink-muted tabular-nums">
                    {t.returnModal.claimNoLabel}:{' '}
                    <strong className="text-fern-950">{claim.claimNo}</strong>{' '}
                    — {formatDateShort(claim.createdDate, lang)}
                  </span>
                  <span className="rounded-[6px] bg-fern-100 text-fern-700 px-2 py-0.5 font-semibold">
                    {claim.step === 'flagged'
                      ? t.suppliers.stepFlagged
                      : claim.step === 'sent'
                        ? t.suppliers.stepSent
                        : t.suppliers.stepPickedUp}
                  </span>
                </div>
              )}

              <p className="text-xs text-fern-700 pt-1">
                {t.returnModal.mpoHandoverNote}
              </p>
            </div>

            {/* Manufacturer-Grouped Tables */}
            {manufacturerGroups.length === 0 ? (
              <div className="rounded-[8px] bg-canvas border border-border-subtle p-8 text-center text-sm text-ink-muted">
                {t.returnModal.noEligibleBatches}
              </div>
            ) : (
              <div className="space-y-3.5">
                {manufacturerGroups.map((group) => (
                  <div
                    key={group.manufacturerId}
                    className={`rounded-[8px] border overflow-hidden ${
                      group.isHighlighted
                        ? 'border-fern-500 bg-surface'
                        : 'border-border-subtle bg-surface'
                    }`}
                  >
                    {/* Manufacturer Group Header */}
                    <div className="bg-canvas px-3.5 py-2.5 border-b border-border-subtle flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Building2 className="w-4 h-4 text-fern-700 shrink-0" />
                        <span className="font-display text-sm font-semibold text-fern-950 truncate">
                          {pickText(group.company.name, lang)}
                        </span>
                      </div>
                      <span className="text-xs text-ink-muted tabular-nums">
                        {t.returnModal.repLabel}:{' '}
                        {pickText(group.company.repName, lang)} (
                        {group.company.repPhone})
                      </span>
                    </div>

                    {/* Group Batches */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="text-[11px] text-ink-muted border-b border-border-subtle">
                            <th className="py-2 px-3.5 font-medium">
                              {t.returnModal.medicineCol}
                            </th>
                            <th className="py-2 px-3 font-medium">
                              {t.returnModal.batchCol}
                            </th>
                            <th className="py-2 px-3 font-medium">
                              {t.returnModal.daysLeftCol}
                            </th>
                            <th className="py-2 px-3 font-medium text-right">
                              {t.returnModal.stripsCol}
                            </th>
                            <th className="py-2 px-3.5 font-medium text-right">
                              {t.returnModal.amountCol}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-subtle">
                          {group.items.map((batch) => {
                            const days = getDaysToExpiry(batch.expiryDate);
                            const rowValue =
                              batch.quantityStrips * batch.unitPriceTaka;
                            return (
                              <tr key={batch.id}>
                                <td className="py-2.5 px-3.5 font-medium text-fern-950">
                                  {pickText(batch.name, lang)}
                                </td>
                                <td className="py-2.5 px-3 tabular-nums text-ink-muted">
                                  {batch.batchNo}
                                </td>
                                <td className="py-2.5 px-3 tabular-nums">
                                  <span className="inline-flex rounded-[6px] bg-fern-100 text-fern-700 px-2 py-0.5 text-[11px] font-semibold">
                                    {formatNumber(days, lang)}{' '}
                                    {t.units.daysLeft}
                                  </span>
                                </td>
                                <td className="py-2.5 px-3 tabular-nums text-right text-fern-950">
                                  {formatNumber(batch.quantityStrips, lang)}{' '}
                                  {t.units.strips}
                                </td>
                                <td className="py-2.5 px-3.5 tabular-nums text-right font-semibold text-fern-950">
                                  {formatTaka(rowValue, lang)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Group Subtotal */}
                    <div className="bg-canvas/60 px-3.5 py-2 border-t border-border-subtle flex items-center justify-between text-xs tabular-nums">
                      <span className="text-ink-muted">
                        {t.returnModal.companySubtotal} (
                        {formatNumber(group.totalStrips, lang)}{' '}
                        {t.units.strips})
                      </span>
                      <span className="font-semibold text-fern-950">
                        {formatTaka(group.subtotalTaka, lang)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Grand Total */}
            <div className="rounded-[8px] bg-fern-900 text-white px-4 py-3 flex items-center justify-between">
              <span className="text-xs sm:text-sm text-fern-100 font-medium">
                {t.returnModal.totalLabel}
              </span>
              <span className="font-display text-xl font-semibold tabular-nums">
                {formatTaka(grandTotalTaka, lang)}
              </span>
            </div>

            {/* Footer Actions */}
            <div
              data-no-print
              className="flex flex-wrap items-center justify-end gap-2.5 pt-1"
            >
              <button
                type="button"
                onClick={() => setActiveReturnSheetId(null)}
                className="rounded-[8px] bg-canvas hover:bg-border-subtle/50 text-fern-950 px-4 py-2 text-xs sm:text-sm font-medium cursor-pointer"
              >
                {t.returnModal.close}
              </button>
              <motion.button
                type="button"
                whileTap={TAP_SCALE}
                transition={GROUNDED_SPRING}
                onClick={handleExportShare}
                className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-900 hover:bg-fern-700 text-white px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>{t.returnModal.exportShareMpo}</span>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
