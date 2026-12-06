"use client";
import { startTransition, useActionState } from "react";

// Envía un formulario a una acción del servidor SIN borrar lo escrito si hay un error
// (con <form action>, React vacía los campos después de cada envío).
export function useFormulario(accionServidor, estadoInicial = null) {
  const [estado, accion, ocupado] = useActionState(accionServidor, estadoInicial);
  function alEnviar(e) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    startTransition(() => accion(datos));
  }
  return { estado, ocupado, alEnviar };
}
