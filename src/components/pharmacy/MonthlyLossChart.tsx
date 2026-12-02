'use client';

import React, { useState } from 'react';
import { MonthlyLossPoint } from '@/data/types';
import { useLanguage } from '@/i18n/LanguageContext';
import { formatTaka, pickText } from '@/i18n/format';

interface MonthlyLossChartProps {
  data: MonthlyLossPoint[];
}

export function MonthlyLossChart({ data }: MonthlyLossChartProps) {
  const { lang, t } = useLanguage();
  const [selectedIndex, setSelectedIndex] = useState<number>(
    Math.max(0, data.length - 1)
  );

  if (data.length === 0) return null;

  const width = 620;
  const height = 220;
  const padLeft = 56;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 34;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const maxY = Math.max(
    ...data.map((d) => Math.max(d.beforeTaka, d.afterTaka)),
    25000
  );
  const roundedMax = Math.ceil(maxY / 5000) * 5000;

  const getX = (idx: number) =>
    data.length === 1
      ? padLeft + innerW / 2
      : padLeft + (idx / (data.length - 1)) * innerW;

  const getY = (val: number) =>
    padTop + innerH - (val / roundedMax) * innerH;

  const beforePath = data
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(pt.beforeTaka)}`)
    .join(' ');

  const afterPath = data
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(pt.afterTaka)}`)
    .join(' ');

  const yTicks = [0, 0.5, 1].map((ratio) => Math.round(roundedMax * ratio));
  const activePoint = data[selectedIndex] ?? data[data.length - 1];

  return (
    <div>
      {/* Selected Point Readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-border-subtle">
        <span className="text-xs text-ink-muted">
          {t.suppliers.chartCompareNote}
        </span>

        <div className="flex items-center gap-4 text-xs sm:text-sm tabular-nums">
          <span className="font-semibold text-fern-950">
            {pickText(activePoint.month, lang)}
          </span>
          <span className="text-fern-900 font-medium">
            {t.suppliers.chartBefore}:{' '}
            {formatTaka(activePoint.beforeTaka, lang)}
          </span>
          <span className="text-fern-500 font-medium">
            {t.suppliers.chartAfter}: {formatTaka(activePoint.afterTaka, lang)}
          </span>
        </div>
      </div>

      {/* Responsive SVG Two-Line Chart */}
      <div className="w-full aspect-[620/220] overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full select-none"
          role="img"
          aria-label={t.suppliers.sec03Title}
        >
          {/* Horizontal grid lines */}
          {yTicks.map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#E6E4DD"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-ink-muted text-[11px] tabular-nums"
                >
                  {formatTaka(tick, lang)}
                </text>
              </g>
            );
          })}

          {/* Vertical guide on selected month */}
          <line
            x1={getX(selectedIndex)}
            y1={padTop}
            x2={getX(selectedIndex)}
            y2={padTop + innerH}
            stroke="#DCEBE6"
            strokeWidth="2"
          />

          {/* Before line (#17322E) */}
          <path
            d={beforePath}
            fill="none"
            stroke="#17322E"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* After line (#8FB8AE) */}
          <path
            d={afterPath}
            fill="none"
            stroke="#8FB8AE"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Points & Month Labels */}
          {data.map((pt, i) => {
            const x = getX(i);
            const yBefore = getY(pt.beforeTaka);
            const yAfter = getY(pt.afterTaka);
            const isSel = i === selectedIndex;

            return (
              <g
                key={pt.id}
                onClick={() => setSelectedIndex(i)}
                onMouseEnter={() => setSelectedIndex(i)}
                className="cursor-pointer"
              >
                {/* Invisible hit target */}
                <rect
                  x={x - 24}
                  y={padTop}
                  width="48"
                  height={innerH + padBottom}
                  fill="transparent"
                />

                <circle
                  cx={x}
                  cy={yBefore}
                  r={isSel ? 5.5 : 4}
                  fill="#17322E"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                <circle
                  cx={x}
                  cy={yAfter}
                  r={isSel ? 5.5 : 4}
                  fill="#8FB8AE"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />

                <text
                  x={x}
                  y={height - 10}
                  textAnchor="middle"
                  className={`text-[11px] ${
                    isSel
                      ? 'fill-fern-950 font-semibold'
                      : 'fill-ink-muted font-normal'
                  }`}
                >
                  {pickText(pt.month, lang)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-3 flex items-center gap-6 text-xs text-fern-950">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-fern-900" />
          <span>{t.suppliers.chartBefore}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-fern-300" />
          <span>{t.suppliers.chartAfter}</span>
        </div>
      </div>
    </div>
  );
}
