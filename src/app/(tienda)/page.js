import Link from "next/link";
import TarjetaCafe from "@/components/TarjetaCafe";
import RecorridoCafe from "@/components/portada/RecorridoCafe";
import { marcasDe } from "@/lib/cafes";
import { obtenerAjustes, obtenerCafes } from "@/lib/datos";

export default async function Inicio() {
  const [cafes, tienda] = await Promise.all([obtenerCafes(), obtenerAjustes()]);
  // Cuatro cafés: primero los destacados en el panel y, si faltan, los siguientes del catálogo.
  const destacados = [...cafes.filter((c) => c.destacado), ...cafes.filter((c) => !c.destacado)].slice(0, 4);
  const marcas = marcasDe(cafes);

  return (
    <>
      <RecorridoCafe ciudad={tienda.ciudad} />

      {/* Marcas: en celular, una fila de botones que se desliza de lado; en computadora, en línea */}
      <section className="border-y border-borde">
        <div className="mx-auto max-w-6xl py-6 sm:flex sm:items-center sm:gap-8 sm:px-5">
          <h2 className="px-5 text-texto-suave sm:px-0">Marcas</h2>
          <ul className="mt-3 flex gap-2 overflow-x-auto px-5 pb-1 sm:mt-0 sm:flex-wrap sm:gap-3 sm:overflow-visible sm:px-0 sm:pb-0">
            {marcas.map((marca) => (
              <li key={marca} className="shrink-0">
                <Link
                  href={`/cafes?marca=${encodeURIComponent(marca)}`}
                  className="block whitespace-nowrap rounded-full border border-borde px-4 py-2 transition-colors hover:border-texto"
                >
                  {marca}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-titulo text-[1.75rem] sm:text-4xl">Para empezar</h2>
          <Link href="/cafes" className="shrink-0 whitespace-nowrap font-medium text-acento-fuerte underline decoration-1 underline-offset-4 hover:decoration-2">
            Ver todos
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {destacados.map((cafe) => (
            <TarjetaCafe key={cafe.slug} cafe={cafe} />
          ))}
        </div>
      </section>

    </>
  );
}
