import { useMemo, useState } from 'react';
import { Calculator, Clock, RotateCcw } from 'lucide-react';
import { DEFAULT_CEDEAR_RATIOS } from '../data/cedearRatios';
import type { Asset } from '../types/market';
import { formatCurrency, formatNumber, formatTimestamp } from '../utils/format';

interface CedearCalculatorProps {
  cclValue: number;
  mepValue: number;
  updatedAt: string;
  cedears: Asset[];
  usaAssets: Asset[];
  customRatios: Record<string, number>;
  onUpdateRatio: (ticker: string, ratio: number) => void;
  onResetRatios: () => void;
}

type FxMode = 'ccl' | 'mep' | 'manual';

export function CedearCalculator({
  cclValue,
  mepValue,
  updatedAt,
  cedears,
  usaAssets,
  customRatios,
  onUpdateRatio,
  onResetRatios,
}: CedearCalculatorProps) {
  const [selectedTicker, setSelectedTicker] = useState('AAPL');
  const [fxMode, setFxMode] = useState<FxMode>('ccl');
  const [manualUsd, setManualUsd] = useState<string>('');
  const [manualFx, setManualFx] = useState<string>(String(cclValue));
  const [ratioDraft, setRatioDraft] = useState<string>('');

  const quickTickers = useMemo(() => {
    const base = ['AAPL', 'MELI', 'KO', 'SPY', 'QQQ', 'MSFT', 'NVDA', 'AMZN', 'TSLA', 'GOOGL'];
    const available = new Set(cedears.map((c) => c.ticker));
    return base.filter((t) => available.has(t)).length > 0
      ? base
      : cedears.slice(0, 12).map((c) => c.ticker);
  }, [cedears]);

  const activeCedear = cedears.find((c) => c.ticker === selectedTicker);
  const matchingUsa = usaAssets.find(
    (u) => u.ticker === (activeCedear?.underlyingTicker || selectedTicker)
  );

  const effectiveRatio =
    ratioDraft !== '' && Number(ratioDraft) > 0
      ? Number(ratioDraft)
      : customRatios[selectedTicker] ??
        activeCedear?.cedearRatio ??
        DEFAULT_CEDEAR_RATIOS[selectedTicker] ??
        10;

  const effectiveUsd =
    manualUsd !== '' && Number(manualUsd) > 0 ? Number(manualUsd) : matchingUsa?.price ?? 100;

  const effectiveFx =
    fxMode === 'ccl'
      ? cclValue
      : fxMode === 'mep'
      ? mepValue
      : Number(manualFx) > 0
      ? Number(manualFx)
      : cclValue;

  const fxLabel = fxMode === 'ccl' ? 'Dólar CCL' : fxMode === 'mep' ? 'Dólar MEP' : 'TC manual';

  const wholeShareArs = effectiveUsd * effectiveFx;
  const estimatedArs = wholeShareArs / Math.max(effectiveRatio, 0.0001);
  const fractionPct = (1 / Math.max(effectiveRatio, 0.0001)) * 100;
  const impliedFx =
    activeCedear && effectiveUsd > 0
      ? (activeCedear.price * effectiveRatio) / effectiveUsd
      : null;
  const diffPct =
    activeCedear && estimatedArs > 0
      ? ((activeCedear.price - estimatedArs) / estimatedArs) * 100
      : null;

  // Visual ratio blocks (cap discrete tiles to 24 for readability)
  const tileCount = Math.max(1, Math.min(24, Math.round(effectiveRatio)));
  const isTruncated = effectiveRatio > 24;

  const handleSelectTicker = (ticker: string) => {
    setSelectedTicker(ticker);
    setManualUsd('');
    setRatioDraft('');
  };

  const handleSwitchFx = (mode: FxMode) => {
    setFxMode(mode);
    if (mode === 'manual' && (!manualFx || Number(manualFx) <= 0)) {
      setManualFx(String(cclValue));
    }
  };

  const handleSaveRatio = () => {
    const parsed = Number(ratioDraft);
    if (Number.isFinite(parsed) && parsed > 0) {
      onUpdateRatio(selectedTicker, parsed);
      setRatioDraft('');
    }
  };

  return (
    <section className="panel" aria-label="Calculadora orientativa de CEDEARs">
      <div className="panel-header">
        <div>
          <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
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
              CCL (${formatNumber(cclValue, 1)})
            </button>
            <button
              id="btn-fx-mep"
              type="button"
              className={`pill-btn ${fxMode === 'mep' ? 'active' : ''}`}
              onClick={() => handleSwitchFx('mep')}
            >
              MEP (${formatNumber(mepValue, 1)})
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
              {quickTickers.map((t) => (
                <option key={t} value={t}>
                  {t} ({customRatios[t] ?? DEFAULT_CEDEAR_RATIOS[t] ?? '?'}:1)
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="calc-usd">Subyacente en USD</label>
            <input
              id="calc-usd"
              type="number"
              step="0.01"
              className="input mono"
              placeholder={matchingUsa ? String(matchingUsa.price) : '100'}
              value={manualUsd}
              onChange={(e) => setManualUsd(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="calc-fx">{fxLabel} (ARS)</label>
            <input
              id="calc-fx"
              type="number"
              step="0.1"
              className="input mono"
              disabled={fxMode !== 'manual'}
              value={fxMode === 'manual' ? manualFx : String(effectiveFx)}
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
                type="number"
                step="0.1"
                min="0.1"
                className="input mono"
                placeholder={String(effectiveRatio)}
                value={ratioDraft}
                onChange={(e) => setRatioDraft(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSaveRatio}
                disabled={!ratioDraft || Number(ratioDraft) <= 0}
              >
                Guardar
              </button>
            </div>
          </div>
        </div>

        <div className="calc-result-box">
          <div>
            <div className="metric-kpi-label">1 CEDEAR teórico (ARS)</div>
            <div className="metric-kpi-value">{formatCurrency(estimatedArs, 'ARS')}</div>
            <div className="metric-kpi-sub">
              Ratio {effectiveRatio}:1 · {fxLabel}: ${formatNumber(effectiveFx, 1)}
            </div>
          </div>

          <div>
            <div className="metric-kpi-label">Precio referencia local ({selectedTicker})</div>
            <div className="metric-kpi-value">
              {activeCedear ? formatCurrency(activeCedear.price, 'ARS') : '—'}
            </div>
            <div className="metric-kpi-sub">
              {diffPct !== null ? (
                <span className={diffPct >= 0 ? 'delta-pos' : 'delta-neg'}>
                  Diferencia vs teórico: {diffPct >= 0 ? '+' : ''}
                  {diffPct.toFixed(2)}%
                </span>
              ) : (
                'Sin cotización local cargada'
              )}
            </div>
          </div>

          <div>
            <div className="metric-kpi-label">TC implícito estimado</div>
            <div className="metric-kpi-value">
              {impliedFx ? `$${formatNumber(impliedFx, 2)}` : '—'}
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
              Impacto visual del ratio <span className="mono">{effectiveRatio}:1</span> en {selectedTicker}
            </span>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              1 CEDEAR = <strong className="mono">{fractionPct < 1 ? fractionPct.toFixed(2) : fractionPct.toFixed(1)}%</strong> de 1 acción entera
            </span>
          </div>

          <div className="ratio-tiles-wrap">
            {Array.from({ length: tileCount }).map((_, idx) => (
              <div
                key={idx}
                className={`ratio-tile ${idx === 0 ? 'highlight' : ''}`}
                title={idx === 0 ? '1 CEDEAR seleccionado' : 'Parte restante para completar 1 acción entera'}
              />
            ))}
            {isTruncated && (
              <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 4 }}>
                … ({effectiveRatio} partes iguales)
              </span>
            )}
          </div>

          <div className="ratio-compare-row">
            <div className="ratio-compare-card">
              <span className="stat-label">1 acción entera ({selectedTicker} afuera)</span>
              <strong className="mono" style={{ fontSize: 14 }}>
                {formatCurrency(effectiveUsd, 'USD')} ≈ {formatCurrency(wholeShareArs, 'ARS')}
              </strong>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Equivale a juntar <strong className="mono">{effectiveRatio}</strong> CEDEARs locales.
              </span>
            </div>
            <div className="ratio-compare-card highlight">
              <span className="stat-label">1 CEDEAR local (fracción 1/{effectiveRatio})</span>
              <strong className="mono" style={{ fontSize: 14, color: 'var(--accent-hover)' }}>
                {formatCurrency(estimatedArs, 'ARS')} ≈ {formatCurrency(effectiveUsd / Math.max(effectiveRatio, 0.0001), 'USD')}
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
