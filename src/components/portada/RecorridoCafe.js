"use client";

// Portada con recorrido al hacer scroll: "del cafetal a tu taza".
// La sección es alta y su contenido queda fijo en pantalla; a medida que la persona baja,
// la foto pasa de la cereza al grano verde, al tueste y a la taza, y cambia el texto.
// Las fotos tienen fondo blanco puro y se mezclan con el color de fondo (mix-blend-multiply),
// así no se ve el borde de la foto. Las fotos se funden de forma continua siguiendo el scroll
// (como un video que avanza con el dedo) y cada una ocupa el mismo trecho de scroll.
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const etapas = [
  { nombre: "Cereza", foto: "/portada/cereza.webp", alt: "Rama de cafeto con cerezas maduras", fondo: "bg-oliva/20" },
  { nombre: "Grano", foto: "/portada/grano.webp", alt: "Granos de café verde y una cereza abierta con sus dos granos", fondo: "bg-acento-suave/35" },
  { nombre: "Tueste", foto: "/portada/tueste.webp", alt: "Granos de café recién tostados", fondo: "bg-vino/10" },
  { nombre: "Taza", foto: "/portada/taza.webp", alt: "Taza de café recién preparado", fondo: "bg-superficie" },
];

// Parte de cada tramo que dura la mezcla entre dos fotos (el resto, la foto se ve sola).
const MEZCLA = 0.4;

function suave(x) {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
}

