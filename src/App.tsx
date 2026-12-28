import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { AssetDetailModal } from './components/AssetDetailModal';
import { AssetTable } from './components/AssetTable';
import { CategoryNav } from './components/CategoryNav';
import { CedearCalculator } from './components/CedearCalculator';
import { DisclaimerBanner } from './components/DisclaimerBanner';
import { MacroAndJournal } from './components/MacroAndJournal';
import { PortfolioSimulator } from './components/PortfolioSimulator';
import { SettingsModal } from './components/SettingsModal';
import { TopBar } from './components/TopBar';
import { DEFAULT_CEDEAR_RATIOS } from './data/cedearRatios';
import { DEFAULT_ASSETS, DEFAULT_INDICATORS } from './data/defaultAssets';
import { loadMarketSnapshot } from './services/dataProvider';
import {
  loadAssetNotes,
  loadCalendarEvents,
  loadJournal,
  loadMacroNotes,
  loadPortfolio,
  loadScenarios,
  loadSettings,
  loadWatchlist,
  saveAssetNotes,
  saveCalendarEvents,
  saveJournal,
  saveMacroNotes,
  savePortfolio,
  saveScenarios,
  saveSettings,
  saveWatchlist,
} from './services/storage';
import type {
  AppSettings,
  Asset,
  AssetCategory,
  JournalEntry,
  MacroCalendarEvent,
  MacroNoteSection,
  ManualAssetOverride,
  MarketSnapshot,
  ScenarioSimulation,
  SimulatedPosition,
} from './types/market';

