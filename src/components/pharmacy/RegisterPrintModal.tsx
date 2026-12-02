'use client';

import React from 'react';
import { Download, Printer, X } from 'lucide-react';
import { MANUFACTURERS } from '@/data/pharmacies';
import { MedicineBatch, REFERENCE_DATE } from '@/data/types';
import { useLanguage } from '@/i18n/LanguageContext';
import { formatDateShort, formatNumber, pickText } from '@/i18n/format';
import { useStore } from '@/context/StoreContext';

interface RegisterPrintModalProps {
  open: boolean;
  onClose: () => void;
  entries: MedicineBatch[];
}

export function RegisterPrintModal({
  open,
  onClose,
  entries,
}: RegisterPrintModalProps) {
  const { lang, t } = useLanguage();
  const { activePharmacy, showToast } = useStore();

  if (!open) return null;

  const antibioticCount = entries.filter((e) => e.isAntibiotic).length;

  const handleDownloadCsv = () => {
    const header = [
      t.register.colInvoice,
      t.register.colMedicine,
      t.register.colCompany,
      t.register.colBatch,
      t.register.colExpiry,
      t.register.colQty,
      t.register.colTag,
    ].join(',');

    const rows = entries.map((item) => {
      const company = MANUFACTURERS[item.manufacturerId];
      const tag = item.isAntibiotic
        ? t.register.antibioticBadge
        : t.register.standardBadge;
      const cells = [
        item.invoiceNo,
        `${pickText(item.name, lang)} (${item.strength})`,
        pickText(company.shortName, lang),
        item.batchNo,
        item.expiryDate,
        String(item.quantityStrips),
        tag,
      ].map((cell) => `"${cell.replace(/"/g, '""')}"`);
      return cells.join(',');
    });

    const csv = `\uFEFF${[header, ...rows].join('\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `osudhpati-register-${REFERENCE_DATE}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('csvDownloaded');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.register.printModalTitle}
      className="fixed inset-0 z-50 bg-fern-950/50 flex items-center justify-center p-4"
    >
      <div
        data-print-sheet
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[10px] bg-surface border border-border-subtle p-5 sm:p-7 shadow-xl"
      >
        {/* Top Bar */}
        <div
          data-no-print
          className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-border-subtle"
        >
          <div>
            <h2 className="font-display text-xl font-semibold text-fern-950">
              {t.register.printModalTitle}
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
              {t.register.printModalSub}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.register.closeModal}
            className="w-9 h-9 rounded-[8px] bg-canvas hover:bg-fern-100 text-fern-950 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable Sheet Header */}
        <div className="rounded-[8px] bg-canvas border border-border-subtle p-4 mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-display font-semibold text-base text-fern-950">
              {pickText(activePharmacy.name, lang)}
            </div>
            <div className="text-xs text-ink-muted mt-0.5">
              {pickText(activePharmacy.area, lang)} — {t.licensePrefix}:{' '}
              {activePharmacy.licenseNo}
            </div>
          </div>

          <div className="flex items-center gap-5 text-xs tabular-nums">
            <div>
              <div className="text-ink-muted">{t.register.totalEntries}</div>
              <div className="font-semibold text-fern-950 text-sm">
                {formatNumber(entries.length, lang)}
              </div>
            </div>
            <div>
              <div className="text-ink-muted">
                {t.register.antibioticEntries}
              </div>
              <div className="font-semibold text-fern-700 text-sm">
                {formatNumber(antibioticCount, lang)}
              </div>
            </div>
            <div>
              <div className="text-ink-muted">{t.register.preparedDate}</div>
              <div className="font-semibold text-fern-950 text-sm">
                {formatDateShort(REFERENCE_DATE, lang)}
              </div>
            </div>
          </div>
        </div>

        {/* Print Table */}
        <div className="overflow-x-auto border border-border-subtle rounded-[8px]">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-canvas text-ink-muted border-b border-border-subtle">
                <th className="py-2.5 px-3 font-medium">
                  {t.register.colInvoice}
                </th>
                <th className="py-2.5 px-3 font-medium">
                  {t.register.colMedicine}
                </th>
                <th className="py-2.5 px-3 font-medium">
                  {t.register.colCompany}
                </th>
                <th className="py-2.5 px-3 font-medium">
                  {t.register.colBatch}
                </th>
                <th className="py-2.5 px-3 font-medium">
                  {t.register.colExpiry}
                </th>
                <th className="py-2.5 px-3 font-medium text-right">
                  {t.register.colQty}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {entries.map((item) => {
                const company = MANUFACTURERS[item.manufacturerId];
                return (
                  <tr key={item.id}>
                    <td className="py-2.5 px-3 tabular-nums text-ink-muted">
                      {item.invoiceNo}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-fern-950">
                      {pickText(item.name, lang)}{' '}
                      {item.isAntibiotic && (
                        <span className="ml-1 inline-block rounded-[8px] bg-fern-100 text-fern-700 px-2 py-0.5 text-[10px] font-semibold">
                          {t.register.antibioticBadge}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-fern-950">
                      {pickText(company.shortName, lang)}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums text-fern-950">
                      {item.batchNo}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums text-fern-950">
                      {formatDateShort(item.expiryDate, lang)}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums text-right text-fern-950">
                      {formatNumber(item.quantityStrips, lang)}{' '}
                      {t.units.strips}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer Actions */}
        <div
          data-no-print
          className="mt-5 flex flex-wrap items-center justify-end gap-2.5"
        >
          <button
            type="button"
            onClick={onClose}
            className="rounded-[8px] bg-canvas hover:bg-border-subtle/50 text-fern-950 px-4 py-2 text-xs sm:text-sm font-medium cursor-pointer"
          >
            {t.register.closeModal}
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-100 hover:bg-fern-300/40 text-fern-950 px-4 py-2 text-xs sm:text-sm font-medium cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{t.register.downloadCsv}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-900 hover:bg-fern-700 text-white px-4 py-2 text-xs sm:text-sm font-medium cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>{t.register.printNow}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
