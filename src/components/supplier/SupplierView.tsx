'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowUpRight,
  MapPin,
  Store,
} from 'lucide-react';
import {
  DepotRestockOrder,
  DepotReturnSheet,
  INITIAL_DEPOT_ORDERS,
  INITIAL_DEPOT_RETURNS,
  INITIAL_ROUTE_STOPS,
  INITIAL_ZONE_SHORTAGES,
  RouteStop,
  SupplierAccountMode,
  SupplierTileKey,
} from '@/data/supplierDesk';
import { useLanguage } from '@/i18n/LanguageContext';
import { formatNumber, formatTaka, pickText } from '@/i18n/format';
import { useStore } from '@/context/StoreContext';
import { GROUNDED_SPRING, TAP_SCALE } from '@/lib/motion';
import { SupplierDetailDrawer } from './SupplierDetailDrawer';

export function SupplierView() {
  const { lang, setLang, t } = useLanguage();
  const { setRole, setPharmacyGateOpen, showToast } = useStore();

  const [accountMode, setAccountMode] =
    useState<SupplierAccountMode>('distributor');
  const [openTile, setOpenTile] = useState<SupplierTileKey | null>(null);

  const [returnsState, setReturnsState] = useState<DepotReturnSheet[]>(
    INITIAL_DEPOT_RETURNS
  );
  const [ordersState, setOrdersState] = useState<DepotRestockOrder[]>(
    INITIAL_DEPOT_ORDERS
  );
  const [routeState, setRouteState] =
    useState<RouteStop[]>(INITIAL_ROUTE_STOPS);

  const modeReturns = useMemo(
    () => returnsState.filter((r) => r.accountMode === accountMode),
    [accountMode, returnsState]
  );

  const modeOrders = useMemo(
    () => ordersState.filter((o) => o.accountMode === accountMode),
    [accountMode, ordersState]
  );

  const modeShortages = useMemo(
    () =>
      INITIAL_ZONE_SHORTAGES.filter((s) => s.accountMode === accountMode).sort(
        (a, b) => b.shopsAffected - a.shopsAffected
      ),
    [accountMode]
  );

  const modeRoute = useMemo(
    () => routeState.filter((stop) => stop.accountMode === accountMode),
    [accountMode, routeState]
  );

  // Tile 1 Metrics: Return Claims
  const pendingReturns = modeReturns.filter((r) => !r.approved);
  const returnsValueTaka = pendingReturns.reduce(
    (sum, r) => sum + r.claimValueTaka,
    0
  );
  const minCutoffDays =
    pendingReturns.length > 0
      ? Math.min(...pendingReturns.map((r) => r.cutoffDays))
      : 0;

  // Tile 2 Metrics: Restock Orders
  const pendingOrders = modeOrders.filter((o) => !o.dispatched);
  const pendingBoxes = pendingOrders.reduce((sum, o) => sum + o.totalBoxes, 0);
  const pendingStrips = pendingOrders.reduce(
    (sum, o) => sum + o.totalStrips,
    0
  );
  const pendingOrdersTaka = pendingOrders.reduce(
    (sum, o) => sum + o.totalTaka,
    0
  );

  // Tile 3 Metrics: Top 3 Shortages
  const topThreeShortages = modeShortages.slice(0, 3);

  // Tile 4 Metrics: Today's Route
  const doneStopsCount = modeRoute.filter((s) => s.done).length;
  const totalStopsCount = modeRoute.length || 1;
  const routePct = Math.round((doneStopsCount / totalStopsCount) * 100);
  const nextStop = modeRoute.find((s) => !s.done);

  const handleApprovePickup = (returnId: string) => {
    setReturnsState((prev) =>
      prev.map((r) => (r.id === returnId ? { ...r, approved: true } : r))
    );
    showToast('returnAdvanced');
  };

  const handleConfirmDispatch = (orderId: string) => {
    setOrdersState((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, dispatched: true } : o))
    );
    showToast('requestDispatched');
  };

  const handleToggleRouteStop = (stopId: string) => {
    setRouteState((prev) =>
      prev.map((s) => (s.id === stopId ? { ...s, done: !s.done } : s))
    );
  };

  const toggleAccountMode = () => {
    setAccountMode((prev) =>
      prev === 'distributor' ? 'wholesale' : 'distributor'
    );
  };

  const accountLabel =
    accountMode === 'distributor'
      ? t.supplierDesk.distributorName
      : t.supplierDesk.wholesaleName;

  return (
    <div className="min-h-screen bg-canvas text-fern-950">
      {/* Floating Translucent Glass Top Bar */}
      <header className="sticky top-3 z-20 px-4 sm:px-6 lg:px-8 pointer-events-none">
        <div className="pointer-events-auto max-w-5xl mx-auto rounded-[12px] bg-surface/75 backdrop-blur-md border border-border-subtle/80 shadow-[0_8px_24px_-14px_rgba(10,20,18,0.12)] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <motion.button
              type="button"
              whileTap={TAP_SCALE}
              transition={GROUNDED_SPRING}
              onClick={() => setRole('home')}
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-surface hover:bg-fern-100 border border-border-subtle px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium text-fern-950 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-fern-700" />
              <span>{t.backToHome}</span>
            </motion.button>

            <h1 className="font-display text-base sm:text-xl font-semibold text-fern-950 truncate hidden sm:block">
              {t.supplierView.heading}
            </h1>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2 min-w-0">
            {/* Clickable Account Mode Pill */}
            <motion.button
              type="button"
              whileTap={TAP_SCALE}
              transition={GROUNDED_SPRING}
              onClick={toggleAccountMode}
              title={t.supplierDesk.switchAccount}
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-900 hover:bg-fern-700 text-white px-2.5 sm:px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer max-w-full"
            >
              <span className="truncate">{accountLabel}</span>
              <ArrowLeftRight className="w-3 h-3 text-fern-300 shrink-0" />
            </motion.button>

            <button
              type="button"
              onClick={() => setPharmacyGateOpen(true)}
              aria-label={t.switchRole}
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-surface hover:bg-fern-100 border border-border-subtle px-2.5 py-1.5 text-xs font-medium text-fern-950 transition-colors cursor-pointer shrink-0"
            >
              <Store className="w-3.5 h-3.5 text-fern-700 shrink-0" />
              <span className="hidden md:inline">{t.switchRole}</span>
            </button>

            {/* EN | বাংলা Toggle */}
            <div
              role="group"
              aria-label="Language"
              className="inline-flex items-center rounded-[8px] bg-surface border border-border-subtle p-0.5 shrink-0"
            >
              {(
                [
                  { id: 'en' as const, label: 'EN', minW: 'min-w-[34px]' },
                  { id: 'bn' as const, label: 'বাংলা', minW: 'min-w-[46px]' },
                ]
              ).map((opt) => {
                const active = lang === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLang(opt.id)}
                    className={`relative ${opt.minW} px-2 py-1 rounded-[6px] text-xs font-medium cursor-pointer transition-colors ${
                      active
                        ? 'text-fern-950 font-semibold'
                        : 'text-ink-muted hover:text-fern-950'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="supplier-lang-pill"
                        transition={GROUNDED_SPRING}
                        className="absolute inset-0 rounded-[6px] bg-fern-100"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* 2x2 Clickable Bento Grid */}
      <motion.main
        key={lang}
        initial={{ opacity: 0.85 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.18 }}
        className="max-w-5xl mx-auto px-4 py-4 sm:px-6 sm:py-6 lg:px-8 pb-12"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5">
          {/* Tile 1: Return Claims */}
          <motion.button
            type="button"
            whileTap={TAP_SCALE}
            transition={GROUNDED_SPRING}
            onClick={() => setOpenTile('returns')}
            className="bento-tile group text-left rounded-[8px] bg-surface border border-border-subtle p-4 sm:p-5 flex flex-col justify-between gap-4 cursor-pointer min-h-[192px]"
          >
            <div className="flex items-start justify-between gap-2 w-full">
              <span className="text-sm font-semibold text-fern-950">
                {t.supplierDesk.tileReturns}
              </span>
              <ArrowUpRight className="w-4 h-4 text-fern-500 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`ret-${accountMode}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="space-y-3 w-full"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="font-display text-3xl font-semibold text-fern-950 tabular-nums leading-none">
                      {formatTaka(returnsValueTaka, lang)}
                    </div>
                    <div className="text-xs text-ink-muted mt-1.5 tabular-nums">
                      {formatNumber(pendingReturns.length, lang)}{' '}
                      {t.supplierDesk.pendingShops}
                    </div>
                  </div>

                  {pendingReturns.length > 0 ? (
                    <span className="rounded-[6px] bg-warn-bg text-warn-fg px-2 py-1 text-[11px] font-semibold tabular-nums">
                      {t.supplierDesk.cutoffUrgent}{' '}
                      {formatNumber(minCutoffDays, lang)}{' '}
                      {t.supplierDesk.daysUnit}
                    </span>
                  ) : (
                    <span className="rounded-[6px] bg-fern-100 text-fern-700 px-2 py-1 text-[11px] font-semibold">
                      {t.supplierDesk.allApproved}
                    </span>
                  )}
                </div>

                <div className="pt-2.5 border-t border-border-subtle space-y-1">
                  {pendingReturns.slice(0, 2).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="text-fern-950 truncate">
                        {pickText(item.shopName, lang)}
                      </span>
                      <span className="text-ink-muted tabular-nums shrink-0">
                        {formatTaka(item.claimValueTaka, lang)}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.button>

          {/* Tile 2: Restock Orders */}
          <motion.button
            type="button"
            whileTap={TAP_SCALE}
            transition={GROUNDED_SPRING}
            onClick={() => setOpenTile('orders')}
            className="bento-tile group text-left rounded-[8px] bg-surface border border-border-subtle p-4 sm:p-5 flex flex-col justify-between gap-4 cursor-pointer min-h-[192px]"
          >
            <div className="flex items-start justify-between gap-2 w-full">
              <span className="text-sm font-semibold text-fern-950">
                {t.supplierDesk.tileOrders}
              </span>
              <ArrowUpRight className="w-4 h-4 text-fern-500 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`ord-${accountMode}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="space-y-3 w-full"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="font-display text-3xl font-semibold text-fern-950 tabular-nums leading-none">
                      {formatTaka(pendingOrdersTaka, lang)}
                    </div>
                    <div className="text-xs text-ink-muted mt-1.5 tabular-nums">
                      {formatNumber(pendingOrders.length, lang)}{' '}
                      {t.supplierDesk.pendingOrders}
                    </div>
                  </div>

                  <span className="rounded-[6px] bg-fern-100 text-fern-700 px-2 py-1 text-[11px] font-semibold">
                    {pendingOrders.length > 0
                      ? t.supplierDesk.readyForDispatch
                      : t.supplierDesk.allDispatched}
                  </span>
                </div>

                <div className="pt-2.5 border-t border-border-subtle flex items-center justify-between gap-2 text-xs tabular-nums">
                  <span className="text-ink-muted">
                    {formatNumber(pendingBoxes, lang)} {t.units.boxes}
                  </span>
                  <span className="font-medium text-fern-900">
                    {formatNumber(pendingStrips, lang)} {t.units.strips}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.button>

          {/* Tile 3: Area Shortages */}
          <motion.button
            type="button"
            whileTap={TAP_SCALE}
            transition={GROUNDED_SPRING}
            onClick={() => setOpenTile('shortages')}
            className="bento-tile group text-left rounded-[8px] bg-surface border border-border-subtle p-4 sm:p-5 flex flex-col justify-between gap-4 cursor-pointer min-h-[192px]"
          >
            <div className="flex items-start justify-between gap-2 w-full">
              <span className="text-sm font-semibold text-fern-950">
                {t.supplierDesk.tileShortages}
              </span>
              <ArrowUpRight className="w-4 h-4 text-fern-500 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`sh-${accountMode}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="space-y-2.5 w-full"
              >
                {topThreeShortages.map((entry) => {
                  const pct = Math.min(
                    100,
                    Math.round(
                      (entry.shopsAffected / entry.maxShopsInZone) * 100
                    )
                  );
                  return (
                    <div key={entry.id} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-fern-950 truncate">
                          {pickText(entry.medicineName, lang)}
                        </span>
                        <span className="text-ink-muted tabular-nums shrink-0">
                          {formatNumber(entry.shopsAffected, lang)}{' '}
                          {t.supplierDesk.shopsAffected}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-[6px] bg-fern-100 overflow-hidden">
                        <div
                          className="h-full rounded-[6px] bg-fern-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </motion.button>

          {/* Tile 4: Today's Route (Dark #17322E Contrast Card) */}
          <motion.button
            type="button"
            whileTap={TAP_SCALE}
            transition={GROUNDED_SPRING}
            onClick={() => setOpenTile('route')}
            className="bento-tile group text-left rounded-[8px] bg-fern-900 border border-fern-700/60 p-4 sm:p-5 text-fern-100 flex flex-col justify-between gap-4 cursor-pointer min-h-[192px]"
          >
            <div className="flex items-start justify-between gap-2 w-full">
              <span className="text-sm font-semibold text-white">
                {t.supplierDesk.tileRoute}
              </span>
              <ArrowUpRight className="w-4 h-4 text-fern-300 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`rt-${accountMode}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="space-y-3 w-full"
              >
                <div>
                  <div className="font-display text-3xl font-semibold text-white tabular-nums leading-none">
                    {formatNumber(doneStopsCount, lang)} /{' '}
                    {formatNumber(totalStopsCount, lang)}
                  </div>
                  <div className="text-xs text-fern-300 mt-1.5">
                    {t.supplierDesk.shopsCovered}
                  </div>
                </div>

                <div className="h-1.5 w-full rounded-[6px] bg-fern-700 overflow-hidden">
                  <div
                    className="h-full w-full rounded-[6px] bg-fern-300 origin-left transition-transform duration-200"
                    style={{ transform: `scaleX(${routePct / 100})` }}
                  />
                </div>

                <div className="flex items-center gap-1.5 text-xs text-fern-100 truncate pt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-fern-300 shrink-0" />
                  <span className="truncate">
                    {nextStop
                      ? `${t.supplierDesk.nextStop}: ${pickText(
                          nextStop.shopName,
                          lang
                        )}`
                      : t.supplierDesk.routeComplete}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.button>
        </div>
      </motion.main>

      <SupplierDetailDrawer
        openTile={openTile}
        onClose={() => setOpenTile(null)}
        accountMode={accountMode}
        returnsList={modeReturns}
        ordersList={modeOrders}
        shortagesList={modeShortages}
        routeStops={modeRoute}
        onApprovePickup={handleApprovePickup}
        onConfirmDispatch={handleConfirmDispatch}
        onToggleRouteStop={handleToggleRouteStop}
      />
    </div>
  );
}
