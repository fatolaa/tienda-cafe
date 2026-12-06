"use client";

// Permite elegir tamaño, molienda y cantidad, muestra el precio y agrega al carrito.
import { useState } from "react";
import Link from "next/link";
import { useCarrito } from "@/lib/carrito";
import { moliendas, precioFinal } from "@/lib/cafes";
import { formatoBs, enlaceWhatsApp } from "@/lib/formato";
import { IconoCarrito, IconoWhatsApp } from "@/components/Iconos";

function Opciones({ titulo, opciones, elegida, elegir }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{titulo}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {opciones.map((op) => (
          <button
            key={op}
            type="button"
            onClick={() => elegir(op)}
            aria-pressed={op === elegida}
            className={`rounded-full border px-4 py-2 text-sm transition ${
              op === elegida
                ? "border-texto bg-texto text-fondo"
                : "border-borde bg-superficie hover:border-texto-suave"
            }`}
          >
            {op}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function SelectorCompra({ cafe, tienda }) {
  const [peso, setPeso] = useState(cafe.tamanos[0].peso);
  const [molienda, setMolienda] = useState(moliendas[0]);
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);
  const { agregar } = useCarrito();

  const precioLista = cafe.tamanos.find((t) => t.peso === peso)?.precio ?? 0;
  const precio = precioFinal(cafe, precioLista);
  const total = precio * cantidad;
  const mensaje = `Hola, quiero pedir ${cantidad} x ${cafe.nombre} (${cafe.marca}), ${peso}, ${molienda.toLowerCase()}. Total: ${formatoBs(total)}.`;

  function agregarAlCarrito() {
    agregar({ slug: cafe.slug, peso, molienda, cantidad });
    setAgregado(true);
  }

  if (cafe.agotado) {
    const consulta = `Hola, ¿cuándo vuelve a estar disponible ${cafe.nombre} (${cafe.marca})?`;
    return (
      <div className="space-y-4">
        <p className="text-3xl font-semibold text-texto-suave">{formatoBs(precio)}</p>
        <p className="rounded-xl bg-superficie px-4 py-3 ring-1 ring-borde">
          <strong>Agotado por ahora.</strong> Escríbenos y te avisamos cuando vuelva.
        </p>
        <a
          href={enlaceWhatsApp(tienda.whatsapp, consulta)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-full bg-texto px-5 py-4 font-semibold text-fondo transition hover:bg-salvia"
        >
          <IconoWhatsApp />
          Avísenme cuando vuelva
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-3xl font-semibold">
        {formatoBs(precio)}
        {cafe.descuento > 0 && (
          <span className="ml-3 text-lg font-normal text-texto-suave line-through">{formatoBs(precioLista)}</span>
        )}
      </p>
      <Opciones titulo="Tamaño" opciones={cafe.tamanos.map((t) => t.peso)} elegida={peso} elegir={(v) => { setPeso(v); setAgregado(false); }} />
      <Opciones titulo="Molienda" opciones={moliendas} elegida={molienda} elegir={(v) => { setMolienda(v); setAgregado(false); }} />
      <div>
        <p className="text-sm font-semibold">Cantidad</p>
        <div className="mt-2 inline-flex items-center rounded-full border border-borde bg-superficie">
          <button type="button" className="px-4 py-2" onClick={() => setCantidad(Math.max(1, cantidad - 1))} aria-label="Restar uno">−</button>
          <span className="w-8 text-center">{cantidad}</span>
          <button type="button" className="px-4 py-2" onClick={() => setCantidad(cantidad + 1)} aria-label="Sumar uno">+</button>
        </div>
      </div>
      <div className="flex items-baseline justify-between border-t border-borde pt-4">
        <span className="text-sm text-texto-suave">Total</span>
        <span className="text-xl font-semibold">{formatoBs(total)}</span>
      </div>
      {/* Dos formas de comprar, con el mismo tamaño y peso visual. */}
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={agregarAlCarrito}
          className="flex items-center justify-center gap-2 rounded-full bg-acento px-5 py-4 font-semibold text-texto transition hover:bg-acento-suave"
        >
          <IconoCarrito />
          Agregar al carrito
        </button>
        <a
          href={enlaceWhatsApp(tienda.whatsapp, mensaje)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-full bg-texto px-5 py-4 font-semibold text-fondo transition hover:bg-salvia"
        >
          <IconoWhatsApp />
          Pedir por WhatsApp
        </a>
      </div>
      {agregado && (
        <p role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-superficie px-4 py-3 text-sm ring-1 ring-borde">
          <span>Agregado al carrito.</span>
          <Link href="/carrito" className="font-semibold text-acento-fuerte hover:underline">
            Ver carrito y enviar pedido
          </Link>
        </p>
      )}
    </div>
  );
}
