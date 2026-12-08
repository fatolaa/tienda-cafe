"use client";

// Portada con recorrido al hacer scroll: "del cafetal a tu taza".
// La sección es alta y su contenido queda fijo en pantalla. Arranca con la foto de la cereza,
// que se funde con un video (hecho con IA) que avanza y retrocede con el scroll, cuadro por
// cuadro, como en las páginas de Apple: granos verdes, tueste y taza.
// El video está guardado como cuadros sueltos (public/portada/video/000-108.webp, fondo blanco
// puro) y se dibuja en un <canvas>. Todo se mezcla con el color de fondo (mix-blend-multiply),
// así no se ve el borde de la imagen. Cada etapa ocupa el mismo trecho de scroll.
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const etapas = [
  { nombre: "Cereza", alt: "Rama de cafeto con cerezas maduras" },
  { nombre: "Grano", alt: "Granos de café verde y una cereza abierta con sus dos granos" },
  { nombre: "Tueste", alt: "Granos de café que se tuestan de verde a marrón" },
  { nombre: "Taza", alt: "Taza de café recién preparado con granos tostados" },
];

const TOTAL_CUADROS = 109;
const cuadro = (i) => `/portada/video/${String(i).padStart(3, "0")}.webp`;

// Qué cuadro del video se ve en cada punto del recorrido (t va de 0 a 4, una unidad por etapa).
// Así cada etapa dura lo mismo aunque en el video algunas partes sean más rápidas que otras.
// Repartida según cuánto cambia la imagen: las partes del video casi quietas pasan rápido
// y los cambios (tueste, taza) tienen más scroll, para que al bajar siempre se mueva algo.
const marcas = [
  [0.25, 0], // empieza el fundido de la cereza a los granos verdes
  [0.85, 10],
  [1.4, 26], // empieza el tueste
  [2.0, 36], // a mitad del tueste cambia el texto a "tueste"
  [2.4, 43], // granos ya tostados
  [2.6, 72], // tramo casi quieto del video: pasa rápido
  [3.0, 80], // empiezan a volverse taza (cambia el texto a "taza")
  [3.8, 97],
  [4, 108],
]
// Con movimiento reducido: un cuadro fijo por etapa
const cuadrosFijos = [0, 12, 60, 108];

// La foto de la cereza se funde con el video en este tramo de t
const FUNDIDO = [0.25, 0.85];
// Acercamiento lento y continuo de toda la imagen, para que nunca se vea detenida
const ACERCAMIENTO = 0.12;
// Tramo de t en el que se va el texto de bienvenida
const SALIDA_TEXTO = 0.3;

function suave(x) {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
}

function cuadroEn(t) {
  if (t <= marcas[0][0]) return 0;
  for (let k = 1; k < marcas.length; k++) {
    const [t1, c1] = marcas[k];
    const [t0, c0] = marcas[k - 1];
    if (t <= t1) return Math.round(c0 + ((t - t0) / (t1 - t0)) * (c1 - c0));
  }
  return TOTAL_CUADROS - 1;
}

