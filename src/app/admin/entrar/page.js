import Link from "next/link";
import { redirect } from "next/navigation";
import FormularioEntrar from "@/components/admin/FormularioEntrar";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { clienteConSesion } from "@/lib/supabase/servidor";

export const metadata = { title: "Entrar al panel", robots: { index: false } };

export default async function Entrar({ searchParams }) {
  const { error } = await searchParams;

  if (supabaseConfigurado) {
    // Si ya tiene sesión de administrador, directo al panel.
    const supabase = await clienteConSesion();
    const { data } = await supabase.auth.getUser();
    if (data.user && error !== "permiso") {
      const { data: esAdmin } = await supabase.rpc("es_admin");
      if (esAdmin) redirect("/admin");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-superficie px-4 py-12">
      <div className="w-full max-w-sm rounded-2xl bg-fondo p-6 shadow-sm ring-1 ring-borde sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-acento-fuerte">Panel de la tienda</p>
        <h1 className="mt-2 font-titulo text-3xl">Entrar</h1>
        <div className="mt-6">
          {supabaseConfigurado ? (
            <FormularioEntrar errorInicial={error === "permiso" ? "Esta cuenta no tiene permiso para administrar la tienda." : null} />
          ) : (
            <p className="text-sm text-texto-suave">
              El panel todavía no está conectado a la base de datos. Falta configurar Supabase en Vercel.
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
