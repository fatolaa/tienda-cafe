"use server";

// Acciones del área de pedidos (/pedidos). La usan administradores y encargados de pedidos.
// La base de datos vuelve a comprobar el permiso y solo deja cambiar el ESTADO del pedido.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clienteConSesion } from "@/lib/supabase/servidor";
import { exigirEncargado } from "@/lib/admin";
import { estadosPedido } from "@/lib/pedidos";

const texto = (datos, campo) => String(datos.get(campo) ?? "").trim();

export async function entrarPedidos(_estado, datos) {
  const supabase = await clienteConSesion();
  const { error } = await supabase.auth.signInWithPassword({
    email: texto(datos, "email"),
    password: String(datos.get("password") ?? ""),
  });
  if (error) return { error: "Correo o contraseña incorrectos." };
  const { data: puede } = await supabase.rpc("puede_ver_pedidos");
  if (!puede) {
    await supabase.auth.signOut();
    return { error: "Esta cuenta no tiene permiso para ver los pedidos." };
  }
  redirect("/pedidos");
}

export async function salirPedidos() {
  const supabase = await clienteConSesion();
  await supabase.auth.signOut();
  redirect("/pedidos/entrar");
}

export async function cambiarEstadoPedido(datos) {
  const { supabase } = await exigirEncargado();
  const estado = texto(datos, "estado");
  if (!estadosPedido.some((e) => e.valor === estado)) return;
  await supabase.from("pedidos").update({ estado }).eq("numero", Number(texto(datos, "numero")));
  revalidatePath("/pedidos");
}

// Borrar un pedido: solo administradores (para pedidos de prueba o falsos). La base de datos
// también lo impide a los encargados: su regla de borrado exige es_admin().
export async function eliminarPedido(datos) {
  const { supabase, esAdmin } = await exigirEncargado();
  if (!esAdmin) return;
  await supabase.from("pedidos").delete().eq("numero", Number(texto(datos, "numero")));
  revalidatePath("/pedidos");
}
