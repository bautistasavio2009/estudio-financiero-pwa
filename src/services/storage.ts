import { DEFAULT_CEDEAR_RATIOS } from '../data/cedearRatios';
import { DEFAULT_EXTERNAL_LINKS } from '../data/externalLinks';
import type {
  AppSettings,
  JournalEntry,
  MacroCalendarEvent,
  MacroNoteSection,
  ScenarioSimulation,
  SimulatedPosition,
} from '../types/market';

const KEYS = {
  settings: 'ef_settings_v1',
  assetNotes: 'ef_asset_notes_v1',
  journal: 'ef_journal_v1',
  macro: 'ef_macro_notes_v1',
  calendar: 'ef_calendar_v1',
  scenarios: 'ef_scenarios_v1',
  portfolio: 'ef_portfolio_v1',
  watchlist: 'ef_watchlist_v1',
};

export const DEFAULT_SETTINGS: AppSettings = {
  fmpApiKey: '',
  geminiApiKey: '',
  geminiModel: 'gemini-2.5-flash',
  autoRefreshSeconds: 60,
  showFullCatalogByDefault: false,
  customCedearRatios: { ...DEFAULT_CEDEAR_RATIOS },
  manualOverrides: {},
  externalLinks: DEFAULT_EXTERNAL_LINKS,
};

export const DEFAULT_MACRO_NOTES: MacroNoteSection[] = [
  {
    id: 'tasas',
    label: 'Tasas de interés',
    content:
      'Ejemplo de nota: seguir decisiones de tasa de la Reserva Federal (Fed) en EE. UU. y tasas de referencia locales en pesos. Tasas más altas suelen presionar valuaciones de empresas de crecimiento y fortalecer el dólar global.',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'inflacion',
    label: 'Inflación (AR / EE. UU.)',
    content:
      'Ejemplo de nota: comparar inflación mensual local (IPC / REM) con la evolución del tipo de cambio y el CPI de EE. UU. Evaluar si el poder adquisitivo real mejora o se deteriora.',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'cambio',
    label: 'Tipo de cambio y brecha',
    content:
      'Ejemplo de nota: observar la relación entre Dólar Oficial, MEP y CCL. En CEDEARs, cualquier movimiento del CCL impacta directamente en la valuación en pesos.',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'calendario',
    label: 'Calendario económico',
    content:
      'Anotar fechas clave: datos de inflación, reuniones de la Fed, temporada de balances trimestrales (earnings) y pagos de cupones de bonos.',
    updatedAt: new Date().toISOString(),
  },
];

export const DEFAULT_JOURNAL: JournalEntry[] = [
  {
    id: 'regla-inicial-1',
    date: '2026-12-23',
    title: 'Regla personal de estudio',
    type: 'regla',
    content:
      'Antes de entusiasmarme con un gráfico, responder tres preguntas: (1) ¿Cómo gana dinero la empresa o qué índice sigue el ETF?, (2) ¿Qué pasó con sus números y el contexto macro?, (3) ¿Qué riesgos podrían invalidar mi hipótesis?',
  },
  {
    id: 'tesis-inicial-2',
    date: '2026-12-23',
    title: 'Tesis de estudio: SPY como referencia',
    ticker: 'SPY',
    type: 'tesis',
    whyWatchlist: 'Lo puse en seguimiento (★) para comparar si cualquier acción individual realmente rinde mejor que el índice S&P 500.',
    indicatorsChecked: 'Composición sectorial, gasto anual (0.09%), tasa Fed y Dólar CCL.',
    lessonsLearned: 'Revisar siempre el gráfico del activo subyacente en USD y el dólar CCL por separado. Un CEDEAR puede subir en pesos aunque baje en dólares.',
    content:
      'Tesis puramente educativa para usar SPY como benchmark de mercado.',
  },
];

