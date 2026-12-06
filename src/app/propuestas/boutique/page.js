// PROPUESTA 3 · Boutique: editorial y premium. Un café protagonista en grande,
// letra de revista y mucho aire. El vino café como color de fondo del encabezado.
import Link from "next/link";
import { Gloock, Hanken_Grotesk } from "next/font/google";
import BolsaCafe from "@/components/BolsaCafe";
import { obtenerAjustes, obtenerCafes } from "@/lib/datos";
import { precioDesde } from "@/lib/cafes";
import { formatoBs } from "@/lib/formato";
import { metros, region } from "../utiles";

const titulo = Gloock({ subsets: ["latin"], weight: "400", variable: "--letra-titulo" });
const cuerpo = Hanken_Grotesk({ subsets: ["latin"] });

export default async function PropuestaBoutique() {
  const [cafes, tienda] = await Promise.all([obtenerCafes(), obtenerAjustes()]);
  const estrella = [...cafes].sort((a, b) => (b.puntaje ?? 0) - (a.puntaje ?? 0))[0];
  const seleccion = cafes.filter((c) => c.slug !== estrella.slug).slice(0, 3);
  const t = titulo.className;

  return (
    <div className={`${cuerpo.className} bg-fondo text-texto`}>
      <section className="bg-vino text-fondo">
        <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 text-[15px]">
          <nav className="hidden gap-7 sm:flex">
            <span>Cafés</span>
            <span>Marcas</span>
          </nav>
          <span className={`${t} text-2xl`}>{tienda.nombre}</span>
          <nav className="flex gap-7">
            <span className="hidden sm:inline">Preguntas</span>
            <span>Carrito</span>
          </nav>
        </header>

        <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 pb-16 pt-8 md:grid-cols-[1fr_0.8fr] md:pb-24">
          <div>
            <p className="text-fondo/70">El café de la semana</p>
            <h1 className={`${t} mt-3 text-5xl leading-[1.02] sm:text-7xl`}>{estrella.nombre}</h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-fondo/85">{estrella.descripcion}</p>
            <dl className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-fondo/25 pt-5 text-sm">
              <div>
                <dt className="text-fondo/60">Origen</dt>
                <dd className="mt-1 text-base">{region(estrella)}</dd>
              </div>
              <div>
                <dt className="text-fondo/60">Altura</dt>
                <dd className="mt-1 text-base">{metros(estrella)?.toLocaleString("es-BO")} m</dd>
              </div>
              <div>
                <dt className="text-fondo/60">Puntaje</dt>
                <dd className="mt-1 text-base">{estrella.puntaje} / 100</dd>
              </div>
            </dl>
            <div className="mt-9 flex flex-wrap items-center gap-6">
              <Link href={`/cafes/${estrella.slug}`} className="rounded-full bg-acento px-7 py-3.5 font-semibold text-texto hover:bg-acento-suave">
                Comprar desde {formatoBs(precioDesde(estrella))}
              </Link>
              <span className="underline decoration-fondo/40 underline-offset-4">Ver todos los cafés</span>
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-x-6 bottom-0 top-10 rounded-t-full bg-fondo/10" />
            <BolsaCafe cafe={estrella} sinFondo className="relative mx-auto w-full max-w-sm drop-shadow-2xl" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <h2 className={`${t} max-w-xl text-4xl leading-tight sm:text-5xl`}>Una selección corta, elegida taza por taza.</h2>
        <div className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-3">
          {seleccion.map((c) => (
            <article key={c.slug} className="group">
              <div className="flex aspect-[4/5] items-end justify-center bg-superficie px-10 pt-10">
                <BolsaCafe cafe={c} sinFondo className="w-full transition duration-500 group-hover:-translate-y-2" />
              </div>
              <div className="mt-5 flex items-baseline justify-between gap-4">
                <h3 className={`${t} text-2xl`}>{c.nombre}</h3>
                <span className="shrink-0 text-lg">{formatoBs(precioDesde(c))}</span>
              </div>
              <p className="mt-1 text-texto-suave">
                {c.marca}. {c.notas.join(", ")}.
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-texto text-fondo">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-2">
          <p className={`${t} text-3xl leading-snug sm:text-4xl`}>
            Del cafetal de Caranavi a tu taza en {tienda.ciudad}, molido el mismo día.
          </p>
          <ol className="space-y-6 text-lg">
            {[
              ["Elige", "tu café y su tamaño."],
              ["Dinos", "con qué lo preparas: lo molemos a medida."],
              ["Recíbelo", `en casa, en ${tienda.envio.plazo}.`],
            ].map(([a, b], i) => (
              <li key={a} className="flex gap-5 border-b border-fondo/20 pb-6">
                <span className={`${t} text-3xl text-acento`}>{i + 1}</span>
                <span>
                  <strong className="font-semibold">{a}</strong> {b}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-baseline justify-between gap-4 px-5 py-10">
        <span className={`${t} text-2xl`}>{tienda.nombre}</span>
        <span className="text-texto-suave">{tienda.lema}</span>
      </footer>
    </div>
  );
}
