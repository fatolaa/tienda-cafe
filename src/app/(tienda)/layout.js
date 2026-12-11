// Marco de la tienda pública: encabezado, pie, carrito y botón de WhatsApp.
// Los datos vienen de la base de datos; cuando el administrador guarda un cambio, estas páginas se actualizan solas.
import Encabezado from "@/components/Encabezado";
import PiePagina from "@/components/PiePagina";
import BotonWhatsApp from "@/components/BotonWhatsApp";
import VolverTienda3D from "@/components/VolverTienda3D";
import { ProveedorCarrito } from "@/lib/carrito";
import { marcasDe } from "@/lib/cafes";
import { obtenerAjustes, obtenerCafes } from "@/lib/datos";

// Por seguridad, además se vuelven a leer los datos cada 5 minutos.
export const revalidate = 300;

export default async function LayoutTienda({ children }) {
  const [cafes, tienda] = await Promise.all([obtenerCafes(), obtenerAjustes()]);
  return (
    <ProveedorCarrito cafes={cafes}>
      <div className="flex min-h-screen flex-col">
        <Encabezado nombre={tienda.nombre} marcas={marcasDe(cafes)} tienda={tienda} />
        <main className="flex-1">{children}</main>
        <PiePagina tienda={tienda} />
        <BotonWhatsApp tienda={tienda} />
        <VolverTienda3D />
      </div>
    </ProveedorCarrito>
  );
}
