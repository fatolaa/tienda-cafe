"use client";

// Tienda en primera persona: la escena 3D a pantalla completa y, encima, los controles (HUD):
// bienvenida, carrito, lugares para ir directo, la ficha del café que se tiene en la mano y la caja.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import SelectorCompra from "@/components/SelectorCompra";
import NotaEnvio from "@/components/NotaEnvio";
import Desplegable from "@/components/ficha/Desplegable";
import Puntaje from "@/components/ficha/Puntaje";
import Resenas from "@/components/ficha/Resenas";
import Estrellas, { formatoEstrellas } from "@/components/ficha/Estrellas";
import { caracteristicasDe, tienePuntaje } from "@/components/ficha/caracteristicas";
import { IconoCarrito, IconoComentario, IconoGrano, IconoMedalla, IconoTexto } from "@/components/Iconos";
import { resumenResenas } from "@/lib/resenas";
import { Cumbre } from "@/components/Andino";
import { useCarrito } from "@/lib/carrito";
import { formatoBs } from "@/lib/formato";
import { armarSecciones, estaciones } from "./plano";
import { entroATienda3D, marcarEntrada3D } from "@/lib/tienda3d";

const Escena = dynamic(() => import("./Escena"), { ssr: false });

function IconoVolver(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5" aria-hidden="true" {...props}>
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </svg>
  );
}

function IconoLista(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-5" aria-hidden="true" {...props}>
      <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />
    </svg>
  );
}

// Botón redondo y translúcido, para que no tape la escena.
const vidrio = "bg-texto/70 text-fondo backdrop-blur-md ring-1 ring-fondo/15";

