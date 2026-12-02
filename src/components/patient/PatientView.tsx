'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Clock, Search, X } from 'lucide-react';
import {
  DEFAULT_RECENT_SEARCHES,
  PATIENT_MEDICINES,
} from '@/data/medicines';
import { MANUFACTURERS, PHARMACY_BRANCHES } from '@/data/pharmacies';
import { LocalizedText, PatientHold, PatientMedicine } from '@/data/types';
import { useLanguage } from '@/i18n/LanguageContext';
import { formatNumber, formatTaka, pickText } from '@/i18n/format';
import { useStore } from '@/context/StoreContext';
import { normalizeSearchQuery } from '@/lib/search';
import {
  HoldBottomSheet,
  HoldDraftTarget,
  LiveHoldCountdown,
} from './HoldBottomSheet';
import { MedicineDetailPanel } from './MedicineDetailPanel';

export function PatientView() {
  const { lang, t } = useLanguage();
  const { patientHolds, createPatientHold } = useStore();

  const [inputValue, setInputValue] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<LocalizedText[]>(
    DEFAULT_RECENT_SEARCHES
  );
  const [selectedMedicineId, setSelectedMedicineId] = useState<string | null>(
    null
  );

  const [holdDraft, setHoldDraft] = useState<HoldDraftTarget | null>(null);
  const [ticketHoldId, setTicketHoldId] = useState<string | null>(null);

  // 180ms debounced search
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(inputValue);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [inputValue]);

  const selectedMedicine = useMemo(
    () => PATIENT_MEDICINES.find((m) => m.id === selectedMedicineId) ?? null,
    [selectedMedicineId]
  );

  const activeTicket = useMemo(
    () => patientHolds.find((h) => h.id === ticketHoldId) ?? null,
    [patientHolds, ticketHoldId]
  );

  const matchingMedicines = useMemo(() => {
    const q = normalizeSearchQuery(debouncedQuery);
    if (!q) {
      // Show popular first representatives when search is empty
      const featuredIds = [
        'med-napa',
        'med-sergel-20',
        'med-seclo-20',
        'med-monas-10',
        'med-azith-500',
        'med-fexo-120',
      ];
      return PATIENT_MEDICINES.filter((m) => featuredIds.includes(m.id));
    }

    return PATIENT_MEDICINES.filter((med) => {
      const company = MANUFACTURERS[med.manufacturerId];
      const fields = [
        med.name.en,
        med.name.bn,
        med.generic.en,
        med.generic.bn,
        med.strength,
        company.shortName.en,
        company.shortName.bn,
        ...med.searchAliases,
      ]
        .join(' ')
        .toLowerCase();
      return fields.includes(q);
    });
  }, [debouncedQuery]);

  const handleSelectMedicine = (med: PatientMedicine) => {
    setSelectedMedicineId(med.id);
    setRecentSearches((prev) => {
      const filtered = prev.filter(
        (item) => item.en.toLowerCase() !== med.name.en.toLowerCase()
      );
      return [med.name, ...filtered].slice(0, 6);
    });
  };

  const handleApplyRecent = (term: LocalizedText) => {
    const text = pickText(term, lang);
    setInputValue(text);
    setDebouncedQuery(text);
    setSelectedMedicineId(null);
  };

  const handleClearSearch = () => {
    setInputValue('');
    setDebouncedQuery('');
  };

  const activeHolds = useMemo(
    () => patientHolds.filter((h) => h.status !== 'collected'),
    [patientHolds]
  );

  return (
    <div className="space-y-6">
      {/* Search-First Home Bar */}
      {!selectedMedicine && (
        <section className="space-y-4">
          <div className="rounded-[24px] bg-surface border border-border-subtle p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-fern-950">
                {t.patient.heading}
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted mt-1">
                {t.patient.searchHint}
              </p>
            </div>

            {/* Prominent White Pill Search Input */}
            <div className="relative">
              <Search className="w-5 h-5 text-fern-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={t.patient.searchPlaceholder}
                className="w-full rounded-full bg-canvas border border-border-subtle focus:border-fern-700 pl-12 pr-11 py-3.5 text-sm sm:text-base text-fern-950 placeholder:text-ink-muted"
              />
              {inputValue.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label={t.patient.clearSearch}
                  className="w-8 h-8 rounded-full bg-surface hover:bg-fern-100 text-ink-muted hover:text-fern-950 flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick Recent Searches */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-ink-muted mr-1">
                {t.patient.recentSearches}:
              </span>
              {recentSearches.map((term) => (
                <button
                  key={term.en}
                  type="button"
                  onClick={() => handleApplyRecent(term)}
                  className="rounded-full bg-canvas hover:bg-fern-100 border border-border-subtle px-3 py-1 text-xs font-medium text-fern-950 transition-colors cursor-pointer"
                >
                  {pickText(term, lang)}
                </button>
              ))}
            </div>
          </div>

          {/* Active 30-Min Holds Strip */}
          {activeHolds.length > 0 && (
            <div className="rounded-[20px] bg-fern-900 text-white p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="font-display text-base font-semibold">
                  {t.patient.activeHoldsTitle}
                </h3>
                <span className="text-xs text-fern-300">
                  {t.patient.holdNote}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {activeHolds.slice(0, 3).map((hold) => {
                  const branch = PHARMACY_BRANCHES.find(
                    (p) => p.id === hold.pharmacyId
                  );
                  return (
                    <button
                      key={hold.id}
                      type="button"
                      onClick={() => setTicketHoldId(hold.id)}
                      className="text-left rounded-2xl bg-fern-700/75 hover:bg-fern-700 px-3.5 py-3 text-xs transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-white truncate">
                          {pickText(hold.medicineName, lang)}
                        </span>
                        <span className="rounded-full bg-fern-950/60 text-fern-100 px-2 py-0.5 font-semibold tabular-nums shrink-0">
                          {hold.pickupCode}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-fern-300 mt-1.5">
                        <span className="truncate">
                          {branch ? pickText(branch.name, lang) : ''}
                        </span>
                        <span className="inline-flex items-center gap-1 text-fern-100 font-medium shrink-0">
                          <Clock className="w-3 h-3" />
                          <LiveHoldCountdown hold={hold} />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Medicine Results or Empty State */}
          {matchingMedicines.length === 0 ? (
            <div className="rounded-[20px] bg-surface border border-border-subtle p-10 text-center space-y-3">
              <h3 className="font-display text-lg font-semibold text-fern-950">
                {t.patient.noMatchTitle}
              </h3>
              <p className="text-xs sm:text-sm text-ink-muted max-w-md mx-auto">
                {t.patient.noMatchSub}
              </p>
              <button
                type="button"
                onClick={handleClearSearch}
                className="inline-flex items-center rounded-full bg-fern-900 hover:bg-fern-700 text-white px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
              >
                {t.patient.clearSearch}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {!debouncedQuery.trim() && (
                <h3 className="font-display text-base font-semibold text-fern-950">
                  {t.patient.popularMedicines}
                </h3>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {matchingMedicines.map((med) => {
                  const company = MANUFACTURERS[med.manufacturerId];
                  const altCount = PATIENT_MEDICINES.filter(
                    (other) =>
                      other.genericKey === med.genericKey && other.id !== med.id
                  ).length;

                  return (
                    <button
                      key={med.id}
                      type="button"
                      onClick={() => handleSelectMedicine(med)}
                      className="text-left rounded-[20px] bg-surface border border-border-subtle hover:border-fern-500 p-4 sm:p-5 flex items-center justify-between gap-4 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base sm:text-lg font-semibold text-fern-950">
                            {pickText(med.name, lang)}
                          </span>
                          <span className="rounded-full bg-fern-100 text-fern-700 px-2.5 py-0.5 text-[11px] font-semibold">
                            {med.strength}
                          </span>
                        </div>

                        <div className="text-xs text-ink-muted truncate">
                          {pickText(med.generic, lang)} —{' '}
                          {pickText(company.shortName, lang)}
                        </div>

                        {altCount > 0 && (
                          <div className="text-[11px] font-medium text-fern-700 tabular-nums pt-0.5">
                            {formatNumber(altCount, lang)}{' '}
                            {t.patient.alternativesCount}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <div className="font-display text-lg font-semibold text-fern-950 tabular-nums">
                            {formatTaka(med.stripPriceTaka, lang)}
                          </div>
                          <div className="text-[11px] text-ink-muted">
                            {t.patient.stripPriceLabel}
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-fern-500" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Selected Medicine Details, Alternatives & Nearby Stock */}
      {selectedMedicine && (
        <MedicineDetailPanel
          medicine={selectedMedicine}
          activeHolds={activeHolds}
          onBack={() => setSelectedMedicineId(null)}
          onSelectMedicine={handleSelectMedicine}
          onRequestHold={(medicine, pharmacy, maxStrips) => {
            setTicketHoldId(null);
            setHoldDraft({ medicine, pharmacy, maxStrips });
          }}
          onViewTicket={(hold: PatientHold) => {
            setHoldDraft(null);
            setTicketHoldId(hold.id);
          }}
        />
      )}

      {/* Hold 30 Min Bottom Sheet */}
      <HoldBottomSheet
        key={
          holdDraft
            ? `${holdDraft.medicine.id}-${holdDraft.pharmacy.id}`
            : activeTicket?.id ?? 'closed'
        }
        draftTarget={holdDraft}
        activeTicket={activeTicket}
        onClose={() => {
          setHoldDraft(null);
          setTicketHoldId(null);
        }}
        onConfirm={({ medicine, pharmacy, quantityStrips, patientName }) => {
          const created = createPatientHold({
            medicineId: medicine.id,
            medicineName: medicine.name,
            strength: medicine.strength,
            pharmacyId: pharmacy.id,
            quantityStrips,
            patientName,
          });
          setHoldDraft(null);
          setTicketHoldId(created.id);
        }}
      />
    </div>
  );
}
