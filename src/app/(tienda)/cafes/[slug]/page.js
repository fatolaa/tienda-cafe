import Link from "next/link";
import { notFound } from "next/navigation";
import FotoCafe from "@/components/FotoCafe";
import { EtiquetasCafe } from "@/components/EtiquetasCafe";
import SelectorCompra from "@/components/SelectorCompra";
import NotaEnvio from "@/components/NotaEnvio";
import { obtenerAjustes, obtenerCafe, obtenerCafes } from "@/lib/datos";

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

  const caracteristicas = [
    ["Marca", cafe.marca],
    ["Origen", cafe.origen],
    ["Tueste", cafe.tueste],
    ["Notas de cata", cafe.notas.join(", ")],
    ["Altura", cafe.altura],
    ["Proceso", cafe.proceso],
    ["Variedad", cafe.variedad],
    ["Puntaje de taza", cafe.puntaje],
  ].filter(([, valor]) => valor !== null && valor !== undefined && valor !== "");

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
        <div className="relative">
          <FotoCafe cafe={cafe} className="aspect-[4/5] w-full" />
          <EtiquetasCafe cafe={cafe} className="absolute left-4 top-4" />
        </div>

        <div>
          <Link href={`/cafes?marca=${encodeURIComponent(cafe.marca)}`} className="text-texto-suave hover:text-acento-fuerte hover:underline">
            {cafe.marca}
          </Link>
          <h1 className="mt-1 font-titulo text-4xl leading-tight sm:text-5xl">{cafe.nombre}</h1>
          <p className="mt-5 text-lg leading-relaxed text-texto-suave">{cafe.descripcion}</p>
          <div className="mt-8">
            <SelectorCompra cafe={cafe} tienda={tienda} />
          </div>
          <div className="mt-6">
            <NotaEnvio tienda={tienda} />
          </div>
        </div>
      </div>

      <div className="mt-16 sm:mt-20">
        <h2 className="font-titulo text-3xl">Características</h2>
        <dl className="mt-6 grid border-t-2 border-texto sm:grid-cols-2 sm:gap-x-12">
          {caracteristicas.map(([nombre, valor]) => (
            <div key={nombre} className="grid grid-cols-[9rem_1fr] gap-4 border-b border-borde py-4">
              <dt className="text-texto-suave">{nombre}</dt>
              <dd className="font-medium">{valor}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
