import { Activity, Pause, Play, RefreshCw, Settings } from 'lucide-react';
import { getSourceBadgeClass } from '../services/dataProvider';
import type { IndicatorValue } from '../types/market';
import { formatNumber, formatTimeOnly, formatTimestamp } from '../utils/format';

interface TopBarProps {
  indicators: Record<string, IndicatorValue>;
  updatedAt: string;
  sourceLabel: string;
  loading: boolean;
  autoRefreshSeconds: number;
  countdown: number;
  isPaused: boolean;
  onRefresh: () => void;
  onTogglePause: () => void;
  onOpenSettings: () => void;
}

export function TopBar({
  indicators,
  updatedAt,
  sourceLabel,
  loading,
  autoRefreshSeconds,
  countdown,
  isPaused,
  onRefresh,
  onTogglePause,
  onOpenSettings,
}: TopBarProps) {
  const mep = indicators.mep;
  const ccl = indicators.ccl;
  const rp = indicators.riesgoPais;

  const topSourceTag =
    sourceLabel.includes('en vivo')
      ? 'API gratuita (en vivo)'
      : sourceLabel.includes('JSON')
      ? 'JSON local'
      : 'Datos de ejemplo';

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <Activity size={18} />
          </div>
          <div>
            <h1 className="brand-title">Estudio Financiero</h1>
            <p className="brand-subtitle">Terminal educativa · Modo oscuro</p>
          </div>
        </div>

        <div className="indicators-strip" aria-label="Indicadores de referencia">
          {mep && (
            <div className="indicator-pill" title={mep.note || `Fuente: ${mep.source}`}>
              <span className="indicator-label">MEP</span>
              <span className="indicator-value">${formatNumber(mep.value, 2)}</span>
              <span className="indicator-meta">{mep.source === 'API gratuita (en vivo)' ? 'vivo' : 'ref'}</span>
            </div>
          )}
          {ccl && (
            <div className="indicator-pill" title={ccl.note || `Fuente: ${ccl.source}`}>
              <span className="indicator-label">CCL</span>
              <span className="indicator-value">${formatNumber(ccl.value, 2)}</span>
              <span className="indicator-meta">{ccl.source === 'API gratuita (en vivo)' ? 'vivo' : 'ref'}</span>
            </div>
          )}
          {rp && (
            <div className="indicator-pill" title={rp.note || `Fuente: ${rp.source}`}>
              <span className="indicator-label">Riesgo País</span>
              <span className="indicator-value">{formatNumber(Math.round(rp.value), 0)} pts</span>
              <span className="indicator-meta">{rp.source === 'API gratuita (en vivo)' ? 'vivo' : 'ref'}</span>
            </div>
          )}
        </div>

        <div className="topbar-actions">
          <div className="sync-status">
            <span className={`badge ${getSourceBadgeClass(topSourceTag)}`}>
              {sourceLabel}
            </span>
            <span className="sync-time">
              Datos de ref. · {formatTimestamp(updatedAt)}
              {autoRefreshSeconds > 0 && !isPaused ? ` · ${countdown}s` : ''}
            </span>
          </div>

          {autoRefreshSeconds > 0 && (
            <button
              id="btn-toggle-autorefresh"
              className="btn btn-icon"
              onClick={onTogglePause}
              title={isPaused ? 'Reanudar actualización automática' : 'Pausar actualización automática'}
              aria-label={isPaused ? 'Reanudar actualización automática' : 'Pausar actualización automática'}
            >
              {isPaused ? <Play size={15} /> : <Pause size={15} />}
            </button>
          )}

          <button
            id="btn-refresh-now"
            className="btn"
            onClick={onRefresh}
            disabled={loading}
            title="Actualizar cotizaciones ahora"
          >
            <RefreshCw size={14} className={loading ? 'spin' : undefined} />
            <span>{loading ? 'Actualizando' : 'Actualizar'}</span>
          </button>

          <span id="topbar-updated-time" className="refresh-updated-label mono" title={`Última actualización: ${formatTimestamp(updatedAt)}`}>
            Actualizado {formatTimeOnly(updatedAt)}
          </span>

          <button
            id="btn-open-settings"
            className="btn btn-icon"
            onClick={onOpenSettings}
            title="Configuración y API Keys"
            aria-label="Abrir configuración"
          >
            <Settings size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
