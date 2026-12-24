export interface CedearMeta {
  name: string;
  ratio: number; // X CEDEARs = 1 underlying share
  underlying: string;
  sector: string;
  isEtf?: boolean;
}

/**
 * Ratios de conversión referenciales vigentes en BYMA (editables por el usuario en la app).
 * Fuente orientativa: programas CEDEAR (Banco Comafi / Caja de Valores).
 * Los ratios pueden cambiar por splits o decisiones corporativas: verificar siempre en fuente oficial.
 */
export const DEFAULT_CEDEAR_META: Record<string, CedearMeta> = {
  // Acciones líderes
  AAPL: { name: 'Apple Inc.', ratio: 20, underlying: 'AAPL', sector: 'Tecnología' },
  MSFT: { name: 'Microsoft Corp.', ratio: 30, underlying: 'MSFT', sector: 'Tecnología' },
  NVDA: { name: 'NVIDIA Corp.', ratio: 24, underlying: 'NVDA', sector: 'Semiconductores' },
  GOOGL: { name: 'Alphabet Inc. (Class A)', ratio: 58, underlying: 'GOOGL', sector: 'Tecnología' },
  AMZN: { name: 'Amazon.com Inc.', ratio: 144, underlying: 'AMZN', sector: 'Consumo / Nube' },
  META: { name: 'Meta Platforms Inc.', ratio: 24, underlying: 'META', sector: 'Tecnología' },
  TSLA: { name: 'Tesla Inc.', ratio: 15, underlying: 'TSLA', sector: 'Automotriz / Energía' },
  MELI: { name: 'MercadoLibre Inc.', ratio: 120, underlying: 'MELI', sector: 'E-commerce / Fintech' },
  KO: { name: 'The Coca-Cola Company', ratio: 5, underlying: 'KO', sector: 'Consumo Masivo' },
  PEP: { name: 'PepsiCo Inc.', ratio: 18, underlying: 'PEP', sector: 'Consumo Masivo' },
  WMT: { name: 'Walmart Inc.', ratio: 18, underlying: 'WMT', sector: 'Consumo / Retail' },
  MCD: { name: "McDonald's Corp.", ratio: 24, underlying: 'MCD', sector: 'Consumo' },
  DIS: { name: 'The Walt Disney Co.', ratio: 12, underlying: 'DIS', sector: 'Medios / Entretenimiento' },
  JPM: { name: 'JPMorgan Chase & Co.', ratio: 15, underlying: 'JPM', sector: 'Financiero' },
  V: { name: 'Visa Inc.', ratio: 18, underlying: 'V', sector: 'Financiero' },
  MA: { name: 'Mastercard Inc.', ratio: 33, underlying: 'MA', sector: 'Financiero' },
  BRKB: { name: 'Berkshire Hathaway (B)', ratio: 22, underlying: 'BRK-B', sector: 'Conglomerado' },
  JNJ: { name: 'Johnson & Johnson', ratio: 15, underlying: 'JNJ', sector: 'Salud' },
  PG: { name: 'Procter & Gamble', ratio: 15, underlying: 'PG', sector: 'Consumo Masivo' },
  XOM: { name: 'Exxon Mobil Corp.', ratio: 10, underlying: 'XOM', sector: 'Energía' },
  CVX: { name: 'Chevron Corp.', ratio: 16, underlying: 'CVX', sector: 'Energía' },
  AMD: { name: 'Advanced Micro Devices', ratio: 10, underlying: 'AMD', sector: 'Semiconductores' },
  INTC: { name: 'Intel Corp.', ratio: 5, underlying: 'INTC', sector: 'Semiconductores' },
  AVGO: { name: 'Broadcom Inc.', ratio: 39, underlying: 'AVGO', sector: 'Semiconductores' },
  NFLX: { name: 'Netflix Inc.', ratio: 48, underlying: 'NFLX', sector: 'Medios / Streaming' },
  ADBE: { name: 'Adobe Inc.', ratio: 44, underlying: 'ADBE', sector: 'Software' },
  CRM: { name: 'Salesforce Inc.', ratio: 18, underlying: 'CRM', sector: 'Software' },
  COST: { name: 'Costco Wholesale', ratio: 48, underlying: 'COST', sector: 'Consumo / Retail' },
  NKE: { name: 'Nike Inc.', ratio: 12, underlying: 'NKE', sector: 'Consumo' },
  SBUX: { name: 'Starbucks Corp.', ratio: 12, underlying: 'SBUX', sector: 'Consumo' },
  NU: { name: 'Nu Holdings Ltd.', ratio: 2, underlying: 'NU', sector: 'Fintech' },
  GLOB: { name: 'Globant S.A.', ratio: 18, underlying: 'GLOB', sector: 'Tecnología' },
  DESP: { name: 'Despegar.com Corp.', ratio: 1, underlying: 'DESP', sector: 'Turismo' },
  BABA: { name: 'Alibaba Group', ratio: 9, underlying: 'BABA', sector: 'E-commerce' },
  VALE: { name: 'Vale S.A.', ratio: 2, underlying: 'VALE', sector: 'Minería' },
  PBR: { name: 'Petróleo Brasileiro (Petrobras)', ratio: 1, underlying: 'PBR', sector: 'Energía' },
  GOLD: { name: 'Barrick Gold Corp.', ratio: 2, underlying: 'GOLD', sector: 'Minería / Oro' },
  TSM: { name: 'Taiwan Semiconductor', ratio: 9, underlying: 'TSM', sector: 'Semiconductores' },
  UNH: { name: 'UnitedHealth Group', ratio: 33, underlying: 'UNH', sector: 'Salud' },
  PLTR: { name: 'Palantir Technologies', ratio: 3, underlying: 'PLTR', sector: 'Software / IA' },
  UBER: { name: 'Uber Technologies', ratio: 2, underlying: 'UBER', sector: 'Tecnología' },
  SPOT: { name: 'Spotify Technology', ratio: 28, underlying: 'SPOT', sector: 'Medios / Streaming' },
  AAL: { name: 'American Airlines Group', ratio: 2, underlying: 'AAL', sector: 'Aerolíneas' },

  // CEDEARs de ETFs (disponibles en BYMA / Balanz)
  SPY: { name: 'SPDR S&P 500 ETF Trust', ratio: 60, underlying: 'SPY', sector: 'Índice EE. UU.', isEtf: true },
  QQQ: { name: 'Invesco QQQ Trust (Nasdaq-100)', ratio: 20, underlying: 'QQQ', sector: 'Índice Tecnológico', isEtf: true },
  DIA: { name: 'SPDR Dow Jones Industrial ETF', ratio: 20, underlying: 'DIA', sector: 'Índice EE. UU.', isEtf: true },
  IWM: { name: 'iShares Russell 2000 ETF', ratio: 10, underlying: 'IWM', sector: 'Small Caps EE. UU.', isEtf: true },
  EWZ: { name: 'iShares MSCI Brazil ETF', ratio: 2, underlying: 'EWZ', sector: 'Regional Brasil', isEtf: true },
  EEM: { name: 'iShares MSCI Emerging Markets', ratio: 5, underlying: 'EEM', sector: 'Mercados Emergentes', isEtf: true },
  GLD: { name: 'SPDR Gold Shares (Oro)', ratio: 50, underlying: 'GLD', sector: 'Commodities / Oro', isEtf: true },
  SLV: { name: 'iShares Silver Trust (Plata)', ratio: 6, underlying: 'SLV', sector: 'Commodities / Plata', isEtf: true },
  XLE: { name: 'Energy Select Sector SPDR', ratio: 2, underlying: 'XLE', sector: 'Sector Energía', isEtf: true },
  XLF: { name: 'Financial Select Sector SPDR', ratio: 2, underlying: 'XLF', sector: 'Sector Financiero', isEtf: true },
  XLK: { name: 'Technology Select Sector SPDR', ratio: 10, underlying: 'XLK', sector: 'Sector Tecnología', isEtf: true },
  XLV: { name: 'Health Care Select Sector SPDR', ratio: 6, underlying: 'XLV', sector: 'Sector Salud', isEtf: true },
  XLP: { name: 'Consumer Staples Select SPDR', ratio: 3, underlying: 'XLP', sector: 'Consumo Defensivo', isEtf: true },
  ARKK: { name: 'ARK Innovation ETF', ratio: 10, underlying: 'ARKK', sector: 'Innovación / Growth', isEtf: true },
  FXI: { name: 'iShares China Large-Cap ETF', ratio: 5, underlying: 'FXI', sector: 'Regional China', isEtf: true },
  EWJ: { name: 'iShares MSCI Japan ETF', ratio: 14, underlying: 'EWJ', sector: 'Regional Japón', isEtf: true },
  IBIT: { name: 'iShares Bitcoin Trust ETF', ratio: 10, underlying: 'IBIT', sector: 'Criptoactivos (ETF)', isEtf: true },
  ETHA: { name: 'iShares Ethereum Trust ETF', ratio: 5, underlying: 'ETHA', sector: 'Criptoactivos (ETF)', isEtf: true },
  VOO: { name: 'Vanguard S&P 500 ETF', ratio: 60, underlying: 'VOO', sector: 'Índice EE. UU.', isEtf: true },
  SH: { name: 'ProShares Short S&P500 (Inverso)', ratio: 8, underlying: 'SH', sector: 'Inverso S&P 500', isEtf: true },
  PSQ: { name: 'ProShares Short QQQ (Inverso)', ratio: 8, underlying: 'PSQ', sector: 'Inverso Nasdaq', isEtf: true },
  TLT: { name: 'iShares 20+ Year Treasury Bond', ratio: 10, underlying: 'TLT', sector: 'Bonos Tesoro EE. UU.', isEtf: true },
  HYG: { name: 'iShares High Yield Corp Bond', ratio: 5, underlying: 'HYG', sector: 'Renta Fija Corp.', isEtf: true },
};

