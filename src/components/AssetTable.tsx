import { useMemo, useState } from 'react';
import { ArrowUpDown, Calculator, Search, Star } from 'lucide-react';
import { getSourceBadgeClass } from '../services/dataProvider';
import type { Asset, AssetCategory } from '../types/market';
import { calculateCedearMetrics } from '../utils/cedearMath';
import {
  formatCurrency,
  formatDecimalText,
  formatNumber,
  formatPct,
  formatRatio,
} from '../utils/format';

interface AssetTableProps {
  category: Exclude<AssetCategory, 'bitacora' | 'cartera'>;
  assets: Asset[];
  usaLookup: Map<string, Asset>;
  cclValue: number;
  watchlist: string[];
  showFullCatalogDefault: boolean;
  onToggleWatchlist: (ticker: string) => void;
  onSelectAsset: (asset: Asset) => void;
  onSendToCalculator?: (ticker: string) => void;
}

type SortKey = 'ticker' | 'name' | 'price' | 'dailyChangePct' | 'ytdPct' | 'per' | 'volume';

const CATEGORY_COPY: Record<
  Exclude<AssetCategory, 'bitacora' | 'cartera'>,
  { title: string; subtitle: string }
> = {
  usa: {
    title: 'Acciones EE. UU.',
    subtitle: 'Cotizaciones en dólares, métricas fundamentales y catálogo extendido de mercado.',
  },
  cedears: {
    title: 'CEDEARs (BYMA / referencia Balanz)',
    subtitle: 'Incluye columna orientativa en ARS según Dólar CCL y ratios editables.',
  },
  etfs: {
    title: 'ETFs',
    subtitle: 'Fondos cotizados de índices, sectores y commodities con composición de referencia.',
  },
  bonos: {
    title: 'Bonos Argentinos',
    subtitle: 'Títulos soberanos locales en pesos y especie D (MEP).',
  },
};