// Pantalla de carga con el logo de Kantu, mientras se arma la tienda 3D (pedido de Fabian, 2026-12-24).
// Se queda al menos un momento para que el logo se alcance a ver, y luego se desvanece.
const CARGA_MINIMA = 1600; // ms
function PantallaCarga({ listo, nombre }) {
  const [avance, setAvance] = useState(0);
  const [minimo, setMinimo] = useState(false);
  const [fuera, setFuera] = useState(false); // ya terminó de desvanecerse
  const lista = listo && minimo;
  useEffect(() => {
    // la barra avanza sola hasta casi el final y se completa cuando la tienda está lista
    const a = requestAnimationFrame(() => setAvance(88));
    const t = setTimeout(() => setMinimo(true), CARGA_MINIMA);
    return () => {
      cancelAnimationFrame(a);
      clearTimeout(t);
    };
  }, []);
  useEffect(() => {
    if (!lista) return;
    setAvance(100);
    const t = setTimeout(() => setFuera(true), 1100);
    return () => clearTimeout(t);
  }, [lista]);
  if (fuera) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className={`absolute inset-0 z-50 flex flex-col items-center justify-center bg-texto px-8 text-fondo transition-opacity delay-300 duration-700 ${lista ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/marca/kantu-horizontal-claro.svg" alt={nombre || "Kantu"} className="w-64 max-w-full sm:w-96" />
      <div className="mt-10 h-1 w-48 overflow-hidden rounded-full bg-fondo/15 sm:w-64">
        <div
          className="h-full rounded-full bg-oliva"
          style={{ width: `${avance}%`, transition: `width ${avance === 100 ? 0.4 : 7}s ${avance === 100 ? "ease-in" : "cubic-bezier(.1,.7,.3,1)"}` }}
        />
      </div>
      <p className="mt-4 text-sm text-fondo/70">{lista ? "¡Listo! Pasa adelante" : "Preparando la tienda…"}</p>
    </div>
  );
}

function Bienvenida({ nombre, lema, listo, alEntrar }) {
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-texto/85 via-texto/25 to-transparent">
      <div className="pointer-events-auto mx-auto w-full max-w-xl px-6 pb-10 text-fondo sm:pb-16">
        <p className="flex items-center gap-2 text-sm text-fondo/80">
          <Cumbre className="size-5 text-oliva" /> Tienda en primera persona
        </p>
        <h1 className="mt-3 font-titulo text-4xl leading-[1.05] sm:text-5xl">Pasa, esta es {nombre}</h1>
        <p className="mt-3 text-fondo/85 sm:text-lg">{lema}. Recorre las repisas, toma una bolsa y mírala de cerca, como en una tienda de verdad.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={alEntrar}
            disabled={!listo}
            className="rounded-full bg-acento px-7 py-4 font-semibold text-fondo transition hover:bg-acento-suave disabled:opacity-60"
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

function Flecha({ direccion, ...props }) {
  return (
    <button type="button" aria-label={direccion > 0 ? "Siguiente lugar" : "Lugar anterior"} className={`grid size-12 shrink-0 place-items-center rounded-full transition hover:bg-texto ${vidrio}`} {...props}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-5" aria-hidden="true">
        <path d={direccion > 0 ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7"} />
      </svg>
    </button>
  );
}

function IconoCentrar() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-4" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
    </svg>
  );
}

// Controles de abajo: anterior / siguiente y un botón por cada lugar de la tienda.
// El lugar donde está la cámara se marca con el color de resalte.
function Recorrido({ lugares, actual, irA, paso, movil, ayuda, desviada, alCentrar }) {
  const fila = useRef(null);
  useEffect(() => {
    fila.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [actual]);
  const i = lugares.findIndex((l) => l.id === actual);
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 space-y-3 pb-4 sm:pb-6">
      {desviada ? (
        <button type="button" onClick={alCentrar} className={`pointer-events-auto mx-auto flex w-fit items-center gap-2 rounded-full px-4 py-2 text-sm ${vidrio} hover:bg-texto`}>
          <IconoCentrar />
          Mirar al frente
        </button>
      ) : (
        <p className={`mx-auto w-fit max-w-[calc(100%-2rem)] rounded-full px-4 py-2 text-center text-sm transition-opacity duration-700 ${vidrio} ${ayuda ? "" : "opacity-0"}`}>
          {movil ? "Desliza para mirar · toca una repisa para acercarte" : "Arrastra para mirar alrededor · haz clic en una repisa para acercarte"}
        </p>
      )}
      <div className="pointer-events-auto mx-auto flex max-w-5xl items-center gap-2 px-3">
        <Flecha direccion={-1} onClick={() => paso(-1)} />
        <nav aria-label="Lugares de la tienda" ref={fila} className="flex flex-1 gap-2 overflow-x-auto py-1 [scrollbar-width:none] sm:justify-center">
          {lugares.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-current={l.id === actual}
              onClick={() => irA(l.id)}
              className={`shrink-0 rounded-full px-4 py-3 text-sm transition ${l.id === actual ? "bg-acento font-semibold text-fondo" : `${vidrio} hover:bg-texto`}`}
            >
              {l.nombre}
            </button>
          ))}
        </nav>
        <Flecha direccion={1} onClick={() => paso(1)} />
      </div>
      {i >= 0 && (
        <p className="text-center text-xs text-fondo/80 [text-shadow:0_1px_4px_rgba(0,0,0,0.5)]">
          {i + 1} de {lugares.length}
        </p>
      )}
    </div>
  );
}

// Ficha completa del café que se tiene en la mano: lo mismo que la página del café
// (compra, descripción, características, puntaje de taza, reseñas y entrega), en un panel que se desliza.
function FichaEnMano({ cafe, tienda, resenas, resenasActivas, alSoltar, alAgregar }) {
  const caracteristicas = caracteristicasDe(cafe);
  const { total, promedio } = resumenResenas(resenas);
  return (
    <>
    {/* Fijo junto a la bolsa, fuera del panel, para que no se pierda al deslizar la ficha (pedido de Fabian).
        Celular: centrado justo encima del panel. PC: centrado en el espacio a la izquierda del panel, debajo de los botones de arriba. */}
    <button
      type="button"
      onClick={alSoltar}
      className={`pointer-events-auto absolute bottom-[calc(50svh+0.75rem)] left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full py-2.5 pl-3.5 pr-4 text-sm font-semibold shadow-lg transition-colors hover:bg-texto landscape:bottom-auto landscape:top-20 md:bottom-auto md:left-[calc((100%-476px)/2)] md:top-20 md:py-3 md:text-base lg:left-[calc((100%-536px)/2)] ${vidrio}`}
    >
      <IconoVolver />
      Dejar en la repisa
    </button>
    <section
      aria-label={`Ficha de ${cafe.nombre}`}
      className="pointer-events-auto absolute inset-x-0 bottom-0 max-h-[50svh] select-text overflow-y-auto overscroll-contain rounded-t-3xl bg-fondo/[0.97] px-5 pb-8 pt-3 text-texto shadow-[0_-20px_60px_rgba(0,0,0,0.25)] landscape:max-h-[100svh] md:bottom-4 md:left-auto md:right-4 md:top-20 md:max-h-none md:w-[460px] md:rounded-3xl md:p-7 lg:w-[520px]"
    >
      <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-borde md:hidden" />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-musgo">{cafe.marca}</p>
          <h2 className="font-titulo text-2xl leading-tight md:text-3xl">{cafe.nombre}</h2>
        </div>
      </div>
      {total > 0 && (
        <a href="#resenas-3d" onClick={abrirResenas} className="mt-2 inline-flex items-center gap-2 text-sm text-texto-suave hover:text-texto">
          <Estrellas valor={promedio} tamano={15} />
          {formatoEstrellas(promedio)} ({total} {total === 1 ? "reseña" : "reseñas"})
        </a>
      )}
      {cafe.notas?.length > 0 && <p className="mt-2 text-texto-suave">{cafe.notas.join(", ")}</p>}
      <p className="mt-2 text-xs text-texto-suave">Arrastra la bolsa para girarla.</p>
      <div className="mt-5">
        <SelectorCompra cafe={cafe} tienda={tienda} alAgregar={alAgregar} />
      </div>

      <div className="mt-8 border-t-2 border-texto">
        <Desplegable titulo="Descripción" Icono={IconoTexto} abierto>
          <p className="leading-relaxed text-texto-suave">{cafe.descripcion}</p>
        </Desplegable>
        <Desplegable titulo="Características" Icono={IconoGrano} abierto>
          <ul>
            {caracteristicas.map(([nombre, valor, Icono]) => (
              <li key={nombre} className="flex gap-3.5 border-b border-borde py-3 last:border-0">
                <span className="mt-0.5 text-musgo"><Icono width={22} height={22} /></span>
                <div>
                  <p className="text-sm text-texto-suave">{nombre}</p>
                  <p className="font-medium">{valor}</p>
                </div>
              </li>
            ))}
          </ul>
        </Desplegable>
        {tienePuntaje(cafe) && (
          <Desplegable titulo="Puntaje de taza" Icono={IconoMedalla} detalle={`${cafe.puntaje} de 100 puntos`} abierto>
            <Puntaje puntaje={Number(cafe.puntaje)} />
          </Desplegable>
        )}
        <Desplegable
          id="resenas-3d"
          titulo="Reseñas"
          Icono={IconoComentario}
          abierto
          detalle={
            total > 0 ? (
              <>
                <Estrellas valor={promedio} tamano={15} />
                <span>
                  {formatoEstrellas(promedio)} de 5 ({total})
                </span>
              </>
            ) : null
          }
        >
          <Resenas cafe={cafe} resenas={resenas} activas={resenasActivas} />
        </Desplegable>
      </div>
      {/* Sin la línea de arriba de NotaEnvio: ya la pone la pestaña de reseñas. */}
      <div className="[&>div]:border-t-0">
        <NotaEnvio tienda={tienda} angosta />
      </div>
    </section>
    </>
  );
}

// Abre la pestaña de reseñas (si estaba cerrada) y baja hasta ella dentro del panel.
function abrirResenas(e) {
  e.preventDefault();
  const pestana = document.getElementById("resenas-3d");
  if (!pestana) return;
  pestana.open = true;
  pestana.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Caja({ alCerrar }) {
  const { detalle, total, unidades, vaciar } = useCarrito();
  // Vaciar pide una confirmación en el mismo lugar, para no borrar todo con un toque sin querer.
  const [confirmar, setConfirmar] = useState(false);
  return (
    <section className="pointer-events-auto absolute inset-x-4 bottom-4 mx-auto max-w-md rounded-3xl bg-fondo p-6 text-texto shadow-2xl">
      <div className="flex items-center justify-between">
        <h2 className="font-titulo text-2xl">Caja</h2>
        <button type="button" onClick={alCerrar} className="rounded-full border border-borde px-3 py-1.5 text-sm hover:border-texto">
          Seguir mirando
        </button>
      </div>
      {unidades === 0 ? (
        <p className="mt-3 text-texto-suave">Tu carrito está vacío. Toma un café de las repisas para empezar.</p>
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
          <Link href="/carrito" className="mt-4 block rounded-full bg-acento px-5 py-4 text-center font-semibold text-fondo hover:bg-acento-suave">
            Pagar y enviar pedido
          </Link>
          {confirmar ? (
            <div className="mt-3 flex items-center justify-center gap-2 text-sm">
              <span>¿Vaciar el carrito?</span>
              <button
                type="button"
                onClick={() => {
                  vaciar();
                  setConfirmar(false);
                }}
                className="rounded-full bg-texto px-4 py-2 font-semibold text-fondo hover:bg-salvia"
              >
                Sí, vaciar
              </button>
              <button type="button" onClick={() => setConfirmar(false)} className="rounded-full border border-borde px-4 py-2 hover:border-texto">
                No
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmar(true)} className="mt-3 w-full rounded-full border border-borde px-5 py-3 text-sm font-medium text-texto-suave hover:border-texto hover:text-texto">
              Vaciar carrito
            </button>
          )}
        </>
      )}
    </section>
  );
}

export default function Tienda3D({ cafes, tienda, resenas = {}, resenasActivas = false }) {
  const secciones = useMemo(() => armarSecciones(cafes), [cafes]);
  const destacados = useMemo(() => cafes.filter((c) => c.destacado), [cafes]);
  const { unidades, detalle } = useCarrito();

  const giro = useRef({ x: 0, y: 0 });
  const alLlegar = useRef(null); // qué hacer cuando la cámara termine de llegar (tomar una bolsa, abrir la caja)
  const enCamino = useRef(false); // la cámara todavía está viajando hacia `actual`
  const [listo, setListo] = useState(false);
  const [abierta, setAbierta] = useState(false);
  const [adentro, setAdentro] = useState(false);
  const [entrando, setEntrando] = useState(false);
  const [seleccion, setSeleccion] = useState(null);
  const [caja, setCaja] = useState(false);
  const [movil, setMovil] = useState(false);
  const [vertical, setVertical] = useState(false);
  const [actual, setActual] = useState("afuera");
  // animación de la bolsa que cae al carrito
  const [volando, setVolando] = useState(null);
  const [pendientes, setPendientes] = useState(0);
  const [aviso, setAviso] = useState(null);
  // la ayuda de abajo se va sola a los pocos segundos de entrar, para que no tape el carrito
  const [ayuda, setAyuda] = useState(true);
  // mirar alrededor: si la vista está girada se ofrece "Mirar al frente"
  const [desviada, setDesviada] = useState(false);
  const [centrar, setCentrar] = useState(0);
  useEffect(() => {
    if (!adentro) return;
    const t = setTimeout(() => setAyuda(false), 7000);
    return () => clearTimeout(t);
  }, [adentro]);

  // Las bolsas que se ven dentro del carrito 3D (una por unidad). Las que todavía están "en el aire" no se cuentan.
  const bolsas = useMemo(() => {
    const todas = detalle.flatMap((l) => Array.from({ length: l.cantidad }, () => l.cafe));
    return todas.slice(0, Math.max(0, todas.length - pendientes));
  }, [detalle, pendientes]);

  function alAgregar(cafe, linea) {
    setSeleccion(null); // se cierra la ficha y la bolsa sale de la mano hacia el carrito
    setPendientes(linea.cantidad);
    setVolando({ id: Date.now(), cafe });
    setAviso(null);
  }

  const volandoRef = useRef(null);
  volandoRef.current = volando;
  const alAterrizar = useCallback(() => {
    const v = volandoRef.current;
    if (v) setAviso({ id: v.id, cafe: v.cafe });
    setVolando(null);
    setPendientes(0);
  }, []);

  // el aviso "Agregado" se va solo
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 3500);
    return () => clearTimeout(t);
  }, [aviso]);

  useEffect(() => {
    setMovil(window.matchMedia("(pointer: coarse)").matches);
    const medir = () => setVertical(window.innerWidth / window.innerHeight < 0.9);
    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, []);

  // Si ya había entrado y vuelve desde la lista, pasa directo adentro (sin la bienvenida).
  useEffect(() => {
    if (entroATienda3D()) entrar();
  }, []);

  const lista = useMemo(() => estaciones(secciones, vertical), [secciones, vertical]);
  // Botones de abajo: solo las repisas y los destacados. A la caja se va con el botón de arriba,
  // y la entrada es solo donde se aparece al entrar (pedido de Fabian, 2026-12-15).
  const recorrido = lista.filter((e) => !["afuera", "entrada", "caja"].includes(e.id));
  const destino = lista.find((e) => e.id === actual) ?? lista[0];

  const llegar = useCallback(() => {
    enCamino.current = false;
    const accion = alLlegar.current;
    alLlegar.current = null;
    accion?.();
  }, []);

  function entrar() {
    marcarEntrada3D();
    setAbierta(true);
    setEntrando(true);
    alLlegar.current = () => setAdentro(true);
    setTimeout(() => setActual("entrada"), 450);
  }

  function irA(id, despues) {
    setSeleccion(null);
    setCaja(false);
    const accion = despues ?? (id === "caja" ? () => setCaja(true) : null);
    if (id === actual && !enCamino.current) {
      // ya se está ahí: la cámara no viaja, así que lo que había que hacer al llegar se hace ahora
      // (por ejemplo, volver a abrir la caja después de "Seguir mirando")
      alLlegar.current = null;
      setCentrar((c) => c + 1); // tocar el lugar donde ya se está vuelve a mirar al frente
      accion?.();
      return;
    }
    alLlegar.current = accion;
    if (id !== actual) enCamino.current = true;
    setActual(id);
  }

  function paso(direccion) {
    const i = recorrido.findIndex((e) => e.id === actual);
    // desde la entrada o la caja (que no están en los botones), la flecha lleva al primer o último lugar
    const siguiente = i < 0 ? recorrido[direccion > 0 ? 0 : recorrido.length - 1] : recorrido[(i + direccion + recorrido.length) % recorrido.length];
    irA(siguiente.id);
  }

  // Tocar una repisa (o un café de una repisa lejana) solo acerca la cámara a esa repisa. Ya frente a
  // ella, tocar un café lo toma para verlo (pedido de Fabian, 2026-12-28: desde lejos costaba atinarle
  // justo a una bolsa).
  function tocarBolsa(datos) {
    if (!adentro) return;
    setCaja(false);
    const aqui = actual === datos.estacion && !enCamino.current;
    if (aqui && datos.cafe && !alLlegar.current) setSeleccion(datos);
    else if (!aqui) irA(datos.estacion);
  }

  // Flechas del teclado: lugar anterior o siguiente.
  useEffect(() => {
    const tecla = (e) => {
      if (!adentro || seleccion) return;
      if (e.key === "ArrowRight") paso(1);
      if (e.key === "ArrowLeft") paso(-1);
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  });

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
        destino={destino}
        alLlegar={llegar}
        giro={giro}
        alTocarBolsa={tocarBolsa}
        aqui={actual}
        alTocarCaja={() => adentro && !seleccion && irA("caja")}
        movil={movil}
        vertical={vertical}
        bolsas={bolsas}
        volando={volando}
        alAterrizar={alAterrizar}
        alListo={() => setListo(true)}
        mirarLibre={adentro && !seleccion}
        centrar={centrar}
        alDesviar={setDesviada}
      />

      {/* barra de arriba */}
      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-3 sm:p-5">
        <Link href="/" aria-label={`${tienda.nombre}, ir a la portada`} className={`pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2.5 ${vidrio}`}>
          <Cumbre className="size-5 text-oliva" />
          <span className="hidden font-titulo text-[15px] min-[420px]:inline">{tienda.nombre}</span>
        </Link>
        <div className="pointer-events-auto flex items-center gap-2">
          <Link href="/cafes" aria-label="Ver como lista" className={`flex items-center gap-2 rounded-full px-3.5 py-2.5 text-sm ${vidrio}`}>
            <IconoLista />
            <span className="hidden sm:inline">Ver como lista</span>
          </Link>
          {/* lleva a la caja: ahí se ve el carrito y se envía el pedido */}
          <button
            type="button"
            onClick={() => adentro && irA("caja")}
            aria-label={`Ir a pagar en caja, ${unidades} productos en el carrito`}
            className="relative flex items-center gap-2 rounded-full bg-acento px-4 py-2.5 text-sm font-semibold text-fondo shadow-lg ring-1 ring-texto/10 transition hover:bg-acento-suave"
          >
            <IconoCarrito className="size-5" />
            <span>Pagar en caja</span>
            {unidades > 0 && (
              <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-texto text-[11px] font-bold text-fondo">{unidades}</span>
            )}
          </button>
        </div>
      </header>

      {!entrando && <Bienvenida nombre={tienda.nombre} lema={tienda.lema} listo={listo} alEntrar={entrar} />}

      <PantallaCarga listo={listo} nombre={tienda.nombre} />

      {/* abajo: botones para recorrer la tienda */}
      {adentro && !seleccion && !caja && <Recorrido lugares={recorrido} actual={actual} irA={irA} paso={paso} movil={movil} ayuda={ayuda} desviada={desviada} alCentrar={() => setCentrar((c) => c + 1)} />}

      {seleccion && (
        <FichaEnMano
          key={seleccion.id}
          cafe={seleccion.cafe}
          tienda={tienda}
          resenas={resenas[seleccion.cafe.id] ?? []}
          resenasActivas={resenasActivas}
          alSoltar={() => setSeleccion(null)} alAgregar={(linea) => alAgregar(seleccion.cafe, linea)} />
      )}
      {aviso && !seleccion && !caja && (
        <div role="status" className="pointer-events-auto absolute inset-x-4 top-20 mx-auto flex max-w-sm items-center gap-3 rounded-2xl bg-fondo p-3 pl-4 text-texto shadow-2xl ring-2 ring-acento sm:top-24">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-acento font-bold text-fondo">✓</span>
          <p className="flex-1 text-sm leading-snug">
            <strong>{aviso.cafe.nombre}</strong> está en tu carrito
          </p>
          <button type="button" onClick={() => irA("caja")} className="shrink-0 rounded-full bg-texto px-3 py-2 text-sm font-semibold text-fondo">
            Ver
          </button>
        </div>
      )}
      {caja && !seleccion && <Caja alCerrar={() => setCaja(false)} />}
    </div>
  );
}
