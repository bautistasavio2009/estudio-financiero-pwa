import type { AssetFundamentals } from '../types/market';
import { formatCurrency, formatNumber, formatPct } from '../utils/format';

export interface FmpQuoteSummary {
  price?: number;
  changesPercentage?: number;
  pe?: number | null;
  marketCap?: number | null;
  fundamentals: Partial<AssetFundamentals>;
}

export async function fetchFmpFundamentals(
  ticker: string,
  apiKey: string
): Promise<FmpQuoteSummary | null> {
  const cleanKey = apiKey.trim();
  const cleanTicker = encodeURIComponent(ticker.trim().toUpperCase());
  if (!cleanKey || !cleanTicker) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const [quoteRes, ratiosRes] = await Promise.all([
      fetch(`https://financialmodelingprep.com/api/v3/quote/${cleanTicker}?apikey=${encodeURIComponent(cleanKey)}`, {
        signal: controller.signal,
      }),
      fetch(`https://financialmodelingprep.com/api/v3/ratios-ttm/${cleanTicker}?apikey=${encodeURIComponent(cleanKey)}`, {
        signal: controller.signal,
      }),
    ]);

    if (!quoteRes.ok) {
      throw new Error(`FMP HTTP ${quoteRes.status}`);
    }

    const quoteArr = (await quoteRes.json()) as Array<Record<string, number | string | null>>;
    const quote = Array.isArray(quoteArr) ? quoteArr[0] : undefined;
    const ratiosArr = ratiosRes.ok
      ? ((await ratiosRes.json()) as Array<Record<string, number | null>>)
      : [];
    const ratios = Array.isArray(ratiosArr) ? ratiosArr[0] : undefined;

    if (!quote) return null;

    const netMargin = ratios?.netProfitMarginTTM;
    const roe = ratios?.returnOnEquityTTM;
    const debtEq = ratios?.debtEquityRatioTTM;
    const divY = ratios?.dividendYielTTM;
    const pe = typeof quote.pe === 'number' ? Number(quote.pe.toFixed(1)) : null;
    const epsVal = typeof quote.eps === 'number' ? formatCurrency(quote.eps, 'USD') : undefined;

    return {
      price: typeof quote.price === 'number' ? quote.price : undefined,
      changesPercentage:
        typeof quote.changesPercentage === 'number' ? Number(quote.changesPercentage.toFixed(2)) : undefined,
      pe,
      marketCap: typeof quote.marketCap === 'number' ? quote.marketCap : null,
      fundamentals: {
        per: pe,
        eps: epsVal,
        netMargin: typeof netMargin === 'number' ? formatPct(netMargin * 100, 1, false) : undefined,
        roe: typeof roe === 'number' ? formatPct(roe * 100, 1, false) : undefined,
        debtToEquity: typeof debtEq === 'number' ? `${formatNumber(debtEq, 2)}x` : undefined,
        dividendYield: typeof divY === 'number' ? formatPct(divY * 100, 2, false) : undefined,
      },
    };
  } finally {
    clearTimeout(timeout);
  }
}
