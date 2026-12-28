const AR_LOCALE = 'es-AR';

export function formatCurrency(
  value: number,
  currency: 'USD' | 'ARS' = 'USD',
  decimals = 2
): string {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat(AR_LOCALE, {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat(AR_LOCALE, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatRatio(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value) || value <= 0) return '—';
  const isInt = Math.abs(value - Math.round(value)) < 1e-9;
  return new Intl.NumberFormat(AR_LOCALE, {
    minimumFractionDigits: 0,
    maximumFractionDigits: isInt ? 0 : 2,
  }).format(value);
}

export function formatPct(
  value: number | null | undefined,
  decimals = 2,
  showSign = true
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  const rounded = Number(value.toFixed(decimals));
  const sign = showSign && rounded > 0 ? '+' : '';
  const formatted = new Intl.NumberFormat(AR_LOCALE, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Object.is(rounded, -0) ? 0 : rounded);
  return `${sign}${formatted}%`;
}

export function formatVolume(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value) || value <= 0) return '—';
  if (value >= 1e9) return `${formatNumber(value / 1e9, 2)}B`;
  if (value >= 1e6) return `${formatNumber(value / 1e6, 2)}M`;
  if (value >= 1e3) return `${formatNumber(value / 1e3, 1)}K`;
  return formatNumber(Math.round(value), 0);
}

export function formatMarketCap(raw: number | null | undefined): string | null {
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) return null;
  if (raw >= 1e12) return `US$ ${formatNumber(raw / 1e12, 2)}T`;
  if (raw >= 1e9) return `US$ ${formatNumber(raw / 1e9, 1)}B`;
  if (raw >= 1e6) return `US$ ${formatNumber(raw / 1e6, 0)}M`;
  return `US$ ${formatNumber(raw, 0)}`;
}

/**
 * Formats pre-built metric strings (e.g. "$3.52T", "24.8%", "1.52x", "$7.40 (ref.)")
 * into Argentine decimal notation (comma as decimal separator).
 */
export function formatDecimalText(text?: string | null): string {
  if (!text) return '—';
  return text.replace(/(\d)\.(\d)/g, '$1,$2');
}

/**
 * Parses numbers entered with either es-AR notation ("1.757,50", "343,33")
 * or standard dot decimal notation ("343.33", "1757.5").
 */
export function parseLocaleNumber(raw: string): number {
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned) return Number.NaN;
  if (cleaned.includes(',') && cleaned.includes('.')) {
    if (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
      return Number(cleaned.replace(/\./g, '').replace(',', '.'));
    }
    return Number(cleaned.replace(/,/g, ''));
  }
  if (cleaned.includes(',')) {
    return Number(cleaned.replace(',', '.'));
  }
  return Number(cleaned);
}

export function formatTimestamp(iso: string): string {
  if (!iso) return '—';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat(AR_LOCALE, {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(parsed);
}

export function formatTimeOnly(iso: string): string {
  if (!iso) return '—';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  return new Intl.DateTimeFormat(AR_LOCALE, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(parsed);
}