export function AssetTable({
  category,
  assets,
  usaLookup,
  cclValue,
  watchlist,
  showFullCatalogDefault,
  onToggleWatchlist,
  onSelectAsset,
  onSendToCalculator,
}: AssetTableProps) {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'curated' | 'all' | 'watchlist'>(
    showFullCatalogDefault ? 'all' : 'curated'
  );
  const [sortKey, setSortKey] = useState<SortKey>('ticker');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [limit, setLimit] = useState(60);

  const watchSet = useMemo(() => new Set(watchlist), [watchlist]);

  const curatedCount = useMemo(
    () => assets.filter((a) => a.isCurated).length,
    [assets]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = assets;

    // When user types a search query, search across the entire live catalog automatically
    if (q) {
      list = assets.filter(
        (a) =>
          a.ticker.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          (a.sector ?? '').toLowerCase().includes(q)
      );
    } else if (scope === 'curated') {
      list = assets.filter((a) => a.isCurated);
    } else if (scope === 'watchlist') {
      list = assets.filter((a) => watchSet.has(a.ticker));
    }

    const sorted = [...list].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'ticker') cmp = a.ticker.localeCompare(b.ticker);
      else if (sortKey === 'name') cmp = a.name.localeCompare(b.name);
      else if (sortKey === 'price') cmp = a.price - b.price;
      else if (sortKey === 'dailyChangePct') cmp = a.dailyChangePct - b.dailyChangePct;
      else if (sortKey === 'ytdPct') cmp = (a.ytdPct ?? -9999) - (b.ytdPct ?? -9999);
      else if (sortKey === 'per') cmp = (a.per ?? 9999) - (b.per ?? 9999);
      else if (sortKey === 'volume') cmp = (a.volume ?? 0) - (b.volume ?? 0);
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return sorted;
  }, [assets, query, scope, sortKey, sortDir, watchSet]);

  const visible = filtered.slice(0, limit);
  const copy = CATEGORY_COPY[category];

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'ticker' || key === 'name' ? 'asc' : 'desc');
    }
  };

  return (
    <section className="panel" aria-label={copy.title}>
      <div className="panel-header">
        <div>
          <h2 className="panel-title">{copy.title}</h2>
          <p className="panel-subtitle">{copy.subtitle}</p>
        </div>
        <span className="badge badge-json">
          {filtered.length} resultado{filtered.length === 1 ? '' : 's'}
        </span>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={15} />
          <input
            id={`search-${category}`}
            type="search"
            className="input search-input"
            placeholder="Buscar por ticker o nombre (ej. AAPL, SPY, MELI, AL30)..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(60);
            }}
          />
        </div>

        <div className="filter-pills" role="group" aria-label="Filtro de catálogo">
          <button
            type="button"
            className={`pill-btn ${scope === 'curated' && !query ? 'active' : ''}`}
            onClick={() => {
              setScope('curated');
              setQuery('');
              setLimit(60);
            }}
          >
            Destacados ({curatedCount})
          </button>
          <button
            type="button"
            className={`pill-btn ${scope === 'all' && !query ? 'active' : ''}`}
            onClick={() => {
              setScope('all');
              setQuery('');
              setLimit(60);
            }}
          >
            Todos en vivo ({assets.length})
          </button>
          <button
            type="button"
            className={`pill-btn ${scope === 'watchlist' && !query ? 'active' : ''}`}
            onClick={() => {
              setScope('watchlist');
              setQuery('');
              setLimit(60);
            }}
          >
            Seguimiento ★
          </button>
        </div>
      </div>

      <div
        style={{
          padding: '8px 20px',
          fontSize: 12,
          color: 'var(--text-secondary)',
          borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <span>Tocá cualquier activo para abrir su gráfico, guía y análisis con IA.</span>
        <span className="badge badge-sample">
          Datos de referencia · posible demora (no tiempo real garantizado)
        </span>
      </div>

      <div className="table-wrap">
        {visible.length === 0 ? (
          <div className="empty-state">
            No se encontraron activos para este filtro o búsqueda.
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>
                  <button type="button" className="sort-btn" onClick={() => handleSort('ticker')}>
                    Ticker <ArrowUpDown size={11} />
                  </button>
                </th>
                <th>
                  <button type="button" className="sort-btn" onClick={() => handleSort('name')}>
                    Nombre <ArrowUpDown size={11} />
                  </button>
                </th>
                <th className="num">
                  <button type="button" className="sort-btn" onClick={() => handleSort('price')}>
                    Precio ref. <ArrowUpDown size={11} />
                  </button>
                </th>
                <th className="num">
                  <button type="button" className="sort-btn" onClick={() => handleSort('dailyChangePct')}>
                    Var. diaria <ArrowUpDown size={11} />
                  </button>
                </th>
                {category === 'cedears' && (
                  <>
                    <th className="num">Ratio</th>
                    <th className="num">Est. ARS (CCL)</th>
                  </>
                )}
                <th className="num">
                  <button type="button" className="sort-btn" onClick={() => handleSort('ytdPct')}>
                    YTD % <ArrowUpDown size={11} />
                  </button>
                </th>
                <th className="num">
                  <button type="button" className="sort-btn" onClick={() => handleSort('per')}>
                    PER <ArrowUpDown size={11} />
                  </button>
                </th>
                <th className="num">Cap. / Origen</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((asset) => {
                const isStarred = watchSet.has(asset.ticker);
                const deltaCls =
                  asset.dailyChangePct > 0
                    ? 'delta-pos'
                    : asset.dailyChangePct < 0
                    ? 'delta-neg'
                    : 'delta-flat';
                const ytdCls =
                  asset.ytdPct == null
                    ? 'delta-flat'
                    : asset.ytdPct > 0
                    ? 'delta-pos'
                    : asset.ytdPct < 0
                    ? 'delta-neg'
                    : 'delta-flat';

                let estArs: number | null = null;
                if (category === 'cedears' && asset.cedearRatio && asset.cedearRatio > 0) {
                  const underlying = usaLookup.get(
                    (asset.underlyingTicker || asset.ticker).toUpperCase()
                  );
                  if (underlying) {
                    estArs = calculateCedearMetrics({
                      underlyingUsd: underlying.price,
                      fxRate: cclValue,
                      ratio: asset.cedearRatio,
                      localPriceArs: asset.price,
                    }).cedearArs;
                  }
                }

                return (
                  <tr
                    key={`${asset.category}:${asset.ticker}`}
                    onClick={() => onSelectAsset(asset)}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectAsset(asset);
                      }
                    }}
                  >
                    <td>
                      <div className="ticker-cell">
                        <button
                          type="button"
                          className={`star-btn ${isStarred ? 'starred' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleWatchlist(asset.ticker);
                          }}
                          aria-label={isStarred ? `Quitar ${asset.ticker} de seguimiento` : `Seguir ${asset.ticker}`}
                        >
                          <Star size={14} fill={isStarred ? 'currentColor' : 'none'} />
                        </button>
                        <span className="ticker-sym">{asset.ticker}</span>
                        {category === 'cedears' && onSendToCalculator && (
                          <button
                            type="button"
                            className="row-calc-btn"
                            title={`Cargar ${asset.ticker} en la calculadora`}
                            aria-label={`Cargar ${asset.ticker} en la calculadora`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onSendToCalculator(asset.ticker);
                            }}
                          >
                            <Calculator size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className="asset-name">{asset.name}</span>
                      <span className="asset-sector">{asset.sector || '—'}</span>
                    </td>
                    <td className="num mono">
                      {formatCurrency(asset.price, asset.currency)}
                    </td>
                    <td className={`num mono ${deltaCls}`}>
                      {formatPct(asset.dailyChangePct)}
                    </td>
                    {category === 'cedears' && (
                      <>
                        <td className="num mono" style={{ color: 'var(--text-secondary)' }}>
                          {asset.cedearRatio ? `${formatRatio(asset.cedearRatio)}:1` : '—'}
                        </td>
                        <td className="num mono" style={{ color: 'var(--text-secondary)' }}>
                          {estArs !== null ? formatCurrency(estArs, 'ARS') : '—'}
                        </td>
                      </>
                    )}
                    <td className={`num mono ${ytdCls}`}>{formatPct(asset.ytdPct)}</td>
                    <td className="num mono">
                      {asset.per !== null && asset.per !== undefined
                        ? formatNumber(asset.per, 1)
                        : '—'}
                    </td>
                    <td className="num">
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3 }}>
                        <span className="mono" style={{ fontSize: 12 }}>
                          {asset.marketCap ? formatDecimalText(asset.marketCap) : '—'}
                        </span>
                        <span className={`badge ${getSourceBadgeClass(asset.source)}`}>
                          {asset.source === 'API gratuita (en vivo)' ? 'en vivo' : asset.source}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="table-footer">
        <span>
          Mostrando {visible.length} de {filtered.length} activos · Tocá cualquier fila para abrir su guía de estudio y gráfico.
        </span>
        {filtered.length > limit && (
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setLimit((prev) => prev + 80)}
          >
            Cargar más ({filtered.length - limit} restantes)
          </button>
        )}
      </div>
    </section>
  );
}