export const DEFAULT_CALENDAR_EVENTS: MacroCalendarEvent[] = [
  {
    id: 'cal-ej-1',
    date: '2027-01-09',
    title: 'Pago de cupón / amortización referencial (AL30 / GD30)',
    category: 'bono',
    ticker: 'AL30',
    notes: 'Recordatorio de ejemplo: revisar cronograma oficial y cómo reacciona el Riesgo País.',
    isExample: true,
  },
  {
    id: 'cal-ej-2',
    date: '2027-01-14',
    title: 'Publicación IPC mensual Argentina (referencial)',
    category: 'inflacion',
    notes: 'Recordatorio de ejemplo: comparar el dato real contra las expectativas del mercado.',
    isExample: true,
  },
  {
    id: 'cal-ej-3',
    date: '2027-01-27',
    title: 'Reunión de tasas de la Fed (FOMC — referencial)',
    category: 'tasas',
    notes: 'Recordatorio de ejemplo: verificar impacto en tasas del Tesoro de EE. UU. y acciones growth.',
    isExample: true,
  },
  {
    id: 'cal-ej-4',
    date: '2027-01-29',
    title: 'Temporada de balances EE. UU. (ej. AAPL / MSFT)',
    category: 'balance',
    ticker: 'AAPL',
    notes: 'Recordatorio de ejemplo: confirmar fecha exacta en Yahoo! Finance o relaciones con inversores.',
    isExample: true,
  },
];

export const DEFAULT_PORTFOLIO: SimulatedPosition[] = [
  {
    id: 'pos-ej-1',
    category: 'cedears',
    ticker: 'SPY',
    name: 'CEDEAR SPDR S&P 500 ETF',
    quantity: 5,
    entryPrice: 17000,
    currency: 'ARS',
    date: '2026-12-01',
    notes: 'Posición ficticia de ejemplo para probar diversificación.',
  },
  {
    id: 'pos-ej-2',
    category: 'cedears',
    ticker: 'AAPL',
    name: 'CEDEAR Apple Inc.',
    quantity: 3,
    entryPrice: 28500,
    currency: 'ARS',
    date: '2026-12-05',
    notes: 'Posición ficticia de ejemplo (sector Tecnología).',
  },
  {
    id: 'pos-ej-3',
    category: 'bonos',
    ticker: 'AL30',
    name: 'Bono Rep. Argentina USD 2030',
    quantity: 1,
    entryPrice: 86000,
    currency: 'ARS',
    date: '2026-12-10',
    notes: 'Posición ficticia de ejemplo (renta fija soberana).',
  },
];

export const DEFAULT_SCENARIOS: ScenarioSimulation[] = [
  {
    id: 'esc-1',
    name: 'Escenario educativo: AAPL +10% y CCL +5%',
    ticker: 'AAPL',
    initialPriceUsd: 232.4,
    targetPriceUsd: 255.64,
    initialCcl: 1751.3,
    scenarioCcl: 1838.87,
    cedearRatio: 20,
    quantity: 10,
    notes: 'Ejercicio teórico para observar el doble efecto (precio subyacente en USD + variación del dólar CCL).',
  },
];

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully
  }
}

export function loadSettings(): AppSettings {
  const stored = safeRead<Partial<AppSettings>>(KEYS.settings, {});
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    customCedearRatios: {
      ...DEFAULT_CEDEAR_RATIOS,
      ...(stored.customCedearRatios ?? {}),
    },
    manualOverrides: stored.manualOverrides ?? {},
    externalLinks:
      stored.externalLinks && stored.externalLinks.length > 0
        ? stored.externalLinks
        : DEFAULT_EXTERNAL_LINKS,
  };
}

export function saveSettings(settings: AppSettings): void {
  safeWrite(KEYS.settings, settings);
}

export function loadAssetNotes(): Record<string, string> {
  return safeRead<Record<string, string>>(KEYS.assetNotes, {});
}

export function saveAssetNotes(notes: Record<string, string>): void {
  safeWrite(KEYS.assetNotes, notes);
}

