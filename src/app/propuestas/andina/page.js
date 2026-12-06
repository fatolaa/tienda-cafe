// PROPUESTA 1 · Andina: franjas inspiradas en el aguayo, letra con cuerpo, las marcas al frente.
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import BolsaCafe from "@/components/BolsaCafe";
import { obtenerAjustes, obtenerCafes } from "@/lib/datos";
import { marcasDe, precioDesde } from "@/lib/cafes";
import { formatoBs } from "@/lib/formato";
import { metros, region } from "../utiles";

const letra = Bricolage_Grotesque({ subsets: ["latin"], weight: ["400", "500", "700", "800"] });

// Franja de colores tipo aguayo, hecha solo con la paleta de la tienda.
function Aguayo({ alto = "h-3" }) {
  const franjas = ["bg-vino", "bg-acento", "bg-texto", "bg-caramelo", "bg-salvia", "bg-oliva", "bg-vino", "bg-texto"];
  return (
    <div className={`flex ${alto} w-full`} aria-hidden="true">
      {franjas.map((c, i) => (
        <div key={i} className={`${c} flex-1`} />
      ))}
    </div>
  );
}

function Rombo({ className = "" }) {
  return <span aria-hidden="true" className={`inline-block size-2.5 rotate-45 ${className}`} />;
}

export default async function PropuestaAndina() {
  const [cafes, tienda] = await Promise.all([obtenerCafes(), obtenerAjustes()]);
  const destacados = cafes.filter((c) => c.destacado).slice(0, 3);
  const vitrina = cafes.slice(0, 6);
  const marcas = marcasDe(cafes);

  return (
    <div className={`${letra.className} bg-fondo text-texto`}>
      <Aguayo alto="h-2" />
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <span className="text-2xl font-extrabold tracking-tight">{tienda.nombre}</span>
        <nav className="hidden gap-7 text-[15px] font-medium sm:flex">
          <span>Cafés</span>
          <span>Marcas</span>
          <span>Cómo comprar</span>
        </nav>
        <span className="rounded-full bg-texto px-4 py-2 text-sm font-medium text-fondo">Carrito (0)</span>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-6 md:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="text-[44px] font-extrabold leading-[0.95] tracking-tight sm:text-7xl">
            El café de Bolivia, de todas sus marcas.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-texto-suave">
            De los Yungas, Caranavi y Samaipata. Elegimos lo mejor de {marcas.length} tostadores bolivianos y te lo llevamos a
            casa en {tienda.ciudad}.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/cafes" className="rounded-full bg-acento px-7 py-3.5 text-lg font-bold text-texto hover:bg-acento-suave">
              Ver los cafés
            </Link>
            <span className="rounded-full px-7 py-3.5 text-lg font-medium ring-2 ring-texto">Cómo comprar</span>
          </div>
        </div>
        <div className="relative overflow-hidden rounded-[2rem] bg-texto pt-10">
          <div className="relative mx-auto flex h-72 max-w-md sm:h-96 items-end justify-center">
            {destacados.map((c, i) => (
              <div
                key={c.slug}
                className="absolute bottom-4 w-40 drop-shadow-2xl sm:w-56"
                style={{ transform: `translateX(${(i - 1) * 120}px) rotate(${(i - 1) * 8}deg)`, zIndex: i === 1 ? 2 : 1 }}
              >
                <BolsaCafe cafe={c} sinFondo className="w-full" />
              </div>
            ))}
          </div>
          <Aguayo alto="h-6" />
        </div>
      </section>

      <section className="bg-texto py-7 text-fondo">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-3 px-5 text-2xl font-bold sm:text-3xl">
          {marcas.map((m, i) => (
            <span key={m} className="flex items-center gap-6">
              {i > 0 && <Rombo className="bg-acento" />}
              {m}
            </span>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-4xl font-extrabold tracking-tight">Para empezar</h2>
          <span className="text-lg font-semibold text-acento-fuerte underline decoration-2 underline-offset-4">Todos los cafés</span>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-3">
          {vitrina.map((c) => (
            <article key={c.slug}>
              <div className="overflow-hidden rounded-2xl" style={{ backgroundColor: `${c.color}26` }}>
                <BolsaCafe cafe={c} sinFondo className="aspect-square w-full p-4" />
              </div>
              <p className="mt-3 text-sm font-medium text-texto-suave">{c.marca}</p>
              <h3 className="text-xl font-bold leading-tight">{c.nombre}</h3>
              <p className="mt-1 text-[15px] text-texto-suave">
                {region(c)}, {metros(c)?.toLocaleString("es-BO")} m
              </p>
              <p className="mt-2 text-lg font-bold">Desde {formatoBs(precioDesde(c))}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-superficie">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-4xl font-extrabold tracking-tight">Así compras</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-3">
            {[
              ["Elige tu café", "Filtra por marca, región o tueste y abre la ficha para ver su sabor."],
              ["Escoge tamaño y molienda", "Lo molemos al preparar tu pedido, según tu cafetera."],
              ["Pide por WhatsApp", `Confirmamos el pago y te lo llevamos en ${tienda.ciudad}.`],
            ].map(([t, d], i) => (
              <li key={t} className="border-t-4 border-texto pt-5">
                <span className="text-5xl font-extrabold text-vino">{i + 1}</span>
                <h3 className="mt-2 text-xl font-bold">{t}</h3>
                <p className="mt-1 text-texto-suave">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer className="bg-texto text-fondo">
        <div className="mx-auto max-w-6xl px-5 py-12 text-lg">
          <p className="text-3xl font-extrabold">{tienda.nombre}</p>
          <p className="mt-2 text-fondo/70">{tienda.lema}</p>
        </div>
        <Aguayo alto="h-3" />
      </footer>
    </div>
  );
}
