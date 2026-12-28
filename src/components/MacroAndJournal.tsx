import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BookOpen,
  CalendarDays,
  Edit3,
  Globe2,
  Plus,
  Save,
  SlidersHorizontal,
  Star,
  Trash2,
} from 'lucide-react';
import type {
  CalendarEventCategory,
  IndicatorValue,
  JournalEntry,
  MacroCalendarEvent,
  MacroNoteSection,
  ScenarioSimulation,
} from '../types/market';
import { formatCurrency, formatNumber, formatPct, formatTimestamp } from '../utils/format';

interface MacroAndJournalProps {
  indicators: Record<string, IndicatorValue>;
  inflationHistory: { fecha: string; valor: number }[];
  macroNotes: MacroNoteSection[];
  calendarEvents: MacroCalendarEvent[];
  journal: JournalEntry[];
  scenarios: ScenarioSimulation[];
  watchlist: string[];
  onSaveMacroNotes: (notes: MacroNoteSection[]) => void;
  onSaveCalendarEvents: (events: MacroCalendarEvent[]) => void;
  onSaveJournal: (entries: JournalEntry[]) => void;
  onSaveScenarios: (scenarios: ScenarioSimulation[]) => void;
}

const EVENT_CAT_LABEL: Record<CalendarEventCategory, string> = {
  balance: 'Balance',
  dividendos: 'Dividendos',
  inflacion: 'Inflación',
  tasas: 'Tasas',
  bono: 'Bono / Cupón',
  otro: 'Otro',
};

function getDaysCountdown(dateStr: string): { label: string; isPast: boolean; isSoon: boolean } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return { label: dateStr, isPast: false, isSoon: false };
  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return { label: 'Hoy', isPast: false, isSoon: true };
  if (diffDays === 1) return { label: 'Mañana', isPast: false, isSoon: true };
  if (diffDays > 1) return { label: `En ${diffDays} días`, isPast: false, isSoon: diffDays <= 14 };
  return { label: `Hace ${Math.abs(diffDays)} días`, isPast: true, isSoon: false };
}

