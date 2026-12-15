// Entrada al área de pedidos: para administradores y encargados de pedidos.
import Link from "next/link";
import { redirect } from "next/navigation";
import FormularioEntrar from "@/components/admin/FormularioEntrar";
import { entrarPedidos } from "@/app/pedidos/acciones";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { clienteConSesion } from "@/lib/supabase/servidor";

export const metadata = { title: "Entrar a pedidos", robots: { index: false } };

export default async function EntrarPedidos({ searchParams }) {
  const { error } = await searchParams;

  if (supabaseConfigurado) {
    const supabase = await clienteConSesion();
    const { data } = await supabase.auth.getUser();
    if (data.user && error !== "permiso") {
      const { data: puede } = await supabase.rpc("puede_ver_pedidos");
      if (puede) redirect("/pedidos");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-superficie px-4 py-12">
      <div className="w-full max-w-sm rounded-2xl bg-fondo p-6 shadow-sm ring-1 ring-borde sm:p-8">
        <p className="text-sm font-semibold text-acento-fuerte">Pedidos de la tienda</p>
        <h1 className="mt-2 font-titulo text-3xl">Entrar</h1>
        <div className="mt-6">
          {supabaseConfigurado ? (
            <FormularioEntrar
              accion={entrarPedidos}
              errorInicial={error === "permiso" ? "Esta cuenta no tiene permiso para ver los pedidos." : null}
            />
          ) : (
            <p className="text-sm text-texto-suave">
              Los pedidos todavía no están conectados a la base de datos. Falta configurar Supabase en Vercel.
            </p>
          )}
        </div>
        <Link href="/" className="mt-6 block text-center text-sm font-semibold text-acento-fuerte hover:underline">
          Volver a la tienda
        </Link>
      </div>
    </main>
  );
}
