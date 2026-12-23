import Link from "next/link";
import TarjetaCafe from "@/components/TarjetaCafe";
import { IconoCubo } from "@/components/Iconos";
import RecorridoCafe from "@/components/portada/RecorridoCafe";
import SiguenosRedes from "@/components/portada/SiguenosRedes";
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
                  className="block whitespace-nowrap rounded-full border-2 border-oliva px-4 py-2 font-medium transition-colors hover:border-texto hover:bg-superficie"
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

      <SiguenosRedes tienda={tienda} />

      {/* Tienda 3D: una sorpresa para quien baja hasta aquí. Va al final, no en la primera pantalla,
          para que la portada la recorran primero (pedido de Fabian, 2026-12-15). */}
      <section className="mx-auto max-w-6xl px-5 pb-16 sm:pb-20">
        <div className="flex flex-col gap-6 rounded-3xl bg-texto px-6 py-8 text-fondo sm:flex-row sm:items-center sm:justify-between sm:px-10 sm:py-10">
          <div className="flex items-start gap-4 sm:items-center sm:gap-6">
            <span className="grid size-12 shrink-0 place-items-center rounded-full ring-1 ring-fondo/30 sm:size-16">
              <IconoCubo width={26} height={26} />
            </span>
            <div>
              <h2 className="font-titulo text-2xl sm:text-3xl">Recorre la tienda en 3D</h2>
              <p className="mt-2 max-w-md leading-relaxed text-fondo/75">
                Entra a nuestro local virtual y elige tus cafés de las repisas, como en una tienda de verdad.
              </p>
            </div>
          </div>
          <Link
            href="/tienda-3d"
            className="inline-block shrink-0 self-start rounded-full bg-fondo px-7 py-3.5 font-semibold text-texto transition-colors hover:bg-acento hover:text-fondo sm:self-center"
          >
            Entrar a la tienda 3D
          </Link>
        </div>
      </section>
    </>
  );
}
