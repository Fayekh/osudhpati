'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Clock,
  MapPin,
  ShieldAlert,
  Thermometer,
} from 'lucide-react';
import {
  PATIENT_MEDICINES,
  getNearbyStockForMedicine,
} from '@/data/medicines';
import { MANUFACTURERS, PHARMACY_BRANCHES } from '@/data/pharmacies';
import { PatientHold, PatientMedicine, PharmacyBranch } from '@/data/types';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  formatDateShort,
  formatKm,
  formatNumber,
  formatTaka,
  formatTakaDecimal,
  pickText,
} from '@/i18n/format';
import { GROUNDED_SPRING, TAP_SCALE } from '@/lib/motion';
import { SectionErrorBoundary } from '@/components/ui/SectionErrorBoundary';
import { LiveHoldCountdown } from './HoldBottomSheet';

type CityFilter = 'rajshahi' | 'dhaka';
type RadiusKm = 1 | 3 | 5;

interface MedicineDetailPanelProps {
  medicine: PatientMedicine;
  activeHolds: PatientHold[];
  onBack: () => void;
  onSelectMedicine: (medicine: PatientMedicine) => void;
  onRequestHold: (
    medicine: PatientMedicine,
    pharmacy: PharmacyBranch,
    maxStrips: number
  ) => void;
  onViewTicket: (hold: PatientHold) => void;
}

