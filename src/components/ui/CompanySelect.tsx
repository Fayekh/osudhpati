'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Building2, Check, ChevronDown } from 'lucide-react';
import { MANUFACTURERS } from '@/data/pharmacies';
import { ManufacturerId } from '@/data/types';
import { useLanguage } from '@/i18n/LanguageContext';
import { pickText } from '@/i18n/format';
import { GROUNDED_SPRING } from '@/lib/motion';

interface CompanySelectProps {
  value: ManufacturerId | 'all';
  onChange: (value: ManufacturerId | 'all') => void;
  allLabel: string;
  companyIds?: ManufacturerId[];
  ariaLabel?: string;
}

export function CompanySelect({
  value,
  onChange,
  allLabel,
  companyIds,
  ariaLabel,
}: CompanySelectProps) {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const ids =
    companyIds ?? (Object.keys(MANUFACTURERS) as ManufacturerId[]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const activeLabel =
    value === 'all'
      ? allLabel
      : pickText(MANUFACTURERS[value].shortName, lang);

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel ?? allLabel}
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center justify-between gap-2.5 min-w-[176px] rounded-[8px] bg-surface border px-3 py-2 text-xs sm:text-sm font-medium text-fern-950 transition-colors cursor-pointer ${
          open
            ? 'border-fern-700'
            : 'border-border-subtle hover:border-fern-500'
        }`}
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          <Building2 className="w-3.5 h-3.5 text-fern-500 shrink-0" />
          <span className="truncate">{activeLabel}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-ink-muted shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={GROUNDED_SPRING}
            className="absolute left-0 mt-1.5 min-w-[210px] rounded-[10px] bg-surface border border-border-subtle shadow-lg p-1 z-40"
          >
            <li>
              <button
                type="button"
                role="option"
                aria-selected={value === 'all'}
                onClick={() => {
                  onChange('all');
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 rounded-[7px] px-3 py-2 text-xs sm:text-sm text-left transition-colors cursor-pointer ${
                  value === 'all'
                    ? 'bg-fern-100 text-fern-950 font-semibold'
                    : 'text-fern-950 hover:bg-canvas'
                }`}
              >
                <span>{allLabel}</span>
                {value === 'all' && (
                  <Check className="w-3.5 h-3.5 text-fern-700 shrink-0" />
                )}
              </button>
            </li>

            {ids.map((id) => {
              const selected = value === id;
              const info = MANUFACTURERS[id];
              return (
                <li key={id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onChange(id);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 rounded-[7px] px-3 py-2 text-xs sm:text-sm text-left transition-colors cursor-pointer ${
                      selected
                        ? 'bg-fern-100 text-fern-950 font-semibold'
                        : 'text-fern-950 hover:bg-canvas'
                    }`}
                  >
                    <span className="truncate">
                      {pickText(info.shortName, lang)}
                    </span>
                    {selected && (
                      <Check className="w-3.5 h-3.5 text-fern-700 shrink-0" />
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
