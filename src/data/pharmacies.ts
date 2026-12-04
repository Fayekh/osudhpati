import { ManufacturerId, ManufacturerInfo, PharmacyBranch } from './types';

export const PHARMACY_BRANCHES: PharmacyBranch[] = [
  {
    id: 'ph-dhk-1',
    name: {
      en: 'Green Life Pharmacy',
      bn: 'গ্রিন লাইফ ফার্মেসি',
    },
    area: {
      en: 'Zone A, Dhaka',
      bn: 'জোন ক, ঢাকা',
    },
    city: 'dhaka',
    cityLabel: {
      en: 'Dhaka',
      bn: 'ঢাকা',
    },
    licenseNo: 'DHK-44219',
    phone: '01819-550192',
    hours: {
      en: '8:00 AM – 12:00 AM',
      bn: 'সকাল ৮:০০ – রাত ১২:০০',
    },
    distanceKm: 0.4,
    isOpen: true,
    mapQuery: 'Green Life Pharmacy Dhaka',
  },
  {
    id: 'ph-dhk-2',
    name: {
      en: 'CarePlus Pharma',
      bn: 'কেয়ারপ্লাস ফার্মা',
    },
    area: {
      en: 'Zone A, Dhaka',
      bn: 'জোন ক, ঢাকা',
    },
    city: 'dhaka',
    cityLabel: {
      en: 'Dhaka',
      bn: 'ঢাকা',
    },
    licenseNo: 'DHK-47105',
    phone: '01812-490311',
    hours: {
      en: '8:00 AM – 11:30 PM',
      bn: 'সকাল ৮:০০ – রাত ১১:৩০',
    },
    distanceKm: 0.8,
    isOpen: true,
    mapQuery: 'CarePlus Pharma Dhaka',
  },
  {
    id: 'ph-dhk-3',
    name: {
      en: 'Al-Shifa Medical Hall',
      bn: 'আল-শিফা মেডিকেল হল',
    },
    area: {
      en: 'Zone B, Dhaka',
      bn: 'জোন খ, ঢাকা',
    },
    city: 'dhaka',
    cityLabel: {
      en: 'Dhaka',
      bn: 'ঢাকা',
    },
    licenseNo: 'DHK-49812',
    phone: '01714-920411',
    hours: {
      en: '8:00 AM – 11:30 PM',
      bn: 'সকাল ৮:০০ – রাত ১১:৩০',
    },
    distanceKm: 1.3,
    isOpen: true,
    mapQuery: 'Al-Shifa Medical Hall Dhaka',
  },
  {
    id: 'ph-dhk-4',
    name: {
      en: 'City Health Pharmacy',
      bn: 'সিটি হেলথ ফার্মেসি',
    },
    area: {
      en: 'Zone C, Dhaka',
      bn: 'জোন গ, ঢাকা',
    },
    city: 'dhaka',
    cityLabel: {
      en: 'Dhaka',
      bn: 'ঢাকা',
    },
    licenseNo: 'DHK-51802',
    phone: '01912-339045',
    hours: {
      en: '8:30 AM – 11:00 PM',
      bn: 'সকাল ৮:৩০ – রাত ১১:০০',
    },
    distanceKm: 1.8,
    isOpen: true,
    mapQuery: 'City Health Pharmacy Dhaka',
  },
];

export const MANUFACTURERS: Record<ManufacturerId, ManufacturerInfo> = {
  square: {
    id: 'square',
    name: {
      en: 'Square Pharmaceuticals',
      bn: 'স্কয়ার ফার্মাসিউটিক্যালস',
    },
    shortName: {
      en: 'Square',
      bn: 'স্কয়ার',
    },
    repName: {
      en: 'Tariqul Islam',
      bn: 'তারিকুল ইসলাম',
    },
    repPhone: '01713-221409',
  },
  incepta: {
    id: 'incepta',
    name: {
      en: 'Incepta Pharmaceuticals',
      bn: 'ইনসেপ্টা ফার্মাসিউটিক্যালস',
    },
    shortName: {
      en: 'Incepta',
      bn: 'ইনসেপ্টা',
    },
    repName: {
      en: 'Mahmudul Hasan',
      bn: 'মাহমুদুল হাসান',
    },
    repPhone: '01714-608231',
  },
  beximco: {
    id: 'beximco',
    name: {
      en: 'Beximco Pharma',
      bn: 'বেক্সিমকো ফার্মা',
    },
    shortName: {
      en: 'Beximco',
      bn: 'বেক্সিমকো',
    },
    repName: {
      en: 'Naimur Rahman',
      bn: 'নাইমুর রহমান',
    },
    repPhone: '01817-904118',
  },
  renata: {
    id: 'renata',
    name: {
      en: 'Renata Limited',
      bn: 'রেনাটা লিমিটেড',
    },
    shortName: {
      en: 'Renata',
      bn: 'রেনাটা',
    },
    repName: {
      en: 'Sajjad Hossain',
      bn: 'সাজ্জাদ হোসেন',
    },
    repPhone: '01712-774502',
  },
  healthcare: {
    id: 'healthcare',
    name: {
      en: 'Healthcare Pharma',
      bn: 'হেলথকেয়ার ফার্মা',
    },
    shortName: {
      en: 'Healthcare',
      bn: 'হেলথকেয়ার',
    },
    repName: {
      en: 'Rafiqul Karim',
      bn: 'রফিকুল করিম',
    },
    repPhone: '01911-840276',
  },
  aci: {
    id: 'aci',
    name: {
      en: 'ACI Limited',
      bn: 'এসিআই লিমিটেড',
    },
    shortName: {
      en: 'ACI',
      bn: 'এসিআই',
    },
    repName: {
      en: 'Kamal Uddin',
      bn: 'কামাল উদ্দিন',
    },
    repPhone: '01716-510924',
  },
  aristopharma: {
    id: 'aristopharma',
    name: {
      en: 'Aristopharma Ltd',
      bn: 'অ্যারিস্টোফার্মা লিঃ',
    },
    shortName: {
      en: 'Aristopharma',
      bn: 'অ্যারিস্টোফার্মা',
    },
    repName: {
      en: 'Shafiqul Alam',
      bn: 'শফিকুল আলম',
    },
    repPhone: '01816-204819',
  },
  eskayef: {
    id: 'eskayef',
    name: {
      en: 'Eskayef Pharmaceuticals',
      bn: 'এসকেএফ ফার্মাসিউটিক্যালস',
    },
    shortName: {
      en: 'Eskayef',
      bn: 'এসকেএফ',
    },
    repName: {
      en: 'Tanvir Ahmed',
      bn: 'তানভীর আহমেদ',
    },
    repPhone: '01915-774018',
  },
};
