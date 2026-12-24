import { Info } from 'lucide-react';

export function DisclaimerBanner() {
  return (
    <div className="disclaimer-bar" role="note" aria-label="Aviso educativo">
      <div className="disclaimer-inner">
        <Info size={15} />
        <span>
          <strong>Uso exclusivamente educativo y de observación:</strong> esta herramienta no brinda
          recomendaciones de compra ni venta, no es un &quot;oráculo&quot; y ningún indicador garantiza
          movimientos futuros. Los datos gratuitos pueden presentar retrasos o límites. Operar dinero real
          en plataformas financieras requiere cumplir con las normas vigentes y la mayoría de edad (18 años).
        </span>
      </div>
    </div>
  );
}
