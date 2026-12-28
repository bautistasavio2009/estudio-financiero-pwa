import { forwardRef, useEffect, useMemo, useState } from 'react';
import { Calculator, Clock, RotateCcw } from 'lucide-react';
import { DEFAULT_CEDEAR_RATIOS } from '../data/cedearRatios';
import type { Asset } from '../types/market';
import { calculateCedearMetrics } from '../utils/cedearMath';
import {
  formatCurrency,
  formatNumber,
  formatPct,
  formatRatio,
  formatTimestamp,
  parseLocaleNumber,
} from '../utils/format';

interface CedearCalculatorProps {
  selectedTicker: string;
  onSelectTicker: (ticker: string) => void;
  selectionPulse?: number;
  cclValue: number;
  mepValue: number;
  updatedAt: string;
  cedears: Asset[];
  usaLookup: Map<string, Asset>;
  customRatios: Record<string, number>;
  onUpdateRatio: (ticker: string, ratio: number) => void;
  onResetRatios: () => void;
}

type FxMode = 'ccl' | 'mep' | 'manual';

export const CedearCalculator = forwardRef<HTMLElement, CedearCalculatorProps>(
  function CedearCalculator(
    {
      selectedTicker,
      onSelectTicker,
      selectionPulse = 0,
      cclValue,
      mepValue,
      updatedAt,
      cedears,
      usaLookup,
      customRatios,
      onUpdateRatio,
      onResetRatios,
    },
    ref
  ) {
    const [fxMode, setFxMode] = useState<FxMode>('ccl');
    const [manualUsd, setManualUsd] = useState<string>('');
    const [manualFx, setManualFx] = useState<string>(() => formatNumber(cclValue, 2));
    const [ratioDraft, setRatioDraft] = useState<string>('');
    const [isHighlighted, setIsHighlighted] = useState(false);

    // Clear manual overrides when ticker changes (e.g., from quick-load button in table)
    useEffect(() => {
      setManualUsd('');
      setRatioDraft('');
    }, [selectedTicker, selectionPulse]);

    // Brief visual feedback when jumped to from table row
    useEffect(() => {
      if (selectionPulse <= 0) return;
      setIsHighlighted(true);
      const timer = window.setTimeout(() => setIsHighlighted(false), 1200);
      return () => window.clearTimeout(timer);
    }, [selectionPulse]);

    const tickerOptions = useMemo(() => {
      const base = ['AAPL', 'MELI', 'KO', 'SPY', 'QQQ', 'MSFT', 'NVDA', 'AMZN', 'TSLA', 'GOOGL'];
      const available = new Set(cedears.map((c) => c.ticker));
      const list = base.filter((t) => available.has(t)).length > 0
        ? [...base]
        : cedears.slice(0, 12).map((c) => c.ticker);
      if (selectedTicker && !list.includes(selectedTicker)) {
        list.unshift(selectedTicker);
      }
      return list;
    }, [cedears, selectedTicker]);

    const activeCedear = useMemo(
      () => cedears.find((c) => c.ticker.toUpperCase() === selectedTicker.toUpperCase()),
      [cedears, selectedTicker]
    );

    const matchingUsa = useMemo(
      () =>
        usaLookup.get(
          (activeCedear?.underlyingTicker || selectedTicker).toUpperCase()
        ),
      [usaLookup, activeCedear, selectedTicker]
    );

    const parsedRatioDraft = parseLocaleNumber(ratioDraft);
    const effectiveRatio =
      ratioDraft.trim() !== '' && Number.isFinite(parsedRatioDraft) && parsedRatioDraft > 0
        ? parsedRatioDraft
        : customRatios[selectedTicker] ??
          activeCedear?.cedearRatio ??
          DEFAULT_CEDEAR_RATIOS[selectedTicker] ??
          10;

    const parsedManualUsd = parseLocaleNumber(manualUsd);
    const effectiveUsd =
      manualUsd.trim() !== '' && Number.isFinite(parsedManualUsd) && parsedManualUsd > 0
        ? parsedManualUsd
        : matchingUsa?.price ?? 0;

    const parsedManualFx = parseLocaleNumber(manualFx);
    const effectiveFx =
      fxMode === 'ccl'
        ? cclValue
        : fxMode === 'mep'
        ? mepValue
        : Number.isFinite(parsedManualFx) && parsedManualFx > 0
        ? parsedManualFx
        : cclValue;

    const fxLabel =
      fxMode === 'ccl' ? 'Dólar CCL' : fxMode === 'mep' ? 'Dólar MEP' : 'TC manual';

    // Single shared calculation — guarantees top KPI card & visual ratio card always match to the cent
    const calc = useMemo(
      () =>
        calculateCedearMetrics({
          underlyingUsd: effectiveUsd,
          fxRate: effectiveFx,
          ratio: effectiveRatio,
          localPriceArs: activeCedear?.price ?? null,
        }),
      [effectiveUsd, effectiveFx, effectiveRatio, activeCedear?.price]
    );

    const hasUnderlying = calc.underlyingUsd > 0;
    const tileCount = Math.max(1, Math.min(24, Math.round(calc.ratio)));
    const isTruncated = calc.ratio > 24;

    const handleSelectTicker = (ticker: string) => {
      onSelectTicker(ticker);
      setManualUsd('');
      setRatioDraft('');
    };

    const handleSwitchFx = (mode: FxMode) => {
      setFxMode(mode);
      if (mode === 'manual' && (!manualFx.trim() || !Number.isFinite(parseLocaleNumber(manualFx)))) {
        setManualFx(formatNumber(cclValue, 2));
      }
    };

    const handleSaveRatio = () => {
      const parsed = parseLocaleNumber(ratioDraft);
      if (Number.isFinite(parsed) && parsed > 0) {
        onUpdateRatio(selectedTicker, parsed);
        setRatioDraft('');
      }
    };

    return (
      <section
        ref={ref}
        id="cedear-calculator"
        className={`panel ${isHighlighted ? 'panel-highlight' : ''}`}
        aria-label="Calculadora orientativa de CEDEARs"
        style={{ scrollMarginTop: 92 }}
      >
        <div className="panel-header">
          <div>
            <h3
              className="panel-title"
              style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}
            >
              <Calculator size={17} style={{ color: 'var(--accent)' }} />
              Calculadora orientativa en ARS (CEDEAR)
              <span className="badge badge-sample" style={{ fontWeight: 500 }}>
                <Clock size={11} />
                Datos de referencia · {formatTimestamp(updatedAt)}
              </span>
            </h3>
            <p className="panel-subtitle">
              Alterná entre CCL, MEP o un tipo de cambio manual para ver el precio teórico y el impacto visual del ratio. Valores orientativos con posible demora.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              onResetRatios();
              setRatioDraft('');
            }}
            title="Restablecer todos los ratios a los valores por defecto"
          >
            <RotateCcw size={13} />
            Restablecer ratios
          </button>
        </div>

        <div className="panel-body">
          {/* Quick FX selector */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 8,
              marginBottom: 14,
            }}
          >
            <span className="field-label" style={{ marginRight: 4 }}>Tipo de cambio:</span>
            <div className="filter-pills" role="group" aria-label="Selector rápido de tipo de cambio">
              <button
                id="btn-fx-ccl"
                type="button"
                className={`pill-btn ${fxMode === 'ccl' ? 'active' : ''}`}
                onClick={() => handleSwitchFx('ccl')}
              >
                CCL ({formatCurrency(cclValue, 'ARS', 2)})
              </button>
              <button
                id="btn-fx-mep"
                type="button"
                className={`pill-btn ${fxMode === 'mep' ? 'active' : ''}`}
                onClick={() => handleSwitchFx('mep')}
              >
                MEP ({formatCurrency(mepValue, 'ARS', 2)})
              </button>
              <button
                id="btn-fx-manual"
                type="button"
                className={`pill-btn ${fxMode === 'manual' ? 'active' : ''}`}
                onClick={() => handleSwitchFx('manual')}
              >
                Manual
              </button>
            </div>
          </div>

          <div className="calc-grid">
            <div className="field-group">
              <label className="field-label" htmlFor="calc-ticker">Ticker CEDEAR</label>
              <select
                id="calc-ticker"
                className="select mono"
                value={selectedTicker}
                onChange={(e) => handleSelectTicker(e.target.value)}
              >
                {tickerOptions.map((t) => {
                  const optRatio =
                    customRatios[t] ??
                    (t === selectedTicker ? activeCedear?.cedearRatio : undefined) ??
                    DEFAULT_CEDEAR_RATIOS[t];
                  return (
                    <option key={t} value={t}>
                      {t} ({optRatio ? `${formatRatio(optRatio)}:1` : 's/ratio'})
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="calc-usd">Subyacente en USD</label>
              <input
                id="calc-usd"
                type="text"
                inputMode="decimal"
                className="input mono"
                placeholder={
                  matchingUsa ? formatNumber(matchingUsa.price, 2) : 'Ingresá valor en USD'
                }
                value={manualUsd}
                onChange={(e) => setManualUsd(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="calc-fx">{fxLabel} (ARS)</label>
              <input
                id="calc-fx"
                type="text"
                inputMode="decimal"
                className="input mono"
                disabled={fxMode !== 'manual'}
                value={fxMode === 'manual' ? manualFx : formatNumber(effectiveFx, 2)}
                onChange={(e) => {
                  setFxMode('manual');
                  setManualFx(e.target.value);
                }}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="calc-ratio">Ratio (X:1)</label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  id="calc-ratio"
                  type="text"
                  inputMode="decimal"
                  className="input mono"
                  placeholder={formatRatio(calc.ratio)}
                  value={ratioDraft}
                  onChange={(e) => setRatioDraft(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSaveRatio}
                  disabled={!ratioDraft.trim() || !Number.isFinite(parsedRatioDraft) || parsedRatioDraft <= 0}
                >
                  Guardar
                </button>
              </div>
            </div>
          </div>

          <div className="calc-result-box">
            <div>
              <div className="metric-kpi-label">1 CEDEAR teórico (ARS)</div>
              <div id="calc-top-ars" className="metric-kpi-value">
                {hasUnderlying ? formatCurrency(calc.cedearArs, 'ARS') : '—'}
              </div>
              <div className="metric-kpi-sub">
                Ratio {formatRatio(calc.ratio)}:1 · {fxLabel}: {formatCurrency(calc.fxRate, 'ARS', 2)}
              </div>
            </div>

            <div>
              <div className="metric-kpi-label">Precio referencia local ({selectedTicker})</div>
              <div className="metric-kpi-value">
                {activeCedear ? formatCurrency(activeCedear.price, 'ARS') : '—'}
              </div>
              <div className="metric-kpi-sub">
                {calc.diffPct !== null ? (
                  <span className={calc.diffPct >= 0 ? 'delta-pos' : 'delta-neg'}>
                    Diferencia vs. teórico: {formatPct(calc.diffPct, 2, true)}
                  </span>
                ) : hasUnderlying ? (
                  'Sin cotización local cargada'
                ) : (
                  'Ingresá el precio del subyacente en USD'
                )}
              </div>
            </div>

            <div>
              <div className="metric-kpi-label">TC implícito estimado</div>
              <div className="metric-kpi-value">
                {calc.impliedFx !== null ? formatCurrency(calc.impliedFx, 'ARS', 2) : '—'}
              </div>
              <div className="metric-kpi-sub">
                Orientativo (varía por spread y liquidez).
              </div>
            </div>
          </div>

          {/* Visual Ratio Impact */}
          <div className="ratio-visual-box" aria-label="Impacto visual del ratio de conversión">
            <div className="ratio-visual-head">
              <span style={{ fontWeight: 600, fontSize: 12.5 }}>
                Impacto visual del ratio <span className="mono">{formatRatio(calc.ratio)}:1</span> en {selectedTicker}
              </span>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                1 CEDEAR ={' '}
                <strong className="mono">
                  {formatPct(calc.fractionPct, calc.fractionPct < 1 ? 2 : 1, false)}
                </strong>{' '}
                de 1 acción entera
              </span>
            </div>

            <div className="ratio-tiles-wrap">
              {Array.from({ length: tileCount }).map((_, idx) => (
                <div
                  key={idx}
                  className={`ratio-tile ${idx === 0 ? 'highlight' : ''}`}
                  title={
                    idx === 0
                      ? '1 CEDEAR seleccionado'
                      : 'Parte restante para completar 1 acción entera'
                  }
                />
              ))}
              {isTruncated && (
                <span
                  className="mono"
                  style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 4 }}
                >
                  … ({formatRatio(calc.ratio)} partes iguales)
                </span>
              )}
            </div>

            <div className="ratio-compare-row">
              <div className="ratio-compare-card">
                <span className="stat-label">1 acción entera ({selectedTicker} afuera)</span>
                <strong className="mono" style={{ fontSize: 14 }}>
                  {hasUnderlying
                    ? `${formatCurrency(calc.underlyingUsd, 'USD')} ≈ ${formatCurrency(calc.wholeShareArs, 'ARS')}`
                    : '—'}
                </strong>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  Equivale a juntar <strong className="mono">{formatRatio(calc.ratio)}</strong> CEDEARs locales.
                </span>
              </div>
              <div className="ratio-compare-card highlight">
                <span className="stat-label">1 CEDEAR local (fracción 1/{formatRatio(calc.ratio)})</span>
                <strong
                  id="calc-bottom-ars"
                  className="mono"
                  style={{ fontSize: 14, color: 'var(--accent-hover)' }}
                >
                  {hasUnderlying
                    ? `${formatCurrency(calc.cedearArs, 'ARS')} ≈ ${formatCurrency(calc.cedearUsd, 'USD')}`
                    : '—'}
                </strong>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  Fracción más accesible en pesos; el ratio no encarece ni abarata la empresa.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }
);
