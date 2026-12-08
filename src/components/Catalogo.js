"use client";

// Catálogo con búsqueda, filtros y orden. Los filtros se guardan en la dirección
// (por ejemplo /cafes?marca=Valle+Alto&orden=precio-asc), así se pueden compartir.
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import TarjetaCafe from "@/components/TarjetaCafe";
import { departamento, marcasDe, precioDesde } from "@/lib/cafes";
import { formatoBs } from "@/lib/formato";
import { normalizar } from "@/lib/texto";

const preciosMaximos = [50, 80, 120];

const ordenes = {
  destacados: { etiqueta: "Destacados", comparar: (a, b) => Number(b.destacado) - Number(a.destacado) },
  "precio-asc": { etiqueta: "Precio: menor a mayor", comparar: (a, b) => precioDesde(a) - precioDesde(b) },
  "precio-desc": { etiqueta: "Precio: mayor a menor", comparar: (a, b) => precioDesde(b) - precioDesde(a) },
  puntaje: { etiqueta: "Mayor puntaje", comparar: (a, b) => (b.puntaje ?? 0) - (a.puntaje ?? 0) },
  nombre: { etiqueta: "Nombre (A-Z)", comparar: (a, b) => a.nombre.localeCompare(b.nombre, "es") },
};

function Selector({ etiqueta, valor, cambiar, children }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm text-texto-suave">
      {etiqueta}
      <select
        value={valor}
        onChange={(e) => cambiar(e.target.value)}
        className="border-b border-texto bg-fondo py-2 pr-2 text-[15px] text-texto outline-none focus-visible:border-musgo"
      >
        {children}
      </select>
    </label>
  );
}

function coincideBusqueda(cafe, busqueda) {
  if (!busqueda) return true;
  const texto = normalizar([cafe.nombre, cafe.marca, cafe.origen, cafe.tueste, ...cafe.notas].join(" "));
  return normalizar(busqueda).split(/\s+/).every((palabra) => texto.includes(palabra));
}

export default function Catalogo({ cafes }) {
  const router = useRouter();
  const ruta = usePathname();
  const params = useSearchParams();

  const q = params.get("q") ?? "";
  const marca = params.get("marca") ?? "";
  const tueste = params.get("tueste") ?? "";
  const region = params.get("region") ?? "";
  const hasta = params.get("hasta") ?? "";
  const orden = ordenes[params.get("orden")] ? params.get("orden") : "destacados";

  // Cambia un filtro en la dirección sin recargar la página.
  function cambiar(nombre, valor) {
    const nuevos = new URLSearchParams(params.toString());
    if (valor) nuevos.set(nombre, valor);
    else nuevos.delete(nombre);
    const texto = nuevos.toString();
    router.replace(texto ? `${ruta}?${texto}` : ruta, { scroll: false });
  }

  const marcas = marcasDe(cafes);
  const tuestes = ["Claro", "Medio", "Oscuro"].filter((t) => cafes.some((c) => c.tueste === t));
  const regiones = [...new Set(cafes.map(departamento))].sort();

  const visibles = cafes
    .filter(
      (c) =>
        coincideBusqueda(c, q) &&
        (!marca || c.marca === marca) &&
        (!tueste || c.tueste === tueste) &&
        (!region || departamento(c) === region) &&
        (!hasta || precioDesde(c) <= Number(hasta))
    )
    .sort(ordenes[orden].comparar);

  const hayFiltros = q || marca || tueste || region || hasta;

  return (
    <>
      <div className="mt-8 border-y border-borde py-6">
        <label className="flex flex-col gap-1.5 text-sm text-texto-suave">
          Buscar
          <input
            type="search"
            value={q}
            onChange={(e) => cambiar("q", e.target.value)}
            placeholder="Nombre, marca, origen o sabor (por ejemplo: chocolate)"
            className="rounded-full border border-borde px-4 py-2.5 text-[15px] text-texto outline-none focus:border-texto"
          />
        </label>
        <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-3 lg:grid-cols-5">
          <Selector etiqueta="Marca" valor={marca} cambiar={(v) => cambiar("marca", v)}>
            <option value="">Todas</option>
            {marcas.map((m) => <option key={m} value={m}>{m}</option>)}
          </Selector>
          <Selector etiqueta="Tueste" valor={tueste} cambiar={(v) => cambiar("tueste", v)}>
            <option value="">Todos</option>
            {tuestes.map((t) => <option key={t} value={t}>{t}</option>)}
          </Selector>
          <Selector etiqueta="Origen" valor={region} cambiar={(v) => cambiar("region", v)}>
            <option value="">Todos</option>
            {regiones.map((r) => <option key={r} value={r}>{r}</option>)}
          </Selector>
          <Selector etiqueta="Precio" valor={hasta} cambiar={(v) => cambiar("hasta", v)}>
            <option value="">Cualquiera</option>
            {preciosMaximos.map((p) => <option key={p} value={p}>Hasta {formatoBs(p)}</option>)}
          </Selector>
          <Selector etiqueta="Ordenar por" valor={orden} cambiar={(v) => cambiar("orden", v === "destacados" ? "" : v)}>
            {Object.entries(ordenes).map(([clave, { etiqueta }]) => (
              <option key={clave} value={clave}>{etiqueta}</option>
            ))}
          </Selector>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-4 text-texto-suave">
        <p>{visibles.length === 1 ? "1 café" : `${visibles.length} cafés`}</p>
        {hayFiltros && (
          <button
            type="button"
            onClick={() => router.replace(orden === "destacados" ? ruta : `${ruta}?orden=${orden}`, { scroll: false })}
            className="font-medium text-acento-fuerte underline decoration-1 underline-offset-4"
          >
            Quitar filtros
          </button>
        )}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
        {visibles.map((cafe) => (
          <TarjetaCafe key={cafe.slug} cafe={cafe} />
        ))}
      </div>
      {visibles.length === 0 && (
        <p className="mt-8 text-texto-suave">No encontramos cafés con esa búsqueda o esos filtros.</p>
      )}
    </>
  );
}
