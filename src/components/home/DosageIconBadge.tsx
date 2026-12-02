'use client';

import React from 'react';
import { Pill } from 'lucide-react';
import { DosageKind } from '@/data/types';

export function DosageIconBadge({ kind }: { kind: DosageKind }) {
  return (
    <span
      aria-hidden="true"
      className="w-8 h-8 rounded-[6px] bg-fern-100 text-fern-900 flex items-center justify-center shrink-0"
    >
      {kind === 'capsule' && <Pill className="w-4 h-4" />}

      {kind === 'tablet' && (
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="8"
            cy="8"
            r="5.5"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M4.5 8h7"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      )}

      {kind === 'syrup' && (
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M6.2 2.2h3.6M6.8 2.2v1.6L5 5.4v7.6a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1V5.4L9.2 3.8V2.2"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M5.2 8.8h5.6"
            stroke="currentColor"
            strokeWidth="1.3"
          />
        </svg>
      )}

      {kind === 'inhaler' && (
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M7 2.5h3.5l-1 6.5h2.8v3.2H6.5L5.2 9.5 7 2.5Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  );
}
