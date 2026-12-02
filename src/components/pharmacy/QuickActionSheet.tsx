'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Mic,
  Minus,
  Plus,
  QrCode,
  Upload,
  X,
} from 'lucide-react';
import { MANUFACTURERS } from '@/data/pharmacies';
import {
  SAMPLE_CHALLAN_PRESETS,
  VOICE_STOCK_PRESETS,
} from '@/data/suppliers';
import { ChallanDraftLine } from '@/data/types';
import { useLanguage } from '@/i18n/LanguageContext';
import { formatDateShort, formatNumber, pickText } from '@/i18n/format';
import { useStore } from '@/context/StoreContext';
import { GROUNDED_SPRING, TAP_SCALE } from '@/lib/motion';

export function QuickActionSheet() {
  const { lang, t } = useLanguage();
  const {
    quickSheetOpen,
    quickSheetMode,
    setQuickSheetMode,
    closeQuickSheet,
    batches,
    addBatchesFromBill,
    deductStockFromVoice,
  } = useStore();

  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    SAMPLE_CHALLAN_PRESETS[0].id
  );
  const [draftLines, setDraftLines] = useState<ChallanDraftLine[]>(
    SAMPLE_CHALLAN_PRESETS[0].lines
  );
  const [readingBill, setReadingBill] = useState(false);

  const [listening, setListening] = useState(false);
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>(
    VOICE_STOCK_PRESETS[0].id
  );
  const [deductStrips, setDeductStrips] = useState<number>(
    VOICE_STOCK_PRESETS[0].strips
  );

  const activePreset =
    SAMPLE_CHALLAN_PRESETS.find((p) => p.id === selectedPresetId) ??
    SAMPLE_CHALLAN_PRESETS[0];

  const handleSelectChallan = (presetId: string) => {
    const found =
      SAMPLE_CHALLAN_PRESETS.find((p) => p.id === presetId) ??
      SAMPLE_CHALLAN_PRESETS[0];
    setSelectedPresetId(found.id);
    setReadingBill(true);
    window.setTimeout(() => {
      setDraftLines(found.lines.map((l) => ({ ...l })));
      setReadingBill(false);
    }, 350);
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    handleSelectChallan(SAMPLE_CHALLAN_PRESETS[2].id);
  };

  const updateLineQty = (tempId: string, delta: number) => {
    setDraftLines((prev) =>
      prev.map((line) =>
        line.tempId === tempId
          ? { ...line, quantityStrips: Math.max(1, line.quantityStrips + delta) }
          : line
      )
    );
  };

  const activeVoice =
    VOICE_STOCK_PRESETS.find((v) => v.id === selectedVoiceId) ??
    VOICE_STOCK_PRESETS[0];
  const matchedBatch =
    batches.find((b) => b.id === activeVoice.batchId) ?? batches[0];

  const handleSimulateMic = () => {
    setListening(true);
    window.setTimeout(() => {
      const nextIdx =
        (VOICE_STOCK_PRESETS.findIndex((v) => v.id === selectedVoiceId) + 1) %
        VOICE_STOCK_PRESETS.length;
      const next = VOICE_STOCK_PRESETS[nextIdx];
      setSelectedVoiceId(next.id);
      setDeductStrips(next.strips);
      setListening(false);
    }, 600);
  };

  return (
    <AnimatePresence>
      {quickSheetOpen && (
        <motion.div
          data-no-print
          role="dialog"
          aria-modal="true"
          aria-label={t.quickSheet.title}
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
                closeQuickSheet();
              }
            }}
            className="w-full sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-t-[12px] sm:rounded-[10px] bg-surface border border-border-subtle p-5 sm:p-6 shadow-xl"
          >
            <div className="w-10 h-1 rounded-[8px] bg-border-subtle mx-auto mb-3 sm:hidden" />
            {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-lg sm:text-xl font-semibold text-fern-950">
            {t.quickSheet.title}
          </h2>
          <button
            type="button"
            onClick={closeQuickSheet}
            aria-label={t.quickSheet.close}
            className="w-9 h-9 rounded-[8px] bg-canvas hover:bg-fern-100 text-fern-950 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1.5 rounded-[8px] bg-canvas border border-border-subtle p-1 mb-5">
          <button
            type="button"
            onClick={() => setQuickSheetMode('scan')}
            className={`flex items-center justify-center gap-2 rounded-[8px] py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              quickSheetMode === 'scan'
                ? 'bg-fern-900 text-white'
                : 'text-ink-muted hover:text-fern-950'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>{t.quickSheet.tabScanBill}</span>
          </button>
          <button
            type="button"
            onClick={() => setQuickSheetMode('voice')}
            className={`flex items-center justify-center gap-2 rounded-[8px] py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              quickSheetMode === 'voice'
                ? 'bg-fern-900 text-white'
                : 'text-ink-muted hover:text-fern-950'
            }`}
          >
            <Mic className="w-4 h-4" />
            <span>{t.quickSheet.tabVoiceOut}</span>
          </button>
        </div>

        {quickSheetMode === 'scan' ? (
          <div className="space-y-4">
            {/* Sample Challan Selector */}
            <div>
              <div className="text-xs font-medium text-ink-muted mb-2">
                {t.quickSheet.pickSampleBill}
              </div>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_CHALLAN_PRESETS.map((preset) => {
                  const company = MANUFACTURERS[preset.manufacturerId];
                  const active = preset.id === activePreset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectChallan(preset.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-fern-100 border-fern-300 text-fern-950 font-semibold'
                          : 'bg-canvas border-border-subtle text-ink-muted hover:text-fern-950'
                      }`}
                    >
                      {pickText(company.shortName, lang)} — {preset.invoiceNo}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Local Bill Image Picker */}
            <label className="flex items-center justify-between gap-3 rounded-[8px] border border-dashed border-fern-300 bg-canvas/60 px-4 py-3 cursor-pointer hover:bg-fern-100/40 transition-colors">
              <div className="flex items-center gap-2.5 min-w-0">
                <Upload className="w-4 h-4 text-fern-700 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-medium text-fern-950">
                    {t.quickSheet.uploadBillLabel}
                  </div>
                  <div className="text-[11px] text-ink-muted truncate">
                    {t.quickSheet.uploadBillHint}
                  </div>
                </div>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleFilePick}
                className="sr-only"
              />
            </label>

            {/* Extracted Lines */}
            <div className="rounded-[8px] border border-border-subtle bg-canvas/60 p-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold text-fern-950">
                  {t.quickSheet.extractedTitle}
                </span>
                <span className="text-xs text-ink-muted tabular-nums">
                  {t.quickSheet.invoiceLabel}: {activePreset.invoiceNo}
                </span>
              </div>

              {readingBill ? (
                <div className="py-6 text-center text-xs text-ink-muted">
                  {t.quickSheet.readingBill}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {draftLines.map((line) => (
                    <div
                      key={line.tempId}
                      className="rounded-xl bg-surface border border-border-subtle p-3 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-sm text-fern-950">
                          {pickText(line.name, lang)}
                        </div>
                        <div className="text-xs text-ink-muted tabular-nums mt-0.5">
                          {t.quickSheet.batchCol}: {line.batchNo} —{' '}
                          {t.quickSheet.expiryCol}:{' '}
                          {formatDateShort(line.expiryDate, lang)}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateLineQty(line.tempId, -1)}
                          aria-label="Decrease"
                          className="w-7 h-7 rounded-[8px] bg-canvas hover:bg-fern-100 text-fern-950 flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-semibold text-fern-950 tabular-nums min-w-[54px] text-center">
                          {formatNumber(line.quantityStrips, lang)}{' '}
                          {t.units.strips}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateLineQty(line.tempId, 1)}
                          aria-label="Increase"
                          className="w-7 h-7 rounded-[8px] bg-fern-900 text-white flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <motion.button
              type="button"
              whileTap={TAP_SCALE}
              transition={GROUNDED_SPRING}
              disabled={readingBill}
              onClick={() =>
                addBatchesFromBill(
                  activePreset.invoiceNo,
                  activePreset.manufacturerId,
                  draftLines
                )
              }
              className="w-full rounded-[8px] bg-fern-900 hover:bg-fern-700 disabled:opacity-50 text-white py-3 text-sm font-semibold transition-colors cursor-pointer"
            >
              {t.quickSheet.addToRegister}
            </motion.button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-ink-muted text-center">
              {t.quickSheet.voicePrompt}
            </p>

            {/* Mic Capture Trigger */}
            <div className="flex flex-col items-center py-2">
              <button
                type="button"
                onClick={handleSimulateMic}
                className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  listening
                    ? 'bg-urgent-fg text-white'
                    : 'bg-fern-900 hover:bg-fern-700 text-white'
                }`}
                aria-label={t.quickSheet.tapToSpeak}
              >
                <Mic className="w-6 h-6" />
              </button>
              <span className="mt-2 text-xs font-medium text-fern-950">
                {listening
                  ? t.quickSheet.listeningNow
                  : t.quickSheet.tapToSpeak}
              </span>
            </div>

            {/* Sample Bangla Phrases */}
            <div>
              <div className="text-xs font-medium text-ink-muted mb-2">
                {t.quickSheet.samplePhrasesLabel}
              </div>
              <div className="flex flex-wrap gap-2">
                {VOICE_STOCK_PRESETS.map((phrase) => {
                  const active = phrase.id === activeVoice.id;
                  return (
                    <button
                      key={phrase.id}
                      type="button"
                      onClick={() => {
                        setSelectedVoiceId(phrase.id);
                        setDeductStrips(phrase.strips);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs border transition-colors cursor-pointer ${
                        active
                          ? 'bg-fern-100 border-fern-300 text-fern-950 font-semibold'
                          : 'bg-canvas border-border-subtle text-ink-muted hover:text-fern-950'
                      }`}
                    >
                      {lang === 'bn' ? phrase.phraseBn : phrase.phraseEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Matched Item & Deduction Stepper */}
            {matchedBatch && (
              <div className="rounded-[8px] bg-fern-100/70 border border-fern-300 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs text-fern-700 font-medium">
                      {t.quickSheet.parsedHeading}
                    </div>
                    <div className="font-display text-base font-semibold text-fern-950 mt-0.5">
                      {pickText(matchedBatch.name, lang)}
                    </div>
                  </div>
                  <div className="text-right text-xs text-ink-muted tabular-nums">
                    <div>{t.quickSheet.currentStockLabel}</div>
                    <div className="font-semibold text-fern-950 text-sm">
                      {formatNumber(matchedBatch.quantityStrips, lang)}{' '}
                      {t.units.strips}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-fern-300/60">
                  <span className="text-xs font-medium text-fern-950">
                    {t.quickSheet.deductStripsLabel}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDeductStrips((s) => Math.max(1, s - 1))
                      }
                      aria-label="Decrease"
                      className="w-7 h-7 rounded-[8px] bg-surface text-fern-950 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-sm font-semibold text-fern-950 tabular-nums min-w-[54px] text-center">
                      {formatNumber(deductStrips, lang)} {t.units.strips}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDeductStrips((s) =>
                          Math.min(matchedBatch.quantityStrips, s + 1)
                        )
                      }
                      aria-label="Increase"
                      className="w-7 h-7 rounded-[8px] bg-fern-900 text-white flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            <motion.button
              type="button"
              whileTap={TAP_SCALE}
              transition={GROUNDED_SPRING}
              disabled={!matchedBatch || matchedBatch.quantityStrips === 0}
              onClick={() =>
                matchedBatch &&
                deductStockFromVoice(matchedBatch.id, deductStrips)
              }
              className="w-full inline-flex items-center justify-center gap-2 rounded-[8px] bg-fern-950 hover:bg-fern-900 disabled:opacity-50 text-white py-3 text-sm font-semibold transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{t.quickSheet.confirmStockOut}</span>
            </motion.button>
          </div>
        )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
