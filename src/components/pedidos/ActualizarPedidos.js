"use client";

// Mantiene la lista de pedidos al día sin recargar: cada 20 segundos (y al volver a la
// pestaña) pide los datos de nuevo al servidor. Si llegó un pedido nuevo, avisa con un
// sonido corto, un cartel y el número de nuevos en el título de la pestaña.
// Pedido de Fabian (2026-12-15): no tener que recargar la página a cada rato.
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const CADA_MS = 20000;

// Dos notas cortas generadas por el navegador (sin archivo de sonido). Algunos navegadores
// solo dejan sonar después de que la persona tocó algo en la página: si no, se calla.
function sonar() {
  try {
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto) return;
    const ctx = new Contexto();
    [880, 1175].forEach((frecuencia, i) => {
      const osc = ctx.createOscillator();
      const vol = ctx.createGain();
      const t = ctx.currentTime + i * 0.18;
      osc.frequency.value = frecuencia;
      vol.gain.setValueAtTime(0.0001, t);
      vol.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      vol.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      osc.connect(vol).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.32);
    });
    setTimeout(() => ctx.close(), 1000);
  } catch {}
}

export default function ActualizarPedidos({ recientes, nuevos }) {
  const router = useRouter();
  // El pedido más reciente que ya se vio en esta pestaña
  const ultimo = recientes[0] ?? 0;
  const anterior = useRef(ultimo);
  const [llegaron, setLlegaron] = useState(0);

  // Pide datos frescos cada cierto tiempo y al volver a la pestaña
  useEffect(() => {
    const refrescar = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const reloj = setInterval(refrescar, CADA_MS);
    document.addEventListener("visibilitychange", refrescar);
    return () => {
      clearInterval(reloj);
      document.removeEventListener("visibilitychange", refrescar);
    };
  }, [router]);

  // ¿Llegó algo desde la última vez?
  useEffect(() => {
    if (ultimo > anterior.current) {
      const cuantos = recientes.filter((n) => n > anterior.current).length;
      setLlegaron((n) => n + cuantos);
      sonar();
    }
    anterior.current = ultimo;
  }, [ultimo, recientes]);

  // Número de pedidos nuevos en el título de la pestaña, para verlo desde otra pestaña
  // (en cada actualización, porque al refrescar Next vuelve a poner el título original)
  useEffect(() => {
    document.title = nuevos > 0 ? `(${nuevos}) Pedidos` : "Pedidos";
  });

  return (
    <>
      <p className="flex items-center gap-2 text-xs text-texto-suave">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-musgo opacity-60 motion-reduce:hidden" />
          <span className="relative inline-flex size-2 rounded-full bg-musgo" />
        </span>
        Se actualiza solo, sin recargar la página
      </p>
      {llegaron > 0 && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-texto px-5 py-4 text-fondo shadow-lg"
        >
          <span className="size-2.5 shrink-0 rounded-full bg-acento" />
          <span className="font-semibold">
            {llegaron === 1 ? "Llegó un pedido nuevo" : `Llegaron ${llegaron} pedidos nuevos`}
          </span>
          <button
            type="button"
            onClick={() => setLlegaron(0)}
            className="ml-auto rounded-full px-3 py-1 text-sm ring-1 ring-fondo/40 hover:bg-fondo/10"
          >
            Entendido
          </button>
        </div>
      )}
    </>
  );
}
