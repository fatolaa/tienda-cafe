// Comprueba que quien entra al panel sea un administrador.
import { redirect } from "next/navigation";
import { clienteConSesion } from "@/lib/supabase/servidor";
import { supabaseConfigurado } from "@/lib/supabase/config";

// Devuelve el cliente de Supabase con la sesión, o manda a la página de inicio de sesión.
export async function exigirAdmin() {
  if (!supabaseConfigurado) redirect("/admin/entrar");
  const supabase = await clienteConSesion();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/entrar");
  const { data: esAdmin } = await supabase.rpc("es_admin");
  if (!esAdmin) redirect("/admin/entrar?error=permiso");
  return { supabase, usuario: user };
}

// Para el área de pedidos (/pedidos): entra un administrador o un encargado de pedidos.
// Devuelve también "esAdmin" para mostrarle al administrador el enlace a su panel.
export async function exigirEncargado() {
  if (!supabaseConfigurado) redirect("/pedidos/entrar");
  const supabase = await clienteConSesion();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/pedidos/entrar");
  const [{ data: puede }, { data: esAdmin }] = await Promise.all([
    supabase.rpc("puede_ver_pedidos"),
    supabase.rpc("es_admin"),
  ]);
  if (!puede) redirect("/pedidos/entrar?error=permiso");
  return { supabase, usuario: user, esAdmin: Boolean(esAdmin) };
}
