'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import { INITIAL_BATCHES } from '@/data/inventory';
import { PHARMACY_BRANCHES } from '@/data/pharmacies';
import {
  INITIAL_MONTHLY_LOSS,
  INITIAL_PATIENT_HOLDS,
  INITIAL_RETURN_CLAIMS,
  INITIAL_SUPPLIER_RESTOCK_REQUESTS,
} from '@/data/suppliers';
import {
  ChallanDraftLine,
  ExpiryWindow,
  HoldStatus,
  LocalizedText,
  ManufacturerId,
  MedicineBatch,
  MonthlyLossPoint,
  PatientHold,
  PharmacyBranch,
  PharmacyTab,
  REFERENCE_DATE,
  ReturnClaim,
  Role,
  SupplierRestockRequest,
  getExpiryBucket,
} from '@/data/types';
import { useLanguage } from '@/i18n/LanguageContext';

export type QuickSheetMode = 'scan' | 'voice';
export type ToastKey = keyof ReturnType<typeof useLanguage>['t']['toasts'];

interface StoreContextValue {
  role: Role;
  setRole: (role: Role) => void;
  pharmacyGateOpen: boolean;
  setPharmacyGateOpen: (open: boolean) => void;
  activeTab: PharmacyTab;
  setActiveTab: (tab: PharmacyTab) => void;
  expiryFilter: ExpiryWindow;
  setExpiryFilter: (window: ExpiryWindow) => void;
  activePharmacyId: string;
  setActivePharmacyId: (id: string) => void;
  activePharmacy: PharmacyBranch;
  batches: MedicineBatch[];
  returnClaims: ReturnClaim[];
  supplierRequests: SupplierRestockRequest[];
  monthlyLoss: MonthlyLossPoint[];
  patientHolds: PatientHold[];
  restockOrderMap: Record<string, number>;
  completedActionIds: string[];
  quickSheetOpen: boolean;
  quickSheetMode: QuickSheetMode;
  setQuickSheetMode: (mode: QuickSheetMode) => void;
  openQuickSheet: (mode?: QuickSheetMode) => void;
  closeQuickSheet: () => void;
  counterQrOpen: boolean;
  setCounterQrOpen: (open: boolean) => void;
  activeReturnSheetId: string | null;
  setActiveReturnSheetId: (id: string | null) => void;
  toastMessage: string | null;
  showToast: (key: ToastKey) => void;
  pullBatch: (batchId: string) => void;
  markPrioritySale: (batchId: string) => void;
  createReturnSheetFromBatch: (batchId: string) => void;
  advanceReturnStep: (claimId: string) => void;
  markSupplierRequestDispatched: (requestId: string) => void;
  toggleRestockOrder: (batchId: string, deltaBoxes?: number) => void;
  submitRestockOrders: () => void;
  addBatchesFromBill: (
    invoiceNo: string,
    manufacturerId: ManufacturerId,
    lines: ChallanDraftLine[]
  ) => void;
  deductStockFromVoice: (batchId: string, strips: number) => void;
  updatePatientHoldStatus: (holdId: string, status: HoldStatus) => void;
  createPatientHold: (input: {
    medicineId: string;
    medicineName: LocalizedText;
    strength: string;
    pharmacyId: string;
    quantityStrips: number;
    patientName: string;
  }) => PatientHold;
  toggleActionDone: (actionId: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { lang, t } = useLanguage();

  const [role, setRole] = useState<Role>('home');
  const [pharmacyGateOpen, setPharmacyGateOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<PharmacyTab>('overview');
  const [expiryFilter, setExpiryFilter] = useState<ExpiryWindow>('all');
  const [activePharmacyId, setActivePharmacyId] = useState<string>(
    PHARMACY_BRANCHES[0].id
  );

  const [batches, setBatches] = useState<MedicineBatch[]>(INITIAL_BATCHES);
  const [returnClaims, setReturnClaims] = useState<ReturnClaim[]>(
    INITIAL_RETURN_CLAIMS
  );
  const [supplierRequests, setSupplierRequests] = useState<
    SupplierRestockRequest[]
  >(INITIAL_SUPPLIER_RESTOCK_REQUESTS);
  const [monthlyLoss] = useState<MonthlyLossPoint[]>(INITIAL_MONTHLY_LOSS);
  const [patientHolds, setPatientHolds] = useState<PatientHold[]>(
    INITIAL_PATIENT_HOLDS
  );
  const [restockOrderMap, setRestockOrderMap] = useState<
    Record<string, number>
  >({
    'bat-14': 2,
    'bat-10': 2,
  });
  const [completedActionIds, setCompletedActionIds] = useState<string[]>([]);

  const [quickSheetOpen, setQuickSheetOpen] = useState(false);
  const [quickSheetMode, setQuickSheetMode] = useState<QuickSheetMode>('scan');
  const [counterQrOpen, setCounterQrOpen] = useState(false);
  const [activeReturnSheetId, setActiveReturnSheetId] = useState<string | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback(
    (key: ToastKey) => {
      const msg = t.toasts[key];
      setToastMessage(msg);
      window.setTimeout(() => {
        setToastMessage((prev) => (prev === msg ? null : prev));
      }, 3200);
    },
    [t.toasts]
  );

  const activePharmacy =
    PHARMACY_BRANCHES.find((b) => b.id === activePharmacyId) ??
    PHARMACY_BRANCHES[0];

  const openQuickSheet = useCallback((mode: QuickSheetMode = 'scan') => {
    setQuickSheetMode(mode);
    setQuickSheetOpen(true);
  }, []);

  const closeQuickSheet = useCallback(() => {
    setQuickSheetOpen(false);
  }, []);

  const pullBatch = useCallback(
    (batchId: string) => {
      setBatches((prev) =>
        prev.map((b) => (b.id === batchId ? { ...b, status: 'pulled' } : b))
      );
      showToast('batchPulled');
    },
    [showToast]
  );

  const markPrioritySale = useCallback(
    (batchId: string) => {
      setCompletedActionIds((prev) =>
        prev.includes(`priority-${batchId}`)
          ? prev
          : [...prev, `priority-${batchId}`]
      );
      showToast('priorityMarked');
    },
    [showToast]
  );

  const createReturnSheetFromBatch = useCallback(
    (batchId: string) => {
      const target = batches.find((b) => b.id === batchId);
      if (!target) return;
      if (getExpiryBucket(target.expiryDate) === 'under60') {
        showToast('priorityMarked');
        return;
      }

      const existing = returnClaims.find((c) => c.batchIds.includes(batchId));
      if (existing) {
        setActiveReturnSheetId(existing.id);
        return;
      }

      const newId = `ret-${Date.now()}`;
      const nextNum = String(returnClaims.length + 1).padStart(2, '0');
      const newClaim: ReturnClaim = {
        id: newId,
        claimNo: `RET-2612-${nextNum}`,
        manufacturerId: target.manufacturerId,
        batchIds: [target.id],
        batchNos: [target.batchNo],
        medicineNames: [target.name],
        totalStrips: target.quantityStrips,
        totalValueTaka: target.quantityStrips * target.unitPriceTaka,
        step: 'flagged',
        createdDate: REFERENCE_DATE,
      };

      setReturnClaims((prev) => [newClaim, ...prev]);
      setBatches((prev) =>
        prev.map((b) =>
          b.id === batchId ? { ...b, status: 'return_queued' } : b
        )
      );
      setActiveReturnSheetId(newId);
      showToast('returnCreated');
    },
    [batches, returnClaims, showToast]
  );

  const advanceReturnStep = useCallback(
    (claimId: string) => {
      setReturnClaims((prev) =>
        prev.map((claim) => {
          if (claim.id !== claimId) return claim;
          if (claim.step === 'flagged') return { ...claim, step: 'sent' };
          if (claim.step === 'sent') return { ...claim, step: 'picked_up' };
          return claim;
        })
      );
      showToast('returnAdvanced');
    },
    [showToast]
  );

  const markSupplierRequestDispatched = useCallback(
    (requestId: string) => {
      setSupplierRequests((prev) =>
        prev.map((req) =>
          req.id === requestId ? { ...req, dispatched: true } : req
        )
      );
      showToast('requestDispatched');
    },
    [showToast]
  );

  const toggleRestockOrder = useCallback(
    (batchId: string, deltaBoxes?: number) => {
      setRestockOrderMap((prev) => {
        const current = prev[batchId] ?? 0;
        if (typeof deltaBoxes === 'number') {
          const next = Math.max(0, current + deltaBoxes);
          if (next === 0) {
            const copy = { ...prev };
            delete copy[batchId];
            return copy;
          }
          return { ...prev, [batchId]: next };
        }
        if (current > 0) {
          const copy = { ...prev };
          delete copy[batchId];
          return copy;
        }
        return { ...prev, [batchId]: 2 };
      });
    },
    []
  );

  const submitRestockOrders = useCallback(() => {
    setRestockOrderMap({});
    showToast('orderSent');
  }, [showToast]);

  const addBatchesFromBill = useCallback(
    (
      invoiceNo: string,
      manufacturerId: ManufacturerId,
      lines: ChallanDraftLine[]
    ) => {
      const added: MedicineBatch[] = lines.map((line, index) => ({
        id: `bat-new-${Date.now()}-${index}`,
        invoiceNo,
        name: line.name,
        generic: line.generic,
        strength: line.strength,
        manufacturerId,
        batchNo: line.batchNo,
        expiryDate: line.expiryDate,
        quantityStrips: Math.max(1, line.quantityStrips),
        reorderLevel: 10,
        unitPriceTaka: line.unitPriceTaka,
        packCostTaka: line.packCostTaka,
        isAntibiotic: line.isAntibiotic,
        shelf: line.shelf,
        status: 'active',
      }));

      setBatches((prev) => [...added, ...prev]);
      setQuickSheetOpen(false);
      showToast('billAdded');
    },
    [showToast]
  );

  const deductStockFromVoice = useCallback(
    (batchId: string, strips: number) => {
      setBatches((prev) =>
        prev.map((b) =>
          b.id === batchId
            ? { ...b, quantityStrips: Math.max(0, b.quantityStrips - strips) }
            : b
        )
      );
      setQuickSheetOpen(false);
      showToast('stockDeducted');
    },
    [showToast]
  );

  const updatePatientHoldStatus = useCallback(
    (holdId: string, status: HoldStatus) => {
      setPatientHolds((prev) =>
        prev.map((h) => (h.id === holdId ? { ...h, status } : h))
      );
    },
    []
  );

  const createPatientHold = useCallback(
    (input: {
      medicineId: string;
      medicineName: LocalizedText;
      strength: string;
      pharmacyId: string;
      quantityStrips: number;
      patientName: string;
    }): PatientHold => {
      const trimmed = input.patientName.trim();
      const displayName =
        trimmed.length > 0
          ? { en: trimmed, bn: trimmed }
          : { en: 'Rafiq Ahmed', bn: 'রফিক আহমেদ' };

      const codeSuffix = String(4100 + ((Date.now() + patientHolds.length * 137) % 5800));
      const newHold: PatientHold = {
        id: `hold-${Date.now()}`,
        batchId: input.medicineId,
        pickupCode: `OP-${codeSuffix}`,
        medicineName: input.medicineName,
        strength: input.strength,
        patientName: displayName,
        phone: lang === 'bn' ? '০১৭১১-৯০৪৫২২' : '01711-904522',
        pharmacyId: input.pharmacyId,
        quantityStrips: Math.max(1, input.quantityStrips),
        expiresInMinutes: 30,
        expiresAtMs: Date.now() + 30 * 60 * 1000,
        requestedTime: lang === 'bn' ? 'এখন' : 'Just now',
        status: 'pending',
      };

      setPatientHolds((prev) => [newHold, ...prev]);
      showToast('holdPlaced');
      return newHold;
    },
    [lang, patientHolds.length, showToast]
  );

  const toggleActionDone = useCallback((actionId: string) => {
    setCompletedActionIds((prev) =>
      prev.includes(actionId)
        ? prev.filter((id) => id !== actionId)
        : [...prev, actionId]
    );
  }, []);

  return (
    <StoreContext.Provider
      value={{
        role,
        setRole,
        pharmacyGateOpen,
        setPharmacyGateOpen,
        activeTab,
        setActiveTab,
        expiryFilter,
        setExpiryFilter,
        activePharmacyId,
        setActivePharmacyId,
        activePharmacy,
        batches,
        returnClaims,
        supplierRequests,
        monthlyLoss,
        patientHolds,
        restockOrderMap,
        completedActionIds,
        quickSheetOpen,
        quickSheetMode,
        setQuickSheetMode,
        openQuickSheet,
        closeQuickSheet,
        counterQrOpen,
        setCounterQrOpen,
        activeReturnSheetId,
        setActiveReturnSheetId,
        toastMessage,
        showToast,
        pullBatch,
        markPrioritySale,
        createReturnSheetFromBatch,
        advanceReturnStep,
        markSupplierRequestDispatched,
        toggleRestockOrder,
        submitRestockOrders,
        addBatchesFromBill,
        deductStockFromVoice,
        updatePatientHoldStatus,
        createPatientHold,
        toggleActionDone,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return ctx;
}