export const DEFAULT_CEDEAR_RATIOS: Record<string, number> = Object.fromEntries(
  Object.entries(DEFAULT_CEDEAR_META).map(([ticker, meta]) => [ticker, meta.ratio])
);

export const KNOWN_ETF_TICKERS = new Set<string>([
  'SPY', 'QQQ', 'VOO', 'IVV', 'VTI', 'DIA', 'IWM', 'EWZ', 'EEM', 'GLD', 'SLV',
  'XLE', 'XLF', 'XLK', 'XLV', 'XLP', 'XLI', 'XLU', 'XLB', 'XLRE', 'XLC', 'XLY',
  'ARKK', 'FXI', 'EWJ', 'IBIT', 'ETHA', 'TLT', 'SHY', 'IEF', 'HYG', 'LQD', 'BND',
  'SCHD', 'VUG', 'VTV', 'SOXX', 'SMH', 'VNQ', 'CQQQ', 'INDA', 'XSMO', 'IGPT',
  'QLD', 'SSO', 'SH', 'PSQ', 'VEA', 'VWO', 'EFA',
]);

export const KNOWN_BOND_NAMES: Record<string, string> = {
  AL30: 'Bono Rep. Argentina USD 2030 (Ley Local)',
  AL35: 'Bono Rep. Argentina USD 2035 (Ley Local)',
  AL29: 'Bono Rep. Argentina USD 2029 (Ley Local)',
  AL41: 'Bono Rep. Argentina USD 2041 (Ley Local)',
  AE38: 'Bono Rep. Argentina USD 2038 (Ley Local)',
  GD30: 'Bono Global USD 2030 (Ley Nueva York)',
  GD35: 'Bono Global USD 2035 (Ley Nueva York)',
  GD29: 'Bono Global USD 2029 (Ley Nueva York)',
  GD38: 'Bono Global USD 2038 (Ley Nueva York)',
  GD41: 'Bono Global USD 2041 (Ley Nueva York)',
  GD46: 'Bono Global USD 2046 (Ley Nueva York)',
  BPOB7: 'BOPREAL Serie 1B USD',
  BPY26: 'BOPREAL Serie 3 USD 2026',
  TX26: 'BONCER 2026 (Ajusta por CER)',
  TX28: 'BONCER 2028 (Ajusta por CER)',
};
