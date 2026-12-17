// Mantiene viva la sesión del administrador. Solo corre en /admin, así la tienda sigue siendo rápida.
import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { urlSupabase, clavePublica, supabaseConfigurado } from "@/lib/supabase/config";

export async function middleware(request) {
  let respuesta = NextResponse.next({ request });
  if (!supabaseConfigurado) return respuesta;

  const supabase = createServerClient(urlSupabase, clavePublica, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (lista) => {
        lista.forEach(({ name, value }) => request.cookies.set(name, value));
        respuesta = NextResponse.next({ request });
        lista.forEach(({ name, value, options }) => respuesta.cookies.set(name, value, options));
      },
    },
  });
  // Renueva la sesión si venció. getClaims() la revisa aquí mismo (sin ir a Supabase en cada
  // clic) cuando el proyecto firma las sesiones con claves nuevas; si no, consulta como antes.
  await supabase.auth.getClaims();
  return respuesta;
}

export const config = { matcher: ["/admin/:path*", "/pedidos/:path*"] };
