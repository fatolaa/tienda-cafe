// Versión experimental: la tienda en primera persona (3D), como un videojuego.
// Usa los mismos cafés, precios y carrito que la tienda normal; no reemplaza a ninguna página.
import Tienda3D from "@/components/tienda3d/Tienda3D";
import { ProveedorCarrito } from "@/lib/carrito";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { obtenerAjustes, obtenerCafes, obtenerResenasPorCafe } from "@/lib/datos";

export const revalidate = 300;

export const metadata = {
  title: "Tienda 3D",
  description: "Recorre la tienda en primera persona y elige tu café de las repisas.",
  robots: { index: false },
};

export const viewport = { themeColor: "#243331" };

export default async function PaginaTienda3D() {
  const [cafes, tienda, resenas] = await Promise.all([obtenerCafes(), obtenerAjustes(), obtenerResenasPorCafe()]);
  return (
    <ProveedorCarrito cafes={cafes}>
      <Tienda3D cafes={cafes} tienda={tienda} resenas={resenas} resenasActivas={supabaseConfigurado} />
    </ProveedorCarrito>
  );
}