export function MedicineDetailPanel({
  medicine,
  activeHolds,
  onBack,
  onSelectMedicine,
  onRequestHold,
  onViewTicket,
}: MedicineDetailPanelProps) {
  const { lang, t } = useLanguage();
  const [city, setCity] = useState<CityFilter>('rajshahi');
  const [radiusKm, setRadiusKm] = useState<RadiusKm>(5);

  const company = MANUFACTURERS[medicine.manufacturerId];

  const alternatives = useMemo(() => {
    return PATIENT_MEDICINES.filter(
      (m) => m.genericKey === medicine.genericKey && m.id !== medicine.id
    ).sort((a, b) => a.stripPriceTaka - b.stripPriceTaka);
  }, [medicine.genericKey, medicine.id]);

  const lowestAlternativePrice = alternatives[0]?.stripPriceTaka ?? Infinity;

  const nearbyRows = useMemo(() => {
    const stockList = getNearbyStockForMedicine(medicine.id);
    return stockList
      .map((stock) => {
        const pharmacy = PHARMACY_BRANCHES.find(
          (p) => p.id === stock.pharmacyId
        );
        return { stock, pharmacy };
      })
      .filter(
        (
          item
        ): item is {
          stock: (typeof stockList)[number];
          pharmacy: PharmacyBranch;
        } => {
          if (!item.pharmacy) return false;
          if (!item.pharmacy.isOpen) return false;
          if (item.pharmacy.city !== city) return false;
          return item.pharmacy.distanceKm <= radiusKm;
        }
      )
      .sort((a, b) => a.pharmacy.distanceKm - b.pharmacy.distanceKm);
  }, [city, medicine.id, radiusKm]);

  return (
    <div className="space-y-6">
      {/* Back to Search */}
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-full bg-surface border border-border-subtle hover:border-fern-300 px-4 py-2 text-xs sm:text-sm font-medium text-fern-950 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4 text-fern-700" />
        <span>{t.patient.backToSearch}</span>
      </button>

      {/* Medicine Details & Price Card */}
      <section className="rounded-[20px] bg-surface border border-border-subtle p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-fern-950 tracking-tight">
                {pickText(medicine.name, lang)}
              </h2>
              <span className="rounded-full bg-fern-100 text-fern-700 px-3 py-1 text-xs font-semibold">
                {medicine.strength}
              </span>
              <span className="rounded-full bg-canvas border border-border-subtle text-fern-950 px-3 py-1 text-xs font-medium">
                {pickText(medicine.dosageForm, lang)}
              </span>
            </div>

            <p className="text-sm text-ink-muted mt-1.5">
              {pickText(medicine.generic, lang)} — {pickText(company.name, lang)}
            </p>
          </div>

          {/* Unit & Strip Price Block */}
          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="rounded-2xl bg-canvas border border-border-subtle px-3.5 sm:px-4 py-3 min-w-0 sm:min-w-[116px]">
              <div className="text-[11px] text-ink-muted">
                {t.patient.unitPriceLabel}
              </div>
              <div className="font-display text-xl font-semibold text-fern-950 tabular-nums mt-0.5">
                {formatTakaDecimal(medicine.unitPriceTaka, lang)}
              </div>
              <div className="text-[11px] text-ink-muted">
                {t.patient.perUnitSuffix}
              </div>
            </div>

            <div className="rounded-2xl bg-fern-900 text-white px-3.5 sm:px-4 py-3 min-w-0 sm:min-w-[126px]">
              <div className="text-[11px] text-fern-300">
                {t.patient.stripPriceLabel}
              </div>
              <div className="font-display text-xl font-semibold tabular-nums mt-0.5">
                {formatTaka(medicine.stripPriceTaka, lang)}
              </div>
              <div className="text-[11px] text-fern-300 tabular-nums">
                {formatNumber(medicine.unitsPerStrip, lang)}{' '}
                {t.patient.stripContains}
              </div>
            </div>
          </div>
        </div>

        {/* Common Use, Precautions, Storage */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-border-subtle">
          <div className="rounded-2xl bg-canvas p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-fern-700">
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>{t.patient.commonUseHeading}</span>
            </div>
            <p className="text-xs sm:text-sm text-fern-950 leading-relaxed">
              {pickText(medicine.commonUse, lang)}
            </p>
          </div>

          <div className="rounded-2xl bg-warn-bg/60 p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-warn-fg">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>{t.patient.precautionsHeading}</span>
            </div>
            <p className="text-xs sm:text-sm text-fern-950 leading-relaxed">
              {pickText(medicine.precautions, lang)}
            </p>
          </div>

          <div className="rounded-2xl bg-canvas p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-fern-700">
              <Thermometer className="w-3.5 h-3.5 shrink-0" />
              <span>{t.patient.storageHeading}</span>
            </div>
            <p className="text-xs sm:text-sm text-fern-950 leading-relaxed">
              {pickText(medicine.storageNotes, lang)}
            </p>
          </div>
        </div>
      </section>

      {/* Same-Generic Alternatives */}
      {alternatives.length > 0 && (
        <section className="space-y-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-fern-950">
              {t.patient.alternativesHeading}
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted">
              {t.patient.alternativesSub} — {pickText(medicine.generic, lang)}{' '}
              {medicine.strength}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {alternatives.map((alt) => {
              const altCompany = MANUFACTURERS[alt.manufacturerId];
              const savings = medicine.stripPriceTaka - alt.stripPriceTaka;
              const isCheapest = alt.stripPriceTaka <= lowestAlternativePrice;

              return (
                <button
                  key={alt.id}
                  type="button"
                  onClick={() => onSelectMedicine(alt)}
                  className="text-left rounded-[20px] bg-surface border border-border-subtle hover:border-fern-500 p-4 flex flex-col justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-display text-base font-semibold text-fern-950 truncate">
                        {pickText(alt.name, lang)}
                      </div>
                      <div className="text-xs text-ink-muted mt-0.5 truncate">
                        {pickText(altCompany.shortName, lang)} —{' '}
                        {pickText(alt.dosageForm, lang)}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-display text-lg font-semibold text-fern-950 tabular-nums">
                        {formatTaka(alt.stripPriceTaka, lang)}
                      </div>
                      <div className="text-[11px] text-ink-muted tabular-nums">
                        {formatTakaDecimal(alt.unitPriceTaka, lang)}{' '}
                        {t.patient.perUnitSuffix}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-border-subtle">
                    {savings > 0 ? (
                      <span className="inline-flex items-center rounded-full bg-fern-100 text-fern-700 px-2.5 py-1 text-xs font-semibold tabular-nums">
                        {t.patient.savePerStrip} {formatTaka(savings, lang)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-canvas text-ink-muted px-2.5 py-1 text-xs font-medium">
                        {t.patient.samePrice}
                      </span>
                    )}

                    {isCheapest && savings > 0 && (
                      <span className="text-[11px] font-semibold text-fern-700">
                        {t.patient.lowestPrice}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Nearby Available Stock */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-fern-950">
              {t.patient.nearbyHeading}
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted">
              {t.patient.nearbySub}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* City Filter */}
            <div className="inline-flex items-center rounded-full bg-surface border border-border-subtle p-1">
              {(
                [
                  { id: 'rajshahi', label: t.patient.cityRajshahi },
                  { id: 'dhaka', label: t.patient.cityDhaka },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCity(c.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    city === c.id
                      ? 'bg-fern-900 text-white'
                      : 'text-ink-muted hover:text-fern-950'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Radius Filter */}
            <div className="inline-flex items-center rounded-full bg-surface border border-border-subtle p-1">
              {(
                [
                  { km: 1 as const, label: t.patient.radius1km },
                  { km: 3 as const, label: t.patient.radius3km },
                  { km: 5 as const, label: t.patient.radius5km },
                ]
              ).map((r) => (
                <button
                  key={r.km}
                  type="button"
                  onClick={() => setRadiusKm(r.km)}
                  className={`px-3 py-1 rounded-full text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                    radiusKm === r.km
                      ? 'bg-fern-100 text-fern-950 font-semibold'
                      : 'text-ink-muted hover:text-fern-950'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <SectionErrorBoundary
          title={t.fallback.sectionErrorTitle}
          description={t.fallback.sectionErrorBody}
          retryLabel={t.fallback.retryButton}
        >
        {nearbyRows.length === 0 ? (
          <div className="rounded-[20px] bg-surface border border-border-subtle p-8 text-center text-sm text-ink-muted">
            {t.patient.noNearbyInRadius}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {nearbyRows.map(({ stock, pharmacy }) => {
              const existingHold = activeHolds.find(
                (h) =>
                  h.pharmacyId === pharmacy.id &&
                  h.batchId === medicine.id &&
                  h.status !== 'collected'
              );
              const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                pharmacy.mapQuery
              )}`;

              return (
                <div
                  key={pharmacy.id}
                  className="rounded-[20px] bg-surface border border-border-subtle p-4 sm:p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-display text-base font-semibold text-fern-950">
                            {pickText(pharmacy.name, lang)}
                          </h4>
                          <span className="rounded-full bg-canvas border border-border-subtle px-2 py-0.5 text-[11px] font-medium text-fern-700">
                            {t.patient.openNow}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-ink-muted mt-1">
                          <MapPin className="w-3.5 h-3.5 text-fern-500 shrink-0" />
                          <span>
                            {pickText(pharmacy.area, lang)} —{' '}
                            <span className="tabular-nums font-medium text-fern-950">
                              {formatKm(pharmacy.distanceKm, lang)}
                            </span>
                          </span>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          stock.stockState === 'in_stock'
                            ? 'bg-fern-100 text-fern-700'
                            : 'bg-warn-bg text-warn-fg'
                        }`}
                      >
                        {stock.stockState === 'in_stock'
                          ? t.patient.inStock
                          : t.patient.lowStock}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted pt-2 border-t border-border-subtle tabular-nums">
                      <span>
                        {t.patient.verifiedInDate}:{' '}
                        {formatDateShort(stock.expiryDate, lang)}
                      </span>
                      <span>
                        {t.patient.updatedPrefix}{' '}
                        {formatNumber(stock.updatedMinutesAgo, lang)}{' '}
                        {t.patient.minAgo}
                      </span>
                    </div>
                  </div>

                  {/* Directions + Hold 30 Min */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-canvas hover:bg-fern-100 border border-border-subtle text-fern-950 px-3.5 py-2 text-xs font-medium transition-colors"
                    >
                      <span>{t.patient.directions}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-fern-700" />
                    </a>

                    {existingHold ? (
                      <button
                        type="button"
                        onClick={() => onViewTicket(existingHold)}
                        className="inline-flex items-center gap-2 rounded-full bg-fern-100 hover:bg-fern-300/40 text-fern-950 px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5 text-fern-700" />
                        <span className="tabular-nums">
                          {existingHold.pickupCode}
                        </span>
                        <LiveHoldCountdown hold={existingHold} />
                      </button>
                    ) : (
                      <motion.button
                        type="button"
                        whileTap={TAP_SCALE}
                        transition={GROUNDED_SPRING}
                        onClick={() =>
                          onRequestHold(
                            medicine,
                            pharmacy,
                            stock.stripsAvailable
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-full bg-fern-900 hover:bg-fern-700 text-white px-4 py-2 text-xs font-medium transition-colors cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>{t.patient.holdButton}</span>
                      </motion.button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        </SectionErrorBoundary>
      </section>
    </div>
  );
}