export function MacroAndJournal({
  indicators,
  inflationHistory,
  macroNotes,
  calendarEvents,
  journal,
  scenarios,
  watchlist,
  onSaveMacroNotes,
  onSaveCalendarEvents,
  onSaveJournal,
  onSaveScenarios,
}: MacroAndJournalProps) {
  const [macroDrafts, setMacroDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(macroNotes.map((m) => [m.id, m.content]))
  );
  const [savedMacroId, setSavedMacroId] = useState<string | null>(null);

  // Calendar event form
  const [evDate, setEvDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [evTitle, setEvTitle] = useState('');
  const [evCategory, setEvCategory] = useState<CalendarEventCategory>('balance');
  const [evTicker, setEvTicker] = useState('');
  const [evNotes, setEvNotes] = useState('');

  // New journal / thesis form
  const [entryTitle, setEntryTitle] = useState('');
  const [entryTicker, setEntryTicker] = useState('');
  const [entryType, setEntryType] = useState<JournalEntry['type']>('tesis');
  const [entryWhy, setEntryWhy] = useState('');
  const [entryIndicators, setEntryIndicators] = useState('');
  const [entryLessons, setEntryLessons] = useState('');
  const [entryContent, setEntryContent] = useState('');
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [editLessonsDraft, setEditLessonsDraft] = useState('');
  const [editContentDraft, setEditContentDraft] = useState('');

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

  const sortedCalendar = useMemo(
    () => [...calendarEvents].sort((a, b) => a.date.localeCompare(b.date)),
    [calendarEvents]
  );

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

  const handleAddEvent = () => {
    if (!evDate || !evTitle.trim()) return;
    const item: MacroCalendarEvent = {
      id: `cal-${Date.now()}`,
      date: evDate,
      title: evTitle.trim(),
      category: evCategory,
      ticker: evTicker.trim().toUpperCase() || undefined,
      notes: evNotes.trim() || undefined,
      isExample: false,
    };
    onSaveCalendarEvents([...calendarEvents, item]);
    setEvTitle('');
    setEvTicker('');
    setEvNotes('');
  };

  const handleDeleteEvent = (id: string) => {
    onSaveCalendarEvents(calendarEvents.filter((e) => e.id !== id));
  };

  const handleAddJournal = () => {
    if (!entryTitle.trim()) return;
    if (
      entryType !== 'tesis' &&
      !entryContent.trim()
    ) {
      return;
    }
    if (
      entryType === 'tesis' &&
      !entryWhy.trim() &&
      !entryIndicators.trim() &&
      !entryContent.trim()
    ) {
      return;
    }

    const newEntry: JournalEntry = {
      id: `j-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      title: entryTitle.trim(),
      ticker: entryTicker.trim().toUpperCase() || undefined,
      type: entryType,
      whyWatchlist: entryType === 'tesis' ? entryWhy.trim() || undefined : undefined,
      indicatorsChecked: entryType === 'tesis' ? entryIndicators.trim() || undefined : undefined,
      lessonsLearned: entryType === 'tesis' ? entryLessons.trim() || undefined : undefined,
      content: entryContent.trim(),
      updatedAt: new Date().toISOString(),
    };
    onSaveJournal([newEntry, ...journal]);
    setEntryTitle('');
    setEntryTicker('');
    setEntryWhy('');
    setEntryIndicators('');
    setEntryLessons('');
    setEntryContent('');
  };

  const handleStartEditEntry = (item: JournalEntry) => {
    setEditingEntryId(item.id);
    setEditLessonsDraft(item.lessonsLearned ?? '');
    setEditContentDraft(item.content ?? '');
  };

  const handleSaveEditEntry = (id: string) => {
    const updated = journal.map((item) =>
      item.id === id
        ? {
            ...item,
            lessonsLearned: editLessonsDraft.trim() || undefined,
            content: editContentDraft.trim(),
            updatedAt: new Date().toISOString(),
          }
        : item
    );
    onSaveJournal(updated);
    setEditingEntryId(null);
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
    tesis: 'Tesis de estudio',
    nota_estudio: 'Nota de estudio',
    regla: 'Regla personal',
    escenario: 'Escenario',
    macro: 'Nota macro',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* ==================== BITÁCORA DE ESTUDIO Y TESIS ==================== */}
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BookOpen size={18} style={{ color: 'var(--accent)' }} />
              Bitácora de estudio y tesis personales
            </h2>
            <p className="panel-subtitle">
              Anotá por qué seguís un activo (★), qué indicadores miraste y qué aprendiste con el tiempo. Solo estudio — nunca señal de compra o venta.
            </p>
          </div>
          <span className="badge badge-json">{journal.length} entrada{journal.length === 1 ? '' : 's'}</span>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="ai-box">
            {watchlist.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                <span className="field-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Star size={12} style={{ color: 'var(--amber)' }} /> Elegir rápido de Seguimiento:
                </span>
                {watchlist.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`pill-btn mono ${entryTicker.toUpperCase() === t ? 'active' : ''}`}
                    onClick={() => {
                      setEntryTicker(t);
                      if (!entryTitle) setEntryTitle(`Tesis de estudio: ${t}`);
                      setEntryType('tesis');
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}

            <div className="calc-grid">
              <div className="field-group">
                <label className="field-label" htmlFor="j-title">Título</label>
                <input
                  id="j-title"
                  className="input"
                  placeholder="Ej. Tesis de estudio: AAPL"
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
                <label className="field-label" htmlFor="j-type">Tipo de entrada</label>
                <select
                  id="j-type"
                  className="select"
                  value={entryType}
                  onChange={(e) => setEntryType(e.target.value as JournalEntry['type'])}
                >
                  <option value="tesis">Tesis de estudio (★)</option>
                  <option value="nota_estudio">Nota de estudio</option>
                  <option value="regla">Regla personal</option>
                  <option value="macro">Nota macro</option>
                  <option value="escenario">Escenario</option>
                </select>
              </div>
            </div>

            {entryType === 'tesis' && (
              <div className="macro-grid">
                <div className="field-group">
                  <label className="field-label">¿Por qué lo puse en seguimiento (★)?</label>
                  <textarea
                    className="textarea"
                    style={{ minHeight: 74 }}
                    placeholder="Qué me llamó la atención del negocio, índice o bono..."
                    value={entryWhy}
                    onChange={(e) => setEntryWhy(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">¿Qué indicadores miré?</label>
                  <textarea
                    className="textarea"
                    style={{ minHeight: 74 }}
                    placeholder="Ej. PER, BPA, margen neto, deuda/flujo de caja, Riesgo País, CCL..."
                    value={entryIndicators}
                    onChange={(e) => setEntryIndicators(e.target.value)}
                  />
                </div>
                <div className="field-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="field-label">¿Qué aprendí con el tiempo? (podés actualizarlo después)</label>
                  <textarea
                    className="textarea"
                    style={{ minHeight: 70 }}
                    placeholder="Revisiones posteriores, errores de lectura o confirmaciones educativas..."
                    value={entryLessons}
                    onChange={(e) => setEntryLessons(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="field-group">
              <label className="field-label">
                {entryType === 'tesis' ? 'Resumen / notas adicionales (opcional)' : 'Contenido'}
              </label>
              <textarea
                className="textarea"
                style={{ minHeight: entryType === 'tesis' ? 70 : 100 }}
                placeholder="Escribí tu observación o regla de estudio..."
                value={entryContent}
                onChange={(e) => setEntryContent(e.target.value)}
              />
            </div>

            <div>
              <button type="button" className="btn btn-primary" onClick={handleAddJournal}>
                <Plus size={14} /> Guardar en bitácora
              </button>
            </div>
          </div>

          <div className="journal-list">
            {journal.map((item) => {
              const isEditing = editingEntryId === item.id;
              return (
                <article key={item.id} className="journal-item">
                  <div className="journal-item-head">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 13.5 }}>{item.title}</strong>
                      <span className={`badge ${item.type === 'tesis' ? 'badge-live' : 'badge-json'}`}>
                        {TYPE_LABEL[item.type]}
                      </span>
                      {item.ticker && <span className="badge badge-fmp mono">{item.ticker}</span>}
                      <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {item.date}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-icon btn-sm"
                        onClick={() => (isEditing ? setEditingEntryId(null) : handleStartEditEntry(item))}
                        aria-label="Editar aprendizaje"
                        title="Actualizar aprendizaje o nota"
                      >
                        <Edit3 size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-icon btn-sm"
                        onClick={() => handleDeleteJournal(item.id)}
                        aria-label="Eliminar entrada"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {item.whyWatchlist && (
                    <div className="thesis-row">
                      <span className="thesis-label">Por qué lo sigo (★):</span> {item.whyWatchlist}
                    </div>
                  )}
                  {item.indicatorsChecked && (
                    <div className="thesis-row">
                      <span className="thesis-label">Indicadores observados:</span> {item.indicatorsChecked}
                    </div>
                  )}
                  {!isEditing && item.lessonsLearned && (
                    <div className="thesis-row">
                      <span className="thesis-label">Aprendizaje acumulado:</span> {item.lessonsLearned}
                    </div>
                  )}
                  {!isEditing && item.content && (
                    <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>
                      {item.content}
                    </p>
                  )}

                  {isEditing && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
                      <div className="field-group">
                        <label className="field-label">Qué aprendí con el tiempo</label>
                        <textarea
                          className="textarea"
                          style={{ minHeight: 72 }}
                          value={editLessonsDraft}
                          onChange={(e) => setEditLessonsDraft(e.target.value)}
                        />
                      </div>
                      <div className="field-group">
                        <label className="field-label">Nota general</label>
                        <textarea
                          className="textarea"
                          style={{ minHeight: 72 }}
                          value={editContentDraft}
                          onChange={(e) => setEditContentDraft(e.target.value)}
                        />
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => handleSaveEditEntry(item.id)}>
                          <Save size={12} /> Guardar actualización
                        </button>
                        <button type="button" className="btn btn-sm" onClick={() => setEditingEntryId(null)}>
                          Cancelar
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== CALENDARIO DE FECHAS CLAVE ==================== */}
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CalendarDays size={18} style={{ color: 'var(--accent)' }} />
              Calendario de fechas clave y eventos macro
            </h2>
            <p className="panel-subtitle">
              Recordatorios de balances, pagos de dividendos, inflación, tasas y cupones de bonos para entender qué puede mover los precios.
            </p>
          </div>
          <span className="badge badge-sample">Fechas editables · verificar en fuente oficial</span>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="ai-box">
            <div className="calc-grid">
              <div className="field-group">
                <label className="field-label" htmlFor="ev-date">Fecha</label>
                <input
                  id="ev-date"
                  type="date"
                  className="input mono"
                  value={evDate}
                  onChange={(e) => setEvDate(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="ev-cat">Categoría</label>
                <select
                  id="ev-cat"
                  className="select"
                  value={evCategory}
                  onChange={(e) => setEvCategory(e.target.value as CalendarEventCategory)}
                >
                  <option value="balance">Balance trimestral</option>
                  <option value="dividendos">Pago de dividendos</option>
                  <option value="inflacion">Dato de inflación</option>
                  <option value="tasas">Decisión de tasas</option>
                  <option value="bono">Pago bono / cupón</option>
                  <option value="otro">Otro evento</option>
                </select>
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="ev-ticker">Ticker (opcional)</label>
                <input
                  id="ev-ticker"
                  className="input mono"
                  placeholder="Ej. AAPL, AL30"
                  value={evTicker}
                  onChange={(e) => setEvTicker(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="ev-title">Evento</label>
                <input
                  id="ev-title"
                  className="input"
                  placeholder="Ej. Balance Q4 de Apple"
                  value={evTitle}
                  onChange={(e) => setEvTitle(e.target.value)}
                />
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <input
                className="input"
                style={{ flex: 1, minWidth: 220 }}
                placeholder="Nota breve (ej. qué expectativa mirar o dónde confirmar la fecha)"
                value={evNotes}
                onChange={(e) => setEvNotes(e.target.value)}
              />
              <button type="button" className="btn btn-primary" onClick={handleAddEvent}>
                <Plus size={14} /> Agregar fecha
              </button>
            </div>
          </div>

          <div className="journal-list">
            {sortedCalendar.length === 0 ? (
              <div className="empty-state">No hay fechas cargadas todavía.</div>
            ) : (
              sortedCalendar.map((ev) => {
                const cd = getDaysCountdown(ev.date);
                return (
                  <article key={ev.id} className="journal-item" style={{ opacity: cd.isPast ? 0.65 : 1 }}>
                    <div className="journal-item-head">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span className="mono" style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--accent-hover)' }}>
                          {ev.date}
                        </span>
                        <strong>{ev.title}</strong>
                        <span className="badge badge-json">{EVENT_CAT_LABEL[ev.category]}</span>
                        {ev.ticker && <span className="badge badge-fmp mono">{ev.ticker}</span>}
                        <span className={`badge ${cd.isPast ? 'badge-json' : cd.isSoon ? 'badge-sample' : 'badge-live'}`}>
                          {cd.label}
                        </span>
                        {ev.isExample && <span className="badge badge-sample">ejemplo</span>}
                      </div>
                      <button
                        type="button"
                        className="btn btn-icon btn-sm"
                        onClick={() => handleDeleteEvent(ev.id)}
                        aria-label="Eliminar recordatorio"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    {ev.notes && (
                      <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)' }}>
                        {ev.notes}
                      </p>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* ==================== CONTEXTO MACROECONÓMICO ==================== */}
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Globe2 size={18} style={{ color: 'var(--accent)' }} />
              Contexto macroeconómico
            </h2>
            <p className="panel-subtitle">
              Notas sobre tasas de interés, inflación, tipo de cambio y calendario económico.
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
                      formatter={(val) => [formatPct(Number(val ?? 0), 1, false), 'IPC mensual']}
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

      {/* ==================== SIMULADOR DE ESCENARIOS ==================== */}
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
                      <span className="badge badge-fmp mono">
                        {sc.ticker} · {formatNumber(sc.cedearRatio, sc.cedearRatio % 1 === 0 ? 0 : 2)}:1 · {formatNumber(sc.quantity, sc.quantity % 1 === 0 ? 0 : 2)} cert.
                      </span>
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
