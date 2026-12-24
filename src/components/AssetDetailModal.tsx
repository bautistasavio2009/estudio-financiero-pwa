import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  BookOpen,
  Edit3,
  ExternalLink,
  PieChart,
  Save,
  Sparkles,
  X,
} from 'lucide-react';
import { resolveExternalUrl } from '../data/externalLinks';
import { fetchData912History } from '../services/data912Api';
import { getSourceBadgeClass } from '../services/dataProvider';
import { fetchFmpFundamentals } from '../services/fmpApi';
import { analyzeAssetWithGemini } from '../services/geminiApi';
import type {
  AppSettings,
  Asset,
  ExternalLinkConfig,
  HistoryPoint,
  ManualAssetOverride,
} from '../types/market';
import { formatCurrency, formatPct, formatTimestamp, formatVolume } from '../utils/format';

interface AssetDetailModalProps {
  asset: Asset;
  cclValue: number;
  settings: AppSettings;
  externalLinks: ExternalLinkConfig[];
  note: string;
  onSaveNote: (ticker: string, text: string) => void;
  onSaveOverride: (asset: Asset, override: ManualAssetOverride) => void;
  onClearOverride: (asset: Asset) => void;
  onUpdateCedearRatio: (ticker: string, ratio: number) => void;
  onClose: () => void;
}

