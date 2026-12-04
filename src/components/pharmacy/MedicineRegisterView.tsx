'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Printer, Search } from 'lucide-react';
import { MANUFACTURERS } from '@/data/pharmacies';
import { ManufacturerId, getExpiryBucket } from '@/data/types';
import { useLanguage } from '@/i18n/LanguageContext';
import { formatDateShort, formatNumber, pickText } from '@/i18n/format';
import { useStore } from '@/context/StoreContext';
import { GROUNDED_SPRING, TAP_SCALE } from '@/lib/motion';
import { normalizeSearchQuery } from '@/lib/search';
import { CompanySelect } from '@/components/ui/CompanySelect';
import { RegisterPrintModal } from './RegisterPrintModal';

type RegisterFilter = 'all' | 'antibiotics' | 'expiring';

export function MedicineRegisterView() {
  const { lang, t } = useLanguage();
  const { batches } = useStore();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<RegisterFilter>('all');
  const [companyFilter, setCompanyFilter] = useState<ManufacturerId | 'all'>(
    'all'
  );
  const [printOpen, setPrintOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = normalizeSearchQuery(query);
    return batches.filter((item) => {
      if (filter === 'antibiotics' && !item.isAntibiotic) return false;
      if (
        filter === 'expiring' &&
        getExpiryBucket(item.expiryDate) === 'safe'
      ) {
        return false;
      }
      if (companyFilter !== 'all' && item.manufacturerId !== companyFilter) {
        return false;
      }
      if (!q) return true;
      const company = MANUFACTURERS[item.manufacturerId];
      const hay = [
        item.invoiceNo,
        item.batchNo,
        item.name.en,
        item.name.bn,
        item.generic.en,
        item.generic.bn,
        company.name.en,
        company.name.bn,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [batches, companyFilter, filter, query]);

  const companyIds = Object.keys(MANUFACTURERS) as ManufacturerId[];

  return (
    <div className="space-y-5">
      {/* Subheading + Print/Export */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <p className="text-sm text-ink-muted">{t.register.subheading}</p>

        <motion.button
          type="button"
          whileTap={TAP_SCALE}
          transition={GROUNDED_SPRING}
          onClick={() => setPrintOpen(true)}
          className="self-start sm:self-auto inline-flex items-center gap-2 rounded-[8px] bg-fern-900 hover:bg-fern-700 text-white px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>{t.register.printExport}</span>
        </motion.button>
      </div>

      {/* Search & Filters Card */}
      <div className="rounded-[10px] bg-surface border border-border-subtle p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.register.searchPlaceholder}
              className="w-full rounded-[8px] bg-canvas border border-border-subtle pl-10 pr-4 py-2 text-sm text-fern-950 placeholder:text-ink-muted"
            />
          </div>

          <CompanySelect
            value={companyFilter}
            onChange={setCompanyFilter}
            allLabel={t.register.companyAll}
            companyIds={companyIds}
            ariaLabel={t.register.colCompany}
          />
        </div>

        <div className="inline-flex items-center gap-1 rounded-[8px] bg-canvas border border-border-subtle p-1 overflow-x-auto max-w-full strip-scroll">
          {(
            [
              { id: 'all', label: t.register.filterAll },
              { id: 'antibiotics', label: t.register.filterAntibiotics },
              { id: 'expiring', label: t.register.filterExpiringSoon },
            ] as const
          ).map((pill) => {
            const active = filter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilter(pill.id)}
                className={`relative shrink-0 px-3.5 py-1.5 rounded-[6px] text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'text-white'
                    : 'text-ink-muted hover:text-fern-950'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="register-filter-pill"
                    transition={GROUNDED_SPRING}
                    className="absolute inset-0 rounded-[6px] bg-fern-900"
                  />
                )}
                <span className="relative z-10">{pill.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dense Desktop Table + Mobile Card Rows with Smooth Filter Transition */}
      <div className="rounded-[10px] bg-surface border border-border-subtle overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${filter}-${companyFilter}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
          >
            {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-ink-muted">
            {t.register.emptyRegister}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-canvas text-xs text-ink-muted border-b border-border-subtle">
                    <th className="py-3 px-4 font-medium">
                      {t.register.colInvoice}
                    </th>
                    <th className="py-3 px-4 font-medium">
                      {t.register.colMedicine}
                    </th>
                    <th className="py-3 px-4 font-medium">
                      {t.register.colCompany}
                    </th>
                    <th className="py-3 px-4 font-medium">
                      {t.register.colBatch}
                    </th>
                    <th className="py-3 px-4 font-medium">
                      {t.register.colExpiry}
                    </th>
                    <th className="py-3 px-4 font-medium text-right">
                      {t.register.colQty}
                    </th>
                    <th className="py-3 px-4 font-medium">
                      {t.register.colTag}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {filtered.map((item) => {
                    const company = MANUFACTURERS[item.manufacturerId];
                    const bucket = getExpiryBucket(item.expiryDate);
                    const expiryBadgeClass =
                      bucket === 'under60'
                        ? 'bg-urgent-bg text-urgent-fg'
                        : bucket === '60to90'
                          ? 'bg-warn-bg text-warn-fg'
                          : bucket === '90to120'
                            ? 'bg-fern-100 text-fern-700'
                            : 'text-fern-950';

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-canvas/50 transition-colors"
                      >
                        <td className="py-3 px-4 text-xs text-ink-muted tabular-nums whitespace-nowrap">
                          {item.invoiceNo}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-fern-950">
                            {pickText(item.name, lang)}
                          </div>
                          <div className="text-xs text-ink-muted">
                            {pickText(item.generic, lang)} — {item.strength}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-fern-950 whitespace-nowrap">
                          {pickText(company.shortName, lang)}
                        </td>
                        <td className="py-3 px-4 text-xs text-fern-950 tabular-nums whitespace-nowrap">
                          {item.batchNo}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums ${expiryBadgeClass}`}
                          >
                            {formatDateShort(item.expiryDate, lang)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums text-fern-950 whitespace-nowrap">
                          {formatNumber(item.quantityStrips, lang)}{' '}
                          {t.units.strips}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {item.isAntibiotic ? (
                            <span className="inline-flex items-center rounded-full bg-fern-100 text-fern-700 px-2.5 py-0.5 text-xs font-semibold">
                              {t.register.antibioticBadge}
                            </span>
                          ) : (
                            <span className="text-xs text-ink-muted">
                              {t.register.standardBadge}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-border-subtle">
              {filtered.map((item) => {
                const company = MANUFACTURERS[item.manufacturerId];
                const bucket = getExpiryBucket(item.expiryDate);
                return (
                  <div key={item.id} className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-medium text-fern-950">
                          {pickText(item.name, lang)}
                        </div>
                        <div className="text-xs text-ink-muted">
                          {pickText(item.generic, lang)} —{' '}
                          {pickText(company.shortName, lang)}
                        </div>
                      </div>
                      {item.isAntibiotic && (
                        <span className="rounded-full bg-fern-100 text-fern-700 px-2.5 py-0.5 text-[11px] font-semibold">
                          {t.register.antibioticBadge}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                      <span className="text-ink-muted">
                        {item.invoiceNo} / {item.batchNo}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-medium ${
                          bucket === 'under60'
                            ? 'bg-urgent-bg text-urgent-fg'
                            : bucket === '60to90'
                              ? 'bg-warn-bg text-warn-fg'
                              : bucket === '90to120'
                                ? 'bg-fern-100 text-fern-700'
                                : 'bg-canvas text-fern-950'
                        }`}
                      >
                        {formatDateShort(item.expiryDate, lang)}
                      </span>
                      <span className="font-semibold text-fern-950">
                        {formatNumber(item.quantityStrips, lang)}{' '}
                        {t.units.strips}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
          </motion.div>
        </AnimatePresence>
      </div>

      <RegisterPrintModal
        open={printOpen}
        onClose={() => setPrintOpen(false)}
        entries={filtered}
      />
    </div>
  );
}
