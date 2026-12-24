"use client";

// Portada con recorrido corto al hacer scroll: del café tostado a la taza.
// La sección es alta y su contenido queda fijo en pantalla. Un video (hecho con IA) avanza y
// retrocede con el scroll, cuadro por cuadro, como en las páginas de Apple.
// El video está guardado como cuadros sueltos (public/portada/video/000-064.webp, fondo blanco
// puro) y se dibuja en un <canvas>. Todo se mezcla con el color de fondo (mix-blend-multiply),
// así no se ve el borde de la imagen. Se acortó a pedido de Fabian (2026-12-08): antes empezaba
// con la cereza y los granos verdes.
// Al entrar (una vez por pestaña) primero se ve una entrada corta: un chorro de granos cae desde
// arriba y forma el montoncito con el que empieza el recorrido (video hecho con IA por Fabian, puesto
// al revés; public/portada/caida/, 2026-12-23).
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const etapas = [
  { nombre: "Tueste", alt: "Granos de café tostado" },
  { nombre: "Taza", alt: "Los granos tostados se convierten en una taza de café recién preparado" },
];

const TOTAL_CUADROS = 65;
const cuadro = (i) => `/portada/video/${String(i).padStart(3, "0")}.webp`;

// Qué cuadro del video se ve en cada punto del recorrido (t va de 0 a 2, una unidad por etapa).
// Repartida según cuánto cambia la imagen: el tramo casi quieto del principio (granos que se
// oscurecen un poco) pasa rápido y la transformación en taza tiene más scroll.
const marcas = [
  [0.2, 0], // mientras se va el texto de bienvenida, los granos quietos
  [0.6, 28], // tramo casi quieto del video: pasa rápido
  [1.0, 36], // empiezan a volverse taza
  [1.75, 53],
  [2, 64],
];
// Entrada: la bolsa vierte los granos y forman el montón. Su último cuadro coincide con el primero del video.
const CUADROS_CAIDA = 44;
const cuadroCaida = (i) => `/portada/caida/${String(i).padStart(3, "0")}.webp`;
const CAIDA_FPS = 50;
// Si la entrada no termina de cargar en este tiempo, se salta y se muestra el montón
const CAIDA_ESPERA_MAX = 2500;
const CLAVE_CAIDA = "kantu-caida-vista";

// Con movimiento reducido: un cuadro fijo por etapa
const cuadrosFijos = [0, 64];

