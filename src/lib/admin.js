// Comprueba que quien entra al panel sea un administrador.
//
// Rapidez (pedido de Fabian, 2026-12-17: los botones tardaban en reaccionar):
// - La sesión se lee con getClaims(), que revisa la firma de la sesión aquí mismo en vez de
//   preguntarle al servidor de Supabase en cada clic (si el proyecto aún usa la firma antigua,
//   Supabase hace la consulta como antes: nunca es menos seguro).
// - cache(): el marco (layout) y la página piden lo mismo en la misma visita; con cache() se
//   pregunta una sola vez.
import { cache } from "react";
import { redirect } from "next/navigation";
import { clienteConSesion } from "@/lib/supabase/servidor";
import { supabaseConfigurado } from "@/lib/supabase/config";

// Usuario de la sesión (id y correo), o null si no hay sesión válida.
async function usuarioDeSesion(supabase) {
  const { data, error } = await supabase.auth.getClaims();
  const datos = data?.claims;
  if (error || !datos?.sub) return null;
  return { id: datos.sub, email: datos.email };
}

// Devuelve el cliente de Supabase con la sesión, o manda a la página de inicio de sesión.
export const exigirAdmin = cache(async () => {
  if (!supabaseConfigurado) redirect("/admin/entrar");
  const supabase = await clienteConSesion();
  const usuario = await usuarioDeSesion(supabase);
  if (!usuario) redirect("/admin/entrar");
  const { data: esAdmin } = await supabase.rpc("es_admin");
  if (!esAdmin) redirect("/admin/entrar?error=permiso");
  return { supabase, usuario };
});

// Para el área de pedidos (/pedidos): entra un administrador o un encargado de pedidos.
// Devuelve también "esAdmin" para mostrarle al administrador el enlace a su panel.
export const exigirEncargado = cache(async () => {
  if (!supabaseConfigurado) redirect("/pedidos/entrar");
  const supabase = await clienteConSesion();
  const usuario = await usuarioDeSesion(supabase);
  if (!usuario) redirect("/pedidos/entrar");
  const [{ data: puede }, { data: esAdmin }] = await Promise.all([
    supabase.rpc("puede_ver_pedidos"),
    supabase.rpc("es_admin"),
  ]);
  if (!puede) redirect("/pedidos/entrar?error=permiso");
  return { supabase, usuario, esAdmin: Boolean(esAdmin) };
});