export function AssetDetailModal({
  asset,
  cclValue,
  settings,
  externalLinks,
  note,
  onSaveNote,
  onSaveOverride,
  onClearOverride,
  onUpdateCedearRatio,
  onClose,
}: AssetDetailModalProps) {
  const [history, setHistory] = useState<HistoryPoint[]>(asset.history ?? []);
  const [historySource, setHistorySource] = useState<string>(
    asset.history && asset.history.length > 0 ? 'Referencia cargada' : 'Sin histórico local'
  );
  const [historyLoading, setHistoryLoading] = useState(false);

  const [fmpLoading, setFmpLoading] = useState(false);
  const [fmpError, setFmpError] = useState<string | null>(null);
  const [fmpData, setFmpData] = useState<Asset['fundamentals'] | null>(null);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState<string | null>(null);

  const [noteDraft, setNoteDraft] = useState(note);
  const [noteSavedMsg, setNoteSavedMsg] = useState(false);

  const [editingValues, setEditingValues] = useState(false);
  const [editPrice, setEditPrice] = useState(String(asset.price));
  const [editChange, setEditChange] = useState(String(asset.dailyChangePct));
  const [editYtd, setEditYtd] = useState(asset.ytdPct != null ? String(asset.ytdPct) : '');
  const [editPer, setEditPer] = useState(asset.per != null ? String(asset.per) : '');
  const [editCap, setEditCap] = useState(asset.marketCap ?? '');
  const [editRatio, setEditRatio] = useState(asset.cedearRatio ? String(asset.cedearRatio) : '');

  useEffect(() => {
    setNoteDraft(note);
    setAiResponse(null);
    setAiError(null);
    setFmpData(null);
    setFmpError(null);
    setEditingValues(false);
    setEditPrice(String(asset.price));
    setEditChange(String(asset.dailyChangePct));
    setEditYtd(asset.ytdPct != null ? String(asset.ytdPct) : '');
    setEditPer(asset.per != null ? String(asset.per) : '');
    setEditCap(asset.marketCap ?? '');
    setEditRatio(asset.cedearRatio ? String(asset.cedearRatio) : '');
  }, [asset, note]);

  useEffect(() => {
    let active = true;
    const loadHistory = async () => {
      if (asset.category !== 'cedears' && asset.category !== 'bonos') {
        setHistory(asset.history ?? []);
        setHistorySource(asset.history?.length ? 'Serie de ejemplo' : 'Sin histórico');
        return;
      }
      setHistoryLoading(true);
      try {
        const type = asset.category === 'cedears' ? 'cedears' : 'bonds';
        const rows = await fetchData912History(type, asset.ticker);
        if (active && rows.length > 0) {
          setHistory(rows);
          setHistorySource('Data912 histórico (API gratuita)');
        }
      } catch {
        if (active && asset.history?.length) {
          setHistory(asset.history);
          setHistorySource('Serie de ejemplo (fallback)');
        }
      } finally {
        if (active) setHistoryLoading(false);
      }
    };
    loadHistory();
    return () => {
      active = false;
    };
  }, [asset]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const handleLoadFmp = async () => {
    setFmpLoading(true);
    setFmpError(null);
    try {
      const targetTicker = asset.underlyingTicker || asset.ticker;
      const res = await fetchFmpFundamentals(targetTicker, settings.fmpApiKey);
      if (!res) {
        setFmpError('Financial Modeling Prep no devolvió datos para este ticker.');
      } else {
        setFmpData(res.fundamentals);
      }
    } catch (err) {
      setFmpError(err instanceof Error ? err.message : 'Error consultando FMP.');
    } finally {
      setFmpLoading(false);
    }
  };

  const handleAnalyzeAi = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const text = await analyzeAssetWithGemini(
        asset,
        settings.geminiApiKey,
        settings.geminiModel,
        cclValue
      );
      setAiResponse(text);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'No se pudo generar el análisis.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveManual = () => {
    const parsedPrice = Number(editPrice);
    const parsedChange = Number(editChange);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) return;

    onSaveOverride(asset, {
      price: parsedPrice,
      dailyChangePct: Number.isFinite(parsedChange) ? parsedChange : 0,
      ytdPct: editYtd.trim() === '' ? null : Number(editYtd),
      per: editPer.trim() === '' ? null : Number(editPer),
      marketCap: editCap.trim() === '' ? null : editCap.trim(),
      updatedAt: new Date().toISOString(),
    });

    if (asset.category === 'cedears') {
      const r = Number(editRatio);
      if (Number.isFinite(r) && r > 0) {
        onUpdateCedearRatio(asset.ticker, r);
      }
    }
    setEditingValues(false);
  };

  const handleSavePersonalNote = () => {
    onSaveNote(asset.ticker, noteDraft);
    setNoteSavedMsg(true);
    setTimeout(() => setNoteSavedMsg(false), 1800);
  };

  const mergedFundamentals = {
    ...(asset.fundamentals ?? {}),
    ...(fmpData ?? {}),
  };

  const linkTicker = asset.underlyingTicker || asset.ticker;
  const chartColor = asset.dailyChangePct >= 0 ? '#36b37e' : '#e55c65';

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
    >
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h2 id="detail-modal-title" className="panel-title mono" style={{ fontSize: 22 }}>
                {asset.ticker}
              </h2>
              <span className={`badge ${getSourceBadgeClass(asset.source)}`}>{asset.source}</span>
              {asset.sector && <span className="badge badge-json">{asset.sector}</span>}
              {asset.cedearRatio && (
                <span className="badge badge-fmp">Ratio {asset.cedearRatio}:1</span>
              )}
            </div>
            <p className="panel-subtitle" style={{ marginTop: 4 }}>
              {asset.name} · Actualizado: {formatTimestamp(asset.updatedAt)}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setEditingValues((v) => !v)}
            >
              <Edit3 size={13} />
              Editar
            </button>
            <button
              id="btn-close-detail"
              type="button"
              className="btn btn-icon"
              onClick={onClose}
              aria-label="Cerrar ficha"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        <div className="modal-body">
          {/* Price Summary Strip */}
          <div className="fundamentals-grid">
            <div className="stat-card">
              <div className="stat-label">Precio de referencia</div>
              <div className="stat-val" style={{ fontSize: 20 }}>
                {formatCurrency(asset.price, asset.currency)}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Variación diaria</div>
              <div
                className={`stat-val ${
                  asset.dailyChangePct > 0
                    ? 'delta-pos'
                    : asset.dailyChangePct < 0
                    ? 'delta-neg'
                    : ''
                }`}
                style={{ fontSize: 20 }}
              >
                {formatPct(asset.dailyChangePct)}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">YTD %</div>
              <div className="stat-val">{formatPct(asset.ytdPct)}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Volumen</div>
              <div className="stat-val">{formatVolume(asset.volume)}</div>
            </div>
            {asset.bid != null && asset.ask != null && (
              <div className="stat-card">
                <div className="stat-label">Puntas (Compra / Venta)</div>
                <div className="stat-val" style={{ fontSize: 12.5 }}>
                  {formatCurrency(asset.bid, asset.currency)} / {formatCurrency(asset.ask, asset.currency)}
                </div>
              </div>
            )}
          </div>

          {/* Inline Manual Edit Form */}
          {editingValues && (
            <div className="ai-box" style={{ borderColor: 'var(--border-strong)' }}>
              <div className="section-title" style={{ margin: 0 }}>
                Edición manual local (guardada en este dispositivo)
              </div>
              <div className="calc-grid">
                <div className="field-group">
                  <label className="field-label">Precio ({asset.currency})</label>
                  <input className="input mono" type="number" step="0.01" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} />
                </div>
                <div className="field-group">
                  <label className="field-label">Var. diaria (%)</label>
                  <input className="input mono" type="number" step="0.01" value={editChange} onChange={(e) => setEditChange(e.target.value)} />
                </div>
                <div className="field-group">
                  <label className="field-label">YTD (%)</label>
                  <input className="input mono" type="number" step="0.01" value={editYtd} onChange={(e) => setEditYtd(e.target.value)} />
                </div>
                <div className="field-group">
                  <label className="field-label">Ratio PER</label>
                  <input className="input mono" type="number" step="0.1" value={editPer} onChange={(e) => setEditPer(e.target.value)} />
                </div>
                <div className="field-group">
                  <label className="field-label">Capitalización</label>
                  <input className="input mono" value={editCap} placeholder="ej. $3.5T" onChange={(e) => setEditCap(e.target.value)} />
                </div>
                {asset.category === 'cedears' && (
                  <div className="field-group">
                    <label className="field-label">Ratio CEDEAR (X:1)</label>
                    <input className="input mono" type="number" step="0.1" value={editRatio} onChange={(e) => setEditRatio(e.target.value)} />
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleSaveManual}>
                  <Save size={13} /> Guardar cambios manuales
                </button>
                {asset.source === 'Manual' && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      onClearOverride(asset);
                      setEditingValues(false);
                    }}
                  >
                    Quitar edición manual
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Historical Chart */}
          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
              <h3 className="section-title" style={{ margin: 0 }}>
                Evolución de precio
              </h3>
              <span className="badge badge-json">
                {historyLoading ? 'Cargando histórico...' : historySource}
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: 240,
                background: 'var(--bg-input)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '12px 10px 4px 0',
              }}
            >
              {history.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={history}>
                    <defs>
                      <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={chartColor} stopOpacity={0.28} />
                        <stop offset="95%" stopColor={chartColor} stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis
                      dataKey="date"
                      stroke="#64748b"
                      tick={{ fontSize: 11 }}
                      minTickGap={28}
                    />
                    <YAxis
                      stroke="#64748b"
                      tick={{ fontSize: 11 }}
                      domain={['auto', 'auto']}
                      width={64}
                    />
                    <Tooltip
                      contentStyle={{
                        background: '#111827',
                        border: '1px solid #334155',
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                      formatter={(val) => [
                        formatCurrency(Number(val ?? 0), asset.currency),
                        'Cierre',
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="close"
                      stroke={chartColor}
                      strokeWidth={2}
                      fill="url(#priceFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state" style={{ paddingTop: 70 }}>
                  Sin serie histórica disponible aquí. Usá los accesos rápidos a TradingView o Google Finance abajo.
                </div>
              )}
            </div>
          </section>

          {/* Fundamentals + Composition */}
          <div className="detail-grid-2">
            <section>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 8 }}>
                <h3 className="section-title" style={{ margin: 0 }}>
                  Métricas fundamentales
                </h3>
                {settings.fmpApiKey && asset.category !== 'bonos' && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={handleLoadFmp}
                    disabled={fmpLoading}
                  >
                    {fmpLoading ? 'Consultando...' : 'Actualizar con FMP'}
                  </button>
                )}
              </div>
              {fmpError && (
                <p style={{ color: 'var(--negative)', fontSize: 12, marginTop: 0 }}>{fmpError}</p>
              )}

              <div className="fundamentals-grid">
                <div className="stat-card">
                  <div className="stat-label">Ingresos</div>
                  <div className="stat-val">{mergedFundamentals.revenue || '—'}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Ganancias</div>
                  <div className="stat-val">{mergedFundamentals.netIncome || '—'}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Margen neto</div>
                  <div className="stat-val">{mergedFundamentals.netMargin || '—'}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Deuda / Pat.</div>
                  <div className="stat-val">{mergedFundamentals.debtToEquity || '—'}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Flujo de caja libre</div>
                  <div className="stat-val">{mergedFundamentals.freeCashFlow || '—'}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Ratio PER</div>
                  <div className="stat-val">
                    {mergedFundamentals.per != null
                      ? mergedFundamentals.per.toFixed(1)
                      : asset.per != null
                      ? asset.per.toFixed(1)
                      : '—'}
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">ROE</div>
                  <div className="stat-val">{mergedFundamentals.roe || '—'}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Precio objetivo ref.</div>
                  <div className="stat-val">
                    {mergedFundamentals.targetPriceRef
                      ? formatCurrency(mergedFundamentals.targetPriceRef, 'USD')
                      : '—'}
                  </div>
                </div>
                {mergedFundamentals.expenseRatio && (
                  <div className="stat-card">
                    <div className="stat-label">Gasto anual (ETF)</div>
                    <div className="stat-val">{mergedFundamentals.expenseRatio}</div>
                  </div>
                )}
                {mergedFundamentals.maturity && (
                  <div className="stat-card">
                    <div className="stat-label">Vencimiento</div>
                    <div className="stat-val">{mergedFundamentals.maturity}</div>
                  </div>
                )}
                {mergedFundamentals.law && (
                  <div className="stat-card">
                    <div className="stat-label">Legislación</div>
                    <div className="stat-val">{mergedFundamentals.law}</div>
                  </div>
                )}
              </div>
              <p style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 8, marginBottom: 0 }}>
                Si algún campo figura como &quot;—&quot;, podés verificarlo en Yahoo! Finance o cargar tu API Key gratuita de Financial Modeling Prep en Configuración.
              </p>
            </section>

            <section>
              <h3 className="section-title">
                <PieChart size={14} /> Composición y notas estructurales
              </h3>
              {asset.composition && asset.composition.length > 0 ? (
                <div className="composition-list">
                  {asset.composition.map((item) => (
                    <div key={item.label} className="composition-row">
                      <div className="composition-label-row">
                        <span>{item.label}</span>
                        <span className="mono" style={{ color: 'var(--text-secondary)' }}>
                          {item.weight}%
                        </span>
                      </div>
                      <div className="composition-bar-bg">
                        <div
                          className="composition-bar-fill"
                          style={{ width: `${Math.min(100, item.weight)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 0 }}>
                  Sin desglose sectorial precargado para este instrumento. Podés consultarlo en los enlaces de referencia (Yahoo! Finance, BYMAEDUCA o la administradora del ETF).
                </p>
              )}

              {asset.topHoldings && asset.topHoldings.length > 0 && (
                <div style={{ marginTop: 14 }}>
                  <div className="field-label" style={{ marginBottom: 6 }}>
                    Principales tenencias (referencial)
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {asset.topHoldings.map((h) => (
                      <span key={h.label} className="badge badge-json mono">
                        {h.label} · {h.weight}%
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {asset.studyGuide?.cedearNote && (
                <div className="warning-banner" style={{ marginTop: 14, marginBottom: 0 }}>
                  <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{asset.studyGuide.cedearNote}</span>
                </div>
              )}
            </section>
          </div>

          {/* 3-Step Study Guide */}
          <section>
            <h3 className="section-title">
              <BookOpen size={14} /> Guía de estudio paso a paso
            </h3>
            <div className="steps-grid">
              <div className="study-step">
                <span className="study-step-num">Paso 1 · Negocio / Índice</span>
                <h4>Entender qué hace y cómo gana dinero</h4>
                <p>
                  {asset.studyGuide?.businessSummary}{' '}
                  {asset.studyGuide?.howItMakesMoney}
                </p>
              </div>
              <div className="study-step">
                <span className="study-step-num">Paso 2 · Números y Macro</span>
                <h4>Revisar contexto{asset.category === 'cedears' ? ' + acción afuera y CCL' : ''}</h4>
                <p>{asset.studyGuide?.numbersAndMacro}</p>
              </div>
              <div className="study-step">
                <span className="study-step-num">Paso 3 · Gráficos sin apuro</span>
                <h4>Observar tendencia y volumen</h4>
                <p>
                  {asset.studyGuide?.chartReadingTip} Recordá que ningún indicador garantiza movimientos futuros.
                </p>
              </div>
            </div>
          </section>

          {/* AI Educational Analysis */}
          <section>
            <div className="ai-box">
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <div>
                  <h3 className="section-title" style={{ margin: 0 }}>
                    <Sparkles size={14} style={{ color: 'var(--accent)' }} /> Analizar con IA (Gemini — apoyo de estudio)
                  </h3>
                  <p className="panel-subtitle" style={{ marginTop: 2 }}>
                    Genera un resumen educativo en español sobre puntos a observar y riesgos. Nunca emite señales de compra ni venta.
                  </p>
                </div>
                <button
                  id="btn-analyze-ai"
                  type="button"
                  className="btn btn-primary"
                  onClick={handleAnalyzeAi}
                  disabled={aiLoading}
                >
                  <Sparkles size={14} />
                  {aiLoading ? 'Generando resumen...' : 'Analizar con IA'}
                </button>
              </div>

              {aiError && (
                <div className="warning-banner" style={{ marginBottom: 0 }}>
                  <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{aiError}</span>
                </div>
              )}

              {aiResponse && (
                <div>
                  <div className="ai-response">{aiResponse}</div>
                  <p style={{ fontSize: 11.5, color: 'var(--amber)', marginTop: 10, marginBottom: 0 }}>
                    Aviso: este resumen fue generado por IA únicamente como apoyo educativo de estudio y no constituye un veredicto, recomendación ni señal de compra o venta.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Quick External Links */}
          <section>
            <h3 className="section-title">
              <ExternalLink size={14} /> Accesos rápidos externos para {linkTicker}
            </h3>
            <div className="links-grid">
              {externalLinks.map((link) => (
                <a
                  key={link.id}
                  href={resolveExternalUrl(link.urlTemplate, linkTicker)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm"
                  title={link.description}
                >
                  {link.label}
                  <ExternalLink size={12} />
                </a>
              ))}
            </div>
          </section>

          {/* Personal Notes per Asset */}
          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <h3 className="section-title" style={{ margin: 0 }}>
                Mis notas de estudio sobre {asset.ticker}
              </h3>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleSavePersonalNote}
              >
                <Save size={13} />
                {noteSavedMsg ? '¡Guardado!' : 'Guardar nota'}
              </button>
            </div>
            <textarea
              className="textarea"
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder={`Anotá tus observaciones, dudas o métricas a revisar de ${asset.ticker}...`}
            />
          </section>
        </div>
      </div>
    </div>
  );
}
