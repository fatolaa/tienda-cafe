import { Suspense } from "react";
import Catalogo from "@/components/Catalogo";
import { obtenerCafes } from "@/lib/datos";

export const metadata = { title: "Cafés" };

export default async function PaginaCafes() {
  const cafes = await obtenerCafes();
  return (
    <section className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
      <h1 className="font-titulo text-4xl sm:text-5xl">Nuestros cafés</h1>
      <p className="mt-3 max-w-xl text-lg text-texto-suave">Busca, filtra y elige un café para ver sus características, tamaños y precios.</p>
      {/* Suspense es necesario porque el catálogo lee los filtros de la dirección. */}
      <Suspense fallback={<p className="mt-8 text-texto-suave">Cargando cafés…</p>}>
        <Catalogo cafes={cafes} />
      </Suspense>
    </section>
  );
}
