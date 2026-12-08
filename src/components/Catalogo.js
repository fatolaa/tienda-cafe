"use client";

// Catálogo con búsqueda, filtros y orden. Los filtros se guardan en la dirección
// (por ejemplo /cafes?marca=Valle+Alto&orden=precio-asc), así se pueden compartir.
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import TarjetaCafe from "@/components/TarjetaCafe";
import { IconoFiltros, IconoLupa } from "@/components/Iconos";
import { departamento, marcasDe, precioDesde } from "@/lib/cafes";
import { formatoBs } from "@/lib/formato";
import { normalizar } from "@/lib/texto";

const preciosMaximos = [50, 80, 120];
const nivelTueste = { Claro: 1, Medio: 2, Oscuro: 3 };

const ordenes = {
  destacados: { etiqueta: "Destacados", comparar: (a, b) => Number(b.destacado) - Number(a.destacado) },
  "precio-asc": { etiqueta: "Precio: menor a mayor", comparar: (a, b) => precioDesde(a) - precioDesde(b) },
  "precio-desc": { etiqueta: "Precio: mayor a menor", comparar: (a, b) => precioDesde(b) - precioDesde(a) },
  puntaje: { etiqueta: "Mayor puntaje", comparar: (a, b) => (b.puntaje ?? 0) - (a.puntaje ?? 0) },
  nombre: { etiqueta: "Nombre (A-Z)", comparar: (a, b) => a.nombre.localeCompare(b.nombre, "es") },
};

