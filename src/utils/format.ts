/**
 * Formats an integer kopeck amount into Russian roubles without floating-point drift.
 * Example: 13178600 -> "131 786 ₽", 13178650 -> "131 786,50 ₽"
 */
export function formatRublesFromKopecks(
  kopecks: number,
  options?: { alwaysShowKopecks?: boolean },
): string {
  const isNegative = kopecks < 0;
  const abs = Math.abs(Math.trunc(kopecks));
  const rubles = Math.floor(abs / 100);
  const remKopecks = abs % 100;

  const rublesFormatted = rubles
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');

  const sign = isNegative ? '−' : '';

  if (options?.alwaysShowKopecks || remKopecks > 0) {
    const kopecksFormatted = remKopecks.toString().padStart(2, '0');
    return `${sign}${rublesFormatted},${kopecksFormatted}\u00A0₽`;
  }

  return `${sign}${rublesFormatted}\u00A0₽`;
}

export function pluralizeRu(
  count: number,
  one: string,
  few: string,
  many: string,
): string {
  const mod100 = Math.abs(count) % 100;
  const mod10 = mod100 % 10;
  if (mod100 > 10 && mod100 < 20) return many;
  if (mod10 > 1 && mod10 < 5) return few;
  if (mod10 === 1) return one;
  return many;
}

export function resolvePublicAssetUrl(relativePath: string): string {
  const cleanPath = relativePath.replace(/^\/+/, '');
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${cleanPath}`;
}
