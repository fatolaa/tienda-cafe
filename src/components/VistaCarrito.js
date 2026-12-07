"use client";

// Lista del carrito: cambiar cantidades, quitar productos y enviar el pedido completo por WhatsApp.
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { IconoWhatsApp } from "@/components/Iconos";
import FotoCafe from "@/components/FotoCafe";
import { useCarrito } from "@/lib/carrito";
import { formatoBs, enlaceWhatsApp } from "@/lib/formato";

// El mapa solo se carga en el navegador (y recién cuando se abre el carrito).
const MapaUbicacion = dynamic(() => import("@/components/MapaUbicacion"), {
  ssr: false,
  loading: () => <div className="h-60 w-full rounded-lg border border-borde bg-borde/40" />,
});

// Los datos de entrega se recuerdan en este navegador para el próximo pedido.
const CLAVE_ENTREGA = "entrega-v1";

const enlaceMapa = ([lat, lng]) => `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}`;

// Arma el texto que llega al WhatsApp de la tienda.
function armarMensaje(detalle, total, { nombre, entrega, ubicacion, referencia }) {
  const lineas = detalle.map(
    (l) => `• ${l.cantidad} x ${l.cafe.nombre} (${l.cafe.marca}), ${l.peso}, ${l.molienda.toLowerCase()}: ${formatoBs(l.subtotal)}`
  );
  return [
    "Hola, quiero hacer este pedido:",
    ...lineas,
    `Total: ${formatoBs(total)}`,
    nombre.trim() && `Nombre: ${nombre.trim()}`,
    entrega.trim() && `Entrega en: ${entrega.trim()}`,
    ubicacion && `Ubicación en el mapa: ${enlaceMapa(ubicacion)}`,
    referencia.trim() && `Referencia: ${referencia.trim()}`,
  ]
    .filter(Boolean)
    .join("\n");
}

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

  const mensaje = armarMensaje(detalle, total, datos);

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

        <a
          href={enlaceWhatsApp(tienda.whatsapp, mensaje)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-full bg-texto px-5 py-4 text-center font-semibold text-fondo transition hover:bg-salvia"
        >
          <IconoWhatsApp />
          Enviar por WhatsApp
        </a>
        <div className="flex justify-between text-sm">
          <Link href="/cafes" className="font-semibold text-acento-fuerte hover:underline">Seguir comprando</Link>
          <button type="button" onClick={vaciar} className="text-texto-suave hover:underline">Vaciar carrito</button>
        </div>
      </aside>
    </div>
  );
}
