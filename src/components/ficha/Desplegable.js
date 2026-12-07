// Pestaña que se abre y se cierra al tocarla (sin JavaScript, con <details>).
export default function Desplegable({ id, titulo, detalle, abierto = false, children }) {
  return (
    <details id={id} open={abierto} className="group scroll-mt-28 border-b border-borde">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 [&::-webkit-details-marker]:hidden">
        <span className="flex items-baseline gap-3">
          <span className="font-titulo text-xl sm:text-2xl">{titulo}</span>
          {detalle && <span className="text-texto-suave">{detalle}</span>}
        </span>
        {/* Una cruz que gira: "+" cerrado, "×" abierto */}
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="shrink-0 text-vino transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none"
        >
          <path d="M12 4v16M4 12h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </summary>
      <div className="pb-8">{children}</div>
    </details>
  );
}
