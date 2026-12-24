import type { HistoryPoint } from '../types/market';

export interface Data912Quote {
  symbol: string;
  q_bid?: number;
  px_bid?: number;
  px_ask?: number;
  q_ask?: number;
  v?: number;
  q_op?: number;
  c: number;
  pct_change?: number;
}

interface Data912HistRow {
  date: string;
  o?: number;
  h?: number;
  l?: number;
  c: number;
  v?: number;
}

async function fetchJson<T>(url: string, ms = 10000): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`Data912 HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchData912Panels(): Promise<{
  cedears: Data912Quote[];
  bonds: Data912Quote[];
  usaStocks: Data912Quote[];
}> {
  const [cedearsRes, bondsRes, usaRes] = await Promise.allSettled([
    fetchJson<Data912Quote[]>('https://data912.com/live/arg_cedears'),
    fetchJson<Data912Quote[]>('https://data912.com/live/arg_bonds'),
    fetchJson<Data912Quote[]>('https://data912.com/live/usa_stocks'),
  ]);

  return {
    cedears: cedearsRes.status === 'fulfilled' && Array.isArray(cedearsRes.value) ? cedearsRes.value : [],
    bonds: bondsRes.status === 'fulfilled' && Array.isArray(bondsRes.value) ? bondsRes.value : [],
    usaStocks: usaRes.status === 'fulfilled' && Array.isArray(usaRes.value) ? usaRes.value : [],
  };
}

export async function fetchData912History(
  type: 'cedears' | 'bonds' | 'stocks',
  ticker: string
): Promise<HistoryPoint[]> {
  const clean = encodeURIComponent(ticker.trim().toUpperCase());
  const rows = await fetchJson<Data912HistRow[]>(
    `https://data912.com/historical/${type}/${clean}`,
    9000
  );
  if (!Array.isArray(rows) || rows.length === 0) return [];
  return rows
    .slice(-180)
    .filter((r) => typeof r.c === 'number' && Number.isFinite(r.c))
    .map((r) => ({
      date: r.date,
      close: r.c,
      open: r.o,
      high: r.h,
      low: r.l,
      volume: r.v,
    }));
}
