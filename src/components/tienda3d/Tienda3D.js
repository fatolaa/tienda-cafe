"use client";

// Tienda en primera persona: la escena 3D a pantalla completa y, encima, los controles (HUD):
// bienvenida, carrito, lugares para ir directo, la ficha del café que se tiene en la mano y la caja.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import SelectorCompra from "@/components/SelectorCompra";
import { IconoCarrito } from "@/components/Iconos";
import { Cumbre } from "@/components/Andino";
import { useCarrito } from "@/lib/carrito";
import { formatoBs } from "@/lib/formato";
import { armarSecciones, puntosDeInteres } from "./plano";

const Escena = dynamic(() => import("./Escena"), { ssr: false });

function IconoLista(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-5" aria-hidden="true" {...props}>
      <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />
    </svg>
  );
}

// Botón redondo y translúcido, para que no tape la escena.
const vidrio = "bg-texto/70 text-fondo backdrop-blur-md ring-1 ring-fondo/15";

function Bienvenida({ nombre, lema, listo, alEntrar }) {
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-texto/85 via-texto/25 to-transparent">
      <div className="pointer-events-auto mx-auto w-full max-w-xl px-6 pb-10 text-fondo sm:pb-16">
        <p className="flex items-center gap-2 text-sm text-fondo/80">
          <Cumbre className="size-5 text-acento" /> Tienda en primera persona
        </p>
        <h1 className="mt-3 font-titulo text-4xl leading-[1.05] sm:text-5xl">Pasa, esta es {nombre}</h1>
        <p className="mt-3 text-fondo/85 sm:text-lg">{lema}. Recorre las repisas, toma una bolsa y mírala de cerca, como en una tienda de verdad.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={alEntrar}
            disabled={!listo}
            className="rounded-full bg-acento px-7 py-4 font-semibold text-texto transition hover:bg-acento-suave disabled:opacity-60"
          >
            {listo ? "Entrar a la tienda" : "Preparando la tienda…"}
          </button>
          <Link href="/cafes" className="flex items-center justify-center gap-2 rounded-full px-6 py-4 text-fondo/90 ring-1 ring-fondo/30 transition hover:bg-fondo/10">
            <IconoLista /> Prefiero ver la lista
          </Link>
        </div>
      </div>
    </div>
  );
}

function Ayuda({ movil }) {
  return (
    <div className={`pointer-events-none mx-auto w-fit rounded-full px-4 py-2 text-center text-sm ${vidrio}`}>
      {movil
        ? "Desliza para mirar · Toca el piso para caminar · Toca un café"
        : "Arrastra para mirar · W A S D o clic en el piso para caminar · Clic en un café"}
    </div>
  );
}

