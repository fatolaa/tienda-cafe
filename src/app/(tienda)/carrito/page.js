import VistaCarrito from "@/components/VistaCarrito";
import { obtenerAjustes } from "@/lib/datos";

export const metadata = { title: "Carrito" };

export default async function PaginaCarrito() {
  const tienda = await obtenerAjustes();
  return (
    <section className="mx-auto max-w-5xl px-5 py-12 sm:py-16">
      <h1 className="font-titulo text-4xl sm:text-5xl">Tu carrito</h1>
      <VistaCarrito tienda={tienda} />
    </section>
  );
}
