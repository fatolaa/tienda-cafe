"use client";

// Lista del carrito: cambiar cantidades, quitar productos y enviar el pedido completo por WhatsApp.
// Al enviar, el pedido se guarda primero en la base de datos (con precios calculados por la tienda)
// y el mensaje de WhatsApp lleva su número: así el pedido real no depende del texto del mensaje.
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { IconoWhatsApp } from "@/components/Iconos";
import FotoCafe from "@/components/FotoCafe";
import { useCarrito } from "@/lib/carrito";
import { formatoBs, enlaceWhatsApp } from "@/lib/formato";
import { mensajePedido, numeroPedido } from "@/lib/pedidos";
import { crearPedido } from "@/app/(tienda)/acciones";

// El mapa solo se carga en el navegador (y recién cuando se abre el carrito).
const MapaUbicacion = dynamic(() => import("@/components/MapaUbicacion"), {
  ssr: false,
  loading: () => <div className="h-60 w-full rounded-lg border border-borde bg-borde/40" />,
});

// Los datos de entrega se recuerdan en este navegador para el próximo pedido.
const CLAVE_ENTREGA = "entrega-v1";

function Cantidad({ valor, cambiar, nombre }) {
  return (
    <div className="inline-flex items-center rounded-full border border-borde bg-fondo">
      <button type="button" className="px-3 py-1" onClick={() => cambiar(valor - 1)} aria-label={`Restar uno de ${nombre}`}>−</button>
      <span className="w-6 text-center text-sm">{valor}</span>
      <button type="button" className="px-3 py-1" onClick={() => cambiar(valor + 1)} aria-label={`Sumar uno de ${nombre}`}>+</button>
    </div>
  );
}