// Botón tipo píldora: amarillo lima cuando está elegido.
function Chip({ activo, onClick, children, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activo}
      className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acento ${
        activo ? "bg-acento font-medium text-texto" : "text-fondo ring-1 ring-fondo/30 hover:bg-fondo/10 hover:ring-fondo/60"
      } ${className}`}
    >
      {children}
    </button>
  );
}

// Nivel de tueste en puntos: claro 1, medio 2, oscuro 3.
function PuntosTueste({ nivel }) {
  return (
    <span className="flex gap-0.5" aria-hidden="true">
      {[1, 2, 3].map((n) => (
        <span key={n} className={`size-1.5 rounded-full ${n <= nivel ? "bg-current" : "bg-current opacity-25"}`} />
      ))}
    </span>
  );
}

// Lista desplegable con forma de píldora y su nombre adentro ("Origen: Todos").
function Selector({ etiqueta, valor, cambiar, activo, children }) {
  return (
    <label
      className={`relative inline-flex max-w-full shrink-0 items-center rounded-full border text-[15px] transition-colors focus-within:border-texto ${
        activo ? "border-texto bg-texto text-fondo" : "border-borde bg-fondo text-texto hover:border-texto"
      }`}
    >
      <span className={`pointer-events-none pl-4 ${activo ? "text-fondo/70" : "text-texto-suave"}`}>{etiqueta}:</span>
      <select
        value={valor}
        onChange={(e) => cambiar(e.target.value)}
        className="min-w-0 cursor-pointer appearance-none truncate bg-transparent py-2 pl-1.5 pr-9 font-medium outline-none [&>option]:text-texto"
      >
        {children}
      </select>
      <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-3.5 size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M6 9l6 6 6-6" />
      </svg>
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
  // Recuerda el último cambio pedido, para no perder un filtro tocado hace un instante
  // (la dirección tarda un momento en actualizarse).
  const pendiente = useRef(null);
  useEffect(() => {
    pendiente.current = null;
  }, [params]);
  function cambiar(nombre, valor) {
    const nuevos = new URLSearchParams(pendiente.current ?? params.toString());
    if (valor) nuevos.set(nombre, valor);
    else nuevos.delete(nombre);
    const texto = nuevos.toString();
    pendiente.current = texto;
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

  // Filtros elegidos, para mostrarlos como etiquetas que se quitan con una "x".
  const activos = [
    q && { nombre: "q", texto: `“${q}”` },
    marca && { nombre: "marca", texto: marca },
    tueste && { nombre: "tueste", texto: `Tueste ${tueste.toLowerCase()}` },
    region && { nombre: "region", texto: region },
    hasta && { nombre: "hasta", texto: `Hasta ${formatoBs(Number(hasta))}` },
  ].filter(Boolean);

  // Botón flotante "Filtros": aparece cuando el panel de filtros sale de la pantalla.
  const panel = useRef(null);
  const buscador = useRef(null);
  const final = useRef(null);
  const [panelFuera, setPanelFuera] = useState(false);
  const [alFinal, setAlFinal] = useState(false);
  useEffect(() => {
    // Se muestra cuando el panel quedó arriba y se esconde al llegar al final de la lista (para no tapar el pie).
    const observador = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.target === panel.current) setPanelFuera(!e.isIntersecting && e.boundingClientRect.top < 0);
        else setAlFinal(e.isIntersecting || e.boundingClientRect.top < 0);
      }
    });
    observador.observe(panel.current);
    observador.observe(final.current);
    return () => observador.disconnect();
  }, []);
  const verFlotante = panelFuera && !alFinal;

  function volverAFiltros() {
    const movimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    panel.current.scrollIntoView({ behavior: movimiento, block: "center" });
    buscador.current.focus({ preventScroll: true });
  }

  return (
    <>
      <div ref={panel} className="mt-8 rounded-3xl bg-texto p-5 text-fondo sm:p-8">
        <label className="relative block">
          <span className="sr-only">Buscar café</span>
          <IconoLupa className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-texto-suave" />
          <input
            ref={buscador}
            type="search"
            value={q}
            onChange={(e) => cambiar("q", e.target.value)}
            placeholder="Busca un café"
            className="w-full rounded-full bg-fondo py-3.5 pl-13 pr-5 text-base text-texto outline-none placeholder:text-texto-suave focus-visible:ring-4 focus-visible:ring-acento sm:text-lg"
          />
        </label>

        <p className="mt-6 text-sm text-fondo/60">Marcas</p>
        {/* En celular las marcas se deslizan de lado. */}
        <div className="-mx-5 mt-2.5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          <Chip activo={!marca} onClick={() => cambiar("marca", "")}>Todas</Chip>
          {marcas.map((m) => (
            <Chip key={m} activo={marca === m} onClick={() => cambiar("marca", marca === m ? "" : m)}>
              {m}
            </Chip>
          ))}
        </div>

        {tuestes.length > 0 && (
          <>
            <p className="mt-5 text-sm text-fondo/60">Tueste</p>
            <div className="-mx-5 mt-2.5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
              {tuestes.map((t) => (
                <Chip key={t} activo={tueste === t} onClick={() => cambiar("tueste", tueste === t ? "" : t)}>
                  <PuntosTueste nivel={nivelTueste[t]} />
                  {t}
                </Chip>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="mt-5 -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        <Selector etiqueta="Origen" valor={region} activo={!!region} cambiar={(v) => cambiar("region", v)}>
          <option value="">Todos</option>
          {regiones.map((r) => <option key={r} value={r}>{r}</option>)}
        </Selector>
        <Selector etiqueta="Precio" valor={hasta} activo={!!hasta} cambiar={(v) => cambiar("hasta", v)}>
          <option value="">Cualquiera</option>
          {preciosMaximos.map((p) => <option key={p} value={p}>Hasta {formatoBs(p)}</option>)}
        </Selector>
        <Selector etiqueta="Ordenar" valor={orden} cambiar={(v) => cambiar("orden", v === "destacados" ? "" : v)}>
          {Object.entries(ordenes).map(([clave, { etiqueta }]) => (
            <option key={clave} value={clave}>{etiqueta}</option>
          ))}
        </Selector>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-borde pt-6">
        <p className="font-titulo text-xl">{visibles.length === 1 ? "1 café" : `${visibles.length} cafés`}</p>
        {activos.map(({ nombre, texto }) => (
          <button
            key={nombre}
            type="button"
            onClick={() => cambiar(nombre, "")}
            aria-label={`Quitar filtro: ${texto}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-superficie py-1.5 pl-3.5 pr-2.5 text-sm ring-1 ring-borde hover:ring-texto"
          >
            {texto}
            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        ))}
        {activos.length > 1 && (
          <button
            type="button"
            onClick={() => router.replace(orden === "destacados" ? ruta : `${ruta}?orden=${orden}`, { scroll: false })}
            className="text-sm font-medium text-acento-fuerte underline decoration-1 underline-offset-4"
          >
            Quitar todos
          </button>
        )}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
        {visibles.map((cafe) => (
          <TarjetaCafe key={cafe.slug} cafe={cafe} />
        ))}
      </div>
      {visibles.length === 0 && (
        <div className="mt-4 rounded-3xl bg-superficie p-8 text-center">
          <p className="font-titulo text-xl">No encontramos cafés con esos filtros</p>
          <p className="mt-2 text-texto-suave">Prueba con otra marca o quita algún filtro.</p>
        </div>
      )}

      <div ref={final} aria-hidden="true" />

      {/* Botón flotante para volver a los filtros sin subir a mano. */}
      <button
        type="button"
        onClick={volverAFiltros}
        tabIndex={verFlotante ? 0 : -1}
        aria-hidden={!verFlotante}
        className={`fixed bottom-4 left-4 z-30 inline-flex items-center sm:left-1/2 sm:-translate-x-1/2 gap-2 rounded-full bg-texto py-3 pl-4 pr-5 font-medium text-fondo shadow-lg ring-2 ring-acento transition-[opacity,translate] duration-300 motion-reduce:transition-none sm:bottom-7 ${
          verFlotante ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <IconoFiltros />
        Filtros
        {activos.length > 0 && (
          <span className="grid size-6 place-items-center rounded-full bg-acento text-sm text-texto">{activos.length}</span>
        )}
      </button>
    </>
  );
}
