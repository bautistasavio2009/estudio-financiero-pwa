import { useMemo, useState } from 'react';
import { Calculator, RotateCcw } from 'lucide-react';
import { DEFAULT_CEDEAR_RATIOS } from '../data/cedearRatios';
import type { Asset } from '../types/market';
import { formatCurrency, formatNumber } from '../utils/format';

interface CedearCalculatorProps {
  cclValue: number;
  cedears: Asset[];
  usaAssets: Asset[];
  customRatios: Record<string, number>;
  onUpdateRatio: (ticker: string, ratio: number) => void;
  onResetRatios: () => void;
}

export function CedearCalculator({
  cclValue,
  cedears,
  usaAssets,
  customRatios,
  onUpdateRatio,
  onResetRatios,
}: CedearCalculatorProps) {
  const [selectedTicker, setSelectedTicker] = useState('AAPL');
  const [manualUsd, setManualUsd] = useState<string>('');
  const [customCcl, setCustomCcl] = useState<string>('');
  const [ratioDraft, setRatioDraft] = useState<string>('');

  const quickTickers = useMemo(() => {
    const base = ['AAPL', 'MELI', 'KO', 'SPY', 'QQQ', 'MSFT', 'NVDA', 'AMZN', 'TSLA', 'GOOGL'];
    const available = new Set(cedears.map((c) => c.ticker));
    return base.filter((t) => available.has(t)).length > 0 ? base : cedears.slice(0, 12).map((c) => c.ticker);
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

  const effectiveCcl =
    customCcl !== '' && Number(customCcl) > 0 ? Number(customCcl) : cclValue;

  const estimatedArs = (effectiveUsd * effectiveCcl) / Math.max(effectiveRatio, 0.0001);
  const impliedCcl =
    activeCedear && effectiveUsd > 0
      ? (activeCedear.price * effectiveRatio) / effectiveUsd
      : null;
  const diffPct =
    activeCedear && estimatedArs > 0
      ? ((activeCedear.price - estimatedArs) / estimatedArs) * 100
      : null;

  const handleSelectTicker = (ticker: string) => {
    setSelectedTicker(ticker);
    setManualUsd('');
    setRatioDraft('');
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
          <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calculator size={17} style={{ color: 'var(--accent)' }} />
            Calculadora orientativa en ARS (según Dólar CCL y ratio)
          </h3>
          <p className="panel-subtitle">
            Fórmula educativa: (Precio USD × Dólar CCL) ÷ Ratio. Podés editar y guardar cualquier ratio localmente.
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
            <label className="field-label" htmlFor="calc-ccl">Dólar CCL (ARS)</label>
            <input
              id="calc-ccl"
              type="number"
              step="0.1"
              className="input mono"
              placeholder={String(cclValue)}
              value={customCcl}
              onChange={(e) => setCustomCcl(e.target.value)}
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
            <div className="metric-kpi-label">Precio teórico estimado (ARS)</div>
            <div className="metric-kpi-value">{formatCurrency(estimatedArs, 'ARS')}</div>
            <div className="metric-kpi-sub">
              Ratio aplicado: {effectiveRatio}:1 · CCL: ${formatNumber(effectiveCcl, 1)}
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
            <div className="metric-kpi-label">Dólar CCL implícito estimado</div>
            <div className="metric-kpi-value">
              {impliedCcl ? `$${formatNumber(impliedCcl, 2)}` : '—'}
            </div>
            <div className="metric-kpi-sub">
              Dato orientativo (puede diferir por spread y liquidez).
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
