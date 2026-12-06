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
    <section className="mx-auto max-w-6xl px-4 py-10">
      <nav className="text-sm text-texto-suave">
        <Link href="/" className="hover:underline">Inicio</Link> /{" "}
        <Link href="/cafes" className="hover:underline">Cafés</Link> / {cafe.nombre}
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="relative">
          <FotoCafe cafe={cafe} className="aspect-[5/6] w-full rounded-2xl" />
          <EtiquetasCafe cafe={cafe} className="absolute left-4 top-4" />
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-texto-suave">{cafe.marca}</p>
          <h1 className="mt-1 font-titulo text-4xl">{cafe.nombre}</h1>
          <p className="mt-4 text-lg text-texto-suave">{cafe.descripcion}</p>
          <div className="mt-8">
            <SelectorCompra cafe={cafe} tienda={tienda} />
          </div>
          <div className="mt-6">
            <NotaEnvio tienda={tienda} />
          </div>
        </div>
      </div>

      <div className="mt-14 max-w-2xl">
        <h2 className="font-titulo text-2xl">Características</h2>
        <dl className="mt-4 divide-y divide-borde rounded-2xl bg-superficie ring-1 ring-borde">
          {caracteristicas.map(([nombre, valor]) => (
            <div key={nombre} className="grid grid-cols-2 px-5 py-3 text-sm">
              <dt className="text-texto-suave">{nombre}</dt>
              <dd className="font-medium">{valor}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
