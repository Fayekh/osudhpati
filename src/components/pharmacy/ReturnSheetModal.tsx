'use client';

import React from 'react';
import { Printer, X } from 'lucide-react';
import { MANUFACTURERS } from '@/data/pharmacies';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  formatDateShort,
  formatNumber,
  formatTaka,
  pickText,
} from '@/i18n/format';
import { useStore } from '@/context/StoreContext';

export function ReturnSheetModal() {
  const { lang, t } = useLanguage();
  const {
    activeReturnSheetId,
    setActiveReturnSheetId,
    returnClaims,
    activePharmacy,
  } = useStore();

  if (!activeReturnSheetId) return null;

  const claim = returnClaims.find((c) => c.id === activeReturnSheetId);
  if (!claim) return null;

  const company = MANUFACTURERS[claim.manufacturerId];
  const stepLabel =
    claim.step === 'flagged'
      ? t.suppliers.stepFlagged
      : claim.step === 'sent'
        ? t.suppliers.stepSent
        : t.suppliers.stepPickedUp;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.returnModal.title}
      className="fixed inset-0 z-50 bg-fern-950/50 flex items-center justify-center p-4"
    >
      <div
        data-print-sheet
        className="w-full max-w-lg rounded-[10px] bg-surface border border-border-subtle p-5 sm:p-6 shadow-xl"
      >
        <div
          data-no-print
          className="flex items-center justify-between gap-3 pb-4 mb-4 border-b border-border-subtle"
        >
          <h2 className="font-display text-lg font-semibold text-fern-950">
            {t.returnModal.title}
          </h2>
          <button
            type="button"
            onClick={() => setActiveReturnSheetId(null)}
            aria-label={t.returnModal.close}
            className="w-9 h-9 rounded-[8px] bg-canvas hover:bg-fern-100 text-fern-950 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Pharmacy & Claim Details */}
        <div className="rounded-[8px] bg-canvas border border-border-subtle p-4 mb-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between gap-2">
            <span className="text-ink-muted">{t.returnModal.claimNoLabel}</span>
            <span className="font-semibold text-fern-950 tabular-nums">
              {claim.claimNo}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-ink-muted">{t.returnModal.companyLabel}</span>
            <span className="font-semibold text-fern-950">
              {pickText(company.name, lang)}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-ink-muted">{t.returnModal.repLabel}</span>
            <span className="text-fern-950 tabular-nums">
              {pickText(company.repName, lang)} ({company.repPhone})
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-ink-muted">{t.returnModal.dateLabel}</span>
            <span className="text-fern-950 tabular-nums">
              {formatDateShort(claim.createdDate, lang)}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-ink-muted">{t.returnModal.statusLabel}</span>
            <span className="rounded-[8px] bg-fern-100 text-fern-700 px-2.5 py-0.5 text-xs font-semibold">
              {stepLabel}
            </span>
          </div>
          <div className="pt-2 border-t border-border-subtle text-xs text-ink-muted">
            {pickText(activePharmacy.name, lang)} —{' '}
            {pickText(activePharmacy.area, lang)}
          </div>
        </div>

        {/* Items Table */}
        <div className="border border-border-subtle rounded-[8px] overflow-hidden mb-4">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-canvas text-ink-muted border-b border-border-subtle">
                <th className="py-2.5 px-3 font-medium">
                  {t.returnModal.medicineCol}
                </th>
                <th className="py-2.5 px-3 font-medium">
                  {t.returnModal.batchCol}
                </th>
                <th className="py-2.5 px-3 font-medium text-right">
                  {t.returnModal.stripsCol}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {claim.medicineNames.map((med, i) => (
                <tr key={`${claim.id}-${i}`}>
                  <td className="py-2.5 px-3 font-medium text-fern-950">
                    {pickText(med, lang)}
                  </td>
                  <td className="py-2.5 px-3 tabular-nums text-ink-muted">
                    {claim.batchNos[i] ?? claim.batchNos[0]}
                  </td>
                  <td className="py-2.5 px-3 tabular-nums text-right text-fern-950">
                    {formatNumber(claim.totalStrips, lang)} {t.units.strips}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Total */}
        <div className="flex items-center justify-between px-1 mb-5">
          <span className="text-sm font-medium text-ink-muted">
            {t.returnModal.totalLabel}
          </span>
          <span className="font-display text-xl font-semibold text-fern-950 tabular-nums">
            {formatTaka(claim.totalValueTaka, lang)}
          </span>
        </div>

        <div
          data-no-print
          className="flex items-center justify-end gap-2.5"
        >
          <button
            type="button"
            onClick={() => setActiveReturnSheetId(null)}
            className="rounded-[8px] bg-canvas hover:bg-border-subtle/50 text-fern-950 px-4 py-2 text-xs sm:text-sm font-medium cursor-pointer"
          >
            {t.returnModal.close}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-900 hover:bg-fern-700 text-white px-4 py-2 text-xs sm:text-sm font-medium cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>{t.returnModal.printSheet}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
