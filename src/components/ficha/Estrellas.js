// Estrellas de calificación. Acepta decimales (4,5 pinta media estrella).
const camino = "m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z";

export default function Estrellas({ valor, tamano = 18, className = "" }) {
  const porcentaje = Math.max(0, Math.min(5, valor)) * 20;
  const fila = (clase) => (
    <span className={`flex gap-0.5 ${clase}`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width={tamano} height={tamano} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
          <path d={camino} fill="currentColor" />
        </svg>
      ))}
    </span>
  );
  return (
    <span
      role="img"
      aria-label={`${formatoEstrellas(valor)} de 5 estrellas`}
      className={`relative inline-flex ${className}`}
    >
      {fila("text-borde")}
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${porcentaje}%` }}>
        {fila("text-caramelo")}
      </span>
    </span>
  );
}

// 4.666 → "4,7" (formato de Bolivia, con coma)
export function formatoEstrellas(valor) {
  return valor.toLocaleString("es-BO", { minimumFractionDigits: Number.isInteger(valor) ? 0 : 1, maximumFractionDigits: 1 });
}
