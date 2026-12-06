// Cliente de Supabase con la sesión del administrador (guardada en cookies).
// Las reglas de seguridad de la base de datos deciden qué puede hacer.
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { urlSupabase, clavePublica } from "./config";

export async function clienteConSesion() {
  const almacen = await cookies();
  return createServerClient(urlSupabase, clavePublica, {
    cookies: {
      getAll: () => almacen.getAll(),
      setAll: (lista) => {
        try {
          lista.forEach(({ name, value, options }) => almacen.set(name, value, options));
        } catch {
          // Desde una página (no una acción) no se pueden escribir cookies; el middleware las renueva.
        }
      },
    },
  });
}
