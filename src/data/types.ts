export type Lang = 'en' | 'bn';

export type Role = 'home' | 'pharmacy_owner' | 'supplier';

export type PharmacyTab = 'overview' | 'expiry' | 'suppliers' | 'register';

export type ExpiryWindow = 'all' | 'under30' | '30to60' | '60to90';

export interface LocalizedText {
  en: string;
  bn: string;
}

export type ManufacturerId =
  | 'square'
  | 'incepta'
  | 'beximco'
  | 'renata'
  | 'healthcare'
  | 'aci'
  | 'aristopharma'
  | 'eskayef';

export type DosageKind = 'tablet' | 'capsule' | 'syrup' | 'inhaler';

export interface ManufacturerInfo {
  id: ManufacturerId;
  name: LocalizedText;
  shortName: LocalizedText;
  repName: LocalizedText;
  repPhone: string;
}

export interface PharmacyBranch {
  id: string;
  name: LocalizedText;
  area: LocalizedText;
  city: 'rajshahi' | 'dhaka';
  cityLabel: LocalizedText;
  licenseNo: string;
  phone: string;
  hours: LocalizedText;
  distanceKm: number;
  isOpen: boolean;
  mapQuery: string;
}

export type BatchStatus = 'active' | 'pulled' | 'return_queued';

export interface MedicineBatch {
  id: string;
  invoiceNo: string;
  name: LocalizedText;
  generic: LocalizedText;
  strength: string;
  manufacturerId: ManufacturerId;
  batchNo: string;
  expiryDate: string; // YYYY-MM-DD
  quantityStrips: number;
  reorderLevel: number;
  unitPriceTaka: number;
  packCostTaka: number;
  isAntibiotic: boolean;
  shelf: string;
  status: BatchStatus;
}

export type ReturnStep = 'flagged' | 'sent' | 'picked_up';

export interface ReturnClaim {
  id: string;
  claimNo: string;
  manufacturerId: ManufacturerId;
  batchIds: string[];
  batchNos: string[];
  medicineNames: LocalizedText[];
  totalStrips: number;
  totalValueTaka: number;
  step: ReturnStep;
  createdDate: string;
}

export type HoldStatus = 'pending' | 'ready' | 'collected';

export interface PatientHold {
  id: string;
  batchId: string;
  pickupCode: string;
  medicineName: LocalizedText;
  strength: string;
  patientName: LocalizedText;
  phone: string;
  pharmacyId: string;
  quantityStrips: number;
  expiresInMinutes: number;
  expiresAtMs?: number;
  requestedTime: string;
  status: HoldStatus;
}

export interface MonthlyLossPoint {
  id: string;
  month: LocalizedText;
  beforeTaka: number;
  afterTaka: number;
}

export interface ChallanDraftLine {
  tempId: string;
  name: LocalizedText;
  generic: LocalizedText;
  strength: string;
  batchNo: string;
  expiryDate: string;
  quantityStrips: number;
  unitPriceTaka: number;
  packCostTaka: number;
  isAntibiotic: boolean;
  shelf: string;
}

export interface SampleChallanPreset {
  id: string;
  invoiceNo: string;
  manufacturerId: ManufacturerId;
  date: string;
  lines: ChallanDraftLine[];
}

export interface VoiceStockPreset {
  id: string;
  phraseBn: string;
  phraseEn: string;
  batchId: string;
  strips: number;
}

export interface PatientStockOffer {
  pharmacyId: string;
  batchId: string;
  stockState: 'in_stock' | 'low_stock' | 'out_of_stock';
  stripsAvailable: number;
  distanceLabel: LocalizedText;
}

export interface PatientMedicine {
  id: string;
  genericKey: string;
  name: LocalizedText;
  generic: LocalizedText;
  strength: string;
  dosageKind: DosageKind;
  dosageForm: LocalizedText;
  manufacturerId: ManufacturerId;
  unitsPerStrip: number;
  unitPriceTaka: number;
  stripPriceTaka: number;
  searchAliases: string[];
  commonUse: LocalizedText;
  precautions: LocalizedText;
  storageNotes: LocalizedText;
}

export interface SupplierRestockRequest {
  id: string;
  orderNo: string;
  pharmacyId: string;
  manufacturerId: ManufacturerId;
  medicineName: LocalizedText;
  strength: string;
  boxesRequested: number;
  estimateTaka: number;
  requestedTime: string;
  dispatched: boolean;
}

export interface AreaShortageItem {
  id: string;
  city: 'rajshahi' | 'dhaka';
  area: LocalizedText;
  medicineName: LocalizedText;
  generic: LocalizedText;
  manufacturerId: ManufacturerId;
  stripsNeeded: number;
  severity: 'urgent' | 'watch';
}

export interface PatientNearbyStock {
  medicineId: string;
  pharmacyId: string;
  stockState: 'in_stock' | 'low_stock';
  stripsAvailable: number;
  expiryDate: string;
  updatedMinutesAgo: number;
}

export const REFERENCE_DATE = '2026-12-01';

function toUtcDays(isoDate: string): number {
  const [year, month, day] = isoDate.split('-').map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

export function getDaysToExpiry(expiryDate: string): number {
  return toUtcDays(expiryDate) - toUtcDays(REFERENCE_DATE);
}

export function getExpiryBucket(
  expiryDate: string
): 'under30' | '30to60' | '60to90' | 'safe' {
  const days = getDaysToExpiry(expiryDate);
  if (days <= 30) return 'under30';
  if (days <= 60) return '30to60';
  if (days <= 90) return '60to90';
  return 'safe';
}
