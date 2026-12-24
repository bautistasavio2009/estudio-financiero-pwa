import type { IndicatorValue } from '../types/market';

interface RiesgoPaisResponse {
  valor: number;
  fecha: string;
}

export interface InflationPoint {
  fecha: string;
  valor: number;
}

async function fetchWithTimeout(url: string, ms = 8000): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { signal: controller.signal, cache: 'no-store' });
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchRiesgoPais(): Promise<IndicatorValue> {
  const res = await fetchWithTimeout(
    'https://api.argentinadatos.com/v1/finanzas/indices/riesgo-pais/ultimo'
  );
  if (!res.ok) {
    throw new Error(`ArgentinaDatos Riesgo País HTTP ${res.status}`);
  }
  const data = (await res.json()) as RiesgoPaisResponse;
  return {
    id: 'riesgoPais',
    label: 'Riesgo País',
    value: Number(data.valor),
    unit: 'pts',
    updatedAt: data.fecha,
    source: 'API gratuita (en vivo)',
    note: 'Fuente: ArgentinaDatos.com (último cierre informado).',
  };
}

export async function fetchInflationHistory(): Promise<InflationPoint[]> {
  const res = await fetchWithTimeout(
    'https://api.argentinadatos.com/v1/finanzas/indices/inflacion'
  );
  if (!res.ok) {
    throw new Error(`ArgentinaDatos Inflación HTTP ${res.status}`);
  }
  const data = (await res.json()) as InflationPoint[];
  return Array.isArray(data) ? data.slice(-12) : [];
}
