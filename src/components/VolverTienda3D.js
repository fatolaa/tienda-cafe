"use client";

// Botón flotante "Volver a la tienda 3D": solo para quien entró a la tienda 3D y después pasó a la lista.
// Va abajo a la izquierda (a la derecha está el de WhatsApp).
// En la primera pantalla de la portada se esconde, porque en celular tapaba el botón
// "Ver todos los cafés" (aviso de Fabian, 2026-12-15); aparece apenas se baja un poco.
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cumbre } from "@/components/Andino";
import { entroATienda3D } from "@/lib/tienda3d";

export default function VolverTienda3D() {
  const ruta = usePathname();
  const [entro, setEntro] = useState(false);
  const [arriba, setArriba] = useState(true);
  useEffect(() => setEntro(entroATienda3D()), []);

  const enPortada = ruta === "/";
  useEffect(() => {
    if (!enPortada) return;
    const revisar = () => setArriba(window.scrollY < window.innerHeight * 0.5);
    revisar();
    window.addEventListener("scroll", revisar, { passive: true });
    return () => window.removeEventListener("scroll", revisar);
  }, [enPortada]);

  if (!entro) return null;
  const oculto = enPortada && arriba;
  return (
    <Link
      href="/tienda-3d"
      aria-hidden={oculto || undefined}
      tabIndex={oculto ? -1 : undefined}
      className={`fixed bottom-4 left-4 z-30 flex items-center gap-2 rounded-full bg-texto py-3 pl-4 pr-5 text-sm font-semibold text-fondo shadow-lg ring-2 ring-acento transition-[background-color,opacity,transform] duration-300 hover:bg-salvia sm:bottom-6 sm:left-6 sm:py-4 ${
        oculto ? "pointer-events-none translate-y-4 opacity-0" : ""
      }`}
    >
      <Cumbre className="size-5 text-acento" />
      Volver a la tienda 3D
    </Link>
  );
}