function FichaEnMano({ cafe, tienda, alSoltar }) {
  const datos = [
    ["Origen", cafe.origen],
    ["Altura", cafe.altura],
    ["Proceso", cafe.proceso],
    ["Puntaje", cafe.puntaje ? `${cafe.puntaje} SCA` : null],
  ].filter(([, v]) => v);
  return (
    <section
      aria-label={`Ficha de ${cafe.nombre}`}
      className="pointer-events-auto absolute inset-x-0 bottom-0 max-h-[56svh] overflow-y-auto rounded-t-3xl bg-fondo/[0.97] px-5 pb-6 pt-3 text-texto shadow-[0_-20px_60px_rgba(0,0,0,0.25)] landscape:max-h-[100svh] md:bottom-4 md:top-20 md:left-auto md:right-4 md:max-h-none md:w-[400px] md:rounded-3xl md:p-7"
    >
      <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-borde md:hidden" />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-musgo">{cafe.marca}</p>
          <h2 className="font-titulo text-2xl leading-tight">{cafe.nombre}</h2>
        </div>
        <button type="button" onClick={alSoltar} className="shrink-0 rounded-full border border-borde px-3 py-1.5 text-sm hover:border-texto">
          Dejar en la repisa
        </button>
      </div>
      {cafe.notas?.length > 0 && <p className="mt-2 text-texto-suave">{cafe.notas.join(" · ")}</p>}
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-y border-borde py-3 text-sm">
        {datos.map(([k, v]) => (
          <div key={k}>
            <dt className="text-texto-suave">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-texto-suave">Arrastra la bolsa para girarla.</p>
      <div className="mt-5">
        <SelectorCompra cafe={cafe} tienda={tienda} />
      </div>
      <Link href={`/cafes/${cafe.slug}`} className="mt-5 block text-center text-sm font-semibold text-acento-fuerte hover:underline">
        Ver ficha completa y reseñas
      </Link>
    </section>
  );
}

function Caja({ alCerrar }) {
  const { detalle, total, unidades } = useCarrito();
  return (
    <section className="pointer-events-auto absolute inset-x-4 bottom-4 mx-auto max-w-md rounded-3xl bg-fondo p-6 text-texto shadow-2xl">
      <div className="flex items-center justify-between">
        <h2 className="font-titulo text-2xl">Caja</h2>
        <button type="button" onClick={alCerrar} className="rounded-full border border-borde px-3 py-1.5 text-sm hover:border-texto">
          Seguir mirando
        </button>
      </div>
      {unidades === 0 ? (
        <p className="mt-3 text-texto-suave">Tu bolsa está vacía. Toma un café de las repisas para empezar.</p>
      ) : (
        <>
          <ul className="mt-4 space-y-2 text-sm">
            {detalle.map((l) => (
              <li key={`${l.slug}-${l.peso}-${l.molienda}`} className="flex justify-between gap-3">
                <span>
                  {l.cantidad} × {l.cafe.nombre} <span className="text-texto-suave">({l.peso})</span>
                </span>
                <span className="tabular-nums">{formatoBs(l.subtotal)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex justify-between border-t border-borde pt-3 font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{formatoBs(total)}</span>
          </p>
          <Link href="/carrito" className="mt-4 block rounded-full bg-acento px-5 py-4 text-center font-semibold text-texto hover:bg-acento-suave">
            Pagar y enviar pedido
          </Link>
        </>
      )}
    </section>
  );
}

export default function Tienda3D({ cafes, tienda }) {
  const secciones = useMemo(() => armarSecciones(cafes), [cafes]);
  const destacados = useMemo(() => cafes.filter((c) => c.destacado), [cafes]);
  const puntos = useMemo(() => puntosDeInteres(secciones), [secciones]);
  const { unidades } = useCarrito();

  const jugador = useRef(null);
  const giro = useRef({ x: 0, y: 0 });
  const [listo, setListo] = useState(false);
  const [abierta, setAbierta] = useState(false);
  const [adentro, setAdentro] = useState(false);
  const [entrando, setEntrando] = useState(false);
  const [seleccion, setSeleccion] = useState(null);
  const [caja, setCaja] = useState(false);
  const [ayuda, setAyuda] = useState(true);
  const [movil, setMovil] = useState(false);

  useEffect(() => {
    setMovil(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  // Al moverse por primera vez, la ayuda se va sola.
  const alMoverse = useCallback(() => setAyuda(false), []);

  function entrar() {
    setAbierta(true);
    setEntrando(true);
    setTimeout(() => jugador.current?.entrar(), 450);
  }

  function irA(p) {
    setSeleccion(null);
    setCaja(false);
    let { x, z } = p;
    // en un celular parado se ve menos de costado: se para un poco más lejos de la repisa para verla entera
    if (p.id.startsWith("marca-") && window.innerWidth / window.innerHeight < 0.9) {
      const dx = x - p.mirarX, dz = z - p.mirarZ, largo = Math.hypot(dx, dz);
      x = p.mirarX + (dx / largo) * 2.05;
      z = p.mirarZ + (dz / largo) * 2.05;
    }
    jugador.current?.irA(
      { x, z, mirarX: p.mirarX, mirarZ: p.mirarZ, pitch: p.bajar ? -p.bajar : -0.06 },
      p.id === "caja" ? () => setCaja(true) : undefined
    );
  }

  // Si la bolsa está lejos, primero camina hasta la repisa y después la toma.
  function tocarBolsa(datos) {
    if (!adentro) return;
    setCaja(false);
    setAyuda(false);
    const pos = jugador.current?.posicion();
    const [ox, , oz] = datos.origen;
    const lejos = pos && Math.hypot(pos.x - ox, pos.z - oz) > 2.3;
    if (lejos) {
      jugador.current.irA({ x: datos.frente[0], z: datos.frente[2], mirarX: ox, mirarZ: oz, pitch: -0.12 }, () => setSeleccion(datos));
    } else {
      setSeleccion(datos);
    }
  }

  // Escape suelta la bolsa o cierra la caja.
  useEffect(() => {
    const tecla = (e) => {
      if (e.key === "Escape") {
        setSeleccion(null);
        setCaja(false);
      }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden bg-texto select-none">
      <Escena
        nombre={tienda.nombre}
        secciones={secciones}
        destacados={destacados}
        abierta={abierta}
        seleccion={seleccion}
        jugador={jugador}
        giro={giro}
        alTocarBolsa={tocarBolsa}
        alTocarCaja={() => adentro && !seleccion && setCaja(true)}
        alMoverse={alMoverse}
        alEntrar={() => setAdentro(true)}
        movil={movil}
        alListo={() => setListo(true)}
      />

      {/* barra de arriba */}
      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-3 sm:p-5">
        <Link href="/" className={`pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2.5 ${vidrio}`}>
          <Cumbre className="size-5 text-acento" />
          <span className="font-titulo text-[15px]">{tienda.nombre}</span>
        </Link>
        <div className="pointer-events-auto flex items-center gap-2">
          <Link href="/cafes" aria-label="Ver como lista" className={`flex items-center gap-2 rounded-full px-3.5 py-2.5 text-sm ${vidrio}`}>
            <IconoLista />
            <span className="hidden sm:inline">Ver como lista</span>
          </Link>
          <button type="button" onClick={() => adentro && setCaja(true)} aria-label={`Carrito, ${unidades} productos`} className={`relative flex items-center gap-2 rounded-full px-3.5 py-2.5 text-sm ${vidrio}`}>
            <IconoCarrito className="size-5" />
            <span className="hidden sm:inline">Mi bolsa</span>
            {unidades > 0 && (
              <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-acento text-[11px] font-bold text-texto">{unidades}</span>
            )}
          </button>
        </div>
      </header>

      {!entrando && <Bienvenida nombre={tienda.nombre} lema={tienda.lema} listo={listo} alEntrar={entrar} />}

      {/* mira del centro, como en un juego */}
      {adentro && !seleccion && !caja && (
        <div className="pointer-events-none absolute left-1/2 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fondo/80 ring-2 ring-texto/30" />
      )}

      {/* abajo: ayuda y lugares para ir directo */}
      {adentro && !seleccion && !caja && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 space-y-3 pb-4 sm:pb-6">
          {ayuda && <Ayuda movil={movil} />}
          <nav aria-label="Ir a" className="pointer-events-auto flex gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none] sm:justify-center">
            {puntos.map((p) => (
              <button key={p.id} type="button" onClick={() => irA(p)} className={`shrink-0 rounded-full px-4 py-2.5 text-sm transition hover:bg-texto ${vidrio}`}>
                {p.nombre}
              </button>
            ))}
          </nav>
        </div>
      )}

      {seleccion && <FichaEnMano key={seleccion.id} cafe={seleccion.cafe} tienda={tienda} alSoltar={() => setSeleccion(null)} />}
      {caja && !seleccion && <Caja alCerrar={() => setCaja(false)} />}
    </div>
  );
}
