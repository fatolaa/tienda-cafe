// Piezas de formulario del panel, todas con el mismo estilo.
export function Campo({ etiqueta, ayuda, children }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{etiqueta}</span>
      {ayuda && <span className="mt-0.5 block text-xs text-texto-suave">{ayuda}</span>}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

export const estiloEntrada =
  "rounded-lg border border-borde bg-fondo px-3 py-2.5 text-base outline-none focus:border-texto focus:ring-2 focus:ring-acento";

// Por defecto ocupa todo el ancho; pasa otra clase de ancho (w-28, flex-1...) para cambiarlo.
export function Entrada({ className = "w-full", ...props }) {
  return <input {...props} className={`${estiloEntrada} ${className}`} />;
}

export function Interruptor({ nombre, etiqueta, ayuda, marcado }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-fondo p-3 ring-1 ring-borde">
      <input type="checkbox" name={nombre} defaultChecked={marcado} className="mt-1 size-5 accent-texto" />
      <span>
        <span className="block text-sm font-semibold">{etiqueta}</span>
        {ayuda && <span className="block text-xs text-texto-suave">{ayuda}</span>}
      </span>
    </label>
  );
}

export function Seccion({ titulo, children }) {
  return (
    <section className="rounded-2xl bg-superficie p-5 ring-1 ring-borde sm:p-6">
      <h2 className="font-titulo text-xl">{titulo}</h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

export function Aviso({ tipo = "error", children }) {
  const estilos = tipo === "ok" ? "bg-oliva/30 ring-oliva" : "bg-musgo/10 ring-musgo/40 text-musgo";
  return (
    <p role={tipo === "ok" ? "status" : "alert"} className={`rounded-xl px-4 py-3 text-sm font-medium ring-1 ${estilos}`}>
      {children}
    </p>
  );
}
