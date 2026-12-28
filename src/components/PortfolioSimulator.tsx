import { useMemo, useState } from 'react';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import {
  AlertTriangle,
  Briefcase,
  Clock,
  PieChart as PieIcon,
  Plus,
  Trash2,
} from 'lucide-react';
import type { Asset, SimulatedPosition } from '../types/market';
import { formatCurrency, formatNumber, formatPct, formatTimestamp } from '../utils/format';

interface PortfolioSimulatorProps {
  positions: SimulatedPosition[];
  assets: Asset[];
  watchlist: string[];
  cclValue: number;
  mepValue: number;
  updatedAt: string;
  onSavePositions: (next: SimulatedPosition[]) => void;
  onSelectAsset: (asset: Asset) => void;
}

const CHART_COLORS = [
  '#30b0e8',
  '#36b37e',
  '#f59e0b',
  '#e55c65',
  '#64748b',
  '#22d3ee',
  '#84cc16',
  '#fb923c',
];

const CAT_LABELS: Record<SimulatedPosition['category'], string> = {
  usa: 'Acciones EE. UU.',
  cedears: 'CEDEARs',
  etfs: 'ETFs',
  bonos: 'Bonos Argentinos',
};

function getExposureFactor(category: SimulatedPosition['category'], currency: 'USD' | 'ARS'): string {
  if (category === 'cedears') return 'ARS atado a CCL (CEDEAR)';
  if (category === 'bonos') {
    return currency === 'USD' ? 'Soberano USD (especie D / MEP)' : 'Soberano ARS (atado a MEP/Riesgo País)';
  }
  return 'Dólar directo (USD)';
}

function aggregateWeights(items: Array<{ label: string; value: number }>): Array<{ label: string; value: number; pct: number }> {
  const map = new Map<string, number>();
  let total = 0;
  for (const it of items) {
    if (it.value <= 0) continue;
    total += it.value;
    map.set(it.label, (map.get(it.label) ?? 0) + it.value);
  }
  if (total <= 0) return [];
  return [...map.entries()]
    .map(([label, value]) => ({ label, value, pct: (value / total) * 100 }))
    .sort((a, b) => b.pct - a.pct);
}

