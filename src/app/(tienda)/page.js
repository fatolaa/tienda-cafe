import Link from "next/link";
import TarjetaCafe from "@/components/TarjetaCafe";
import PerfilAltura from "@/components/PerfilAltura";
import { Rombo } from "@/components/Andino";
import { marcasDe, metros } from "@/lib/cafes";
import { obtenerAjustes, obtenerCafes } from "@/lib/datos";

export default async function Inicio() {
  const [cafes, tienda] = await Promise.all([obtenerCafes(), obtenerAjustes()]);
  // Cuatro cafés: primero los destacados en el panel y, si faltan, los siguientes del catálogo.
  const destacados = [...cafes.filter((c) => c.destacado), ...cafes.filter((c) => !c.destacado)].slice(0, 4);
  const marcas = marcasDe(cafes);
  const alturas = cafes.map(metros).filter(Boolean);
  const pasos = [
    { titulo: "Elige tu café", texto: "Filtra por marca, origen o tueste y abre la ficha para ver su sabor." },
    { titulo: "Escoge tamaño y molienda", texto: "Cada tamaño tiene su precio. Lo molemos según tu cafetera." },
    { titulo: "Pide por WhatsApp", texto: `Confirmamos tu pedido y el pago, y te lo llevamos en ${tienda.ciudad}.` },
  ];

  return (
    <>
      <section className="mx-auto max-w-6xl px-5 pt-12 sm:pt-20">
        <h1 className="max-w-4xl font-titulo text-[2.6rem] leading-[1.02] sm:text-7xl">
          Las mejores marcas de café boliviano, en una sola tienda
        </h1>
        <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-lg text-lg leading-relaxed text-texto-suave">
            {alturas.length > 1
              ? `Cafés de los Yungas y los valles de Bolivia, cultivados entre ${Math.min(...alturas).toLocaleString("es-BO")} y ${Math.max(...alturas).toLocaleString("es-BO")} metros. Toca uno en la montaña para conocerlo.`
              : `${tienda.lema}.`}
          </p>
          <Link
            href="/cafes"
            className="self-start rounded-full bg-acento px-7 py-3.5 font-semibold text-texto transition-colors hover:bg-acento-suave sm:self-auto"
          >
            Ver todos los cafés
          </Link>
        </div>
        {/* En celular la montaña se desliza de lado para que los nombres se lean bien. */}
        <div className="-mx-5 mt-10 overflow-x-auto px-5 pb-2 sm:mx-0 sm:mt-6 sm:overflow-visible sm:px-0">
          <div className="min-w-[680px] sm:min-w-0">
            <PerfilAltura cafes={cafes} />
          </div>
        </div>
        <p className="mt-2 text-sm text-texto-suave sm:hidden">Desliza para ver todos los cafés.</p>
      </section>

      <section className="mt-16 border-y border-borde">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-5 py-6">
          <span className="text-texto-suave">Marcas</span>
          {marcas.map((marca) => (
            <Link
              key={marca}
              href={`/cafes?marca=${encodeURIComponent(marca)}`}
              className="flex items-center gap-3 font-titulo text-xl hover:text-acento-fuerte sm:text-2xl"
            >
              <Rombo className="bg-caramelo" />
              {marca}
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-titulo text-3xl sm:text-4xl">Para empezar</h2>
          <Link href="/cafes" className="font-medium text-acento-fuerte underline decoration-1 underline-offset-4 hover:decoration-2">
            Todos los cafés
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {destacados.map((cafe) => (
            <TarjetaCafe key={cafe.slug} cafe={cafe} />
          ))}
        </div>
      </section>

      <section id="como-comprar" className="scroll-mt-24 border-t border-borde">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <h2 className="font-titulo text-3xl sm:text-4xl">Cómo comprar</h2>
          <ol className="mt-10 grid gap-10 sm:grid-cols-3 sm:gap-8">
            {pasos.map((paso, i) => (
              <li key={paso.titulo} className="border-t-2 border-texto pt-5">
                <span className="font-titulo text-4xl text-vino">{i + 1}</span>
                <h3 className="mt-3 text-lg font-semibold">{paso.titulo}</h3>
                <p className="mt-1 text-texto-suave">{paso.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