export default function VistaCarrito({ tienda }) {
  const { detalle, total, unidades, listo, cambiarCantidad, quitar, vaciar } = useCarrito();
  const [datos, setDatos] = useState({ nombre: "", entrega: "", referencia: "", ubicacion: null });
  const [recordados, setRecordados] = useState(false);
  const [enviando, setEnviando] = useState(false);
  // Pedido ya enviado: { numero, enlace } (número null si no se pudo guardar).
  const [enviado, setEnviado] = useState(null);
  const cambiar = (campo, valor) => setDatos((d) => ({ ...d, [campo]: valor }));

  // Recupera los datos del último pedido y los guarda cuando cambian.
  useEffect(() => {
    try {
      const guardados = JSON.parse(localStorage.getItem(CLAVE_ENTREGA) ?? "null");
      if (guardados) setDatos((d) => ({ ...d, ...guardados }));
    } catch {}
    setRecordados(true);
  }, []);
  useEffect(() => {
    if (recordados) localStorage.setItem(CLAVE_ENTREGA, JSON.stringify(datos));
  }, [datos, recordados]);

  if (!listo) return <p className="mt-6 text-texto-suave">Cargando tu carrito…</p>;

  if (enviado) return <PedidoEnviado {...enviado} />;

  if (detalle.length === 0) {
    return (
      <div className="mt-8 border-y border-borde py-12 text-center">
        <p className="text-lg">Tu carrito está vacío.</p>
        <Link href="/cafes" className="mt-4 inline-block rounded-full bg-acento px-6 py-3 font-bold text-texto hover:bg-acento-suave">
          Ver cafés
        </Link>
      </div>
    );
  }

  async function enviar() {
    setEnviando(true);
    // La pestaña de WhatsApp se abre ya (al tocar), si no el navegador la bloquea por llegar tarde.
    const ventana = window.open("", "_blank");
    const lineas = detalle.map(({ slug, peso, molienda, cantidad }) => ({ slug, peso, molienda, cantidad }));
    let pedido = null;
    try {
      ({ pedido } = await crearPedido(lineas, datos));
    } catch {
      // Sin conexión con el servidor: se manda el mensaje sin número.
    }
    // Si no se pudo guardar, el mensaje se arma igual con los datos del carrito (sin número).
    const [lat, lng] = datos.ubicacion ?? [null, null];
    const texto = mensajePedido(
      pedido ?? {
        productos: detalle.map((l) => ({ ...l, nombre: l.cafe.nombre, marca: l.cafe.marca })),
        total,
        ...datos,
        lat,
        lng,
      }
    );
    const enlace = enlaceWhatsApp(tienda.whatsapp, texto);
    if (ventana) ventana.location.href = enlace;
    else window.location.href = enlace;
    setEnviado({ numero: pedido?.numero ?? null, enlace });
    setEnviando(false);
    vaciar();
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="mt-8 grid gap-8 md:grid-cols-[1fr_360px]">
      <ul className="h-fit divide-y divide-borde border-y-2 border-t-texto border-b-borde">
        {detalle.map((l) => (
          <li key={`${l.slug}-${l.peso}-${l.molienda}`} className="flex gap-4 py-5">
            <Link href={`/cafes/${l.slug}`} className="w-20 shrink-0 overflow-hidden">
              <FotoCafe cafe={l.cafe} className="aspect-[4/5] w-full" />
            </Link>
            <div className="flex flex-1 flex-col gap-2">
              <div className="flex justify-between gap-2">
                <div>
                  <p className="text-sm text-texto-suave">{l.cafe.marca}</p>
                  <Link href={`/cafes/${l.slug}`} className="font-titulo text-lg leading-snug hover:text-acento-fuerte">
                    {l.cafe.nombre}
                  </Link>
                  <p className="text-sm text-texto-suave">{l.peso}, {l.molienda.toLowerCase()}</p>
                </div>
                <p className="whitespace-nowrap font-semibold">{formatoBs(l.subtotal)}</p>
              </div>
              <div className="flex items-center justify-between">
                <Cantidad valor={l.cantidad} cambiar={(c) => cambiarCantidad(l, c)} nombre={l.cafe.nombre} />
                <button type="button" onClick={() => quitar(l)} className="text-sm text-texto-suave hover:text-acento-fuerte hover:underline">
                  Quitar
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="h-fit space-y-4 bg-superficie p-6">
        <div className="flex justify-between text-sm text-texto-suave">
          <span>{unidades === 1 ? "1 producto" : `${unidades} productos`}</span>
        </div>
        <div className="flex items-baseline justify-between border-t border-borde pt-4">
          <span className="font-semibold">Total</span>
          <span className="text-2xl font-semibold">{formatoBs(total)}</span>
        </div>
        <p className="text-xs text-texto-suave">El costo de envío se coordina por WhatsApp.</p>

        <div className="space-y-4 border-t border-borde pt-4">
          <p className="font-semibold">Datos de entrega <span className="font-normal text-texto-suave">(opcionales)</span></p>
          <label className="block text-sm font-medium">
            Tu nombre
            <input value={datos.nombre} onChange={(e) => cambiar("nombre", e.target.value)} autoComplete="name" className="mt-1 w-full rounded-lg border border-borde bg-fondo px-3 py-2" />
          </label>

          <div className="space-y-1.5">
            <p className="text-sm font-medium">Tu ubicación en el mapa</p>
            {recordados && <MapaUbicacion ubicacion={datos.ubicacion} cambiar={(punto) => cambiar("ubicacion", punto)} />}
          </div>

          <label className="block text-sm font-medium">
            Zona o dirección
            <input value={datos.entrega} onChange={(e) => cambiar("entrega", e.target.value)} placeholder={`Por ejemplo: Cala Cala, ${tienda.ciudad}`} className="mt-1 w-full rounded-lg border border-borde bg-fondo px-3 py-2" />
          </label>
          <label className="block text-sm font-medium">
            Referencias para el repartidor
            <textarea
              value={datos.referencia}
              onChange={(e) => cambiar("referencia", e.target.value)}
              rows={2}
              maxLength={300}
              placeholder="Por ejemplo: entrando al pasaje, casa de portón verde"
              className="mt-1 w-full rounded-lg border border-borde bg-fondo px-3 py-2 resize-y"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={enviar}
          disabled={enviando}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-texto px-5 py-4 text-center font-semibold text-fondo transition hover:bg-salvia disabled:opacity-60"
        >
          <IconoWhatsApp />
          {enviando ? "Registrando tu pedido…" : "Enviar pedido por WhatsApp"}
        </button>
        <div className="flex justify-between text-sm">
          <Link href="/cafes" className="font-semibold text-acento-fuerte hover:underline">Seguir comprando</Link>
          <button type="button" onClick={vaciar} className="text-texto-suave hover:underline">Vaciar carrito</button>
        </div>
      </aside>
    </div>
  );
}

// Después de enviar: número del pedido y un enlace por si WhatsApp no se abrió.
function PedidoEnviado({ numero, enlace }) {
  return (
    <div className="mx-auto mt-8 max-w-lg border-y border-borde py-12 text-center">
      {numero ? (
        <>
          <p className="text-texto-suave">Tu pedido quedó registrado con el número</p>
          <p className="mt-1 font-titulo text-5xl">{numeroPedido(numero)}</p>
        </>
      ) : (
        <p className="font-titulo text-3xl">¡Gracias por tu pedido!</p>
      )}
      <p className="mt-4">
        Solo falta que toques <strong>Enviar</strong> en WhatsApp. Te confirmaremos el pedido y el costo de envío por ahí.
      </p>
      <a
        href={enlace}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-texto px-6 py-3 font-semibold text-fondo hover:bg-salvia"
      >
        <IconoWhatsApp />
        Abrir WhatsApp de nuevo
      </a>
      <Link href="/cafes" className="mt-4 block text-sm font-semibold text-acento-fuerte hover:underline">
        Seguir viendo cafés
      </Link>
    </div>
  );
}
