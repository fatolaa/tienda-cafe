"use client";

// Botón flotante "Volver a la tienda 3D": solo para quien entró a la tienda 3D y después pasó a la lista.
// Va abajo a la izquierda (a la derecha está el de WhatsApp).
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cumbre } from "@/components/Andino";
import { entroATienda3D } from "@/lib/tienda3d";

export default function VolverTienda3D() {
  const [mostrar, setMostrar] = useState(false);
  // En el catálogo de celular, abajo a la izquierda aparece el botón "Filtros": ahí este sube un poco.
  const catalogo = usePathname() === "/cafes";
  useEffect(() => setMostrar(entroATienda3D()), []);
  if (!mostrar) return null;
  return (
    <Link
      href="/tienda-3d"
      className={`fixed ${catalogo ? "bottom-20" : "bottom-4"} left-4 z-30 flex items-center gap-2 rounded-full bg-texto py-3 pl-4 pr-5 text-sm font-semibold text-fondo shadow-lg ring-2 ring-acento transition-colors hover:bg-salvia sm:bottom-6 sm:left-6 sm:py-4`}
    >
      <Cumbre className="size-5 text-acento" />
      Volver a la tienda 3D
    </Link>
  );
}
