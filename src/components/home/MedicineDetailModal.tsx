'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Building2,
  Clock,
  MapPin,
  Pill,
  ShieldCheck,
  Store,
  Thermometer,
  X,
} from 'lucide-react';
import {
  PATIENT_MEDICINES,
  getNearbyStockForMedicine,
} from '@/data/medicines';
import { MANUFACTURERS, PHARMACY_BRANCHES } from '@/data/pharmacies';
import { PatientMedicine, PharmacyBranch } from '@/data/types';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  formatKm,
  formatNumber,
  formatTaka,
  formatTakaDecimal,
  pickText,
} from '@/i18n/format';
import { useStore } from '@/context/StoreContext';
import { GROUNDED_SPRING, TAP_SCALE } from '@/lib/motion';
import { SectionErrorBoundary } from '@/components/ui/SectionErrorBoundary';
import { LiveHoldCountdown } from '@/components/patient/HoldBottomSheet';

interface MedicineDetailModalProps {
  medicine: PatientMedicine | null;
  nearbyOpen: boolean;
  onToggleNearby: () => void;
  onClose: () => void;
  onSwitchMedicine: (medicine: PatientMedicine) => void;
}

type RadiusKm = 0.5 | 1 | 2;

const RADIUS_OPTIONS: RadiusKm[] = [0.5, 1, 2];

const MODAL_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
  mass: 0.85,
};

