import { LocalizedText, ManufacturerId } from './types';

export type SupplierAccountMode = 'distributor' | 'wholesale';
export type ServiceZone = 'zone_a' | 'zone_b' | 'zone_c';
export type SupplierTileKey = 'returns' | 'orders' | 'shortages' | 'route';

export interface DepotReturnSheet {
  id: string;
  accountMode: SupplierAccountMode;
  claimNo: string;
  shopName: LocalizedText;
  zone: ServiceZone;
  medicineName: LocalizedText;
  manufacturerId: ManufacturerId;
  batchNo: string;
  expiryDate: string;
  quantityStrips: number;
  claimValueTaka: number;
  cutoffDays: number;
  approved: boolean;
}

export interface DepotOrderLine {
  medicineName: LocalizedText;
  manufacturerId: ManufacturerId;
  boxes: number;
  strips: number;
}

export interface DepotRestockOrder {
  id: string;
  accountMode: SupplierAccountMode;
  orderNo: string;
  shopName: LocalizedText;
  zone: ServiceZone;
  totalBoxes: number;
  totalStrips: number;
  totalTaka: number;
  items: DepotOrderLine[];
  dispatched: boolean;
}

export interface ZoneShortageEntry {
  id: string;
  accountMode: SupplierAccountMode;
  zone: ServiceZone;
  medicineName: LocalizedText;
  manufacturerId: ManufacturerId;
  shopsAffected: number;
  maxShopsInZone: number;
}

export interface RouteStop {
  id: string;
  accountMode: SupplierAccountMode;
  shopName: LocalizedText;
  zone: ServiceZone;
  tag: 'pickup' | 'delivery' | 'both';
  timeSlot: LocalizedText;
  done: boolean;
}

export const INITIAL_DEPOT_RETURNS: DepotReturnSheet[] = [
  // Mid-Tier Distributor (Dhaka — mid-sized manufacturers)
  {
    id: 'dret-1',
    accountMode: 'distributor',
    claimNo: 'MD-RET-401',
    shopName: { en: 'Green Life Pharmacy', bn: 'গ্রিন লাইফ ফার্মেসি' },
    zone: 'zone_a',
    medicineName: { en: 'Monas 10', bn: 'মোনাস ১০' },
    manufacturerId: 'healthcare',
    batchNo: 'HC26-307',
    expiryDate: '2027-03-12',
    quantityStrips: 15,
    claimValueTaka: 2400,
    cutoffDays: 101,
    approved: false,
  },
  {
    id: 'dret-2',
    accountMode: 'distributor',
    claimNo: 'MD-RET-402',
    shopName: { en: 'CarePlus Pharma', bn: 'কেয়ারপ্লাস ফার্মা' },
    zone: 'zone_a',
    medicineName: { en: 'Furocef 500', bn: 'ফিউরোসেফ ৫০০' },
    manufacturerId: 'renata',
    batchNo: 'RN26-814',
    expiryDate: '2027-02-20',
    quantityStrips: 10,
    claimValueTaka: 2600,
    cutoffDays: 81,
    approved: false,
  },
  {
    id: 'dret-3',
    accountMode: 'distributor',
    claimNo: 'MD-RET-403',
    shopName: { en: 'Al-Shifa Medical Hall', bn: 'আল-শিফা মেডিকেল হল' },
    zone: 'zone_b',
    medicineName: { en: 'Aromont 10', bn: 'অ্যারোমন্ট ১০' },
    manufacturerId: 'aristopharma',
    batchNo: 'AR26-502',
    expiryDate: '2027-03-18',
    quantityStrips: 16,
    claimValueTaka: 2160,
    cutoffDays: 107,
    approved: false,
  },
  {
    id: 'dret-4',
    accountMode: 'distributor',
    claimNo: 'MD-RET-404',
    shopName: { en: 'City Health Pharmacy', bn: 'সিটি হেলথ ফার্মেসি' },
    zone: 'zone_c',
    medicineName: { en: 'Losectil 20', bn: 'লোসেকটিল ২০' },
    manufacturerId: 'eskayef',
    batchNo: 'SK26-718',
    expiryDate: '2027-03-22',
    quantityStrips: 22,
    claimValueTaka: 1210,
    cutoffDays: 111,
    approved: true,
  },

  // Wholesale Hub (Mixed-brand neighborhood orders & pickups)
  {
    id: 'wret-1',
    accountMode: 'wholesale',
    claimNo: 'WH-RET-211',
    shopName: { en: 'Prime Care Medical', bn: 'প্রাইম কেয়ার মেডিকেল' },
    zone: 'zone_b',
    medicineName: { en: 'Fast', bn: 'ফাস্ট' },
    manufacturerId: 'aci',
    batchNo: 'AC26-114',
    expiryDate: '2027-03-09',
    quantityStrips: 35,
    claimValueTaka: 385,
    cutoffDays: 98,
    approved: false,
  },
  {
    id: 'wret-2',
    accountMode: 'wholesale',
    claimNo: 'WH-RET-212',
    shopName: { en: 'Trust Pharma Corner', bn: 'ট্রাস্ট ফার্মা কর্নার' },
    zone: 'zone_a',
    medicineName: { en: 'Zimax 500', bn: 'জেম্যাক্স ৫০০' },
    manufacturerId: 'incepta',
    batchNo: 'IN26-904',
    expiryDate: '2027-03-19',
    quantityStrips: 14,
    claimValueTaka: 2450,
    cutoffDays: 108,
    approved: false,
  },
  {
    id: 'wret-3',
    accountMode: 'wholesale',
    claimNo: 'WH-RET-213',
    shopName: { en: 'Unity Drug House', bn: 'ইউনিটি ড্রাগ হাউস' },
    zone: 'zone_c',
    medicineName: { en: 'Tycil 500', bn: 'টাইসিল ৫০০' },
    manufacturerId: 'beximco',
    batchNo: 'BX26-118',
    expiryDate: '2027-03-26',
    quantityStrips: 18,
    claimValueTaka: 1350,
    cutoffDays: 115,
    approved: true,
  },
];