export function loadJournal(): JournalEntry[] {
  return safeRead<JournalEntry[]>(KEYS.journal, DEFAULT_JOURNAL);
}

export function saveJournal(entries: JournalEntry[]): void {
  safeWrite(KEYS.journal, entries);
}

export function loadMacroNotes(): MacroNoteSection[] {
  return safeRead<MacroNoteSection[]>(KEYS.macro, DEFAULT_MACRO_NOTES);
}

export function saveMacroNotes(sections: MacroNoteSection[]): void {
  safeWrite(KEYS.macro, sections);
}

export function loadCalendarEvents(): MacroCalendarEvent[] {
  return safeRead<MacroCalendarEvent[]>(KEYS.calendar, DEFAULT_CALENDAR_EVENTS);
}

export function saveCalendarEvents(events: MacroCalendarEvent[]): void {
  safeWrite(KEYS.calendar, events);
}

export function loadPortfolio(): SimulatedPosition[] {
  return safeRead<SimulatedPosition[]>(KEYS.portfolio, DEFAULT_PORTFOLIO);
}

export function savePortfolio(positions: SimulatedPosition[]): void {
  safeWrite(KEYS.portfolio, positions);
}

export function loadScenarios(): ScenarioSimulation[] {
  return safeRead<ScenarioSimulation[]>(KEYS.scenarios, DEFAULT_SCENARIOS);
}

export function saveScenarios(scenarios: ScenarioSimulation[]): void {
  safeWrite(KEYS.scenarios, scenarios);
}

export function loadWatchlist(): string[] {
  return safeRead<string[]>(KEYS.watchlist, ['AAPL', 'MELI', 'SPY', 'AL30']);
}

export function saveWatchlist(list: string[]): void {
  safeWrite(KEYS.watchlist, list);
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  settings: Omit<AppSettings, 'fmpApiKey' | 'geminiApiKey'>;
  assetNotes: Record<string, string>;
  journal: JournalEntry[];
  macro: MacroNoteSection[];
  calendar?: MacroCalendarEvent[];
  portfolio?: SimulatedPosition[];
  scenarios: ScenarioSimulation[];
  watchlist: string[];
}

export function exportBackupJson(): string {
  const settings = loadSettings();
  // Por seguridad, nunca incluimos API keys en el respaldo exportado
  const { fmpApiKey: _f, geminiApiKey: _g, ...safeSettings } = settings;
  void _f;
  void _g;
  const payload: BackupPayload = {
    version: 2,
    exportedAt: new Date().toISOString(),
    settings: safeSettings,
    assetNotes: loadAssetNotes(),
    journal: loadJournal(),
    macro: loadMacroNotes(),
    calendar: loadCalendarEvents(),
    portfolio: loadPortfolio(),
    scenarios: loadScenarios(),
    watchlist: loadWatchlist(),
  };
  return JSON.stringify(payload, null, 2);
}

export function importBackupJson(rawJson: string): void {
  const data = JSON.parse(rawJson) as Partial<BackupPayload>;
  if (!data || typeof data !== 'object') {
    throw new Error('Archivo JSON inválido.');
  }
  if (data.settings) {
    const current = loadSettings();
    saveSettings({
      ...current,
      ...data.settings,
      fmpApiKey: current.fmpApiKey,
      geminiApiKey: current.geminiApiKey,
    });
  }
  if (data.assetNotes) saveAssetNotes(data.assetNotes);
  if (Array.isArray(data.journal)) saveJournal(data.journal);
  if (Array.isArray(data.macro)) saveMacroNotes(data.macro);
  if (Array.isArray(data.calendar)) saveCalendarEvents(data.calendar);
  if (Array.isArray(data.portfolio)) savePortfolio(data.portfolio);
  if (Array.isArray(data.scenarios)) saveScenarios(data.scenarios);
  if (Array.isArray(data.watchlist)) saveWatchlist(data.watchlist);
}
