"use client";

// Botón de envío que reacciona al instante: apenas se toca, muestra un círculo girando y se
// desactiva hasta que el servidor responde. Sirve dentro de cualquier <form action={...}>.
// Si el formulario tiene varios botones con el mismo "name" (por ejemplo, los estados de un
// pedido), solo gira el que se tocó y los demás se apagan.
// Pedido de Fabian (2026-12-17): en el panel y en pedidos los botones parecían no responder.
import { useFormStatus } from "react-dom";

export function Girando({ className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block size-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none ${className}`}
    />
  );
}

export default function BotonEnvio({ name, value, className = "", children, ...resto }) {
  const { pending, data } = useFormStatus();
  // ¿Es este el botón que se tocó?
  const esEste = pending && (!name || data?.get(name) === String(value));
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      aria-busy={esEste || undefined}
      className={`inline-flex items-center justify-center gap-2 disabled:cursor-wait ${pending && !esEste ? "opacity-50" : ""} ${className}`}
      {...resto}
    >
      {esEste && <Girando />}
      {children}
    </button>
  );
}
