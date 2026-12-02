'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Clock, MapPin, Minus, Plus, X } from 'lucide-react';
import { PHARMACY_BRANCHES } from '@/data/pharmacies';
import { PatientHold, PatientMedicine, PharmacyBranch } from '@/data/types';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  formatCountdown,
  formatNumber,
  formatTaka,
  pickText,
} from '@/i18n/format';
import { GROUNDED_SPRING, TAP_SCALE } from '@/lib/motion';

export interface HoldDraftTarget {
  medicine: PatientMedicine;
  pharmacy: PharmacyBranch;
  maxStrips: number;
}

interface HoldBottomSheetProps {
  draftTarget: HoldDraftTarget | null;
  activeTicket: PatientHold | null;
  onClose: () => void;
  onConfirm: (input: {
    medicine: PatientMedicine;
    pharmacy: PharmacyBranch;
    quantityStrips: number;
    patientName: string;
  }) => void;
}

export function LiveHoldCountdown({ hold }: { hold: PatientHold }) {
  const { lang } = useLanguage();
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const remainingSeconds = hold.expiresAtMs
    ? Math.max(0, Math.floor((hold.expiresAtMs - nowMs) / 1000))
    : hold.expiresInMinutes * 60;

  return <span className="tabular-nums">{formatCountdown(remainingSeconds, lang)}</span>;
}

