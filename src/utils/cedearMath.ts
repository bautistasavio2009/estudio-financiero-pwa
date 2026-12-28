export interface CedearCalculation {
  underlyingUsd: number;
  fxRate: number;
  ratio: number;
  wholeShareArs: number;
  cedearArs: number;
  cedearUsd: number;
  fractionPct: number;
  diffPct: number | null;
  impliedFx: number | null;
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Single source of truth for all CEDEAR ARS/USD calculations across the app
 * (calculator top KPI card, visual ratio equivalence card, and AssetTable column).
 */
export function calculateCedearMetrics(params: {
  underlyingUsd: number;
  fxRate: number;
  ratio: number;
  localPriceArs?: number | null;
}): CedearCalculation {
  const underlyingUsd =
    Number.isFinite(params.underlyingUsd) && params.underlyingUsd > 0
      ? params.underlyingUsd
      : 0;
  const fxRate =
    Number.isFinite(params.fxRate) && params.fxRate > 0 ? params.fxRate : 0;
  const ratio =
    Number.isFinite(params.ratio) && params.ratio > 0 ? params.ratio : 1;

  const wholeShareArs = round2(underlyingUsd * fxRate);
  const cedearArs = round2((underlyingUsd * fxRate) / ratio);
  const cedearUsd = round2(underlyingUsd / ratio);
  const fractionPct = (1 / ratio) * 100;

  const localPrice = params.localPriceArs;
  const hasLocal =
    typeof localPrice === 'number' && Number.isFinite(localPrice) && localPrice > 0;
  const diffPct =
    hasLocal && cedearArs > 0 ? ((localPrice - cedearArs) / cedearArs) * 100 : null;
  const impliedFx =
    hasLocal && underlyingUsd > 0 ? (localPrice * ratio) / underlyingUsd : null;

  return {
    underlyingUsd,
    fxRate,
    ratio,
    wholeShareArs,
    cedearArs,
    cedearUsd,
    fractionPct,
    diffPct,
    impliedFx,
  };
}
