import { ManufacturerId, ManufacturerInfo, PharmacyBranch } from './types';

export const PHARMACY_BRANCHES: PharmacyBranch[] = [
  {
    id: 'ph-raj-1',
    name: {
      en: 'Al-Shifa Pharmacy',
      bn: 'আল-শিফা ফার্মেসি',
    },
    area: {
      en: 'Shaheb Bazar, Rajshahi',
      bn: 'সাহেব বাজার, রাজশাহী',
    },
    city: 'rajshahi',
    cityLabel: {
      en: 'Rajshahi',
      bn: 'রাজশাহী',
    },
    licenseNo: 'RAJ-20418',
    phone: '01711-402819',
    hours: {
      en: '8:00 AM – 11:00 PM',
      bn: 'সকাল ৮:০০ – রাত ১১:০০',
    },
    distanceKm: 0.3,
    isOpen: true,
    mapQuery: 'Shaheb Bazar Rajshahi Pharmacy',
  },
  {
    id: 'ph-raj-2',
    name: {
      en: 'Padma Medical Hall',
      bn: 'পদ্মা মেডিকেল হল',
    },
    area: {
      en: 'Laxmipur More, Rajshahi',
      bn: 'লক্ষ্মীপুর মোড়, রাজশাহী',
    },
    city: 'rajshahi',
    cityLabel: {
      en: 'Rajshahi',
      bn: 'রাজশাহী',
    },
    licenseNo: 'RAJ-19304',
    phone: '01715-883104',
    hours: {
      en: '7:30 AM – 11:30 PM',
      bn: 'সকাল ৭:৩০ – রাত ১১:৩০',
    },
    distanceKm: 0.8,
    isOpen: true,
    mapQuery: 'Laxmipur More Rajshahi Pharmacy',
  },
  {
    id: 'ph-raj-3',
    name: {
      en: 'Talaimari Model Pharmacy',
      bn: 'তালাইমারী মডেল ফার্মেসি',
    },
    area: {
      en: 'Talaimari, Rajshahi',
      bn: 'তালাইমারী, রাজশাহী',
    },
    city: 'rajshahi',
    cityLabel: {
      en: 'Rajshahi',
      bn: 'রাজশাহী',
    },
    licenseNo: 'RAJ-21890',
    phone: '01718-662014',
    hours: {
      en: '8:00 AM – 10:30 PM',
      bn: 'সকাল ৮:০০ – রাত ১০:৩০',
    },
    distanceKm: 1.6,
    isOpen: true,
    mapQuery: 'Talaimari Rajshahi Pharmacy',
  },
  {
    id: 'ph-raj-4',
    name: {
      en: 'Moni Chattar Pharma',
      bn: 'মনি চত্বর ফার্মা',
    },
    area: {
      en: 'Moni Chattar, Rajshahi',
      bn: 'মনি চত্বর, রাজশাহী',
    },
    city: 'rajshahi',
    cityLabel: {
      en: 'Rajshahi',
      bn: 'রাজশাহী',
    },
    licenseNo: 'RAJ-22410',
    phone: '01719-314820',
    hours: {
      en: '8:00 AM – 11:00 PM',
      bn: 'সকাল ৮:০০ – রাত ১১:০০',
    },
    distanceKm: 1.9,
    isOpen: true,
    mapQuery: 'Moni Chattar Rajshahi Pharmacy',
  },
  {
    id: 'ph-dhk-1',
    name: {
      en: 'Dhanmondi Care Pharmacy',
      bn: 'ধানমন্ডি কেয়ার ফার্মেসি',
    },
    area: {
      en: 'Satmasjid Road, Dhaka',
      bn: 'সাতমসজিদ রোড, ঢাকা',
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
    mapQuery: 'Satmasjid Road Dhanmondi Dhaka Pharmacy',
  },
  {
    id: 'ph-dhk-3',
    name: {
      en: 'Green Road Seba Pharmacy',
      bn: 'গ্রিন রোড সেবা ফার্মেসি',
    },
    area: {
      en: 'Green Road, Dhaka',
      bn: 'গ্রিন রোড, ঢাকা',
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
    distanceKm: 0.9,
    isOpen: true,
    mapQuery: 'Green Road Dhaka Pharmacy',
  },
  {
    id: 'ph-dhk-4',
    name: {
      en: 'Panthapath Health Corner',
      bn: 'পান্থপথ হেলথ কর্নার',
    },
    area: {
      en: 'Panthapath, Dhaka',
      bn: 'পান্থপথ, ঢাকা',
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
    distanceKm: 1.4,
    isOpen: true,
    mapQuery: 'Panthapath Dhaka Pharmacy',
  },
  {
    id: 'ph-dhk-2',
    name: {
      en: 'Uttara Seba Pharma',
      bn: 'উত্তরা সেবা ফার্মা',
    },
    area: {
      en: 'Sector 7, Uttara, Dhaka',
      bn: 'সেক্টর ৭, উত্তরা, ঢাকা',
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
    distanceKm: 1.7,
    isOpen: true,
    mapQuery: 'Sector 7 Uttara Dhaka Pharmacy',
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
