import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BookOpen, Globe2, Plus, Save, SlidersHorizontal, Trash2 } from 'lucide-react';
import type {
  IndicatorValue,
  JournalEntry,
  MacroNoteSection,
  ScenarioSimulation,
} from '../types/market';
import { formatCurrency, formatNumber, formatTimestamp } from '../utils/format';

interface MacroAndJournalProps {
  indicators: Record<string, IndicatorValue>;
  inflationHistory: { fecha: string; valor: number }[];
  macroNotes: MacroNoteSection[];
  journal: JournalEntry[];
  scenarios: ScenarioSimulation[];
  onSaveMacroNotes: (notes: MacroNoteSection[]) => void;
  onSaveJournal: (entries: JournalEntry[]) => void;
  onSaveScenarios: (scenarios: ScenarioSimulation[]) => void;
}

export function MacroAndJournal({
  indicators,
  inflationHistory,
  macroNotes,
  journal,
  scenarios,
  onSaveMacroNotes,
  onSaveJournal,
  onSaveScenarios,
}: MacroAndJournalProps) {
  const [macroDrafts, setMacroDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(macroNotes.map((m) => [m.id, m.content]))
  );
  const [savedMacroId, setSavedMacroId] = useState<string | null>(null);

  // New journal entry form
  const [entryTitle, setEntryTitle] = useState('');
  const [entryTicker, setEntryTicker] = useState('');
  const [entryType, setEntryType] = useState<JournalEntry['type']>('nota_estudio');
  const [entryContent, setEntryContent] = useState('');

  // New scenario form
  const cclNow = indicators.ccl?.value ?? 1750;
  const [scName, setScName] = useState('');
  const [scTicker, setScTicker] = useState('AAPL');
  const [scInitUsd, setScInitUsd] = useState('230');
  const [scTargetUsd, setScTargetUsd] = useState('253');
  const [scInitCcl, setScInitCcl] = useState(String(cclNow));
  const [scTargetCcl, setScTargetCcl] = useState(String(Math.round(cclNow * 1.05)));
  const [scRatio, setScRatio] = useState('20');
  const [scQty, setScQty] = useState('10');

  const handleSaveMacro = (id: MacroNoteSection['id']) => {
    const updated = macroNotes.map((section) =>
      section.id === id
        ? { ...section, content: macroDrafts[id] ?? '', updatedAt: new Date().toISOString() }
        : section
    );
    onSaveMacroNotes(updated);
    setSavedMacroId(id);
    setTimeout(() => setSavedMacroId(null), 1600);
  };

  const handleAddJournal = () => {
    if (!entryTitle.trim() || !entryContent.trim()) return;
    const newEntry: JournalEntry = {
      id: `j-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      title: entryTitle.trim(),
      ticker: entryTicker.trim().toUpperCase() || undefined,
      type: entryType,
      content: entryContent.trim(),
    };
    onSaveJournal([newEntry, ...journal]);
    setEntryTitle('');
    setEntryTicker('');
    setEntryContent('');
  };

  const handleDeleteJournal = (id: string) => {
    onSaveJournal(journal.filter((j) => j.id !== id));
  };

  const handleAddScenario = () => {
    const initUsd = Number(scInitUsd);
    const targetUsd = Number(scTargetUsd);
    const initCcl = Number(scInitCcl);
    const targetCcl = Number(scTargetCcl);
    const ratio = Number(scRatio);
    const qty = Number(scQty);
    if (!initUsd || !targetUsd || !initCcl || !targetCcl || !ratio || !qty) return;

    const item: ScenarioSimulation = {
      id: `sc-${Date.now()}`,
      name: scName.trim() || `Escenario ${scTicker.toUpperCase() || 'CEDEAR'}`,
      ticker: scTicker.trim().toUpperCase() || 'AAPL',
      initialPriceUsd: initUsd,
      targetPriceUsd: targetUsd,
      initialCcl: initCcl,
      scenarioCcl: targetCcl,
      cedearRatio: ratio,
      quantity: qty,
      notes: 'Simulación puramente educativa para practicar variaciones combinadas.',
    };
    onSaveScenarios([item, ...scenarios]);
    setScName('');
  };

  const handleDeleteScenario = (id: string) => {
    onSaveScenarios(scenarios.filter((s) => s.id !== id));
  };

  const chartData = inflationHistory.slice(-10).map((p) => ({
    mes: p.fecha.slice(0, 7),
    valor: p.valor,
  }));

  const TYPE_LABEL: Record<JournalEntry['type'], string> = {
    nota_estudio: 'Nota de estudio',
    regla: 'Regla personal',
    escenario: 'Escenario',
    macro: 'Nota macro',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Macro Context & Inflation Chart */}
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Globe2 size={18} style={{ color: 'var(--accent)' }} />
              Contexto macroeconómico
            </h2>
            <p className="panel-subtitle">
              Espacio para tus notas sobre tasas de interés, inflación, tipo de cambio y calendario económico.
            </p>
          </div>
          <span className="badge badge-json">Guardado local</span>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {chartData.length > 0 && (
            <div>
              <div className="section-title">Inflación mensual de referencia (IPC % — ArgentinaDatos)</div>
              <div
                style={{
                  width: '100%',
                  height: 190,
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '12px 10px 4px 0',
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis dataKey="mes" stroke="#64748b" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#64748b" tick={{ fontSize: 11 }} width={40} />
                    <Tooltip
                      contentStyle={{
                        background: '#111827',
                        border: '1px solid #334155',
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                      formatter={(val) => [`${Number(val ?? 0).toFixed(1)}%`, 'IPC mensual']}
                    />
                    <Bar dataKey="valor" fill="#30b0e8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="macro-grid">
            {macroNotes.map((section) => (
              <div key={section.id} className="macro-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: 13 }}>{section.label}</strong>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => handleSaveMacro(section.id)}
                  >
                    <Save size={12} />
                    {savedMacroId === section.id ? 'Guardado' : 'Guardar'}
                  </button>
                </div>
                <textarea
                  className="textarea"
                  value={macroDrafts[section.id] ?? ''}
                  onChange={(e) =>
                    setMacroDrafts((prev) => ({ ...prev, [section.id]: e.target.value }))
                  }
                />
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  Última edición: {formatTimestamp(section.updatedAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Personal Study Journal */}
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BookOpen size={18} style={{ color: 'var(--accent)' }} />
              Bitácora personal y reglas de estudio
            </h2>
            <p className="panel-subtitle">
              Registrá tus criterios de observación, hipótesis educativas y aprendizajes a tu ritmo.
            </p>
          </div>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="ai-box">
            <div className="calc-grid">
              <div className="field-group">
                <label className="field-label" htmlFor="j-title">Título</label>
                <input
                  id="j-title"
                  className="input"
                  placeholder="Ej. Balance trimestral o regla de lectura"
                  value={entryTitle}
                  onChange={(e) => setEntryTitle(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="j-ticker">Ticker (opcional)</label>
                <input
                  id="j-ticker"
                  className="input mono"
                  placeholder="Ej. AAPL, SPY, AL30"
                  value={entryTicker}
                  onChange={(e) => setEntryTicker(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="j-type">Tipo</label>
                <select
                  id="j-type"
                  className="select"
                  value={entryType}
                  onChange={(e) => setEntryType(e.target.value as JournalEntry['type'])}
                >
                  <option value="nota_estudio">Nota de estudio</option>
                  <option value="regla">Regla personal</option>
                  <option value="macro">Nota macro</option>
                  <option value="escenario">Escenario</option>
                </select>
              </div>
            </div>
            <textarea
              className="textarea"
              placeholder="Escribí tu observación o regla de estudio..."
              value={entryContent}
              onChange={(e) => setEntryContent(e.target.value)}
            />
            <div>
              <button type="button" className="btn btn-primary" onClick={handleAddJournal}>
                <Plus size={14} /> Agregar a bitácora
              </button>
            </div>
          </div>

          <div className="journal-list">
            {journal.map((item) => (
              <article key={item.id} className="journal-item">
                <div className="journal-item-head">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 13.5 }}>{item.title}</strong>
                    <span className="badge badge-json">{TYPE_LABEL[item.type]}</span>
                    {item.ticker && <span className="badge badge-fmp mono">{item.ticker}</span>}
                    <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {item.date}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-icon btn-sm"
                    onClick={() => handleDeleteJournal(item.id)}
                    aria-label="Eliminar entrada"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>
                  {item.content}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Educational Scenario Simulator */}
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <SlidersHorizontal size={18} style={{ color: 'var(--accent)' }} />
              Simulador educativo de escenarios (CEDEAR + CCL)
            </h2>
            <p className="panel-subtitle">
              Practicá cómo cambia una posición teórica en pesos si se mueven el activo en USD y el Dólar CCL al mismo tiempo. No garantiza resultados reales.
            </p>
          </div>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="ai-box">
            <div className="calc-grid">
              <div className="field-group">
                <label className="field-label">Nombre del ejercicio</label>
                <input className="input" placeholder="Ej. Suba moderada" value={scName} onChange={(e) => setScName(e.target.value)} />
              </div>
              <div className="field-group">
                <label className="field-label">Ticker</label>
                <input className="input mono" value={scTicker} onChange={(e) => setScTicker(e.target.value)} />
              </div>
              <div className="field-group">
                <label className="field-label">Precio inicial USD</label>
                <input className="input mono" type="number" value={scInitUsd} onChange={(e) => setScInitUsd(e.target.value)} />
              </div>
              <div className="field-group">
                <label className="field-label">Precio escenario USD</label>
                <input className="input mono" type="number" value={scTargetUsd} onChange={(e) => setScTargetUsd(e.target.value)} />
              </div>
              <div className="field-group">
                <label className="field-label">CCL inicial (ARS)</label>
                <input className="input mono" type="number" value={scInitCcl} onChange={(e) => setScInitCcl(e.target.value)} />
              </div>
              <div className="field-group">
                <label className="field-label">CCL escenario (ARS)</label>
                <input className="input mono" type="number" value={scTargetCcl} onChange={(e) => setScTargetCcl(e.target.value)} />
              </div>
              <div className="field-group">
                <label className="field-label">Ratio (X:1)</label>
                <input className="input mono" type="number" value={scRatio} onChange={(e) => setScRatio(e.target.value)} />
              </div>
              <div className="field-group">
                <label className="field-label">Cantidad teórica</label>
                <input className="input mono" type="number" value={scQty} onChange={(e) => setScQty(e.target.value)} />
              </div>
            </div>
            <div>
              <button type="button" className="btn btn-primary" onClick={handleAddScenario}>
                <Plus size={14} /> Guardar escenario
              </button>
            </div>
          </div>

          <div className="journal-list">
            {scenarios.map((sc) => {
              const initArsUnit = (sc.initialPriceUsd * sc.initialCcl) / Math.max(sc.cedearRatio, 0.001);
              const endArsUnit = (sc.targetPriceUsd * sc.scenarioCcl) / Math.max(sc.cedearRatio, 0.001);
              const totalInit = initArsUnit * sc.quantity;
              const totalEnd = endArsUnit * sc.quantity;
              const pctUsd = ((sc.targetPriceUsd - sc.initialPriceUsd) / sc.initialPriceUsd) * 100;
              const pctArs = ((totalEnd - totalInit) / totalInit) * 100;

              return (
                <article key={sc.id} className="journal-item">
                  <div className="journal-item-head">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong>{sc.name}</strong>
                      <span className="badge badge-fmp mono">{sc.ticker} · {sc.cedearRatio}:1 · {sc.quantity} cert.</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-icon btn-sm"
                      onClick={() => handleDeleteScenario(sc.id)}
                      aria-label="Eliminar escenario"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <div className="fundamentals-grid">
                    <div className="stat-card">
                      <div className="stat-label">Inicial (teórico ARS)</div>
                      <div className="stat-val">{formatCurrency(totalInit, 'ARS')}</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-label">Escenario (teórico ARS)</div>
                      <div className="stat-val">{formatCurrency(totalEnd, 'ARS')}</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-label">Variación en USD</div>
                      <div className={`stat-val ${pctUsd >= 0 ? 'delta-pos' : 'delta-neg'}`}>
                        {pctUsd >= 0 ? '+' : ''}
                        {formatNumber(pctUsd, 2)}%
                      </div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-label">Variación en ARS</div>
                      <div className={`stat-val ${pctArs >= 0 ? 'delta-pos' : 'delta-neg'}`}>
                        {pctArs >= 0 ? '+' : ''}
                        {formatNumber(pctArs, 2)}%
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