export default function RecorridoCafe({ ciudad }) {
  const seccion = useRef(null);
  const panel = useRef(null);
  const fotos = useRef([]);
  const [etapa, setEtapa] = useState(0);

  useEffect(() => {
    let pendiente = false;
    const quietoMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    function medir() {
      pendiente = false;
      const el = seccion.current;
      const fijo = panel.current;
      if (!el || !fijo) return;
      // El recorrido real es lo que el panel queda pegado en pantalla: alto de la sección
      // menos alto del panel, contado desde que su borde llega a la altura del encabezado.
      // Así las 4 fotos ocupan exactamente el mismo trecho de scroll.
      const arriba = parseFloat(getComputedStyle(fijo).top) || 0;
      const recorrido = el.offsetHeight - fijo.offsetHeight;
      const p =
        recorrido > 0
          ? Math.min(1, Math.max(0, (arriba - el.getBoundingClientRect().top) / recorrido))
          : 0;
      const n = etapas.length;
      const t = p * n; // 0 a 4: cada foto tiene un tramo de 1
      setEtapa(Math.min(n - 1, Math.floor(t)));

      const quieto = quietoMq.matches;
      // Cuánto se ve cada foto: en cada cambio de tramo (1, 2, 3) la anterior se va
      // mientras la siguiente llega, de forma continua siguiendo el dedo o la rueda.
      for (let i = 0; i < n; i++) {
        const nodo = fotos.current[i];
        if (!nodo) continue;
        // llegada: mezcla alrededor del borde i; salida: alrededor del borde i+1
        const llega = i === 0 ? 1 : suave((t - (i - MEZCLA / 2)) / MEZCLA);
        const sale = i === n - 1 ? 0 : suave((t - (i + 1 - MEZCLA / 2)) / MEZCLA);
        const visible = llega * (1 - sale);
        if (quieto) {
          nodo.style.opacity = visible > 0.5 ? "1" : "0";
          nodo.style.visibility = visible > 0.5 ? "visible" : "hidden";
          nodo.style.transform = "";
          nodo.style.filter = "";
          continue;
        }
        // Al llegar viene un poco más chica y desde abajo; al irse crece y sube.
        const escala = 1 - 0.08 * (1 - llega) + 0.12 * sale;
        const mover = 4 * (1 - llega) - 4 * sale;
        const desenfoque = 6 * Math.max(1 - llega, sale);
        nodo.style.opacity = visible.toFixed(3);
        nodo.style.transform = `translate3d(0, ${mover.toFixed(2)}%, 0) scale(${escala.toFixed(4)})`;
        nodo.style.filter = desenfoque > 0.05 ? `blur(${desenfoque.toFixed(2)}px)` : "none";
        nodo.style.visibility = visible > 0.001 ? "visible" : "hidden";
      }
    }
    function alMover() {
      if (!pendiente) {
        pendiente = true;
        requestAnimationFrame(medir);
      }
    }
    medir();
    window.addEventListener("scroll", alMover, { passive: true });
    window.addEventListener("resize", alMover);
    quietoMq.addEventListener("change", alMover);
    return () => {
      window.removeEventListener("scroll", alMover);
      window.removeEventListener("resize", alMover);
      quietoMq.removeEventListener("change", alMover);
    };
  }, []);

  const textos = [
    <>
      <h1 className="font-titulo text-[clamp(1.85rem,8.5vw,2.6rem)] leading-[1.05] sm:text-6xl [@media(min-width:768px)_and_(max-height:720px)]:text-5xl [@media(min-width:768px)_and_(max-height:520px)]:text-4xl lg:text-7xl">
        Las mejores marcas de café boliviano, en una sola tienda
      </h1>
      <p className="mt-3 max-w-md leading-relaxed text-texto-suave sm:mt-5 sm:text-lg [@media(max-height:640px)]:hidden">
        Elige tu café, el tamaño y la molienda. Te lo llevamos a casa en{" "}
        {ciudad}.
      </p>
      <Link
        href="/cafes"
        className="mt-5 inline-block rounded-full bg-acento px-7 py-3.5 font-semibold text-texto transition-colors hover:bg-acento-suave sm:mt-7"
      >
        Ver todos los cafés
      </Link>
    </>,
    <>
      <h2 className="font-titulo text-[clamp(1.85rem,8.5vw,2.6rem)] leading-[1.08] sm:text-6xl [@media(min-width:768px)_and_(max-height:720px)]:text-5xl [@media(min-width:768px)_and_(max-height:520px)]:text-4xl">
        Nace en los cerros de Bolivia
      </h2>
      <p className="mt-3 max-w-md leading-relaxed text-texto-suave sm:mt-5 sm:text-lg">
        Cada cereza guarda dos granos. En la altura maduran lento y ganan
        dulzor.
      </p>
    </>,
    <>
      <h2 className="font-titulo text-[clamp(1.85rem,8.5vw,2.6rem)] leading-[1.08] sm:text-6xl [@media(min-width:768px)_and_(max-height:720px)]:text-5xl [@media(min-width:768px)_and_(max-height:520px)]:text-4xl">
        Cada marca le da su tueste
      </h2>
      <p className="mt-3 max-w-md leading-relaxed text-texto-suave sm:mt-5 sm:text-lg">
        Claro, medio u oscuro. En la ficha de cada café ves sus notas de sabor.
      </p>
    </>,
    <>
      <h2 className="font-titulo text-[clamp(1.85rem,8.5vw,2.6rem)] leading-[1.08] sm:text-6xl [@media(min-width:768px)_and_(max-height:720px)]:text-5xl [@media(min-width:768px)_and_(max-height:520px)]:text-4xl">
        Molido al preparar tu pedido
      </h2>
      <p className="mt-3 max-w-md leading-relaxed text-texto-suave sm:mt-5 sm:text-lg">
        En grano, para prensa o para espresso. Llega fresco a tu taza.
      </p>
      <Link
        href="/cafes"
        className="mt-5 inline-block rounded-full bg-acento px-7 py-3.5 font-semibold text-texto transition-colors hover:bg-acento-suave sm:mt-7"
      >
        Elegir mi café
      </Link>
    </>,
  ];

  return (
    <section
      ref={seccion}
      className="relative h-[360svh]"
      aria-label="Del cafetal a tu taza"
    >
      {/* En celular es una columna: el dibujo ocupa el espacio que dejen los textos, así todo cabe
          en cualquier pantalla (también con letra grande). En computadora, dos columnas. */}
      {/* El color de fondo cubre toda la pantalla y cambia suavemente con cada paso */}
      <div
        ref={panel}
        className={`sticky top-20 h-[calc(100svh-5rem)] overflow-hidden transition-colors duration-700 motion-reduce:transition-none ${etapas[etapa].fondo}`}
      >
        <div className="mx-auto flex h-full max-w-6xl flex-col gap-4 px-5 pb-5 pt-4 md:grid md:grid-cols-2 md:grid-rows-[minmax(0,1fr)] md:items-center md:gap-12 md:py-6">
          {/* Ilustración: en celular arriba, en computadora a la derecha */}
          <div className="relative min-h-28 w-full flex-1 md:order-2 md:h-full md:max-h-[34rem] md:flex-none">
            {etapas.map(({ nombre, foto, alt }, i) => (
              <div
                key={nombre}
                ref={(nodo) => (fotos.current[i] = nodo)}
                aria-hidden={i !== etapa}
                className="pointer-events-none absolute inset-0 mix-blend-multiply will-change-[opacity,transform,filter]"
                style={i === 0 ? undefined : { opacity: 0, visibility: "hidden" }}
              >
                <Image
                  src={foto}
                  alt={i === etapa ? alt : ""}
                  fill
                  priority={i === 0}
                  sizes="(min-width: 768px) 60vw, 100vw"
                  className="object-contain"
                  style={{ transform: "scale(1.45)" }}
                />
              </div>
            ))}
          </div>

          {/* Textos: uno encima del otro; se ve solo el de la etapa actual */}
          <div className="relative z-10 grid shrink-0">
            {textos.map((texto, i) => (
              <div
                key={i}
                aria-hidden={i !== etapa}
                className={`col-start-1 row-start-1 transition-all duration-500 motion-reduce:transition-none ${
                  i === etapa
                    ? "visible translate-y-0 opacity-100"
                    : `invisible opacity-0 ${i < etapa ? "-translate-y-6" : "translate-y-6"}`
                }`}
              >
                {texto}
              </div>
            ))}
            {/* Pasos del recorrido */}
            {/* Celular: barritas de avance y "Desliza" en una sola línea */}
            <div className="mt-5 flex items-center gap-4 md:hidden">
              <div className="flex gap-1.5" aria-hidden="true">
                {etapas.map(({ nombre }, i) => (
                  <span
                    key={nombre}
                    className={`h-1 rounded-full transition-all duration-500 ${i === etapa ? "w-7 bg-vino" : "w-4 bg-texto/20"}`}
                  />
                ))}
              </div>
              <span
                aria-hidden="true"
                className={`flex items-center gap-1 text-sm text-texto-suave transition-opacity duration-500 ${etapa < etapas.length - 1 ? "opacity-100" : "opacity-0"}`}
              >
                Desliza
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="aviso-bajar"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </span>
            </div>
            {/* Computadora: pasos con nombre */}
            <ol className="mt-8 hidden gap-5 text-sm text-texto-suave md:flex [@media(max-height:600px)]:mt-5 [@media(max-height:480px)]:!hidden">
              {etapas.map(({ nombre }, i) => (
                <li
                  key={nombre}
                  className={`flex items-center gap-2 transition-colors ${i === etapa ? "text-texto" : ""}`}
                >
                  <span
                    className={`h-0.5 transition-all duration-500 ${i === etapa ? "w-8 bg-vino" : "w-4 bg-texto/20"}`}
                  />
                  {nombre}
                </li>
              ))}
            </ol>
          </div>

          {/* Aviso sutil para bajar; desaparece en el último paso */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-5 hidden flex-col items-center gap-1 text-sm text-texto-suave transition-opacity duration-500 md:flex ${
              etapa < etapas.length - 1 ? "opacity-100" : "opacity-0"
            }`}
          >
            <span>Desliza hacia abajo</span>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="aviso-bajar"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
