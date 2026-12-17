// Marco del área de pedidos. Separada del panel: un encargado de pedidos entra aquí
// y no puede tocar cafés, precios ni ajustes.
import BotonEnvio from "@/components/admin/BotonEnvio";
import Link from "next/link";
import { exigirEncargado } from "@/lib/admin";
import { salirPedidos } from "@/app/pedidos/acciones";

export const metadata = { title: "Pedidos", robots: { index: false } };

export default async function LayoutPedidos({ children }) {
  const { usuario, esAdmin } = await exigirEncargado();
  return (
    <div className="min-h-screen bg-superficie">
      <header className="sticky top-0 z-20 bg-texto text-fondo">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/pedidos" className="font-titulo text-xl">Pedidos</Link>
          <nav className="flex gap-4 text-sm font-medium">
            {esAdmin && <Link href="/admin" className="hover:text-acento">Panel de la tienda</Link>}
            <a href="/" target="_blank" rel="noopener noreferrer" className="hover:text-acento">Ver tienda ↗</a>
          </nav>
          <form action={salirPedidos} className="ml-auto flex items-center gap-3 text-sm">
            <span className="hidden text-fondo/70 sm:inline">{usuario.email}</span>
            <BotonEnvio className="rounded-full px-3 py-1 ring-1 ring-fondo/40 hover:bg-fondo/10">Salir</BotonEnvio>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
