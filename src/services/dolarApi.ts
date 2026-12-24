import type { IndicatorValue } from '../types/market';

interface DolarApiItem {
  moneda: string;
  casa: string;
  nombre: string;
  compra: number;
  venta: number;
  fechaActualizacion: string;
}

export async function fetchDolarIndicators(): Promise<Partial<Record<'mep' | 'ccl' | 'oficial' | 'blue', IndicatorValue>>> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch('https://dolarapi.com/v1/dolares', {
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!res.ok) {
      throw new Error(`DolarApi HTTP ${res.status}`);
    }
    const items = (await res.json()) as DolarApiItem[];
    const result: Partial<Record<'mep' | 'ccl' | 'oficial' | 'blue', IndicatorValue>> = {};

    for (const item of items) {
      if (item.casa === 'bolsa') {
        result.mep = {
          id: 'mep',
          label: 'Dólar MEP',
          buy: item.compra,
          value: item.venta,
          unit: 'ARS',
          updatedAt: item.fechaActualizacion,
          source: 'API gratuita (en vivo)',
          note: 'Fuente: DolarApi.com (referencia bolsa).',
        };
      } else if (item.casa === 'contadoconliqui') {
        result.ccl = {
          id: 'ccl',
          label: 'Dólar CCL',
          buy: item.compra,
          value: item.venta,
          unit: 'ARS',
          updatedAt: item.fechaActualizacion,
          source: 'API gratuita (en vivo)',
          note: 'Fuente: DolarApi.com (referencia para CEDEARs).',
        };
      } else if (item.casa === 'oficial') {
        result.oficial = {
          id: 'oficial',
          label: 'Dólar Oficial',
          buy: item.compra,
          value: item.venta,
          unit: 'ARS',
          updatedAt: item.fechaActualizacion,
          source: 'API gratuita (en vivo)',
        };
      } else if (item.casa === 'blue') {
        result.blue = {
          id: 'blue',
          label: 'Dólar Blue',
          buy: item.compra,
          value: item.venta,
          unit: 'ARS',
          updatedAt: item.fechaActualizacion,
          source: 'API gratuita (en vivo)',
        };
      }
    }
    return result;
  } finally {
    clearTimeout(timeout);
  }
}
