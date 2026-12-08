"use client";

// Foto del café en la ficha, con efecto 3D: la bolsa (o la foto) se inclina siguiendo
// el mouse, o el dedo al deslizarlo de lado en el celular. Sin tocarla se balancea
// suavemente sola, para que nunca parezca una foto quieta. Un brillo y una sombra
// se mueven con ella para dar volumen. Con "reducir movimiento" queda quieta.
import { useEffect, useRef, useState } from "react";
import BolsaCafe from "@/components/BolsaCafe";

const GIRO_Y = 16; // grados máximos de lado a lado
const GIRO_X = 10; // grados máximos de arriba a abajo

export default function FotoInteractiva({ cafe, className = "" }) {
  const caja = useRef(null);
  const capa = useRef(null);
  const brillo = useRef(null);
  const sombra = useRef(null);
  const [tocada, setTocada] = useState(false);

  useEffect(() => {
    const el = caja.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const objetivo = { x: 0, y: 0 };
    const actual = { x: 0, y: 0 };
    let siguiendo = false; // el mouse está encima o el dedo apoyado
    let presionado = false;
    let visible = true;
    let pausaHasta = 0; // tras soltar, vuelve al centro antes de balancearse otra vez
    let cuadro;

    function apuntar(e) {
      const r = el.getBoundingClientRect();
      objetivo.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      objetivo.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      siguiendo = true;
      setTocada(true);
    }
    function soltar() {
      siguiendo = false;
      presionado = false;
      pausaHasta = performance.now() + 900;
      objetivo.x = 0;
      objetivo.y = 0;
    }
    const alMover = (e) => {
      if (e.pointerType === "mouse" || presionado) apuntar(e);
    };
    const alPresionar = (e) => {
      presionado = true;
      apuntar(e);
    };
    el.addEventListener("pointermove", alMover);
    el.addEventListener("pointerdown", alPresionar);
    el.addEventListener("pointerup", soltar);
    el.addEventListener("pointercancel", soltar);
    el.addEventListener("pointerleave", soltar);

    function dibujar(ahora) {
      if (!siguiendo && ahora > pausaHasta) {
        // Balanceo lento, como si la bolsa estuviera en una vitrina que gira un poco.
        const s = ahora / 1000;
        objetivo.x = Math.sin(s * 0.7) * 0.45;
        objetivo.y = Math.sin(s * 0.45) * 0.18;
      }
      const suavidad = siguiendo ? 0.14 : 0.05;
      actual.x += (objetivo.x - actual.x) * suavidad;
      actual.y += (objetivo.y - actual.y) * suavidad;

      capa.current.style.transform = `rotateY(${actual.x * GIRO_Y}deg) rotateX(${-actual.y * GIRO_X}deg)`;
      brillo.current.style.background = `radial-gradient(circle at ${50 - actual.x * 35}% ${35 - actual.y * 25}%, color-mix(in srgb, var(--color-fondo) 38%, transparent), transparent 60%)`;
      if (sombra.current) {
        sombra.current.style.transform = `translateX(${actual.x * -14}px) scaleX(${1 - Math.abs(actual.x) * 0.12})`;
      }
      if (visible) cuadro = requestAnimationFrame(dibujar);
    }

    // Solo anima mientras la foto se ve en pantalla (ahorra batería).
    const observador = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(cuadro);
      if (visible) cuadro = requestAnimationFrame(dibujar);
    });
    observador.observe(el);

    return () => {
      observador.disconnect();
      cancelAnimationFrame(cuadro);
      el.removeEventListener("pointermove", alMover);
      el.removeEventListener("pointerdown", alPresionar);
      el.removeEventListener("pointerup", soltar);
      el.removeEventListener("pointercancel", soltar);
      el.removeEventListener("pointerleave", soltar);
    };
  }, []);

  const conFoto = Boolean(cafe.fotoUrl);

  return (
    <div
      ref={caja}
      // pan-y: en el celular se puede seguir bajando la página; deslizar de lado mueve la bolsa.
      className={`relative cursor-grab touch-pan-y select-none overflow-hidden [perspective:900px] active:cursor-grabbing ${conFoto ? "bg-superficie" : ""} ${className}`}
      style={conFoto ? undefined : { backgroundColor: `${cafe.color}1f` }}
    >
      {!conFoto && (
        <div
          ref={sombra}
          aria-hidden="true"
          className="absolute bottom-[6%] left-1/2 -ml-[30%] h-[5%] w-[60%] rounded-[50%] bg-texto/25 blur-md"
        />
      )}
      <div ref={capa} className="absolute inset-0 flex items-center justify-center [transform-style:preserve-3d] will-change-transform">
        {conFoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cafe.fotoUrl} alt={cafe.nombre} draggable={false} className="h-full w-full scale-110 object-cover" />
        ) : (
          <BolsaCafe cafe={cafe} sinFondo className="h-[86%]" />
        )}
        <div ref={brillo} aria-hidden="true" className="pointer-events-none absolute inset-0 mix-blend-soft-light" />
      </div>
      <p
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-3 right-3 rounded-full bg-fondo/85 px-3 py-1.5 text-sm text-texto-suave backdrop-blur transition-opacity duration-500 motion-reduce:hidden ${tocada ? "opacity-0" : "opacity-100"}`}
      >
        <span className="md:hidden">Desliza para moverla</span>
        <span className="hidden md:inline">Pasa el mouse para moverla</span>
      </p>
    </div>
  );
}