export const INITIAL_DEPOT_ORDERS: DepotRestockOrder[] = [
  // Mid-Tier Distributor
  {
    id: 'dord-1',
    accountMode: 'distributor',
    orderNo: 'MD-ORD-911',
    shopName: { en: 'Green Life Pharmacy', bn: 'গ্রিন লাইফ ফার্মেসি' },
    zone: 'zone_a',
    totalBoxes: 6,
    totalStrips: 60,
    totalTaka: 4280,
    items: [
      {
        medicineName: { en: 'Sergel 20', bn: 'সারজেল ২০' },
        manufacturerId: 'healthcare',
        boxes: 4,
        strips: 40,
      },
      {
        medicineName: { en: 'Monas 10', bn: 'মোনাস ১০' },
        manufacturerId: 'healthcare',
        boxes: 2,
        strips: 20,
      },
    ],
    dispatched: false,
  },
  {
    id: 'dord-2',
    accountMode: 'distributor',
    orderNo: 'MD-ORD-912',
    shopName: { en: 'CarePlus Pharma', bn: 'কেয়ারপ্লাস ফার্মা' },
    zone: 'zone_a',
    totalBoxes: 5,
    totalStrips: 50,
    totalTaka: 4450,
    items: [
      {
        medicineName: { en: 'Maxpro 20', bn: 'ম্যাক্সপ্রো ২০' },
        manufacturerId: 'renata',
        boxes: 3,
        strips: 30,
      },
      {
        medicineName: { en: 'Furocef 500', bn: 'ফিউরোসেফ ৫০০' },
        manufacturerId: 'renata',
        boxes: 2,
        strips: 20,
      },
    ],
    dispatched: false,
  },
  {
    id: 'dord-3',
    accountMode: 'distributor',
    orderNo: 'MD-ORD-913',
    shopName: { en: 'Al-Shifa Medical Hall', bn: 'আল-শিফা মেডিকেল হল' },
    zone: 'zone_b',
    totalBoxes: 4,
    totalStrips: 40,
    totalTaka: 2400,
    items: [
      {
        medicineName: { en: 'Omep 20', bn: 'ওমেপ ২০' },
        manufacturerId: 'aristopharma',
        boxes: 4,
        strips: 40,
      },
    ],
    dispatched: false,
  },
  {
    id: 'dord-4',
    accountMode: 'distributor',
    orderNo: 'MD-ORD-914',
    shopName: { en: 'City Health Pharmacy', bn: 'সিটি হেলথ ফার্মেসি' },
    zone: 'zone_c',
    totalBoxes: 3,
    totalStrips: 30,
    totalTaka: 1950,
    items: [
      {
        medicineName: { en: 'Rinhist 120', bn: 'রিনহিস্ট ১২০' },
        manufacturerId: 'eskayef',
        boxes: 3,
        strips: 30,
      },
    ],
    dispatched: true,
  },

  // Wholesale Hub
  {
    id: 'word-1',
    accountMode: 'wholesale',
    orderNo: 'WH-ORD-701',
    shopName: { en: 'Prime Care Medical', bn: 'প্রাইম কেয়ার মেডিকেল' },
    zone: 'zone_b',
    totalBoxes: 8,
    totalStrips: 80,
    totalTaka: 3640,
    items: [
      {
        medicineName: { en: 'Napa Extra', bn: 'নাপা এক্সট্রা' },
        manufacturerId: 'beximco',
        boxes: 5,
        strips: 50,
      },
      {
        medicineName: { en: 'Pantonix 20', bn: 'প্যান্টোনিক্স ২০' },
        manufacturerId: 'incepta',
        boxes: 3,
        strips: 30,
      },
    ],
    dispatched: false,
  },
  {
    id: 'word-2',
    accountMode: 'wholesale',
    orderNo: 'WH-ORD-702',
    shopName: { en: 'Trust Pharma Corner', bn: 'ট্রাস্ট ফার্মা কর্নার' },
    zone: 'zone_a',
    totalBoxes: 6,
    totalStrips: 60,
    totalTaka: 4520,
    items: [
      {
        medicineName: { en: 'Sergel 20', bn: 'সার্জেল ২০' },
        manufacturerId: 'healthcare',
        boxes: 4,
        strips: 40,
      },
      {
        medicineName: { en: 'Maxpro 20', bn: 'ম্যাক্সপ্রো ২০' },
        manufacturerId: 'renata',
        boxes: 2,
        strips: 20,
      },
    ],
    dispatched: false,
  },
  {
    id: 'word-3',
    accountMode: 'wholesale',
    orderNo: 'WH-ORD-703',
    shopName: { en: 'Unity Drug House', bn: 'ইউনিটি ড্রাগ হাউস' },
    zone: 'zone_c',
    totalBoxes: 5,
    totalStrips: 50,
    totalTaka: 2180,
    items: [
      {
        medicineName: { en: 'Seclo 20', bn: 'সেকলো ২০' },
        manufacturerId: 'square',
        boxes: 3,
        strips: 30,
      },
      {
        medicineName: { en: 'Losectil 20', bn: 'লোসেকটিল ২০' },
        manufacturerId: 'eskayef',
        boxes: 2,
        strips: 20,
      },
    ],
    dispatched: false,
  },
  {
    id: 'word-4',
    accountMode: 'wholesale',
    orderNo: 'WH-ORD-704',
    shopName: { en: 'Seba Health Pharmacy', bn: 'সেবা হেলথ ফার্মেসি' },
    zone: 'zone_b',
    totalBoxes: 4,
    totalStrips: 40,
    totalTaka: 1620,
    items: [
      {
        medicineName: { en: 'Cetzine 10', bn: 'সেটজিন ১০' },
        manufacturerId: 'aci',
        boxes: 4,
        strips: 40,
      },
    ],
    dispatched: false,
  },
];

