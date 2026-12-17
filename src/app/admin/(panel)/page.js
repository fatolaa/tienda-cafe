// Lista de cafés del panel: ver, buscar rápido el estado y entrar a editar.
import Link from "next/link";
import FotoCafe from "@/components/FotoCafe";
import { Aviso } from "@/components/admin/Campos";
import { cambiarEstado } from "@/app/admin/acciones";
import { exigirAdmin } from "@/lib/admin";
import { filaACafe } from "@/lib/datos";
import { precioDesde } from "@/lib/cafes";
import BotonEnvio from "@/components/admin/BotonEnvio";
import { formatoBs } from "@/lib/formato";

const mensajes = {
  creado: "¡Café agregado! Ya aparece en la tienda.",
  editado: "¡Cambios guardados! Ya se ven en la tienda.",
  borrado: "Café borrado de la tienda.",
};

function BotonEstado({ cafe, campo, activo, textoSi, textoNo }) {
  return (
    <form action={cambiarEstado}>
      <input type="hidden" name="id" value={cafe.id} />
      <input type="hidden" name="campo" value={campo} />
      <input type="hidden" name="valor" value={String(!activo)} />
      <BotonEnvio
        className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 transition ${
          activo ? "bg-texto text-fondo ring-texto" : "bg-fondo text-texto-suave ring-borde hover:ring-texto-suave"
        }`}
        title="Tocar para cambiar"
      >
        {activo ? textoSi : textoNo}
      </BotonEnvio>
    </form>
  );
}

export default async function PanelCafes({ searchParams }) {
  const { ok } = await searchParams;
  const { supabase } = await exigirAdmin();
  const { data, error } = await supabase.from("cafes").select("*").order("orden").order("creado_en");
  const cafes = (data ?? []).map(filaACafe);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-titulo text-3xl">Cafés</h1>
          <p className="text-sm text-texto-suave">
            {cafes.length} {cafes.length === 1 ? "café" : "cafés"}. Toca uno para editarlo.
          </p>
        </div>
        <Link href="/admin/cafes/nuevo" className="rounded-full bg-acento px-6 py-3 font-bold text-texto hover:bg-acento-suave">
          + Agregar café
        </Link>
      </div>

      {mensajes[ok] && <Aviso tipo="ok">{mensajes[ok]}</Aviso>}
      {error && <Aviso>No se pudieron cargar los cafés. Recarga la página.</Aviso>}

      <ul className="divide-y divide-borde overflow-hidden rounded-2xl bg-fondo ring-1 ring-borde">
        {cafes.map((cafe) => (
          <li key={cafe.id} className={`flex flex-wrap items-center gap-4 p-4 ${cafe.publicado ? "" : "opacity-60"}`}>
            <Link href={`/admin/cafes/${cafe.id}`} className="flex w-full min-w-0 items-center gap-4 sm:w-auto sm:flex-1">
              <FotoCafe cafe={cafe} className="aspect-[5/6] w-14 shrink-0 rounded-lg" />
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-texto-suave">{cafe.marca}</p>
                <p className="truncate font-titulo text-lg hover:text-acento-fuerte">{cafe.nombre}</p>
                <p className="text-sm text-texto-suave">
                  Desde {formatoBs(precioDesde(cafe))}
                  {cafe.descuento > 0 && <span className="ml-2 font-semibold text-musgo">Oferta −{cafe.descuento}%</span>}
                  {cafe.destacado && <span className="ml-2">★ Destacado</span>}
                </p>
              </div>
            </Link>
            <div className="flex flex-wrap items-center gap-2 pl-18 sm:pl-0">
              <BotonEstado cafe={cafe} campo="publicado" activo={cafe.publicado} textoSi="Visible" textoNo="Oculto" />
              <BotonEstado cafe={cafe} campo="agotado" activo={cafe.agotado} textoSi="Agotado" textoNo="Con stock" />
              <Link href={`/admin/cafes/${cafe.id}`} className="rounded-full px-3 py-1 text-xs font-semibold text-acento-fuerte ring-1 ring-borde hover:ring-acento-fuerte">
                Editar
              </Link>
            </div>
          </li>
        ))}
        {cafes.length === 0 && !error && (
          <li className="p-8 text-center text-texto-suave">Todavía no hay cafés. Toca “Agregar café” para empezar.</li>
        )}
      </ul>
    </div>
  );
}
