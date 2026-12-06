// Etiquetas "Agotado" y "Oferta" sobre la foto del café.
export function EtiquetasCafe({ cafe, className = "" }) {
  if (!cafe.agotado && !(cafe.descuento > 0)) return null;
  return (
    <div className={`flex flex-col items-start gap-1 ${className}`}>
      {cafe.agotado && <span className="bg-texto px-2.5 py-1 text-sm font-medium text-fondo">Agotado</span>}
      {cafe.descuento > 0 && (
        <span className="bg-caramelo px-2.5 py-1 text-sm font-semibold text-texto">−{cafe.descuento}%</span>
      )}
    </div>
  );
}
