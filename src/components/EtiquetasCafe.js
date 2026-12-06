// Etiquetas "Agotado" y "Oferta" sobre la foto del café.
export function EtiquetasCafe({ cafe, className = "" }) {
  if (!cafe.agotado && !(cafe.descuento > 0)) return null;
  return (
    <div className={`flex flex-col items-start gap-1 ${className}`}>
      {cafe.agotado && (
        <span className="rounded-full bg-texto px-3 py-1 text-xs font-bold uppercase tracking-wide text-fondo">Agotado</span>
      )}
      {cafe.descuento > 0 && (
        <span className="rounded-full bg-caramelo px-3 py-1 text-xs font-bold uppercase tracking-wide text-texto">
          Oferta −{cafe.descuento}%
        </span>
      )}
    </div>
  );
}
