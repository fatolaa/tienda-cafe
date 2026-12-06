// Detalles de identidad boliviana, usados con medida sobre una base minimalista.

// Pallay: franja angosta con rombos, inspirada en los tejidos del aguayo.
// Se repite sola a lo ancho y usa solo colores de la paleta.
export function Pallay({ className = "" }) {
  // El dibujo está en globals.css (clase .pallay) para poder repetirlo sin JavaScript.
  return <div aria-hidden="true" className={`pallay ${className}`} />;
}

// Rombo andino: separador y viñeta.
export function Rombo({ className = "bg-vino" }) {
  return <span aria-hidden="true" className={`inline-block size-2 shrink-0 rotate-45 ${className}`} />;
}
