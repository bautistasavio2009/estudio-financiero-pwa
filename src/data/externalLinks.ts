import type { ExternalLinkConfig } from '../types/market';

export const DEFAULT_EXTERNAL_LINKS: ExternalLinkConfig[] = [
  {
    id: 'tradingview',
    label: 'TradingView',
    category: 'graficos',
    urlTemplate: 'https://es.tradingview.com/chart/?symbol={ticker}',
    description: 'Gráficos de precios, tendencias, medias móviles, soportes y volumen.',
    isDefault: true,
  },
  {
    id: 'google-finance',
    label: 'Google Finance',
    category: 'graficos',
    urlTemplate: 'https://www.google.com/finance/?hl=es-AR&q={ticker}',
    description: 'Cotizaciones, noticias financieras y comparaciones rápidas.',
    isDefault: true,
  },
  {
    id: 'yahoo-finance',
    label: 'Yahoo! Finance',
    category: 'fundamentales',
    urlTemplate: 'https://finance.yahoo.com/quote/{ticker}/',
    description: 'Balances, ingresos, deuda, flujo de caja, ratios y estimaciones.',
    isDefault: true,
  },
  {
    id: 'bymaeduca',
    label: 'BYMAEDUCA',
    category: 'educativo',
    urlTemplate: 'https://www.bymaeduca.com.ar/',
    description: 'Cursos y guías educativas oficiales sobre ETFs, CEDEARs y mercado local.',
    isDefault: true,
  },
  {
    id: 'micede',
    label: 'Mi Cede App',
    category: 'seguimiento',
    urlTemplate: 'https://micede.app/',
    description: 'Rastreador de CEDEARs, ratios y cotizaciones locales.',
    isDefault: true,
  },
  {
    id: 'getquin',
    label: 'getquin',
    category: 'seguimiento',
    urlTemplate: 'https://www.getquin.com/es/rastreador-de-carteras/',
    description: 'Seguimiento de cartera, dividendos y composición de fondos.',
    isDefault: true,
  },
  {
    id: 'investing',
    label: 'Investing.com',
    category: 'graficos',
    urlTemplate: 'https://es.investing.com/search/?q={ticker}',
    description: 'Cotizaciones globales, noticias y calendario económico.',
    isDefault: true,
  },
  {
    id: 'renta-variable',
    label: 'Renta Variable',
    category: 'educativo',
    urlTemplate: 'https://rentavariable.corazonfinanciero.com/inicio',
    description: 'Comparativas, indicadores y herramientas educativas de análisis.',
    isDefault: true,
  },
];

export function resolveExternalUrl(template: string, ticker: string): string {
  const clean = encodeURIComponent(ticker.trim().toUpperCase());
  if (!clean) {
    return template.replace(/\{ticker\}/g, '');
  }
  return template.replace(/\{ticker\}/g, clean);
}
