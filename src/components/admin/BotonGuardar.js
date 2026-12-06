"use client";

// Botón que muestra "Guardando…" mientras el servidor trabaja.
export default function BotonGuardar({ ocupado, children = "Guardar cambios", className = "" }) {
  return (
    <button
      type="submit"
      disabled={ocupado}
      className={`rounded-full bg-acento px-6 py-3 font-bold text-texto transition hover:bg-acento-suave disabled:opacity-60 ${className}`}
    >
      {ocupado ? "Guardando…" : children}
    </button>
  );
}
