import {
  ArrowLeftRight,
  BookOpen,
  Briefcase,
  Building2,
  Landmark,
  Layers,
} from 'lucide-react';
import type { AssetCategory, IndicatorValue } from '../types/market';
import { formatNumber } from '../utils/format';

interface CategoryNavProps {
  activeCategory: AssetCategory;
  onSelect: (category: AssetCategory) => void;
  counts: Record<AssetCategory, number>;
  indicators: Record<string, IndicatorValue>;
  watchlistCount: number;
}

const CATEGORIES: Array<{
  id: AssetCategory;
  title: string;
  desc: string;
  icon: typeof Building2;
}> = [
  {
    id: 'usa',
    title: 'Acciones EE. UU.',
    desc: 'Empresas en USD, métricas y seguimiento.',
    icon: Building2,
  },
  {
    id: 'cedears',
    title: 'CEDEARs',
    desc: 'Acciones y ETFs en ARS con ratios editables.',
    icon: ArrowLeftRight,
  },
  {
    id: 'etfs',
    title: 'ETFs',
    desc: 'Índices, sectores y composición diversificada.',
    icon: Layers,
  },
  {
    id: 'bonos',
    title: 'Bonos Argentinos',
    desc: 'Renta fija soberana en ARS y especie D.',
    icon: Landmark,
  },
  {
    id: 'cartera',
    title: 'Cartera Simulada',
    desc: 'Paper trading ficticio y diversificación.',
    icon: Briefcase,
  },
  {
    id: 'bitacora',
    title: 'Bitácora y Macro',
    desc: 'Tesis, calendario clave y escenarios.',
    icon: BookOpen,
  },
];

export function CategoryNav({
  activeCategory,
  onSelect,
  counts,
  indicators,
  watchlistCount,
}: CategoryNavProps) {
  return (
    <aside className="category-nav" aria-label="Categorías de estudio">
      <div className="category-nav-label">Categorías</div>

      {CATEGORIES.map((cat) => {
        const Icon = cat.icon;
        const isActive = activeCategory === cat.id;
        return (
          <button
            key={cat.id}
            id={`nav-${cat.id}`}
            type="button"
            className={`category-card ${isActive ? 'active' : ''}`}
            onClick={() => onSelect(cat.id)}
            aria-current={isActive ? 'page' : undefined}
          >
            <div className="category-card-top">
              <span className="category-card-title">
                <Icon size={16} />
                {cat.title}
              </span>
              <span className="category-count">{counts[cat.id]}</span>
            </div>
            <span className="category-card-desc">{cat.desc}</span>
          </button>
        );
      })}

      <div className="sidebar-reference">
        <div className="category-nav-label" style={{ padding: 0 }}>
          Referencias rápidas
        </div>
        {indicators.oficial && (
          <div className="sidebar-ref-row">
            <span>Oficial (venta)</span>
            <span>${formatNumber(indicators.oficial.value, 0)}</span>
          </div>
        )}
        {indicators.blue && (
          <div className="sidebar-ref-row">
            <span>Blue (venta)</span>
            <span>${formatNumber(indicators.blue.value, 0)}</span>
          </div>
        )}
        {indicators.inflacionMensual && (
          <div className="sidebar-ref-row">
            <span>Inflación mensual</span>
            <span>{formatNumber(indicators.inflacionMensual.value, 1)}%</span>
          </div>
        )}
        <div className="sidebar-ref-row">
          <span>En seguimiento (★)</span>
          <span>{watchlistCount}</span>
        </div>
      </div>
    </aside>
  );
}
