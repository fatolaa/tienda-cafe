// Marco del panel de administrador. Solo se ve con una sesión de administrador.
import BotonEnvio from "@/components/admin/BotonEnvio";
import Link from "next/link";
import { exigirAdmin } from "@/lib/admin";
import { salir } from "@/app/admin/acciones";

export const metadata = { title: "Panel", robots: { index: false } };

export default async function LayoutPanel({ children }) {
  const { supabase, usuario } = await exigirAdmin();
  // Cuántas reseñas esperan revisión (si la tabla aún no existe, no muestra nada).
  const { count: porRevisar } = await supabase
    .from("resenas")
    .select("id", { count: "exact", head: true })
    .eq("aprobada", false);
  // Pedidos nuevos (el área de pedidos está aparte, en /pedidos).
  const { count: pedidosNuevos } = await supabase
    .from("pedidos")
    .select("numero", { count: "exact", head: true })
    .eq("estado", "nuevo");
  return (
    <div className="min-h-screen bg-superficie">
      <header className="sticky top-0 z-20 bg-texto text-fondo">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/admin" className="font-titulo text-xl">Panel de la tienda</Link>
          <nav className="flex gap-4 text-sm font-medium">
            <Link href="/admin" className="hover:text-acento">Cafés</Link>
            <Link href="/admin/resenas" className="flex items-center gap-1.5 hover:text-acento">
              Reseñas
              {porRevisar > 0 && (
                <span className="rounded-full bg-acento px-1.5 text-xs font-bold leading-5 text-texto">{porRevisar}</span>
              )}
            </Link>
            <Link href="/admin/ajustes" className="hover:text-acento">Ajustes</Link>
            <Link href="/pedidos" className="flex items-center gap-1.5 hover:text-acento">
              Pedidos
              {pedidosNuevos > 0 && (
                <span className="rounded-full bg-acento px-1.5 text-xs font-bold leading-5 text-texto">{pedidosNuevos}</span>
              )}
            </Link>
            <a href="/" target="_blank" rel="noopener noreferrer" className="hover:text-acento">Ver tienda ↗</a>
          </nav>
          <form action={salir} className="ml-auto flex items-center gap-3 text-sm">
            <span className="hidden text-fondo/70 sm:inline">{usuario.email}</span>
            <BotonEnvio className="rounded-full px-3 py-1 ring-1 ring-fondo/40 hover:bg-fondo/10">Salir</BotonEnvio>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
