export type AssetCategory = 'usa' | 'cedears' | 'etfs' | 'bonos' | 'cartera' | 'bitacora';

export type DataSourceTag =
  | 'API gratuita (en vivo)'
  | 'API FMP (configurada)'
  | 'JSON local'
  | 'Datos de ejemplo'
  | 'Manual';

export interface IndicatorValue {
  id: 'mep' | 'ccl' | 'oficial' | 'blue' | 'riesgoPais' | 'inflacionMensual';
  label: string;
  buy?: number;
  value: number;
  unit: 'ARS' | 'pts' | '%';
  updatedAt: string;
  source: DataSourceTag;
  note?: string;
}

export interface HistoryPoint {
  date: string;
  close: number;
  volume?: number;
  open?: number;
  high?: number;
  low?: number;
}

export interface CompositionItem {
  label: string;
  weight: number; // percentage 0..100
}

export interface AssetFundamentals {
  revenue?: string;
  revenueGrowth?: string;
  netIncome?: string;
  netMargin?: string;
  debtToEquity?: string;
  freeCashFlow?: string;
  per?: number | null;
  eps?: string; // BPA (Beneficio Por Acción)
  roe?: string;
  competitiveAdvantage?: string; // Ventaja competitiva / moat educativo
  targetPriceRef?: number | null;
  dividendYield?: string;
  expenseRatio?: string;
  // Bonds specific
  maturity?: string;
  coupon?: string;
  law?: string;
  currency?: string;
}

export interface StudyGuideContent {
  businessSummary: string;
  howItMakesMoney: string;
  numbersAndMacro: string;
  cedearNote?: string;
  chartReadingTip: string;
}

export interface Asset {
  ticker: string;
  underlyingTicker?: string; // e.g., for CEDEAR AAPL -> AAPL
  name: string;
  category: Exclude<AssetCategory, 'bitacora' | 'cartera'>;
  subType?: 'accion' | 'etf' | 'bono' | 'adr' | 'cedear_accion' | 'cedear_etf';
  price: number;
  currency: 'USD' | 'ARS';
  dailyChangePct: number;
  ytdPct?: number | null;
  per?: number | null;
  marketCap?: string | null;
  marketCapRaw?: number | null;
  volume?: number | null;
  bid?: number | null;
  ask?: number | null;
  cedearRatio?: number | null; // e.g. 20 means 20:1
  sector?: string;
  source: DataSourceTag;
  updatedAt: string;
  isCurated: boolean;
  isLiveCatalog?: boolean; // came from full market feed
  fundamentals?: AssetFundamentals;
  composition?: CompositionItem[];
  topHoldings?: CompositionItem[];
  history?: HistoryPoint[];
  studyGuide?: StudyGuideContent;
}

export interface ExternalLinkConfig {
  id: string;
  label: string;
  category: 'graficos' | 'fundamentales' | 'educativo' | 'seguimiento';
  urlTemplate: string; // supports {ticker}
  description: string;
  isDefault?: boolean;
}

export interface JournalEntry {
  id: string;
  date: string;
  title: string;
  ticker?: string;
  type: 'nota_estudio' | 'tesis' | 'regla' | 'escenario' | 'macro';
  content: string;
  // Optional structured thesis fields (study only, never buy/sell signal)
  whyWatchlist?: string;
  indicatorsChecked?: string;
  lessonsLearned?: string;
  updatedAt?: string;
}

export interface MacroNoteSection {
  id: 'tasas' | 'inflacion' | 'cambio' | 'calendario';
  label: string;
  content: string;
  updatedAt: string;
}

export type CalendarEventCategory =
  | 'balance'
  | 'dividendos'
  | 'inflacion'
  | 'tasas'
  | 'bono'
  | 'otro';

export interface MacroCalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  category: CalendarEventCategory;
  ticker?: string;
  notes?: string;
  isExample?: boolean;
}

export interface SimulatedPosition {
  id: string;
  category: Exclude<AssetCategory, 'bitacora' | 'cartera'>;
  ticker: string;
  name?: string;
  quantity: number;
  entryPrice: number;
  currency: 'USD' | 'ARS';
  date: string; // YYYY-MM-DD
  notes?: string;
}

export interface ScenarioSimulation {
  id: string;
  name: string;
  ticker: string;
  initialPriceUsd: number;
  targetPriceUsd: number;
  initialCcl: number;
  scenarioCcl: number;
  cedearRatio: number;
  quantity: number;
  notes: string;
}

export interface ManualAssetOverride {
  price?: number;
  dailyChangePct?: number;
  ytdPct?: number | null;
  per?: number | null;
  marketCap?: string | null;
  updatedAt: string;
}

export interface AppSettings {
  fmpApiKey: string;
  geminiApiKey: string;
  geminiModel: string;
  autoRefreshSeconds: number; // 0 = manual, 30, 60, 300
  showFullCatalogByDefault: boolean;
  customCedearRatios: Record<string, number>;
  manualOverrides: Record<string, ManualAssetOverride>;
  externalLinks: ExternalLinkConfig[];
}

export interface MarketSnapshot {
  updatedAt: string;
  sourceLabel: string;
  indicators: Record<string, IndicatorValue>;
  assets: Asset[];
  inflationHistory: { fecha: string; valor: number }[];
  warnings: string[];
}
