"use client";
import { startTransition, useActionState, useState } from "react";

// Envía un formulario a una acción del servidor SIN borrar lo escrito si hay un error
// (con <form action>, React vacía los campos después de cada envío).
// Las fotos se achican en el navegador antes de subirlas (máx. 1600 px): así varias fotos
// del celular entran en un solo envío y la tienda carga más rápido.
export function useFormulario(accionServidor, estadoInicial = null) {
  const [estado, accion, ocupado] = useActionState(accionServidor, estadoInicial);
  const [preparando, setPreparando] = useState(false);
  async function alEnviar(e) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const fotos = [...datos.entries()].filter(([, v]) => v instanceof File && v.size > 0 && v.type.startsWith("image/"));
    if (fotos.length) {
      setPreparando(true);
      for (const [campo, archivo] of fotos) datos.set(campo, await achicarFoto(archivo));
      setPreparando(false);
    }
    startTransition(() => accion(datos));
  }
  return { estado, ocupado: ocupado || preparando, alEnviar };
}

const LADO_MAXIMO = 1600;

async function achicarFoto(archivo) {
  try {
    const imagen = await createImageBitmap(archivo);
    const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height));
    if (escala === 1 && archivo.size < 1.5 * 1024 * 1024) return archivo;
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.round(imagen.width * escala);
    lienzo.height = Math.round(imagen.height * escala);
    lienzo.getContext("2d").drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
    const blob = await new Promise((listo) => lienzo.toBlob(listo, "image/webp", 0.86));
    if (!blob || blob.size >= archivo.size) return archivo;
    return new File([blob], archivo.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return archivo; // si el navegador no puede leerla, se sube tal cual
  }
}