export function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [activeCategory, setActiveCategory] = useState<AssetCategory>('cedears');
  const [snapshot, setSnapshot] = useState<MarketSnapshot>({
    updatedAt: new Date().toISOString(),
    sourceLabel: 'Cargando fuentes...',
    indicators: DEFAULT_INDICATORS,
    assets: DEFAULT_ASSETS,
    inflationHistory: [],
    warnings: [],
  });
  const [loading, setLoading] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [countdown, setCountdown] = useState(() => settings.autoRefreshSeconds || 60);

  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [calcTicker, setCalcTicker] = useState('AAPL');
  const [calcPulse, setCalcPulse] = useState(0);
  const calcSectionRef = useRef<HTMLElement>(null);

  const [assetNotes, setAssetNotes] = useState<Record<string, string>>(() => loadAssetNotes());
  const [journal, setJournal] = useState<JournalEntry[]>(() => loadJournal());
  const [macroNotes, setMacroNotes] = useState<MacroNoteSection[]>(() => loadMacroNotes());
  const [calendarEvents, setCalendarEvents] = useState<MacroCalendarEvent[]>(() => loadCalendarEvents());
  const [portfolio, setPortfolio] = useState<SimulatedPosition[]>(() => loadPortfolio());
  const [scenarios, setScenarios] = useState<ScenarioSimulation[]>(() => loadScenarios());
  const [watchlist, setWatchlist] = useState<string[]>(() => loadWatchlist());

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const refreshData = useCallback(async (overrideSettings?: AppSettings) => {
    setLoading(true);
    try {
      const targetSettings = overrideSettings ?? settingsRef.current;
      const next = await loadMarketSnapshot(targetSettings);
      setSnapshot(next);
      setCountdown(targetSettings.autoRefreshSeconds || 60);
      setSelectedAsset((prev) => {
        if (!prev) return null;
        return (
          next.assets.find(
            (a) => a.category === prev.category && a.ticker === prev.ticker
          ) ?? prev
        );
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Auto-refresh loop with live countdown
  useEffect(() => {
    if (settings.autoRefreshSeconds <= 0 || isPaused) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          void refreshData();
          return settings.autoRefreshSeconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [settings.autoRefreshSeconds, isPaused, refreshData]);

  const byCategory = useMemo(() => {
    return {
      usa: snapshot.assets.filter((a) => a.category === 'usa'),
      cedears: snapshot.assets.filter((a) => a.category === 'cedears'),
      etfs: snapshot.assets.filter((a) => a.category === 'etfs'),
      bonos: snapshot.assets.filter((a) => a.category === 'bonos'),
    };
  }, [snapshot.assets]);

  // Single unified lookup map shared by both CedearCalculator and AssetTable
  const usaLookup = useMemo(() => {
    const map = new Map<string, Asset>();
    for (const a of byCategory.etfs) map.set(a.ticker.toUpperCase(), a);
    for (const a of byCategory.usa) map.set(a.ticker.toUpperCase(), a);
    return map;
  }, [byCategory.usa, byCategory.etfs]);

  const handleSendToCalculator = useCallback((ticker: string) => {
    setCalcTicker(ticker.toUpperCase());
    setCalcPulse((p) => p + 1);
    window.setTimeout(() => {
      calcSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  }, []);

  const counts: Record<AssetCategory, number> = {
    usa: byCategory.usa.length,
    cedears: byCategory.cedears.length,
    etfs: byCategory.etfs.length,
    bonos: byCategory.bonos.length,
    cartera: portfolio.length,
    bitacora: journal.length,
  };

  const cclValue = snapshot.indicators.ccl?.value ?? 1750;
  const mepValue = snapshot.indicators.mep?.value ?? 1660;

  const handleToggleWatchlist = (ticker: string) => {
    const next = watchlist.includes(ticker)
      ? watchlist.filter((t) => t !== ticker)
      : [...watchlist, ticker];
    setWatchlist(next);
    saveWatchlist(next);
  };

  const handleSaveSettings = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
    setCountdown(next.autoRefreshSeconds || 60);
    void refreshData(next);
  };

  const handleAfterImport = () => {
    const loaded = loadSettings();
    setSettings(loaded);
    setAssetNotes(loadAssetNotes());
    setJournal(loadJournal());
    setMacroNotes(loadMacroNotes());
    setCalendarEvents(loadCalendarEvents());
    setPortfolio(loadPortfolio());
    setScenarios(loadScenarios());
    setWatchlist(loadWatchlist());
    void refreshData(loaded);
  };

  const handleUpdateRatio = (ticker: string, ratio: number) => {
    const next: AppSettings = {
      ...settings,
      customCedearRatios: {
        ...settings.customCedearRatios,
        [ticker.toUpperCase()]: ratio,
      },
    };
    setSettings(next);
    saveSettings(next);
    void refreshData(next);
  };

  const handleResetRatios = () => {
    const next: AppSettings = {
      ...settings,
      customCedearRatios: { ...DEFAULT_CEDEAR_RATIOS },
    };
    setSettings(next);
    saveSettings(next);
    void refreshData(next);
  };

  const handleSaveOverride = (asset: Asset, override: ManualAssetOverride) => {
    const key = `${asset.category}:${asset.ticker.toUpperCase()}`;
    const next: AppSettings = {
      ...settings,
      manualOverrides: {
        ...settings.manualOverrides,
        [key]: override,
      },
    };
    setSettings(next);
    saveSettings(next);
    void refreshData(next);
  };

  const handleClearOverride = (asset: Asset) => {
    const key = `${asset.category}:${asset.ticker.toUpperCase()}`;
    const rest = { ...settings.manualOverrides };
    delete rest[key];
    delete rest[asset.ticker.toUpperCase()];
    const next: AppSettings = { ...settings, manualOverrides: rest };
    setSettings(next);
    saveSettings(next);
    void refreshData(next);
  };

  const handleSaveAssetNote = (ticker: string, text: string) => {
    const next = { ...assetNotes, [ticker.toUpperCase()]: text };
    setAssetNotes(next);
    saveAssetNotes(next);
  };

  const handleSaveJournal = (entries: JournalEntry[]) => {
    setJournal(entries);
    saveJournal(entries);
  };

  const handleSaveMacro = (notes: MacroNoteSection[]) => {
    setMacroNotes(notes);
    saveMacroNotes(notes);
  };

  const handleSaveCalendar = (events: MacroCalendarEvent[]) => {
    setCalendarEvents(events);
    saveCalendarEvents(events);
  };

  const handleSavePortfolio = (positions: SimulatedPosition[]) => {
    setPortfolio(positions);
    savePortfolio(positions);
  };

  const handleSaveScenarios = (list: ScenarioSimulation[]) => {
    setScenarios(list);
    saveScenarios(list);
  };

  return (
    <div className="app-shell">
      <TopBar
        indicators={snapshot.indicators}
        updatedAt={snapshot.updatedAt}
        sourceLabel={snapshot.sourceLabel}
        loading={loading}
        autoRefreshSeconds={settings.autoRefreshSeconds}
        countdown={countdown}
        isPaused={isPaused}
        onRefresh={() => void refreshData()}
        onTogglePause={() => setIsPaused((p) => !p)}
        onOpenSettings={() => setShowSettings(true)}
      />

      <DisclaimerBanner />

      <main className="workspace">
        <CategoryNav
          activeCategory={activeCategory}
          onSelect={setActiveCategory}
          counts={counts}
          indicators={snapshot.indicators}
          watchlistCount={watchlist.length}
        />

        <div className="main-content">
          {snapshot.warnings.length > 0 && (
            <div className="warning-banner" role="status">
              <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                {snapshot.warnings.map((w, i) => (
                  <div key={i}>{w}</div>
                ))}
              </div>
            </div>
          )}

          {activeCategory === 'bitacora' ? (
            <MacroAndJournal
              indicators={snapshot.indicators}
              inflationHistory={snapshot.inflationHistory}
              macroNotes={macroNotes}
              calendarEvents={calendarEvents}
              journal={journal}
              scenarios={scenarios}
              watchlist={watchlist}
              onSaveMacroNotes={handleSaveMacro}
              onSaveCalendarEvents={handleSaveCalendar}
              onSaveJournal={handleSaveJournal}
              onSaveScenarios={handleSaveScenarios}
            />
          ) : activeCategory === 'cartera' ? (
            <PortfolioSimulator
              positions={portfolio}
              assets={snapshot.assets}
              watchlist={watchlist}
              cclValue={cclValue}
              mepValue={mepValue}
              updatedAt={snapshot.updatedAt}
              onSavePositions={handleSavePortfolio}
              onSelectAsset={setSelectedAsset}
            />
          ) : (
            <>
              {activeCategory === 'cedears' && (
                <CedearCalculator
                  ref={calcSectionRef}
                  selectedTicker={calcTicker}
                  onSelectTicker={setCalcTicker}
                  selectionPulse={calcPulse}
                  cclValue={cclValue}
                  mepValue={mepValue}
                  updatedAt={snapshot.updatedAt}
                  cedears={byCategory.cedears}
                  usaLookup={usaLookup}
                  customRatios={settings.customCedearRatios}
                  onUpdateRatio={handleUpdateRatio}
                  onResetRatios={handleResetRatios}
                />
              )}

              <AssetTable
                key={activeCategory}
                category={activeCategory}
                assets={byCategory[activeCategory]}
                usaLookup={usaLookup}
                cclValue={cclValue}
                watchlist={watchlist}
                showFullCatalogDefault={settings.showFullCatalogByDefault}
                onToggleWatchlist={handleToggleWatchlist}
                onSelectAsset={setSelectedAsset}
                onSendToCalculator={
                  activeCategory === 'cedears' ? handleSendToCalculator : undefined
                }
              />
            </>
          )}
        </div>
      </main>

      {selectedAsset && (
        <AssetDetailModal
          asset={selectedAsset}
          cclValue={cclValue}
          settings={settings}
          externalLinks={settings.externalLinks}
          note={assetNotes[selectedAsset.ticker.toUpperCase()] ?? ''}
          onSaveNote={handleSaveAssetNote}
          onSaveOverride={handleSaveOverride}
          onClearOverride={handleClearOverride}
          onUpdateCedearRatio={handleUpdateRatio}
          onClose={() => setSelectedAsset(null)}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onSave={handleSaveSettings}
          onAfterImport={handleAfterImport}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}

export default App;
