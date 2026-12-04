'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, MapPin, PackageCheck, Truck, X } from 'lucide-react';
import { MANUFACTURERS } from '@/data/pharmacies';
import {
  DepotRestockOrder,
  DepotReturnSheet,
  RouteStop,
  ServiceZone,
  SupplierAccountMode,
  SupplierTileKey,
  ZoneShortageEntry,
} from '@/data/supplierDesk';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  formatDateShort,
  formatNumber,
  formatTaka,
  pickText,
} from '@/i18n/format';
import { GROUNDED_SPRING, TAP_SCALE } from '@/lib/motion';

interface SupplierDetailDrawerProps {
  openTile: SupplierTileKey | null;
  onClose: () => void;
  accountMode: SupplierAccountMode;
  returnsList: DepotReturnSheet[];
  ordersList: DepotRestockOrder[];
  shortagesList: ZoneShortageEntry[];
  routeStops: RouteStop[];
  onApprovePickup: (returnId: string) => void;
  onConfirmDispatch: (orderId: string) => void;
  onToggleRouteStop: (stopId: string) => void;
}

const MODAL_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 32,
  mass: 0.85,
};

type ZoneFilter = 'all' | ServiceZone;

export function SupplierDetailDrawer({
  openTile,
  onClose,
  accountMode,
  returnsList,
  ordersList,
  shortagesList,
  routeStops,
  onApprovePickup,
  onConfirmDispatch,
  onToggleRouteStop,
}: SupplierDetailDrawerProps) {
  const { lang, t } = useLanguage();
  const [isDesktop, setIsDesktop] = useState(false);
  const [zoneFilter, setZoneFilter] = useState<ZoneFilter>('all');

  useEffect(() => {
    const mql = window.matchMedia('(min-width: 640px)');
    const sync = () => setIsDesktop(mql.matches);
    sync();
    mql.addEventListener('change', sync);
    return () => mql.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!openTile) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openTile, onClose]);

  const zoneLabels: Record<ServiceZone, string> = {
    zone_a: t.supplierDesk.zoneA,
    zone_b: t.supplierDesk.zoneB,
    zone_c: t.supplierDesk.zoneC,
  };

  const filteredShortages = useMemo(() => {
    if (zoneFilter === 'all') return shortagesList;
    return shortagesList.filter((s) => s.zone === zoneFilter);
  }, [shortagesList, zoneFilter]);

  const drawerTitle =
    openTile === 'returns'
      ? t.supplierDesk.tileReturns
      : openTile === 'orders'
        ? t.supplierDesk.tileOrders
        : openTile === 'shortages'
          ? t.supplierDesk.tileShortages
          : t.supplierDesk.tileRoute;

  const accountSubtitle =
    accountMode === 'distributor'
      ? t.supplierDesk.distributorName
      : t.supplierDesk.wholesaleName;

  const panelMotionProps = isDesktop
    ? {
        initial: { opacity: 0, y: 20, scale: 0.96 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 14, scale: 0.96 },
      }
    : {
        initial: { opacity: 0, y: 48 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: 48 },
      };

  return (
    <AnimatePresence>
      {openTile && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={drawerTitle}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 backdrop-blur-sm bg-[#0A1412]/35 flex items-end sm:items-center justify-center sm:p-6"
        >
          <motion.div
            key={isDesktop ? 'desktop-modal' : 'mobile-sheet'}
            {...panelMotionProps}
            transition={MODAL_SPRING}
            drag={isDesktop ? false : 'y'}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.45 }}
            onDragEnd={(_, info) => {
              if (!isDesktop && (info.offset.y > 90 || info.velocity.y > 500)) {
                onClose();
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-3xl max-h-[88vh] sm:max-h-[86vh] overflow-y-auto rounded-t-[14px] sm:rounded-[12px] bg-surface border border-border-subtle p-5 sm:p-6 shadow-2xl flex flex-col"
          >
            {!isDesktop && (
              <div className="w-10 h-1 rounded-full bg-border-subtle mx-auto mb-3 shrink-0" />
            )}

            {/* Drawer Header */}
            <div className="flex items-start justify-between gap-3 pb-4 mb-4 border-b border-border-subtle shrink-0">
              <div className="min-w-0">
                <h2 className="font-display text-lg sm:text-xl font-semibold text-fern-950 truncate">
                  {drawerTitle}
                </h2>
                <p className="text-xs text-ink-muted mt-0.5 truncate">
                  {accountSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.supplierDesk.closeDrawer}
                className="w-8 h-8 rounded-[8px] bg-canvas hover:bg-fern-100 text-fern-950 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1. Return Claims Detail */}
            {openTile === 'returns' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {returnsList.map((sheet) => {
                  const company = MANUFACTURERS[sheet.manufacturerId];
                  return (
                    <div
                      key={sheet.id}
                      className="rounded-[8px] bg-canvas border border-border-subtle p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-display text-sm sm:text-base font-semibold text-fern-950">
                                {pickText(sheet.shopName, lang)}
                              </span>
                              <span className="rounded-[6px] bg-warn-bg text-warn-fg px-2 py-0.5 text-[11px] font-semibold tabular-nums">
                                {t.supplierDesk.cutoffUrgent}{' '}
                                {formatNumber(sheet.cutoffDays, lang)}{' '}
                                {t.supplierDesk.daysUnit}
                              </span>
                            </div>
                            <div className="text-xs text-ink-muted mt-0.5">
                              {zoneLabels[sheet.zone]} — {sheet.claimNo}
                            </div>
                          </div>

                          <div className="font-display text-base font-semibold text-fern-900 tabular-nums shrink-0">
                            {formatTaka(sheet.claimValueTaka, lang)}
                          </div>
                        </div>

                        <div className="rounded-[6px] bg-surface border border-border-subtle px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div>
                            <span className="font-medium text-fern-950">
                              {pickText(sheet.medicineName, lang)}
                            </span>{' '}
                            <span className="text-ink-muted">
                              ({pickText(company.shortName, lang)})
                            </span>
                          </div>
                          <div className="text-ink-muted tabular-nums">
                            {t.supplierDesk.batchPrefix}: {sheet.batchNo} —{' '}
                            {t.supplierDesk.expiryPrefix}:{' '}
                            {formatDateShort(sheet.expiryDate, lang)} —{' '}
                            {formatNumber(sheet.quantityStrips, lang)}{' '}
                            {t.units.strips}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-end">
                        {sheet.approved ? (
                          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-fern-100 text-fern-700 px-3 py-1.5 text-xs font-semibold">
                            <Check className="w-3.5 h-3.5" />
                            <span>{t.supplierDesk.pickupApproved}</span>
                          </span>
                        ) : (
                          <motion.button
                            type="button"
                            whileTap={TAP_SCALE}
                            transition={GROUNDED_SPRING}
                            onClick={() => onApprovePickup(sheet.id)}
                            className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-900 hover:bg-fern-700 text-white px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer"
                          >
                            <PackageCheck className="w-3.5 h-3.5" />
                            <span>{t.supplierDesk.approvePickup}</span>
                          </motion.button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 2. Restock Orders Detail */}
            {openTile === 'orders' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {ordersList.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-[8px] bg-canvas border border-border-subtle p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-display text-sm sm:text-base font-semibold text-fern-950">
                            {pickText(order.shopName, lang)}
                          </div>
                          <div className="text-xs text-ink-muted mt-0.5 tabular-nums">
                            {zoneLabels[order.zone]} — {order.orderNo}
                          </div>
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <div className="font-display text-base font-semibold text-fern-900">
                            {formatTaka(order.totalTaka, lang)}
                          </div>
                          <div className="text-[11px] text-ink-muted">
                            {formatNumber(order.totalBoxes, lang)} {t.units.boxes}{' '}
                            ({formatNumber(order.totalStrips, lang)}{' '}
                            {t.units.strips})
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        {order.items.map((item, idx) => {
                          const company = MANUFACTURERS[item.manufacturerId];
                          return (
                            <div
                              key={`${order.id}-${idx}`}
                              className="rounded-[6px] bg-surface border border-border-subtle px-3 py-2 flex items-center justify-between gap-2 text-xs"
                            >
                              <span className="font-medium text-fern-950">
                                {pickText(item.medicineName, lang)}{' '}
                                <span className="text-ink-muted font-normal">
                                  ({pickText(company.shortName, lang)})
                                </span>
                              </span>
                              <span className="tabular-nums text-fern-900 font-semibold shrink-0">
                                {formatNumber(item.boxes, lang)} {t.units.boxes} (
                                {formatNumber(item.strips, lang)} {t.units.strips}
                                )
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center justify-end">
                      {order.dispatched ? (
                        <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-fern-100 text-fern-700 px-3 py-1.5 text-xs font-semibold">
                          <Check className="w-3.5 h-3.5" />
                          <span>{t.supplierDesk.dispatchedLabel}</span>
                        </span>
                      ) : (
                        <motion.button
                          type="button"
                          whileTap={TAP_SCALE}
                          transition={GROUNDED_SPRING}
                          onClick={() => onConfirmDispatch(order.id)}
                          className="inline-flex items-center gap-1.5 rounded-[8px] bg-fern-900 hover:bg-fern-700 text-white px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>{t.supplierDesk.confirmDispatch}</span>
                        </motion.button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 3. Area Shortages Detail */}
            {openTile === 'shortages' && (
              <div className="space-y-4">
                <div className="inline-flex flex-wrap items-center gap-1 rounded-[8px] bg-canvas border border-border-subtle p-1">
                  {(
                    [
                      { id: 'all' as const, label: t.supplierDesk.zoneAll },
                      {
                        id: 'zone_a' as const,
                        label: t.supplierDesk.zoneA,
                      },
                      {
                        id: 'zone_b' as const,
                        label: t.supplierDesk.zoneB,
                      },
                      { id: 'zone_c' as const, label: t.supplierDesk.zoneC },
                    ]
                  ).map((pill) => {
                    const active = zoneFilter === pill.id;
                    return (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => setZoneFilter(pill.id)}
                        className={`relative px-3 py-1.5 rounded-[6px] text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'text-white'
                            : 'text-ink-muted hover:text-fern-950'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="shortage-zone-pill"
                            transition={GROUNDED_SPRING}
                            className="absolute inset-0 rounded-[6px] bg-fern-900"
                          />
                        )}
                        <span className="relative z-10">{pill.label}</span>
                      </button>
                    );
                  })}
                </div>

                {filteredShortages.length === 0 ? (
                  <div className="rounded-[8px] bg-canvas border border-border-subtle p-6 text-center text-xs text-ink-muted">
                    {t.supplierDesk.noShortagesInZone}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredShortages.map((entry) => {
                      const company = MANUFACTURERS[entry.manufacturerId];
                      const pct = Math.min(
                        100,
                        Math.round(
                          (entry.shopsAffected / entry.maxShopsInZone) * 100
                        )
                      );
                      return (
                        <div
                          key={entry.id}
                          className="rounded-[8px] bg-canvas border border-border-subtle p-3.5 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-fern-950 truncate">
                                {pickText(entry.medicineName, lang)}
                              </div>
                              <div className="text-xs text-ink-muted truncate">
                                {zoneLabels[entry.zone]} —{' '}
                                {pickText(company.shortName, lang)}
                              </div>
                            </div>
                            <span className="rounded-[6px] bg-fern-100 text-fern-700 px-2.5 py-1 text-xs font-semibold tabular-nums shrink-0">
                              {formatNumber(entry.shopsAffected, lang)}{' '}
                              {t.supplierDesk.shopsAffected}
                            </span>
                          </div>

                          <div className="h-2 w-full rounded-[6px] bg-fern-100 overflow-hidden">
                            <div
                              className="h-full rounded-[6px] bg-fern-700"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 4. Today's Route Interactive Checklist */}
            {openTile === 'route' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {routeStops.map((stop) => {
                  const tagLabel =
                    stop.tag === 'pickup'
                      ? t.supplierDesk.tagPickup
                      : stop.tag === 'delivery'
                        ? t.supplierDesk.tagDelivery
                        : t.supplierDesk.tagBoth;
                  return (
                    <button
                      key={stop.id}
                      type="button"
                      onClick={() => onToggleRouteStop(stop.id)}
                      className={`w-full text-left rounded-[8px] border p-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        stop.done
                          ? 'bg-fern-100/50 border-fern-300'
                          : 'bg-canvas border-border-subtle hover:border-fern-500'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-[6px] border flex items-center justify-center shrink-0 transition-colors ${
                            stop.done
                              ? 'bg-fern-900 border-fern-900 text-white'
                              : 'bg-surface border-fern-300 text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>

                        <div className="min-w-0">
                          <div
                            className={`text-sm font-semibold truncate ${
                              stop.done
                                ? 'text-fern-700 line-through'
                                : 'text-fern-950'
                            }`}
                          >
                            {pickText(stop.shopName, lang)}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-ink-muted mt-0.5">
                            <MapPin className="w-3 h-3 text-fern-500 shrink-0" />
                            <span>
                              {zoneLabels[stop.zone]} —{' '}
                              {pickText(stop.timeSlot, lang)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <span className="shrink-0 rounded-[6px] bg-surface border border-border-subtle px-2 py-1 text-[11px] font-medium text-fern-900">
                        {tagLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