export const INITIAL_ZONE_SHORTAGES: ZoneShortageEntry[] = [
  // Mid-Tier Distributor
  {
    id: 'dsh-1',
    accountMode: 'distributor',
    zone: 'zone_a',
    medicineName: { en: 'Sergel 20', bn: 'সার্জেল ২০' },
    manufacturerId: 'healthcare',
    shopsAffected: 7,
    maxShopsInZone: 9,
  },
  {
    id: 'dsh-2',
    accountMode: 'distributor',
    zone: 'zone_b',
    medicineName: { en: 'Maxpro 20', bn: 'ম্যাক্সপ্রো ২০' },
    manufacturerId: 'renata',
    shopsAffected: 6,
    maxShopsInZone: 9,
  },
  {
    id: 'dsh-3',
    accountMode: 'distributor',
    zone: 'zone_c',
    medicineName: { en: 'Omep 20', bn: 'ওমেপ ২০' },
    manufacturerId: 'aristopharma',
    shopsAffected: 4,
    maxShopsInZone: 9,
  },
  {
    id: 'dsh-4',
    accountMode: 'distributor',
    zone: 'zone_a',
    medicineName: { en: 'Losectil 20', bn: 'লোসেকটিল ২০' },
    manufacturerId: 'eskayef',
    shopsAffected: 5,
    maxShopsInZone: 9,
  },
  {
    id: 'dsh-5',
    accountMode: 'distributor',
    zone: 'zone_b',
    medicineName: { en: 'Cetzine 10', bn: 'সেটজিন ১০' },
    manufacturerId: 'aci',
    shopsAffected: 3,
    maxShopsInZone: 9,
  },

  // Wholesale Hub
  {
    id: 'wsh-1',
    accountMode: 'wholesale',
    zone: 'zone_a',
    medicineName: { en: 'Napa Extra', bn: 'নাপা এক্সট্রা' },
    manufacturerId: 'beximco',
    shopsAffected: 8,
    maxShopsInZone: 9,
  },
  {
    id: 'wsh-2',
    accountMode: 'wholesale',
    zone: 'zone_b',
    medicineName: { en: 'Seclo 20', bn: 'সেকলো ২০' },
    manufacturerId: 'square',
    shopsAffected: 6,
    maxShopsInZone: 9,
  },
  {
    id: 'wsh-3',
    accountMode: 'wholesale',
    zone: 'zone_c',
    medicineName: { en: 'Pantonix 20', bn: 'প্যান্টোনিক্স ২০' },
    manufacturerId: 'incepta',
    shopsAffected: 5,
    maxShopsInZone: 9,
  },
  {
    id: 'wsh-4',
    accountMode: 'wholesale',
    zone: 'zone_a',
    medicineName: { en: 'Fexo 120', bn: 'ফেক্সো ১২০' },
    manufacturerId: 'square',
    shopsAffected: 4,
    maxShopsInZone: 9,
  },
  {
    id: 'wsh-5',
    accountMode: 'wholesale',
    zone: 'zone_c',
    medicineName: { en: 'Losectil 20', bn: 'লোসেকটিল ২০' },
    manufacturerId: 'eskayef',
    shopsAffected: 3,
    maxShopsInZone: 9,
  },
];

