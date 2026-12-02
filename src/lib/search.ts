export function normalizeSearchQuery(raw: string): string {
  return raw
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, 80)
    .toLowerCase();
}
