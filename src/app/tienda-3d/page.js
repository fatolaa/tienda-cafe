// Versión experimental: la tienda en primera persona (3D), como un videojuego.
// Usa los mismos cafés, precios y carrito que la tienda normal; no reemplaza a ninguna página.
import Tienda3D from "@/components/tienda3d/Tienda3D";
import { ProveedorCarrito } from "@/lib/carrito";
import { obtenerAjustes, obtenerCafes } from "@/lib/datos";

export const revalidate = 300;

export const metadata = {
  title: "Tienda 3D",
  description: "Recorre la tienda en primera persona y elige tu café de las repisas.",
  robots: { index: false },
};

export const viewport = { themeColor: "#243331" };

export default async function PaginaTienda3D() {
  const [cafes, tienda] = await Promise.all([obtenerCafes(), obtenerAjustes()]);
  return (
    <ProveedorCarrito cafes={cafes}>
      <Tienda3D cafes={cafes} tienda={tienda} />
    </ProveedorCarrito>
  );
}