export function MedicineDetailModal({
  medicine,
  nearbyOpen,
  onToggleNearby,
  onClose,
  onSwitchMedicine,
}: MedicineDetailModalProps) {
  const { lang, t } = useLanguage();
  const { patientHolds, createPatientHold } = useStore();

  const [radiusKm, setRadiusKm] = useState<RadiusKm>(1);
  const panelScrollRef = useRef<HTMLDivElement | null>(null);

  const handleClose = () => {
    onClose();
  };

  const handleSwitchAlternative = (alt: PatientMedicine) => {
    panelScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    onSwitchMedicine(alt);
  };

  useEffect(() => {
    if (!medicine) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [medicine, onClose]);

  const alternatives = useMemo(() => {
    if (!medicine) return [];
    return PATIENT_MEDICINES.filter(
      (m) => m.genericKey === medicine.genericKey && m.id !== medicine.id
    )
      .sort((a, b) => a.stripPriceTaka - b.stripPriceTaka)
      .slice(0, 4);
  }, [medicine]);

  // Tracked local area pharmacies filtered strictly by selected radius
  const nearbyRows = useMemo(() => {
    if (!medicine) return [];
    const list = getNearbyStockForMedicine(medicine.id);
    return list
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
          stock: (typeof list)[number];
          pharmacy: PharmacyBranch;
        } => {
          if (!item.pharmacy || !item.pharmacy.isOpen) return false;
          if (item.pharmacy.city !== 'dhaka') return false;
          return item.pharmacy.distanceKm <= radiusKm;
        }
      )
      .sort((a, b) => a.pharmacy.distanceKm - b.pharmacy.distanceKm);
  }, [medicine, radiusKm]);

  const stripUnitLabel = medicine
    ? medicine.dosageKind === 'syrup'
      ? t.home.perBottle
      : medicine.dosageKind === 'inhaler'
        ? t.home.perInhaler
        : `${t.home.stripPriceBanner} (${formatNumber(
            medicine.unitsPerStrip,
            lang
          )}×)`
    : t.home.stripPriceBanner;

  const activeHolds = patientHolds.filter((h) => h.status !== 'collected');
  const radiusIndex = RADIUS_OPTIONS.indexOf(radiusKm);
  const nextSuggestedRadius: RadiusKm = radiusKm === 0.5 ? 1 : 2;
  const nextSuggestedLabel =
    nextSuggestedRadius === 1 ? t.home.radius1km : t.home.radius2km;

  return (
    <AnimatePresence>
      {medicine && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={pickText(medicine.name, lang)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={handleClose}
          className="fixed inset-0 z-40 backdrop-blur-sm bg-[#0A1412]/35 flex items-end sm:items-center justify-center sm:p-4"
        >
          <motion.div
            ref={panelScrollRef}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={MODAL_SPRING}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-t-[16px] sm:rounded-[14px] bg-surface border border-border-subtle p-5 sm:p-6 shadow-xl"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={medicine.id}
                initial={{ opacity: 0, y: 10, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.985 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-4"
              >
            {/* 1. Reference Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl sm:text-2xl font-semibold text-fern-950 leading-tight">
                    {pickText(medicine.name, lang)}
                  </h2>
                  <span className="rounded-full bg-fern-100 text-fern-700 px-2.5 py-0.5 text-xs font-semibold">
                    {medicine.strength}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-ink-muted">
                  {pickText(medicine.generic, lang)} •{' '}
                  {pickText(medicine.dosageForm, lang)}
                </p>

                <div className="flex items-center gap-1.5 text-xs text-ink-subtle pt-0.5">
                  <Building2 className="w-3.5 h-3.5 text-fern-500 shrink-0" />
                  <span className="truncate">
                    {pickText(
                      MANUFACTURERS[medicine.manufacturerId].name,
                      lang
                    )}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label={t.gate.close}
                className="w-9 h-9 rounded-full bg-canvas hover:bg-fern-100 text-fern-950 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 2. Dark #17322E Price Banner */}
            <div className="rounded-[12px] bg-fern-900 text-white px-5 py-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-[11px] text-fern-300 font-medium">
                  {t.home.unitPriceBanner}
                </div>
                <div className="font-display text-2xl sm:text-3xl font-semibold tabular-nums mt-0.5">
                  {formatTakaDecimal(medicine.unitPriceTaka, lang)}
                </div>
              </div>

              <div className="text-right">
                <div className="text-[11px] text-fern-300 font-medium">
                  {stripUnitLabel}
                </div>
                <div className="font-display text-lg sm:text-xl font-semibold tabular-nums mt-0.5">
                  {formatTaka(medicine.stripPriceTaka, lang)}
                </div>
              </div>
            </div>

            {/* 3. "Look for it" Trigger + Expandable Nearby Finder */}
            <div className="space-y-3">
              <motion.button
                type="button"
                whileTap={TAP_SCALE}
                transition={GROUNDED_SPRING}
                onClick={onToggleNearby}
                className="w-full inline-flex items-center justify-center gap-2 rounded-[10px] bg-fern-100/50 hover:bg-fern-100 border border-fern-300/80 text-fern-900 py-3 px-4 text-sm font-semibold transition-colors cursor-pointer"
              >
                <Store className="w-4 h-4 text-fern-700" />
                <span>{nearbyOpen ? t.home.hideNearby : t.home.lookForIt}</span>
              </motion.button>

              <AnimatePresence initial={false}>
                {nearbyOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={MODAL_SPRING}
                    className="overflow-hidden"
                  >
                    <div className="space-y-3 pt-1">
                      {/* Horizontal Left <-> Right Range Selector (0.5 km, 1 km, 2 km) */}
                      <div
                        role="group"
                        aria-label={t.home.lookForIt}
                        className="relative grid grid-cols-3 p-1 rounded-[8px] bg-canvas border border-border-subtle"
                      >
                        <motion.div
                          aria-hidden="true"
                          animate={{ x: `${radiusIndex * 100}%` }}
                          transition={GROUNDED_SPRING}
                          style={{
                            position: 'absolute',
                            top: 4,
                            bottom: 4,
                            left: 4,
                            width: 'calc((100% - 8px) / 3)',
                          }}
                          className="rounded-[6px] bg-fern-900"
                        />

                        {(
                          [
                            { km: 0.5 as const, label: t.home.radius05km },
                            { km: 1 as const, label: t.home.radius1km },
                            { km: 2 as const, label: t.home.radius2km },
                          ]
                        ).map((r) => {
                          const active = radiusKm === r.km;
                          return (
                            <button
                              key={r.km}
                              type="button"
                              onClick={() => setRadiusKm(r.km)}
                              className={`relative z-10 py-1.5 rounded-[6px] text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                                active
                                  ? 'text-white'
                                  : 'text-ink-muted hover:text-fern-950'
                              }`}
                            >
                              {r.label}
                            </button>
                          );
                        })}
                      </div>

                      {/* Nearby Stock List wrapped in Error Boundary */}
                      <SectionErrorBoundary
                        title={t.fallback.sectionErrorTitle}
                        description={t.fallback.sectionErrorBody}
                        retryLabel={t.fallback.retryButton}
                      >
                        {nearbyRows.length === 0 ? (
                          <div className="rounded-[10px] bg-canvas border border-border-subtle p-4 text-center space-y-2">
                            <p className="text-xs text-ink-muted">
                              {t.home.noPharmacyWithin}
                            </p>
                            {radiusKm < 2 && (
                              <button
                                type="button"
                                onClick={() => setRadiusKm(nextSuggestedRadius)}
                                className="inline-flex items-center rounded-[8px] bg-fern-100 hover:bg-fern-300/40 text-fern-950 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                              >
                                {t.home.tryRadiusPrefix} {nextSuggestedLabel}
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="flex flex-col gap-1.5">
                            {nearbyRows.map(({ stock, pharmacy }) => {
                              const existingHold = activeHolds.find(
                                (h) =>
                                  h.pharmacyId === pharmacy.id &&
                                  h.batchId === medicine.id
                              );
                              return (
                                <div
                                  key={pharmacy.id}
                                  className="rounded-[10px] bg-canvas border border-border-subtle px-3 py-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5"
                                >
                                  <div className="min-w-0 space-y-0.5">
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs sm:text-sm font-semibold text-fern-950 truncate">
                                        {pickText(pharmacy.name, lang)}
                                      </span>
                                      <span
                                        className={`shrink-0 rounded-[6px] px-1.5 py-0.5 text-[10px] font-semibold ${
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

                                    <div className="flex items-center gap-2 text-[11px] text-ink-subtle tabular-nums">
                                      <span className="inline-flex items-center gap-1">
                                        <MapPin className="w-3 h-3 text-fern-500" />
                                        {formatKm(pharmacy.distanceKm, lang)}
                                      </span>
                                      <span>
                                        {lang === 'en'
                                          ? `${t.patient.confirmedPrefix} ${formatNumber(
                                              stock.updatedMinutesAgo,
                                              lang
                                            )}${t.patient.confirmedMinutesAgo}`
                                          : `${formatNumber(
                                              stock.updatedMinutesAgo,
                                              lang
                                            )} ${t.patient.confirmedMinutesAgo}`}
                                      </span>
                                    </div>
                                  </div>

                                  {existingHold ? (
                                    <div className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-100 text-fern-950 px-2.5 py-1.5 text-xs font-semibold shrink-0 tabular-nums">
                                      <Clock className="w-3.5 h-3.5 text-fern-700" />
                                      <span>{existingHold.pickupCode}</span>
                                      <LiveHoldCountdown hold={existingHold} />
                                    </div>
                                  ) : (
                                    <motion.button
                                      type="button"
                                      whileTap={TAP_SCALE}
                                      transition={GROUNDED_SPRING}
                                      onClick={() =>
                                        createPatientHold({
                                          medicineId: medicine.id,
                                          medicineName: medicine.name,
                                          strength: medicine.strength,
                                          pharmacyId: pharmacy.id,
                                          quantityStrips: 1,
                                          patientName:
                                            t.patient.yourNameDefault,
                                        })
                                      }
                                      className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-900 hover:bg-fern-700 text-white px-3 py-1.5 text-xs font-medium shrink-0 transition-colors cursor-pointer"
                                    >
                                      <Clock className="w-3.5 h-3.5" />
                                      <span>{t.patient.holdButton}</span>
                                    </motion.button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </SectionErrorBoundary>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 4. Two-Column Info Cards (Matches Reference) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-[10px] bg-canvas p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-fern-700">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.home.whatItTreats}</span>
                </div>
                <p className="text-xs sm:text-sm text-fern-950 leading-relaxed">
                  {pickText(medicine.commonUse, lang)}
                </p>
              </div>

              <div className="rounded-[10px] bg-canvas p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-fern-700">
                  <Thermometer className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.home.storageGuidance}</span>
                </div>
                <p className="text-xs sm:text-sm text-fern-950 leading-relaxed">
                  {pickText(medicine.storageNotes, lang)}
                </p>
              </div>
            </div>

            {/* 5. Full-Width Precautions Card (Matches Reference) */}
            <div className="rounded-[10px] bg-canvas p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-warn-fg">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{t.home.precautionsTitle}</span>
              </div>
              <p className="text-xs sm:text-sm text-fern-950 leading-relaxed">
                {pickText(medicine.precautions, lang)}
              </p>
            </div>

            {/* 6. 2-Column Alternatives */}
            {alternatives.length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                  <Pill className="w-3.5 h-3.5 text-fern-700 shrink-0" />
                  <span>{t.home.sameGenericTitle}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {alternatives.map((alt) => {
                    const diff = alt.stripPriceTaka - medicine.stripPriceTaka;
                    const altCompany = MANUFACTURERS[alt.manufacturerId];
                    const isCheaper = diff < 0;
                    const diffLabel =
                      diff < 0
                        ? `-${formatTaka(Math.abs(diff), lang)}`
                        : diff > 0
                          ? `+${formatTaka(diff, lang)}`
                          : '';

                    return (
                      <button
                        key={alt.id}
                        type="button"
                        onClick={() => handleSwitchAlternative(alt)}
                        className="w-full text-left rounded-[10px] bg-surface hover:bg-fern-100/40 border border-border-subtle hover:border-fern-500 px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-semibold text-fern-950 truncate">
                            {pickText(alt.name, lang)}{' '}
                            <span className="font-normal text-ink-muted">
                              {alt.strength}
                            </span>
                          </div>
                          <div className="text-[11px] text-ink-subtle truncate">
                            {pickText(altCompany.shortName, lang)}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                          <span className="text-xs sm:text-sm font-semibold text-fern-700">
                            {formatTaka(alt.stripPriceTaka, lang)}
                          </span>
                          {diffLabel && (
                            <span
                              className={`rounded-[5px] px-1.5 py-0.5 text-[10px] font-semibold ${
                                isCheaper
                                  ? 'bg-fern-100 text-fern-700'
                                  : 'bg-canvas text-ink-subtle'
                              }`}
                            >
                              {diffLabel}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
