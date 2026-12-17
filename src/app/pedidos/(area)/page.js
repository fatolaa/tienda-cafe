// Lista de pedidos guardados. Los precios y totales los calculó la tienda al recibir el pedido:
// si el mensaje de WhatsApp dice otra cosa, vale lo que se ve aquí.
import Link from "next/link";
import { Aviso } from "@/components/admin/Campos";
import ActualizarPedidos from "@/components/pedidos/ActualizarPedidos";
import BotonEnvio from "@/components/admin/BotonEnvio";
import BotonEliminarPedido from "@/components/pedidos/BotonEliminarPedido";
import { cambiarEstadoPedido } from "@/app/pedidos/acciones";
import { exigirEncargado } from "@/lib/admin";
import { formatoBs } from "@/lib/formato";
import { enlaceMapa, estadosPedido, nombreEstado, nombrePedido } from "@/lib/pedidos";

export const dynamic = "force-dynamic";

const fechaHora = (iso) =>
  new Date(iso).toLocaleString("es-BO", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/La_Paz",
  });

// Pestañas de la lista: qué estados muestra cada una.
const vistas = [
  { valor: "pendientes", nombre: "Por atender", estados: ["nuevo", "confirmado"] },
  { valor: "entregado", nombre: "Entregados", estados: ["entregado"] },
  { valor: "cancelado", nombre: "Cancelados", estados: ["cancelado"] },
  { valor: "todos", nombre: "Todos", estados: estadosPedido.map((e) => e.valor) },
];

const estiloEstado = {
  nuevo: "bg-acento text-texto",
  confirmado: "bg-oliva/40 text-texto",
  entregado: "bg-texto text-fondo",
  cancelado: "bg-borde text-texto-suave line-through",
};

function Pedido({ pedido, esAdmin }) {
  return (
    <li className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-titulo text-2xl">{nombrePedido(pedido)}</span>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${estiloEstado[pedido.estado]}`}>
          {nombreEstado(pedido.estado)}
        </span>
        <span className="ml-auto text-sm text-texto-suave">{fechaHora(pedido.creado_en)}</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_260px]">
        <ul className="space-y-1.5 text-[15px]">
          {pedido.productos.map((p, i) => (
            <li key={i} className="flex justify-between gap-3">
              <span>
                {p.cantidad} x {p.nombre} <span className="text-texto-suave">({p.marca}), {p.peso}, {p.molienda.toLowerCase()}</span>
              </span>
              <span className="whitespace-nowrap">{formatoBs(p.subtotal)}</span>
            </li>
          ))}
          <li className="flex justify-between border-t border-borde pt-2 font-semibold">
            <span>Total</span>
            <span>{formatoBs(pedido.total)}</span>
          </li>
        </ul>

        <dl className="space-y-1 text-sm">
          <div><dt className="inline text-texto-suave">Nombre: </dt><dd className="inline font-medium">{pedido.nombre || "Sin nombre"}</dd></div>
          {pedido.entrega && <div><dt className="inline text-texto-suave">Entrega: </dt><dd className="inline">{pedido.entrega}</dd></div>}
          {pedido.referencia && <div><dt className="inline text-texto-suave">Referencia: </dt><dd className="inline">{pedido.referencia}</dd></div>}
          {pedido.lat != null && pedido.lng != null && (
            <a href={enlaceMapa(pedido.lat, pedido.lng)} target="_blank" rel="noopener noreferrer" className="inline-block font-semibold text-acento-fuerte hover:underline">
              Ver ubicación en el mapa ↗
            </a>
          )}
        </dl>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <form action={cambiarEstadoPedido} className="flex flex-wrap items-center gap-2">
        <input type="hidden" name="numero" value={pedido.numero} />
        <span className="text-sm text-texto-suave">Cambiar a:</span>
        {estadosPedido
          .filter((e) => e.valor !== pedido.estado)
          .map((e) => (
            <BotonEnvio
              key={e.valor}
              name="estado"
              value={e.valor}
              className="rounded-full px-3.5 py-1.5 text-sm font-semibold ring-1 ring-borde hover:bg-fondo hover:ring-texto-suave"
            >
              {e.nombre}
            </BotonEnvio>
          ))}
        </form>
        {/* Solo el administrador puede borrar (pedidos de prueba o falsos) */}
        {esAdmin && <BotonEliminarPedido numero={pedido.numero} nombre={nombrePedido(pedido)} />}
      </div>
    </li>
  );
}

export default async function PaginaPedidos({ searchParams }) {
  const { supabase, esAdmin } = await exigirEncargado();
  const { ver } = await searchParams;
  const vista = vistas.find((v) => v.valor === ver) ?? vistas[0];

  const [{ data, error }, { count: nuevos }, { data: masNuevo }] = await Promise.all([
    supabase.from("pedidos").select("*").in("estado", vista.estados).order("numero", { ascending: false }).limit(200),
    supabase.from("pedidos").select("numero", { count: "exact", head: true }).eq("estado", "nuevo"),
    // Los últimos pedidos que entraron (en cualquier estado), para avisar cuando llega otro
    supabase.from("pedidos").select("numero").order("numero", { ascending: false }).limit(50),
  ]);
  const pedidos = data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-titulo text-3xl">Pedidos</h1>
          <p className="text-sm text-texto-suave">
            {nuevos > 0 ? `Tienes ${nuevos === 1 ? "1 pedido nuevo" : `${nuevos} pedidos nuevos`}. ` : ""}
            Los precios los calcula la tienda: si el mensaje de WhatsApp no coincide, vale lo de aquí.
          </p>
          <div className="mt-2">
            <ActualizarPedidos recientes={(masNuevo ?? []).map((p) => p.numero)} nuevos={nuevos ?? 0} />
          </div>
        </div>
        <a
          href="/pedidos/descargar"
          className="rounded-full bg-acento px-5 py-2.5 text-sm font-bold text-texto hover:bg-acento-suave"
        >
          Descargar en Excel
        </a>
      </div>

      <nav className="flex gap-2 overflow-x-auto pb-1">
        {vistas.map((v) => (
          <Link
            key={v.valor}
            href={v.valor === "pendientes" ? "/pedidos" : `/pedidos?ver=${v.valor}`}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold ${
              v === vista ? "bg-texto text-fondo" : "bg-fondo ring-1 ring-borde hover:ring-texto-suave"
            }`}
          >
            {v.nombre}
          </Link>
        ))}
      </nav>

      {error && (
        <Aviso>
          No se pudieron cargar los pedidos. Si es la primera vez, falta instalar la tabla de pedidos en Supabase
          (archivo agregar-pedidos.sql).
        </Aviso>
      )}

      {pedidos.length ? (
        <ul className="divide-y divide-borde overflow-hidden rounded-2xl bg-fondo ring-1 ring-borde">
          {pedidos.map((p) => (
            <Pedido key={p.numero} pedido={p} esAdmin={esAdmin} />
          ))}
        </ul>
      ) : (
        !error && <p className="text-sm text-texto-suave">No hay pedidos aquí.</p>
      )}
    </div>
  );
}
