import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Download,
  KeyRound,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { DEFAULT_EXTERNAL_LINKS } from '../data/externalLinks';
import { exportBackupJson, importBackupJson } from '../services/storage';
import type { AppSettings, ExternalLinkConfig } from '../types/market';

interface SettingsModalProps {
  settings: AppSettings;
  onSave: (next: AppSettings) => void;
  onAfterImport: () => void;
  onClose: () => void;
}

export function SettingsModal({
  settings,
  onSave,
  onAfterImport,
  onClose,
}: SettingsModalProps) {
  const [fmpApiKey, setFmpApiKey] = useState(settings.fmpApiKey);
  const [geminiApiKey, setGeminiApiKey] = useState(settings.geminiApiKey);
  const [geminiModel, setGeminiModel] = useState(settings.geminiModel);
  const [autoRefreshSeconds, setAutoRefreshSeconds] = useState(settings.autoRefreshSeconds);
  const [showFullCatalogByDefault, setShowFullCatalogByDefault] = useState(
    settings.showFullCatalogByDefault
  );
  const [links, setLinks] = useState<ExternalLinkConfig[]>(settings.externalLinks);
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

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

  const handleSave = () => {
    onSave({
      ...settings,
      fmpApiKey: fmpApiKey.trim(),
      geminiApiKey: geminiApiKey.trim(),
      geminiModel: geminiModel.trim() || 'gemini-2.5-flash',
      autoRefreshSeconds,
      showFullCatalogByDefault,
      externalLinks: links,
    });
    setStatusMsg('Configuración guardada en este navegador.');
    setTimeout(() => onClose(), 650);
  };

  const handleAddLink = () => {
    if (!newLinkLabel.trim() || !newLinkUrl.trim().startsWith('http')) return;
    setLinks((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        label: newLinkLabel.trim(),
        category: 'seguimiento',
        urlTemplate: newLinkUrl.trim(),
        description: 'Enlace personalizado agregado por vos.',
      },
    ]);
    setNewLinkLabel('');
    setNewLinkUrl('');
  };

  const handleExport = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `respaldo-estudio-financiero-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Respaldo JSON exportado (sin incluir tus API Keys por seguridad).');
  };

  const handleImportFile = async (file?: File) => {
    if (!file) return;
    try {
      const text = await file.text();
      importBackupJson(text);
      onAfterImport();
      setStatusMsg('Respaldo importado correctamente.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'No se pudo importar el archivo.');
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      onClick={onClose}
    >
      <div className="modal-dialog narrow" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 id="settings-title" className="panel-title">
              Configuración, APIs y respaldo
            </h2>
            <p className="panel-subtitle">
              Todo se guarda localmente en tu dispositivo (localStorage).
            </p>
          </div>
          <button type="button" className="btn btn-icon" onClick={onClose} aria-label="Cerrar configuración">
            <X size={17} />
          </button>
        </div>

        <div className="modal-body">
          <div className="warning-banner" style={{ marginBottom: 0 }}>
            <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              <strong>Seguridad:</strong> nunca ingreses contraseñas de brokers (ej. Balanz),
              datos bancarios ni información personal sensible. Las API Keys opcionales se
              guardan solo en este navegador y no se envían a ningún servidor propio.
            </span>
          </div>

          <section>
            <h3 className="section-title">
              <KeyRound size={14} /> API Keys opcionales (planes gratuitos)
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field-group">
                <label className="field-label" htmlFor="cfg-fmp">
                  Financial Modeling Prep API Key (fundamentales adicionales)
                </label>
                <input
                  id="cfg-fmp"
                  type="password"
                  className="input mono"
                  placeholder="Opcional — dejá vacío para usar APIs públicas y datos locales"
                  value={fmpApiKey}
                  onChange={(e) => setFmpApiKey(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="cfg-gemini">
                  Gemini API Key (para el botón &quot;Analizar con IA&quot;)
                </label>
                <input
                  id="cfg-gemini"
                  type="password"
                  className="input mono"
                  placeholder="Opcional — pegá tu clave de Google AI Studio"
                  value={geminiApiKey}
                  onChange={(e) => setGeminiApiKey(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="cfg-model">Modelo de Gemini</label>
                <input
                  id="cfg-model"
                  className="input mono"
                  value={geminiModel}
                  onChange={(e) => setGeminiModel(e.target.value)}
                />
              </div>
            </div>
          </section>

          <hr className="divider" />

          <section>
            <h3 className="section-title">Actualización periódica y catálogo</h3>
            <div className="calc-grid">
              <div className="field-group">
                <label className="field-label" htmlFor="cfg-refresh">Frecuencia automática</label>
                <select
                  id="cfg-refresh"
                  className="select"
                  value={autoRefreshSeconds}
                  onChange={(e) => setAutoRefreshSeconds(Number(e.target.value))}
                >
                  <option value={30}>Cada 30 segundos</option>
                  <option value={60}>Cada 60 segundos (recomendado)</option>
                  <option value={300}>Cada 5 minutos</option>
                  <option value={0}>Solo manual</option>
                </select>
              </div>
              <div className="field-group">
                <label className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginTop: 22 }}>
                  <input
                    type="checkbox"
                    checked={showFullCatalogByDefault}
                    onChange={(e) => setShowFullCatalogByDefault(e.target.checked)}
                  />
                  Mostrar catálogo completo en vivo al abrir
                </label>
              </div>
            </div>
          </section>

          <hr className="divider" />

          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <h3 className="section-title" style={{ margin: 0 }}>
                Referencias externas editables
              </h3>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setLinks(DEFAULT_EXTERNAL_LINKS)}
              >
                <RotateCcw size={12} /> Restablecer
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
              {links.map((l) => (
                <div
                  key={l.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    padding: '6px 10px',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: 12,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <strong>{l.label}</strong>
                    <div className="mono" style={{ color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {l.urlTemplate}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-icon btn-sm"
                    onClick={() => setLinks((prev) => prev.filter((item) => item.id !== l.id))}
                    aria-label={`Quitar ${l.label}`}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
            <div className="calc-grid">
              <input
                className="input"
                placeholder="Nombre (ej. Balanz)"
                value={newLinkLabel}
                onChange={(e) => setNewLinkLabel(e.target.value)}
              />
              <input
                className="input mono"
                placeholder="https://...{ticker}"
                value={newLinkUrl}
                onChange={(e) => setNewLinkUrl(e.target.value)}
              />
              <button type="button" className="btn" onClick={handleAddLink}>
                <Plus size={14} /> Agregar enlace
              </button>
            </div>
          </section>

          <hr className="divider" />

          <section>
            <h3 className="section-title">Sincronizar tablet Android ↔ iPhone (respaldo JSON)</h3>
            <p className="panel-subtitle" style={{ marginTop: 0, marginBottom: 10 }}>
              Exportá tus notas, bitácora, ratios y escenarios para importarlos en otro dispositivo. Las API Keys no se incluyen en el archivo exportado.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button type="button" className="btn" onClick={handleExport}>
                <Download size={14} /> Exportar respaldo JSON
              </button>
              <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
                <Upload size={14} /> Importar respaldo JSON
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".json,application/json"
                style={{ display: 'none' }}
                onChange={(e) => handleImportFile(e.target.files?.[0])}
              />
            </div>
          </section>

          {statusMsg && (
            <div className="badge badge-live" style={{ alignSelf: 'flex-start', padding: '6px 10px' }}>
              {statusMsg}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="btn" onClick={onClose}>
              Cancelar
            </button>
            <button id="btn-save-settings" type="button" className="btn btn-primary" onClick={handleSave}>
              Guardar configuración
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
