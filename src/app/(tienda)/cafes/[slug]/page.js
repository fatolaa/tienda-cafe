import Link from "next/link";
import { notFound } from "next/navigation";
import FotoInteractiva from "@/components/FotoInteractiva";
import { EtiquetasCafe } from "@/components/EtiquetasCafe";
import SelectorCompra from "@/components/SelectorCompra";
import NotaEnvio from "@/components/NotaEnvio";
import Desplegable from "@/components/ficha/Desplegable";
import Puntaje from "@/components/ficha/Puntaje";
import Resenas from "@/components/ficha/Resenas";
import Estrellas, { formatoEstrellas } from "@/components/ficha/Estrellas";
import EnlaceResenas from "@/components/ficha/EnlaceResenas";
import {
  IconoComentario,
  IconoMedalla,
  IconoTexto,
  IconoEtiqueta,
  IconoGota,
  IconoGrano,
  IconoLlama,
  IconoMontana,
  IconoTaza,
  IconoUbicacion,
} from "@/components/Iconos";
import { obtenerAjustes, obtenerCafe, obtenerCafes, obtenerResenas, resumenResenas } from "@/lib/datos";
import { supabaseConfigurado } from "@/lib/supabase/config";

// Genera una página por cada café al publicar la tienda.
export async function generateStaticParams() {
  return (await obtenerCafes()).map((cafe) => ({ slug: cafe.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const cafe = await obtenerCafe(slug);
  return cafe ? { title: cafe.nombre, description: cafe.descripcion } : {};
}

export default async function FichaCafe({ params }) {
  const { slug } = await params;
  const [cafe, tienda] = await Promise.all([obtenerCafe(slug), obtenerAjustes()]);
  if (!cafe) notFound();
  const resenas = await obtenerResenas(cafe.id);
  const { total, promedio } = resumenResenas(resenas);

  const caracteristicas = [
    ["Marca", cafe.marca, IconoEtiqueta],
    ["Origen", cafe.origen, IconoUbicacion],
    ["Tueste", cafe.tueste, IconoLlama],
    ["Notas de cata", cafe.notas.join(", "), IconoTaza],
    ["Altura", cafe.altura, IconoMontana],
    ["Proceso", cafe.proceso, IconoGota],
    ["Variedad", cafe.variedad, IconoGrano],
  ].filter(([, valor]) => valor !== null && valor !== undefined && valor !== "");
  const tienePuntaje = cafe.puntaje !== null && cafe.puntaje !== undefined && cafe.puntaje !== "";

  return (
    <section className="mx-auto max-w-6xl px-5 py-8 sm:py-12">
      <nav className="text-sm text-texto-suave">
        <Link href="/" className="hover:underline">Inicio</Link>
        <span className="mx-2">/</span>
        <Link href="/cafes" className="hover:underline">Cafés</Link>
        <span className="mx-2">/</span>
        <span className="text-texto">{cafe.nombre}</span>
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2 md:gap-14">
        {/* La foto acompaña al bajar en computadora, así no queda espacio vacío */}
        <div className="relative md:sticky md:top-28 md:self-start">
          <FotoInteractiva cafe={cafe} className="aspect-[4/5] w-full" />
          <EtiquetasCafe cafe={cafe} className="absolute left-4 top-4" />
        </div>

        <div>
          <Link href={`/cafes?marca=${encodeURIComponent(cafe.marca)}`} className="text-texto-suave hover:text-acento-fuerte hover:underline">
            {cafe.marca}
          </Link>
          <h1 className="mt-1 font-titulo text-4xl leading-tight sm:text-5xl">{cafe.nombre}</h1>
          {total > 0 && (
            <div className="mt-3">
              <EnlaceResenas>
                <Estrellas valor={promedio} tamano={16} />
                <span>
                  {formatoEstrellas(promedio)} ({total} {total === 1 ? "reseña" : "reseñas"})
                </span>
              </EnlaceResenas>
            </div>
          )}
          {cafe.notas.length > 0 && <p className="mt-4 text-lg text-texto-suave">{cafe.notas.join(", ")}</p>}
          <div className="mt-8">
            <SelectorCompra cafe={cafe} tienda={tienda} />
          </div>

          {/* Pestañas que se abren al tocarlas, como en las tiendas grandes */}
          <div className="mt-12 border-t-2 border-texto">
            <Desplegable titulo="Descripción" Icono={IconoTexto} abierto>
              <p className="text-lg leading-relaxed text-texto-suave">{cafe.descripcion}</p>
            </Desplegable>

            <Desplegable titulo="Características" Icono={IconoGrano}>
              <ul className="grid gap-x-8 sm:grid-cols-2">
                {caracteristicas.map(([nombre, valor, Icono]) => (
                  <li key={nombre} className="flex gap-3.5 border-b border-borde py-3.5 last:border-0 sm:[&:nth-last-child(2):nth-child(odd)]:border-0">
                    <span className="mt-0.5 text-musgo"><Icono width={22} height={22} /></span>
                    <div>
                      <p className="text-sm text-texto-suave">{nombre}</p>
                      <p className="font-medium">{valor}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Desplegable>

            {tienePuntaje && (
              <Desplegable titulo="Puntaje de taza" Icono={IconoMedalla} detalle={`${cafe.puntaje} de 100 puntos`}>
                <Puntaje puntaje={Number(cafe.puntaje)} />
              </Desplegable>
            )}

            <Desplegable
              id="resenas"
              titulo="Reseñas"
              Icono={IconoComentario}
              detalle={
                total > 0 ? (
                  <>
                    <Estrellas valor={promedio} tamano={16} />
                    <span>
                      {formatoEstrellas(promedio)} de 5 ({total})
                    </span>
                  </>
                ) : null
              }
            >
              <Resenas cafe={cafe} resenas={resenas} activas={supabaseConfigurado} />
            </Desplegable>
          </div>
        </div>
      </div>

      {/* Entrega, molienda, pago y preguntas: al final */}
      <div className="mt-16 sm:mt-20">
        <NotaEnvio tienda={tienda} />
      </div>
    </section>
  );
}