export function PortfolioSimulator({
  positions,
  assets,
  watchlist,
  cclValue,
  mepValue,
  updatedAt,
  onSavePositions,
  onSelectAsset,
}: PortfolioSimulatorProps) {
  const [cat, setCat] = useState<SimulatedPosition['category']>('cedears');
  const [tickerInput, setTickerInput] = useState('AAPL');
  const [qtyInput, setQtyInput] = useState('1');
  const [entryPriceInput, setEntryPriceInput] = useState('');
  const [dateInput, setDateInput] = useState(() => new Date().toISOString().slice(0, 10));
  const [notesInput, setNotesInput] = useState('');
  const [divLens, setDivLens] = useState<'portfolio' | 'watchlist'>('portfolio');

  const assetMap = useMemo(() => {
    const map = new Map<string, Asset>();
    for (const a of assets) {
      map.set(`${a.category}:${a.ticker.toUpperCase()}`, a);
    }
    return map;
  }, [assets]);

  const anyTickerMap = useMemo(() => {
    const map = new Map<string, Asset>();
    for (const a of assets) {
      if (!map.has(a.ticker.toUpperCase()) || a.isCurated) {
        map.set(a.ticker.toUpperCase(), a);
      }
    }
    return map;
  }, [assets]);

  const catTickers = useMemo(() => {
    return assets
      .filter((a) => a.category === cat)
      .slice(0, 120)
      .map((a) => a.ticker);
  }, [assets, cat]);

  const selectedRefAsset = assetMap.get(`${cat}:${tickerInput.trim().toUpperCase()}`);

  const toArs = (amount: number, currency: 'USD' | 'ARS', category: SimulatedPosition['category']) => {
    if (currency === 'ARS') return amount;
    return amount * (category === 'bonos' ? mepValue : cclValue);
  };

  const enrichedPositions = useMemo(() => {
    const rows = positions.map((pos) => {
      const ref =
        assetMap.get(`${pos.category}:${pos.ticker.toUpperCase()}`) ||
        anyTickerMap.get(pos.ticker.toUpperCase());
      const currentPrice = ref ? ref.price : pos.entryPrice;
      const currency = ref ? ref.currency : pos.currency;
      const initialArs = toArs(pos.entryPrice * pos.quantity, pos.currency, pos.category);
      const currentArs = toArs(currentPrice * pos.quantity, currency, pos.category);
      const diffArs = currentArs - initialArs;
      const diffPct = initialArs > 0 ? (diffArs / initialArs) * 100 : 0;

      return {
        pos,
        ref,
        currentPrice,
        currency,
        initialArs,
        currentArs,
        diffArs,
        diffPct,
        sector: ref?.sector || 'Sin sector',
        exposure: getExposureFactor(pos.category, currency),
      };
    });

    const totalCurrentArs = rows.reduce((acc, r) => acc + r.currentArs, 0);
    const totalInitialArs = rows.reduce((acc, r) => acc + r.initialArs, 0);
    const withWeight = rows.map((r) => ({
      ...r,
      weightPct: totalCurrentArs > 0 ? (r.currentArs / totalCurrentArs) * 100 : 0,
    }));

    return {
      rows: withWeight,
      totalCurrentArs,
      totalInitialArs,
      totalDiffArs: totalCurrentArs - totalInitialArs,
      totalDiffPct: totalInitialArs > 0 ? ((totalCurrentArs - totalInitialArs) / totalInitialArs) * 100 : 0,
    };
  }, [positions, assetMap, anyTickerMap, cclValue, mepValue]);

  const diversification = useMemo(() => {
    let sourceItems: Array<{
      label: string;
      categoryLabel: string;
      sector: string;
      exposure: string;
      value: number;
    }> = [];

    if (divLens === 'portfolio') {
      sourceItems = enrichedPositions.rows.map((r) => ({
        label: r.pos.ticker,
        categoryLabel: CAT_LABELS[r.pos.category],
        sector: r.sector,
        exposure: r.exposure,
        value: r.currentArs,
      }));
    } else {
      sourceItems = watchlist.map((ticker) => {
        const ref = anyTickerMap.get(ticker.toUpperCase());
        const category = ref?.category ?? 'usa';
        const currency = ref?.currency ?? 'USD';
        return {
          label: ticker,
          categoryLabel: CAT_LABELS[category],
          sector: ref?.sector || 'Sin sector',
          exposure: getExposureFactor(category, currency),
          value: 1, // peso igual para detectar sesgo en seguimiento
        };
      });
    }

    const byCategory = aggregateWeights(sourceItems.map((s) => ({ label: s.categoryLabel, value: s.value })));
    const bySector = aggregateWeights(sourceItems.map((s) => ({ label: s.sector, value: s.value })));
    const byExposure = aggregateWeights(sourceItems.map((s) => ({ label: s.exposure, value: s.value })));
    const byAsset = aggregateWeights(sourceItems.map((s) => ({ label: s.label, value: s.value })));

    const alerts: string[] = [];
    if (byAsset[0] && byAsset[0].pct >= 45 && sourceItems.length > 1) {
      alerts.push(
        `Concentración alta en un solo activo: ${byAsset[0].label} representa ${formatPct(byAsset[0].pct, 0, false)} del total.`
      );
    }
    if (bySector[0] && bySector[0].pct >= 50 && sourceItems.length > 1) {
      alerts.push(
        `Varios activos dependen del mismo sector (${bySector[0].label}: ${formatPct(bySector[0].pct, 0, false)}). Ante un cambio sectorial suelen moverse juntos.`
      );
    }
    if (byExposure[0] && byExposure[0].pct >= 70 && sourceItems.length > 1) {
      alerts.push(
        `Exposición concentrada en un mismo factor cambiario (${byExposure[0].label}: ${formatPct(byExposure[0].pct, 0, false)}). Evaluá si querés estudiar activos con distinta moneda o fuente de riesgo.`
      );
    }

    return { byCategory, bySector, byExposure, alerts, count: sourceItems.length };
  }, [divLens, enrichedPositions.rows, watchlist, anyTickerMap]);

  const handleAddPosition = () => {
    const ticker = tickerInput.trim().toUpperCase();
    const qty = Number(qtyInput);
    const entryPrice =
      entryPriceInput.trim() !== ''
        ? Number(entryPriceInput)
        : selectedRefAsset?.price ?? 0;
    if (!ticker || !Number.isFinite(qty) || qty <= 0 || !Number.isFinite(entryPrice) || entryPrice <= 0) {
      return;
    }

    const currency: 'USD' | 'ARS' =
      selectedRefAsset?.currency ?? (cat === 'usa' || cat === 'etfs' ? 'USD' : 'ARS');

    const newPos: SimulatedPosition = {
      id: `pos-${Date.now()}`,
      category: cat,
      ticker,
      name: selectedRefAsset?.name ?? ticker,
      quantity: qty,
      entryPrice,
      currency,
      date: dateInput || new Date().toISOString().slice(0, 10),
      notes: notesInput.trim() || undefined,
    };
    onSavePositions([newPos, ...positions]);
    setQtyInput('1');
    setEntryPriceInput('');
    setNotesInput('');
  };

  const handleDelete = (id: string) => {
    onSavePositions(positions.filter((p) => p.id !== id));
  };

  const totalUsdEst = cclValue > 0 ? enrichedPositions.totalCurrentArs / cclValue : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* ==================== CARTERA SIMULADA (PAPER TRADING) ==================== */}
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Briefcase size={18} style={{ color: 'var(--accent)' }} />
              Cartera simulada (paper trading educativo)
              <span className="badge badge-sample">
                <Clock size={11} />
                Datos de ref. · {formatTimestamp(updatedAt)}
              </span>
            </h2>
            <p className="panel-subtitle">
              Cargá posiciones ficticias para observar pesos y rendimiento teórico sin arriesgar dinero real. Los montos en USD se convierten al CCL ({formatCurrency(cclValue, 'ARS')}) o MEP ({formatCurrency(mepValue, 'ARS')}) solo para comparar.
            </p>
          </div>
          <span className="badge badge-json">Sin dinero real</span>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="fundamentals-grid">
            <div className="stat-card">
              <div className="stat-label">Capital inicial simulado</div>
              <div className="stat-val" style={{ fontSize: 17 }}>
                {formatCurrency(enrichedPositions.totalInitialArs, 'ARS')}
              </div>
              <div className="metric-kpi-sub">
                ≈ {formatCurrency(cclValue > 0 ? enrichedPositions.totalInitialArs / cclValue : 0, 'USD')}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Valor actual de referencia</div>
              <div className="stat-val" style={{ fontSize: 17 }}>
                {formatCurrency(enrichedPositions.totalCurrentArs, 'ARS')}
              </div>
              <div className="metric-kpi-sub">≈ {formatCurrency(totalUsdEst, 'USD')}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Resultado simulado</div>
              <div
                className={`stat-val ${
                  enrichedPositions.totalDiffArs >= 0 ? 'delta-pos' : 'delta-neg'
                }`}
                style={{ fontSize: 17 }}
              >
                {enrichedPositions.totalDiffArs >= 0 ? '+' : ''}
                {formatCurrency(enrichedPositions.totalDiffArs, 'ARS')}
              </div>
              <div
                className={`metric-kpi-sub mono ${
                  enrichedPositions.totalDiffPct >= 0 ? 'delta-pos' : 'delta-neg'
                }`}
              >
                {formatPct(enrichedPositions.totalDiffPct)}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Posiciones ficticias</div>
              <div className="stat-val" style={{ fontSize: 17 }}>{positions.length}</div>
              <div className="metric-kpi-sub">Guardadas en este dispositivo</div>
            </div>
          </div>

          {/* Add position form */}
          <div className="ai-box">
            <div className="calc-grid">
              <div className="field-group">
                <label className="field-label" htmlFor="pt-cat">Categoría</label>
                <select
                  id="pt-cat"
                  className="select"
                  value={cat}
                  onChange={(e) => {
                    setCat(e.target.value as SimulatedPosition['category']);
                    setEntryPriceInput('');
                  }}
                >
                  <option value="cedears">CEDEARs (ARS)</option>
                  <option value="usa">Acciones EE. UU. (USD)</option>
                  <option value="etfs">ETFs (USD)</option>
                  <option value="bonos">Bonos Argentinos</option>
                </select>
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="pt-ticker">Ticker</label>
                <input
                  id="pt-ticker"
                  list="pt-ticker-list"
                  className="input mono"
                  value={tickerInput}
                  onChange={(e) => setTickerInput(e.target.value.toUpperCase())}
                  placeholder="Ej. AAPL, SPY, AL30"
                />
                <datalist id="pt-ticker-list">
                  {catTickers.map((t) => (
                    <option key={t} value={t} />
                  ))}
                </datalist>
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="pt-qty">Cantidad ficticia</label>
                <input
                  id="pt-qty"
                  type="number"
                  min="0.01"
                  step="any"
                  className="input mono"
                  value={qtyInput}
                  onChange={(e) => setQtyInput(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="pt-price">
                  Precio ref. entrada ({selectedRefAsset?.currency ?? (cat === 'usa' || cat === 'etfs' ? 'USD' : 'ARS')})
                </label>
                <input
                  id="pt-price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  className="input mono"
                  placeholder={selectedRefAsset ? String(selectedRefAsset.price) : 'Ingresá precio'}
                  value={entryPriceInput}
                  onChange={(e) => setEntryPriceInput(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="pt-date">Fecha</label>
                <input
                  id="pt-date"
                  type="date"
                  className="input mono"
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                />
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <input
                className="input"
                style={{ flex: 1, minWidth: 220 }}
                placeholder="Nota breve (ej. qué hipótesis estás simulando)"
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
              />
              <button
                id="btn-add-position"
                type="button"
                className="btn btn-primary"
                onClick={handleAddPosition}
              >
                <Plus size={14} /> Agregar posición ficticia
              </button>
            </div>
          </div>

          <div className="table-wrap" style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)' }}>
            {enrichedPositions.rows.length === 0 ? (
              <div className="empty-state">
                Todavía no cargaste posiciones ficticias. Agregá una arriba para ver pesos y rendimiento simulado.
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Activo</th>
                    <th className="num">Cant.</th>
                    <th className="num">Entrada</th>
                    <th className="num">Actual ref.</th>
                    <th className="num">Valor (ARS)</th>
                    <th className="num">Peso %</th>
                    <th className="num">Simulado</th>
                    <th className="num">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {enrichedPositions.rows.map((r) => (
                    <tr
                      key={r.pos.id}
                      onClick={() => {
                        if (r.ref) onSelectAsset(r.ref);
                      }}
                    >
                      <td>
                        <div className="ticker-sym">{r.pos.ticker}</div>
                        <span className="asset-sector">
                          {CAT_LABELS[r.pos.category]} · {r.pos.date}
                        </span>
                      </td>
                      <td className="num mono">{formatNumber(r.pos.quantity, r.pos.quantity % 1 === 0 ? 0 : 2)}</td>
                      <td className="num mono">{formatCurrency(r.pos.entryPrice, r.pos.currency)}</td>
                      <td className="num mono">{formatCurrency(r.currentPrice, r.currency)}</td>
                      <td className="num mono">{formatCurrency(r.currentArs, 'ARS')}</td>
                      <td className="num mono">
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3 }}>
                          <span>{formatPct(r.weightPct, 1, false)}</span>
                          <div className="composition-bar-bg" style={{ width: 64, height: 5 }}>
                            <div
                              className="composition-bar-fill"
                              style={{ width: `${Math.min(100, r.weightPct)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className={`num mono ${r.diffPct >= 0 ? 'delta-pos' : 'delta-neg'}`}>
                        {formatPct(r.diffPct)}
                      </td>
                      <td className="num">
                        <button
                          type="button"
                          className="btn btn-icon btn-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(r.pos.id);
                          }}
                          aria-label={`Eliminar ${r.pos.ticker}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </section>

      {/* ==================== DIVERSIFICACIÓN Y CORRELACIÓN ==================== */}
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <PieIcon size={18} style={{ color: 'var(--accent)' }} />
              Vista de diversificación y correlación
            </h2>
            <p className="panel-subtitle">
              Analizá distribución por categoría, sector y moneda/factor para detectar si varios activos dependen del mismo movimiento.
            </p>
          </div>
          <div className="filter-pills">
            <button
              type="button"
              className={`pill-btn ${divLens === 'portfolio' ? 'active' : ''}`}
              onClick={() => setDivLens('portfolio')}
            >
              Cartera simulada
            </button>
            <button
              type="button"
              className={`pill-btn ${divLens === 'watchlist' ? 'active' : ''}`}
              onClick={() => setDivLens('watchlist')}
            >
              Seguimiento ★ ({watchlist.length})
            </button>
          </div>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {diversification.alerts.length > 0 && (
            <div className="warning-banner" style={{ marginBottom: 0 }}>
              <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Observación educativa de concentración:</strong>
                {diversification.alerts.map((msg, i) => (
                  <div key={i} style={{ marginTop: 2 }}>• {msg}</div>
                ))}
              </div>
            </div>
          )}

          {diversification.count === 0 ? (
            <div className="empty-state">
              {divLens === 'portfolio'
                ? 'Agregá al menos una posición ficticia arriba para ver el análisis de diversificación.'
                : 'Marcá activos con estrella (★) para analizar la diversificación de tu seguimiento.'}
            </div>
          ) : (
            <div className="div-grid-3">
              {[
                { title: 'Por categoría', data: diversification.byCategory },
                { title: 'Por sector', data: diversification.bySector },
                { title: 'Por moneda / factor', data: diversification.byExposure },
              ].map((block) => (
                <div key={block.title} className="macro-card">
                  <div className="section-title" style={{ marginBottom: 4 }}>{block.title}</div>
                  <div style={{ width: '100%', height: 170 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={block.data}
                          dataKey="pct"
                          nameKey="label"
                          cx="50%"
                          cy="50%"
                          innerRadius={44}
                          outerRadius={68}
                          paddingAngle={2}
                          isAnimationActive={false}
                        >
                          {block.data.map((entry, idx) => (
                            <Cell
                              key={entry.label}
                              fill={CHART_COLORS[idx % CHART_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            background: '#111827',
                            border: '1px solid #334155',
                            borderRadius: 8,
                            fontSize: 12,
                          }}
                          formatter={(val) => [formatPct(Number(val ?? 0), 1, false), 'Participación']}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="composition-list">
                    {block.data.map((entry, idx) => (
                      <div key={entry.label} className="composition-row">
                        <div className="composition-label-row" style={{ fontSize: 12 }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <span
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: 99,
                                background: CHART_COLORS[idx % CHART_COLORS.length],
                                flexShrink: 0,
                              }}
                            />
                            {entry.label}
                          </span>
                          <span className="mono">{formatPct(entry.pct, 1, false)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
