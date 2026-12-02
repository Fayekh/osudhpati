import { Lang, LocalizedText } from '@/data/types';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

const EN_MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const BN_MONTHS_SHORT = [
  'জানু',
  'ফেব্রু',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টে',
  'অক্টো',
  'নভে',
  'ডিসে',
];

const EN_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const BN_WEEKDAYS = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];

export function toBanglaDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => BN_DIGITS[Number(digit)] ?? digit);
}

export function formatNumber(value: number, lang: Lang): string {
  const formatted = new Intl.NumberFormat('en-IN').format(Math.round(value));
  return lang === 'bn' ? toBanglaDigits(formatted) : formatted;
}

export function formatTaka(value: number, lang: Lang): string {
  return `৳${formatNumber(value, lang)}`;
}

export function formatTakaDecimal(value: number, lang: Lang): string {
  const isWhole = Math.abs(value - Math.round(value)) < 0.001;
  const formatted = isWhole
    ? new Intl.NumberFormat('en-IN').format(Math.round(value))
    : value.toFixed(2);
  const localized = lang === 'bn' ? toBanglaDigits(formatted) : formatted;
  return `৳${localized}`;
}

export function formatKm(km: number, lang: Lang): string {
  const str = km.toFixed(1);
  return lang === 'bn' ? `${toBanglaDigits(str)} কিমি` : `${str} km`;
}

export function formatCountdown(totalSeconds: number, lang: Lang): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  const formatted = `${mins}:${secs}`;
  return lang === 'bn' ? toBanglaDigits(formatted) : formatted;
}

export function formatDateShort(isoDate: string, lang: Lang): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const monthLabel =
    lang === 'bn' ? BN_MONTHS_SHORT[m - 1] ?? '' : EN_MONTHS_SHORT[m - 1] ?? '';
  const dayStr = lang === 'bn' ? toBanglaDigits(d) : String(d);
  const yearStr = lang === 'bn' ? toBanglaDigits(y) : String(y);
  return `${dayStr} ${monthLabel} ${yearStr}`;
}

export function formatDayNumber(isoDate: string, lang: Lang): string {
  const day = Number(isoDate.split('-')[2] ?? 0);
  return lang === 'bn' ? toBanglaDigits(day) : String(day);
}

export function formatWeekdayShort(isoDate: string, lang: Lang): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const idx = date.getUTCDay();
  return lang === 'bn' ? BN_WEEKDAYS[idx] ?? '' : EN_WEEKDAYS[idx] ?? '';
}

export function formatMonthShort(isoDate: string, lang: Lang): string {
  const month = Number(isoDate.split('-')[1] ?? 1);
  return lang === 'bn'
    ? BN_MONTHS_SHORT[month - 1] ?? ''
    : EN_MONTHS_SHORT[month - 1] ?? '';
}

export function pickText(text: LocalizedText, lang: Lang): string {
  return lang === 'bn' ? text.bn : text.en;
}