export const INITIAL_ROUTE_STOPS: RouteStop[] = [
  // Mid-Tier Distributor (9 stops, 5 initially done -> 5 / 9)
  {
    id: 'drt-1',
    accountMode: 'distributor',
    shopName: { en: 'Central Drug Store', bn: 'সেন্ট্রাল ড্রাগ স্টোর' },
    zone: 'zone_a',
    tag: 'both',
    timeSlot: { en: '9:30 AM', bn: 'সকাল ৯:৩০' },
    done: true,
  },
  {
    id: 'drt-2',
    accountMode: 'distributor',
    shopName: { en: 'Metro Health Pharmacy', bn: 'মেট্রো হেলথ ফার্মেসি' },
    zone: 'zone_a',
    tag: 'delivery',
    timeSlot: { en: '10:15 AM', bn: 'সকাল ১০:১৫' },
    done: true,
  },
  {
    id: 'drt-3',
    accountMode: 'distributor',
    shopName: { en: 'United Medicine Corner', bn: 'ইউনাইটেড মেডিসিন কর্নার' },
    zone: 'zone_b',
    tag: 'delivery',
    timeSlot: { en: '11:00 AM', bn: 'সকাল ১১:০০' },
    done: true,
  },
  {
    id: 'drt-4',
    accountMode: 'distributor',
    shopName: { en: 'Crescent Drug House', bn: 'ক্রিসেন্ট ড্রাগ হাউস' },
    zone: 'zone_b',
    tag: 'pickup',
    timeSlot: { en: '11:45 AM', bn: 'সকাল ১১:৪৫' },
    done: true,
  },
  {
    id: 'drt-5',
    accountMode: 'distributor',
    shopName: { en: 'Apex Medical Hall', bn: 'অ্যাপেক্স মেডিকেল হল' },
    zone: 'zone_c',
    tag: 'delivery',
    timeSlot: { en: '12:30 PM', bn: 'দুপুর ১২:৩০' },
    done: true,
  },
  {
    id: 'drt-6',
    accountMode: 'distributor',
    shopName: { en: 'Green Life Pharmacy', bn: 'গ্রিন লাইফ ফার্মেসি' },
    zone: 'zone_a',
    tag: 'both',
    timeSlot: { en: '2:15 PM', bn: 'দুপুর ২:১৫' },
    done: false,
  },
  {
    id: 'drt-7',
    accountMode: 'distributor',
    shopName: { en: 'CarePlus Pharma', bn: 'কেয়ারপ্লাস ফার্মা' },
    zone: 'zone_a',
    tag: 'both',
    timeSlot: { en: '3:00 PM', bn: 'বিকাল ৩:০০' },
    done: false,
  },
  {
    id: 'drt-8',
    accountMode: 'distributor',
    shopName: { en: 'Al-Shifa Medical Hall', bn: 'আল-শিফা মেডিকেল হল' },
    zone: 'zone_b',
    tag: 'both',
    timeSlot: { en: '4:00 PM', bn: 'বিকাল ৪:০০' },
    done: false,
  },
  {
    id: 'drt-9',
    accountMode: 'distributor',
    shopName: { en: 'City Health Pharmacy', bn: 'সিটি হেলথ ফার্মেসি' },
    zone: 'zone_c',
    tag: 'delivery',
    timeSlot: { en: '4:45 PM', bn: 'বিকাল ৪:৪৫' },
    done: false,
  },

  // Wholesale Hub (7 stops, 3 initially done -> 3 / 7)
  {
    id: 'wrt-1',
    accountMode: 'wholesale',
    shopName: { en: 'Seba Drug Corner', bn: 'সেবা ড্রাগ কর্নার' },
    zone: 'zone_a',
    tag: 'delivery',
    timeSlot: { en: '10:00 AM', bn: 'সকাল ১০:০০' },
    done: true,
  },
  {
    id: 'wrt-2',
    accountMode: 'wholesale',
    shopName: { en: 'Popular Medicine Hall', bn: 'পপুলার মেডিসিন হল' },
    zone: 'zone_b',
    tag: 'delivery',
    timeSlot: { en: '11:20 AM', bn: 'সকাল ১১:২০' },
    done: true,
  },
  {
    id: 'wrt-3',
    accountMode: 'wholesale',
    shopName: { en: 'Civic Pharma Store', bn: 'সিভিক ফার্মা স্টোর' },
    zone: 'zone_c',
    tag: 'pickup',
    timeSlot: { en: '12:40 PM', bn: 'দুপুর ১২:৪০' },
    done: true,
  },
  {
    id: 'wrt-4',
    accountMode: 'wholesale',
    shopName: { en: 'Prime Care Medical', bn: 'প্রাইম কেয়ার মেডিকেল' },
    zone: 'zone_b',
    tag: 'both',
    timeSlot: { en: '2:30 PM', bn: 'দুপুর ২:৩০' },
    done: false,
  },
  {
    id: 'wrt-5',
    accountMode: 'wholesale',
    shopName: { en: 'Trust Pharma Corner', bn: 'ট্রাস্ট ফার্মা কর্নার' },
    zone: 'zone_a',
    tag: 'both',
    timeSlot: { en: '3:20 PM', bn: 'বিকাল ৩:২০' },
    done: false,
  },
  {
    id: 'wrt-6',
    accountMode: 'wholesale',
    shopName: { en: 'Unity Drug House', bn: 'ইউনিটি ড্রাগ হাউস' },
    zone: 'zone_c',
    tag: 'both',
    timeSlot: { en: '4:10 PM', bn: 'বিকাল ৪:১০' },
    done: false,
  },
  {
    id: 'wrt-7',
    accountMode: 'wholesale',
    shopName: { en: 'Seba Health Pharmacy', bn: 'সেবা হেলথ ফার্মেসি' },
    zone: 'zone_b',
    tag: 'delivery',
    timeSlot: { en: '5:00 PM', bn: 'বিকাল ৫:০০' },
    done: false,
  },
];
