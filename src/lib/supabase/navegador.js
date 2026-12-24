"use client";

// Cliente de Supabase en el navegador, con la sesión del administrador (la misma de las cookies).
// Se usa solo para subir archivos grandes (escaneos 3D) directo al depósito, sin pasar por el
// servidor de la tienda, que no acepta envíos tan pesados. Las reglas de la base deciden si puede.
import { createBrowserClient } from "@supabase/ssr";
import { urlSupabase, clavePublica } from "./config";

let cliente = null;
export function clienteNavegador() {
  if (!cliente) cliente = createBrowserClient(urlSupabase, clavePublica);
  return cliente;
}