export default function RecorridoCafe({ ciudad }) {
  const seccion = useRef(null);
  const panel = useRef(null);
  const capaFoto = useRef(null);
  const capaVideo = useRef(null);
  const lienzo = useRef(null);
  const escena = useRef(null);
  const intro = useRef(null);
  const [etapa, setEtapa] = useState(0);

  useEffect(() => {
    let pendiente = false;
    let deseado = 0; // cuadro que corresponde al scroll actual
    let dibujado = -1;
    const imagenes = new Array(TOTAL_CUADROS);
    const quietoMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    function ajustarLienzo() {
      const c = lienzo.current;
      if (!c) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(c.clientWidth * dpr);
      const h = Math.round(c.clientHeight * dpr);
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
        dibujado = -1;
      }
    }

    // Dibuja el cuadro pedido o, si aún no cargó, el cargado más cercano
    function dibujar() {
      const c = lienzo.current;
      if (!c || !c.width) return;
      let i = deseado;
      for (let d = 0; d < TOTAL_CUADROS; d++) {
        const a = imagenes[deseado - d];
        const b = imagenes[deseado + d];
        if (a?.complete && a.naturalWidth) { i = deseado - d; break; }
        if (b?.complete && b.naturalWidth) { i = deseado + d; break; }
      }
      const img = imagenes[i];
      if (!img?.complete || !img.naturalWidth || i === dibujado) return;
      const ctx = c.getContext("2d");
      // Como object-contain: la imagen entera, centrada
      const esc = Math.min(c.width / img.naturalWidth, c.height / img.naturalHeight);
      const w = img.naturalWidth * esc;
      const h = img.naturalHeight * esc;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
      dibujado = i;
    }

    function medir() {
      pendiente = false;
      const el = seccion.current;
      const fijo = panel.current;
      if (!el || !fijo) return;
      // El recorrido real es lo que el panel queda pegado en pantalla: alto de la sección
      // menos alto del panel, contado desde que su borde llega a la altura del encabezado.
      const arriba = parseFloat(getComputedStyle(fijo).top) || 0;
      const recorrido = el.offsetHeight - fijo.offsetHeight;
      const p =
        recorrido > 0
          ? Math.min(1, Math.max(0, (arriba - el.getBoundingClientRect().top) / recorrido))
          : 0;
      const n = etapas.length;
      const t = p * n;
      const actual = Math.min(n - 1, Math.floor(t));
      setEtapa(actual);

      const quieto = quietoMq.matches;
      const foto = capaFoto.current;
      const video = capaVideo.current;
      // Texto de bienvenida: solo al principio. Al empezar a bajar se va, y la imagen pasa
      // de estar a un lado (o arriba, en celular) a ocupar el centro: desde ahí, solo el video.
      const k = quieto ? (actual === 0 ? 0 : 1) : suave(t / SALIDA_TEXTO);
      if (intro.current) {
        intro.current.style.opacity = (1 - k).toFixed(3);
        intro.current.style.transform = `translateY(${(-24 * k).toFixed(1)}px)`;
        intro.current.style.visibility = k < 0.999 ? "visible" : "hidden";
      }
      if (escena.current) {
        const ancho = window.matchMedia("(min-width: 768px)").matches;
        const r = 1 - k; // cuánto falta para llegar al centro
        escena.current.style.translate = ancho
          ? `${(26 * r).toFixed(2)}% 0`
          : `0 ${(-17 * r).toFixed(2)}%`;
        escena.current.style.scale = (1 - (ancho ? 0.26 : 0.2) * r).toFixed(4);
      }
      if (quieto) {
        deseado = cuadrosFijos[actual];
        if (foto) foto.style.opacity = actual === 0 ? "1" : "0";
        if (video) video.style.opacity = actual === 0 ? "0" : "1";
      } else {
        deseado = cuadroEn(t);
        // Fundido de la foto de la cereza al video: la foto crece y se desenfoca al irse,
        // el video llega desde un poco más chico y desenfocado.
        const m = suave((t - FUNDIDO[0]) / (FUNDIDO[1] - FUNDIDO[0]));
        if (foto) {
          foto.style.opacity = (1 - m).toFixed(3);
          foto.style.transform = `scale(${((1 + ACERCAMIENTO * Math.min(1, t / FUNDIDO[1])) * (1 + 0.1 * m)).toFixed(4)})`;
          foto.style.filter = m > 0.01 ? `blur(${(4 * m).toFixed(2)}px)` : "none";
          foto.style.visibility = m < 0.999 ? "visible" : "hidden";
        }
        if (video) {
          video.style.opacity = m.toFixed(3);
          video.style.transform = `scale(${((0.94 + 0.06 * m) * (1 + ACERCAMIENTO * (t / 4))).toFixed(4)})`;
          video.style.filter = m < 0.99 ? `blur(${(4 * (1 - m)).toFixed(2)}px)` : "none";
          video.style.visibility = m > 0.001 ? "visible" : "hidden";
        }
      }
      dibujar();
    }

    function alMover() {
      if (!pendiente) {
        pendiente = true;
        requestAnimationFrame(medir);
      }
    }
    function alCambiarTamano() {
      ajustarLienzo();
      alMover();
    }

    // Carga los cuadros: primero cada 6 (para tener algo que mostrar enseguida), luego el resto
    const orden = [];
    for (let i = 0; i < TOTAL_CUADROS; i += 6) orden.push(i);
    for (let i = 0; i < TOTAL_CUADROS; i++) if (i % 6) orden.push(i);
    orden.push(TOTAL_CUADROS - 1);
    let cancelado = false;
    let siguiente = 0;
    function cargarMas() {
      if (cancelado || siguiente >= orden.length) return;
      const i = orden[siguiente++];
      if (imagenes[i]) return cargarMas();
      const img = new window.Image();
      img.decoding = "async";
      img.onload = img.onerror = () => {
        if (Math.abs(i - deseado) <= Math.abs(dibujado - deseado) || dibujado < 0) {
          dibujado = -1;
          dibujar();
        }
        cargarMas();
      };
      img.src = cuadro(i);
      imagenes[i] = img;
    }
    // Varias descargas en paralelo
    for (let k = 0; k < 4; k++) cargarMas();

    ajustarLienzo();
    medir();
    window.addEventListener("scroll", alMover, { passive: true });
    window.addEventListener("resize", alCambiarTamano);
    quietoMq.addEventListener("change", alMover);
    return () => {
      cancelado = true;
      window.removeEventListener("scroll", alMover);
      window.removeEventListener("resize", alCambiarTamano);
      quietoMq.removeEventListener("change", alMover);
    };
  }, []);

  return (
    <section
      ref={seccion}
      className="relative h-[360svh]"
      aria-label="Del cafetal a tu taza"
    >
      {/* Un solo color de fondo, suave, que cubre toda la pantalla. Mientras se baja no hay
          textos ni indicadores: solo la imagen, como un video. */}
      <div
        ref={panel}
        className="sticky top-20 h-[calc(100svh-5rem)] overflow-hidden bg-superficie"
      >
        {/* Escena: ocupa todo el panel. Lleva el mismo fondo para que la mezcla
            (mix-blend-multiply) funcione aunque la escena se mueva. */}
        <div
          ref={escena}
          className="absolute inset-0 -translate-y-[17%] scale-80 overflow-hidden bg-superficie md:translate-x-[26%] md:translate-y-0 md:scale-[0.74]"
        >
          <div className="relative mx-auto h-full w-full max-w-5xl px-5 py-6 md:max-w-xl md:py-[10svh] lg:max-w-2xl">
            <div className="relative h-full w-full">
              <div
                ref={capaFoto}
                aria-hidden={etapa !== 0}
                className="pointer-events-none absolute inset-0 mix-blend-multiply"
              >
                <Image
                  src="/portada/cereza.webp"
                  alt={etapa === 0 ? etapas[0].alt : ""}
                  fill
                  priority
                  sizes="(min-width: 768px) 80vw, 100vw"
                  className="scale-[1.2] object-contain md:scale-[1.45]"
                />
              </div>
              <div
                ref={capaVideo}
                className="pointer-events-none absolute inset-0 mix-blend-multiply"
                style={{ opacity: 0, visibility: "hidden" }}
              >
                <canvas
                  ref={lienzo}
                  role="img"
                  aria-label={etapa === 0 ? undefined : etapas[etapa].alt}
                  aria-hidden={etapa === 0}
                  className="h-full w-full scale-110 [mask-image:linear-gradient(to_bottom,black_88%,transparent)] md:scale-100"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Bienvenida: se ve al llegar y se va apenas se empieza a bajar */}
        <div
          ref={intro}
          className="pointer-events-none absolute inset-0 z-10 will-change-[opacity,transform]"
        >
          <div className="mx-auto flex h-full max-w-6xl flex-col justify-end px-5 pb-6 md:justify-center md:pb-0">
            <div className="pointer-events-auto max-w-xl">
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
            </div>
          </div>
          {/* Aviso sutil para bajar */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-4 hidden flex-col items-center gap-1 text-sm text-texto-suave md:flex [@media(max-height:560px)]:!hidden"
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
