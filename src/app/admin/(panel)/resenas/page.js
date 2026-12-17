// Reseñas de los clientes: las nuevas esperan aquí hasta que el administrador las apruebe.
import Link from "next/link";
import { Aviso } from "@/components/admin/Campos";
import BotonBorrarResena from "@/components/admin/BotonBorrarResena";
import Estrellas from "@/components/ficha/Estrellas";
import { aprobarResena } from "@/app/admin/acciones";
import BotonEnvio from "@/components/admin/BotonEnvio";
import { exigirAdmin } from "@/lib/admin";
import { filaAResena } from "@/lib/datos";

const fecha = (iso) =>
  new Date(iso).toLocaleDateString("es-BO", { day: "numeric", month: "short", year: "numeric", timeZone: "America/La_Paz" });

function Resena({ resena, cafe }) {
  return (
    <li className="space-y-3 p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Estrellas valor={resena.estrellas} tamano={16} />
        <span className="font-semibold">{resena.nombre}</span>
        <span className="text-sm text-texto-suave">{fecha(resena.fecha)}</span>
      </div>
      {cafe && (
        <p className="text-sm text-texto-suave">
          Sobre{" "}
          <Link href={`/cafes/${cafe.slug}`} target="_blank" className="font-medium text-acento-fuerte hover:underline">
            {cafe.nombre}
          </Link>
        </p>
      )}
      {resena.titulo && <p className="font-medium">{resena.titulo}</p>}
      <p className="whitespace-pre-line text-[15px] leading-relaxed">{resena.texto}</p>
      <div className="flex flex-wrap items-center gap-4 pt-1">
        <form action={aprobarResena}>
          <input type="hidden" name="id" value={resena.id} />
          <input type="hidden" name="valor" value={String(!resena.aprobada)} />
          {resena.aprobada ? (
            <BotonEnvio className="rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-borde hover:ring-texto-suave">
              Ocultar de la tienda
            </BotonEnvio>
          ) : (
            <BotonEnvio className="rounded-full bg-texto px-4 py-2 text-sm font-semibold text-fondo hover:bg-salvia">
              Aprobar y publicar
            </BotonEnvio>
          )}
        </form>
        <BotonBorrarResena id={resena.id} nombre={resena.nombre} />
      </div>
    </li>
  );
}

export default async function PanelResenas() {
  const { supabase } = await exigirAdmin();
  const [{ data, error }, { data: cafes }] = await Promise.all([
    supabase.from("resenas").select("*").order("creado_en", { ascending: false }),
    supabase.from("cafes").select("id, slug, nombre"),
  ]);
  const porId = new Map((cafes ?? []).map((c) => [c.id, c]));
  const resenas = (data ?? []).map(filaAResena);
  const pendientes = resenas.filter((r) => !r.aprobada);
  const publicadas = resenas.filter((r) => r.aprobada);

  const lista = (items) => (
    <ul className="divide-y divide-borde overflow-hidden rounded-2xl bg-fondo ring-1 ring-borde">
      {items.map((r) => (
        <Resena key={r.id} resena={r} cafe={porId.get(r.cafeId)} />
      ))}
    </ul>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-titulo text-3xl">Reseñas</h1>
        <p className="text-sm text-texto-suave">
          Las reseñas nuevas no se ven en la tienda hasta que las apruebes. Así evitas spam o comentarios ofensivos.
        </p>
      </div>

      {error && (
        <Aviso>
          No se pudieron cargar las reseñas. Si es la primera vez, falta instalar la tabla de reseñas en Supabase
          (archivo agregar-resenas.sql).
        </Aviso>
      )}

      <section className="space-y-3">
        <h2 className="font-titulo text-xl">Por revisar ({pendientes.length})</h2>
        {pendientes.length ? lista(pendientes) : <p className="text-sm text-texto-suave">No hay reseñas nuevas. Todo al día.</p>}
      </section>

      <section className="space-y-3">
        <h2 className="font-titulo text-xl">Publicadas ({publicadas.length})</h2>
        {publicadas.length ? lista(publicadas) : <p className="text-sm text-texto-suave">Todavía no publicaste ninguna reseña.</p>}
      </section>
    </div>
  );
}