export function HoldBottomSheet({
  draftTarget,
  activeTicket,
  onClose,
  onConfirm,
}: HoldBottomSheetProps) {
  const { lang, t } = useLanguage();
  const [quantity, setQuantity] = useState(1);
  const [patientName, setPatientName] = useState('');

  useEffect(() => {
    if (!draftTarget && !activeTicket) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTicket, draftTarget, onClose]);

  const isOpen = Boolean(draftTarget || activeTicket);
  const ticketPharmacy = activeTicket
    ? PHARMACY_BRANCHES.find((p) => p.id === activeTicket.pharmacyId)
    : undefined;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={
            activeTicket ? t.patient.holdConfirmedTitle : t.patient.holdSheetTitle
          }
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-fern-950/50 flex items-end sm:items-center justify-center sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 36 }}
            transition={GROUNDED_SPRING}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.45 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90 || info.velocity.y > 500) {
                onClose();
              }
            }}
            className="w-full sm:max-w-md rounded-t-[24px] sm:rounded-[24px] bg-surface border border-border-subtle p-5 sm:p-6 shadow-xl"
          >
            <div className="w-10 h-1 rounded-full bg-border-subtle mx-auto mb-3 sm:hidden" />
            {/* Sheet Header */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-lg font-semibold text-fern-950">
            {activeTicket
              ? t.patient.holdConfirmedTitle
              : t.patient.holdSheetTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.patient.cancel}
            className="w-9 h-9 rounded-full bg-canvas hover:bg-fern-100 text-fern-950 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {activeTicket ? (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-ink-muted">
              {t.patient.holdConfirmedSub}
            </p>

            {/* Pickup Code & Live Countdown Card */}
            <div className="rounded-[20px] bg-fern-100 border border-fern-300 p-5 text-center space-y-3">
              <div>
                <div className="text-xs font-medium text-fern-700">
                  {t.patient.pickupCodeLabel}
                </div>
                <div className="font-display text-4xl font-semibold tracking-tight text-fern-950 tabular-nums mt-1">
                  {activeTicket.pickupCode}
                </div>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full bg-fern-900 text-white px-4 py-1.5 text-sm font-semibold tabular-nums">
                <Clock className="w-4 h-4 text-fern-300" />
                <span>{t.patient.timeRemainingLabel}:</span>
                <LiveHoldCountdown hold={activeTicket} />
              </div>
            </div>

            {/* Pharmacy & Item Summary */}
            <div className="rounded-2xl bg-canvas border border-border-subtle p-4 space-y-2 text-xs sm:text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-fern-950">
                  {pickText(activeTicket.medicineName, lang)}{' '}
                  {activeTicket.strength}
                </span>
                <span className="tabular-nums font-medium text-fern-950">
                  {formatNumber(activeTicket.quantityStrips, lang)}{' '}
                  {t.units.strips}
                </span>
              </div>

              {ticketPharmacy && (
                <div className="pt-2 border-t border-border-subtle text-xs text-ink-muted space-y-1">
                  <div className="font-medium text-fern-950">
                    {pickText(ticketPharmacy.name, lang)}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-fern-500 shrink-0" />
                    <span>{pickText(ticketPharmacy.area, lang)}</span>
                  </div>
                </div>
              )}
            </div>

            <motion.button
              type="button"
              whileTap={TAP_SCALE}
              transition={GROUNDED_SPRING}
              onClick={onClose}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-fern-900 hover:bg-fern-700 text-white py-3 text-sm font-semibold transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{t.patient.doneButton}</span>
            </motion.button>
          </div>
        ) : (
          draftTarget && (
            <div className="space-y-4">
              {/* Medicine + Pharmacy Summary */}
              <div className="rounded-2xl bg-canvas border border-border-subtle p-4 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-display text-base font-semibold text-fern-950">
                      {pickText(draftTarget.medicine.name, lang)}
                    </div>
                    <div className="text-xs text-ink-muted">
                      {pickText(draftTarget.medicine.generic, lang)} —{' '}
                      {draftTarget.medicine.strength}
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-fern-950 tabular-nums">
                    {formatTaka(draftTarget.medicine.stripPriceTaka, lang)}
                  </div>
                </div>

                <div className="pt-2 border-t border-border-subtle text-xs text-ink-muted">
                  <div className="font-medium text-fern-950">
                    {pickText(draftTarget.pharmacy.name, lang)}
                  </div>
                  <div>{pickText(draftTarget.pharmacy.area, lang)}</div>
                </div>
              </div>

              {/* Quantity Stepper */}
              <div className="flex items-center justify-between rounded-2xl border border-border-subtle px-4 py-3">
                <span className="text-sm font-medium text-fern-950">
                  {t.patient.quantityLabel}
                </span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease"
                    className="w-8 h-8 rounded-full bg-canvas hover:bg-fern-100 text-fern-950 flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-sm font-semibold text-fern-950 tabular-nums min-w-[54px] text-center">
                    {formatNumber(quantity, lang)} {t.units.strips}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) =>
                        Math.min(Math.min(5, draftTarget.maxStrips), q + 1)
                      )
                    }
                    aria-label="Increase"
                    className="w-8 h-8 rounded-full bg-fern-900 text-white flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Patient Name */}
              <label className="block text-xs font-medium text-fern-950">
                {t.patient.yourNameLabel}
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder={t.patient.yourNameDefault}
                  className="mt-1.5 w-full rounded-2xl bg-canvas border border-border-subtle px-4 py-2.5 text-sm text-fern-950 placeholder:text-ink-muted"
                />
              </label>

              {/* Total at Counter */}
              <div className="flex items-center justify-between px-1 pt-1">
                <span className="text-sm text-ink-muted">
                  {t.patient.totalAtCounter}
                </span>
                <span className="font-display text-xl font-semibold text-fern-950 tabular-nums">
                  {formatTaka(
                    draftTarget.medicine.stripPriceTaka * quantity,
                    lang
                  )}
                </span>
              </div>

              <motion.button
                type="button"
                whileTap={TAP_SCALE}
                transition={GROUNDED_SPRING}
                onClick={() =>
                  onConfirm({
                    medicine: draftTarget.medicine,
                    pharmacy: draftTarget.pharmacy,
                    quantityStrips: quantity,
                    patientName: patientName || t.patient.yourNameDefault,
                  })
                }
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-fern-900 hover:bg-fern-700 text-white py-3 text-sm font-semibold transition-colors cursor-pointer"
              >
                <Clock className="w-4 h-4" />
                <span>{t.patient.confirmHold}</span>
              </motion.button>
            </div>
          )
        )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