// Acercamiento lento y continuo de toda la imagen, para que nunca se vea detenida
const ACERCAMIENTO = 0.12;
// Tramo de t en el que se va el texto de bienvenida
const SALIDA_TEXTO = 0.25;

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
  const capaVideo = useRef(null);
  const lienzo = useRef(null);
  const escena = useRef(null);
  const intro = useRef(null);
  const rama = useRef(null);
  const lienzoCaida = useRef(null);
  const [etapa, setEtapa] = useState(0);

  useEffect(() => {
    let pendiente = false;
    let deseado = 0; // cuadro que corresponde al scroll actual
    let dibujado = -1;
    const imagenes = new Array(TOTAL_CUADROS);
    const quietoMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    // ¿Se muestra la entrada de los granos cayendo? Solo arriba de todo, sin movimiento reducido
    // y una vez por pestaña (al volver a la portada ya no se repite).
    let vista = false;
    try {
      vista = sessionStorage.getItem(CLAVE_CAIDA) === "1";
    } catch {}
    let enCaida = !quietoMq.matches && window.scrollY < 10 && !vista;
    let animacion = 0;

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

    // Pinta una imagen entera y centrada (como object-contain) sobre blanco
    function pintar(img) {
      const c = lienzo.current;
      const ctx = c.getContext("2d");
      const esc = Math.min(c.width / img.naturalWidth, c.height / img.naturalHeight);
      const w = img.naturalWidth * esc;
      const h = img.naturalHeight * esc;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
    }

    // Dibuja el cuadro pedido o, si aún no cargó, el cargado más cercano
    function dibujar() {
      const c = lienzo.current;
      if (!c || !c.width || enCaida) return;
      let i = deseado;
      for (let d = 0; d < TOTAL_CUADROS; d++) {
        const a = imagenes[deseado - d];
        const b = imagenes[deseado + d];
        if (a?.complete && a.naturalWidth) { i = deseado - d; break; }
        if (b?.complete && b.naturalWidth) { i = deseado + d; break; }
      }
      const img = imagenes[i];
      if (!img?.complete || !img.naturalWidth || i === dibujado) return;
      pintar(img);
      dibujado = i;
    }

    let objetivo = 0;
    let actualP = -1; // -1 = todavía sin medir (la primera vez se pone directo, sin animar)
    let siguiendo = false;
    function medir() {
      pendiente = false;
      const el = seccion.current;
      const fijo = panel.current;
      if (!el || !fijo) return;
      // El recorrido real es lo que el panel queda pegado en pantalla: alto de la sección
      // menos alto del panel, contado desde que su borde llega a la altura del encabezado.
      const arriba = parseFloat(getComputedStyle(fijo).top) || 0;
      const recorrido = el.offsetHeight - fijo.offsetHeight;
      objetivo =
        recorrido > 0
          ? Math.min(1, Math.max(0, (arriba - el.getBoundingClientRect().top) / recorrido))
          : 0;
      // Si se empieza a bajar durante la entrada, se corta y sigue el recorrido normal
      if (enCaida && objetivo > 0.005) terminarCaida();
      // La animación no salta al punto del scroll: lo alcanza en unos pocos cuadros. Así, aunque
      // se pase de un solo scroll (un giro de rueda o un deslizón en el celular), se ve el video
      // completo y fluido, no un salto de los granos a la taza (pedido de Fabian, 2026-12-24).
      if (quietoMq.matches || actualP < 0) actualP = objetivo;
      if (!siguiendo) {
        siguiendo = true;
        requestAnimationFrame(seguir);
      }
    }

    function seguir() {
      const falta = objetivo - actualP;
      if (Math.abs(falta) < 0.0015) actualP = objetivo;
      else actualP += falta * 0.1;
      aplicar(actualP);
      if (actualP !== objetivo) requestAnimationFrame(seguir);
      else siguiendo = false;
    }

    function aplicar(p) {
      const n = etapas.length;
      const t = p * n;
      const actual = Math.min(n - 1, Math.floor(t));
      setEtapa(actual);

      const quieto = quietoMq.matches;
      const video = capaVideo.current;
      // Texto de bienvenida: solo al principio. Al empezar a bajar se va, y la imagen pasa
      // de estar a un lado (o arriba, en celular) a ocupar el centro: desde ahí, solo el video.
      const k = quieto ? (actual === 0 ? 0 : 1) : suave(t / SALIDA_TEXTO);
      if (intro.current) {
        intro.current.style.opacity = (1 - k).toFixed(3);
        intro.current.style.transform = `translateY(${(-24 * k).toFixed(1)}px)`;
        intro.current.style.visibility = k < 0.999 ? "visible" : "hidden";
      }
      // Ramas de cafeto del borde de arriba: acompañan a la bienvenida y se van con ella
      if (rama.current) {
        rama.current.style.opacity = (1 - k).toFixed(3);
        rama.current.style.transform = `translateY(${(-40 * k).toFixed(1)}px)`;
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
        if (video) video.style.transform = "none";
      } else {
        deseado = cuadroEn(t);
        if (video) video.style.transform = `scale(${(1 + ACERCAMIENTO * (t / n)).toFixed(4)})`;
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

    // Entrada de los granos cayendo: se cargan todos sus cuadros y recién entonces se reproduce
    function terminarCaida() {
      if (!enCaida) return;
      enCaida = false;
      cancelAnimationFrame(animacion);
      clearTimeout(esperaCaida);
      if (lienzoCaida.current) lienzoCaida.current.style.display = "none";
      try {
        sessionStorage.setItem(CLAVE_CAIDA, "1");
      } catch {}
      dibujado = -1;
      dibujar();
    }
    // La entrada se dibuja en un lienzo que cubre todo el panel, justo donde está el video
    function pintarCaida(img) {
      const c = lienzoCaida.current;
      const base = lienzo.current;
      const fijo = panel.current;
      if (!c || !base || !fijo) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = Math.round(fijo.clientWidth * dpr);
      const H = Math.round(fijo.clientHeight * dpr);
      if (c.width !== W || c.height !== H) {
        c.width = W;
        c.height = H;
      }
      const p = fijo.getBoundingClientRect();
      const r = base.getBoundingClientRect();
      const esc = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
      const w = img.naturalWidth * esc;
      const h = img.naturalHeight * esc;
      const x = r.left - p.left + (r.width - w) / 2;
      const y = r.top - p.top + (r.height - h) / 2;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(img, x * dpr, y * dpr, w * dpr, h * dpr);
    }
    let esperaCaida = 0;
    if (enCaida) {
      const caida = [];
      let listos = 0;
      esperaCaida = setTimeout(terminarCaida, CAIDA_ESPERA_MAX);
      const reproducir = () => {
        if (!enCaida) return;
        clearTimeout(esperaCaida);
        const inicio = performance.now();
        const paso = (ahora) => {
          if (!enCaida) return;
          // (el reloj de requestAnimationFrame puede ir un poco detrás de performance.now)
          const i = Math.max(0, Math.floor(((ahora - inicio) / 1000) * CAIDA_FPS));
          if (i >= CUADROS_CAIDA) return terminarCaida();
          pintarCaida(caida[i]);
          animacion = requestAnimationFrame(paso);
        };
        animacion = requestAnimationFrame(paso);
      };
      for (let i = 0; i < CUADROS_CAIDA; i++) {
        const img = new window.Image();
        img.decoding = "async";
        img.onload = () => {
          if (++listos === CUADROS_CAIDA) reproducir();
        };
        img.onerror = terminarCaida;
        img.src = cuadroCaida(i);
        caida.push(img);
      }
    }

    ajustarLienzo();
    medir();
    window.addEventListener("scroll", alMover, { passive: true });
    window.addEventListener("resize", alCambiarTamano);
    quietoMq.addEventListener("change", alMover);
    return () => {
      cancelado = true;
      enCaida = false;
      cancelAnimationFrame(animacion);
      clearTimeout(esperaCaida);
      window.removeEventListener("scroll", alMover);
      window.removeEventListener("resize", alCambiarTamano);
      quietoMq.removeEventListener("change", alMover);
    };
  }, []);

  return (
    <section
      ref={seccion}
      className="relative h-[125svh]"
      aria-label="Del grano a tu taza"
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
                ref={capaVideo}
                className="pointer-events-none absolute inset-0 mix-blend-multiply"
              >
                <canvas
                  ref={lienzo}
                  role="img"
                  aria-label={etapas[etapa].alt}
                  className="h-full w-full [mask-image:linear-gradient(to_bottom,black_88%,transparent)]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Entrada: la bolsa vierte los granos que forman el montón (se oculta al terminar) */}
        <canvas
          ref={lienzoCaida}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[4] h-full w-full mix-blend-multiply"
        />

        {/* Ramas de cafeto con cerezas maduras colgando del borde de arriba (foto hecha con
            IA por Fabian, fondo blanco: se mezcla con el crema). Más livianas sobre el título
            (izquierda) y más cargadas sobre los granos (derecha), que están más abajo. En celular
            se dibujan más anchas que la pantalla (se ve la parte derecha) para que no queden chicas. */}
        <div
          ref={rama}
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 z-[5] w-[165vw] mix-blend-multiply will-change-[opacity,transform] md:left-0 md:w-auto"
        >
          <img src="/portada/rama-cafe.webp" alt="" width="2172" height="380" className="h-auto w-full" />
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
              <div className="mt-5 sm:mt-7">
                <Link
                  href="/cafes"
                  className="inline-block rounded-full bg-acento px-7 py-3.5 font-semibold text-fondo transition-colors hover:bg-acento-suave"
                >
                  Ver todos los cafés
                </Link>
              </div>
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
