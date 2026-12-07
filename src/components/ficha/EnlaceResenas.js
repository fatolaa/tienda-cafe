"use client";
// Resumen de estrellas junto al nombre: al tocarlo abre la pestaña de reseñas y baja hasta ella.
export default function EnlaceResenas({ children }) {
  return (
    <a
      href="#resenas"
      onClick={(e) => {
        const pestana = document.getElementById("resenas");
        if (!pestana) return;
        e.preventDefault();
        pestana.open = true;
        pestana.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }}
      className="inline-flex items-center gap-2 text-sm text-texto-suave hover:text-texto"
    >
      {children}
    </a>
  );
}
