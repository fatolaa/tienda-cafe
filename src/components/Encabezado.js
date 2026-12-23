"use client";

// Encabezado con menú, lista de marcas y búsqueda. En celular el menú se abre con un botón.
import { useState } from "react";
import Link from "next/link";
import { useCarrito } from "@/lib/carrito";
import { IconoCarrito } from "@/components/Iconos";
import RedesSociales from "@/components/RedesSociales";
import { redesDe } from "@/lib/redes";

function BotonCarrito({ onClick }) {
  const { unidades, listo } = useCarrito();
  const etiqueta = unidades === 1 ? "Carrito, 1 producto" : `Carrito, ${unidades} productos`;
  return (
    <Link href="/carrito" onClick={onClick} aria-label={etiqueta} className="relative inline-flex rounded-full p-2 hover:bg-superficie">
      <IconoCarrito width={24} height={24} />
      {listo && unidades > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-acento px-1 text-xs font-bold text-fondo ring-2 ring-fondo">
          {unidades}
        </span>
      )}
    </Link>
  );
}

function Busqueda({ className = "" }) {
  // Formulario simple: al enviar va a /cafes?q=... (funciona incluso sin JavaScript).
  return (
    <form action="/cafes" role="search" className={className}>
      <label htmlFor="busqueda" className="sr-only">Buscar café</label>
      <input
        id="busqueda"
        name="q"
        type="search"
        placeholder="Buscar café, marca o sabor"
        className="w-full rounded-full border-2 border-oliva bg-fondo px-4 py-2 text-[15px] outline-none placeholder:text-texto-suave focus:border-texto"
      />
    </form>
  );
}

export default function Encabezado({ nombre, marcas, tienda }) {
  const [abierto, setAbierto] = useState(false);
  const cerrar = () => setAbierto(false);

  return (
    <header className="sticky top-0 z-20 border-b border-borde bg-fondo/95 backdrop-blur">
      <div className="h-1.5 bg-oliva" aria-hidden="true" />
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-4 md:gap-8">
        {/* Logo de Kantu (versión corta, sin subtítulo: en el encabezado no se leería) */}
        <Link href="/" className="flex shrink-0 items-center" onClick={cerrar}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/kantu-horizontal-corto.svg" alt={nombre} width={645} height={156} className="h-9 w-auto sm:h-11" />
        </Link>

        <nav className="hidden items-center gap-7 whitespace-nowrap text-[15px] md:flex">
          <Link href="/cafes" className="hover:text-acento-fuerte">Todos los cafés</Link>
          <div className="group relative">
            <button type="button" className="hover:text-acento-fuerte" aria-haspopup="true">
              Marcas
            </button>
            <ul className="invisible absolute -left-3 top-full mt-3 w-60 border border-borde bg-fondo py-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              {marcas.map((marca) => (
                <li key={marca}>
                  <Link
                    href={`/cafes?marca=${encodeURIComponent(marca)}`}
                    className="block px-4 py-2 hover:bg-superficie"
                  >
                    {marca}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <Link href="/tienda-3d" className="hidden hover:text-acento-fuerte lg:inline">Tienda 3D</Link>
        </nav>

        <Busqueda className="ml-auto hidden w-64 md:block" />

        <div className="ml-auto md:ml-0">
          <BotonCarrito onClick={cerrar} />
        </div>

        <button
          type="button"
          className="rounded-lg p-2 md:hidden"
          onClick={() => setAbierto(!abierto)}
          aria-expanded={abierto}
          aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {abierto ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {abierto && (
        <div className="border-t border-borde px-5 pb-6 pt-4 md:hidden">
          <Busqueda />
          {/* Menú de celular en bloques con títulos y líneas finas, para que no se mezcle todo */}
          <nav className="mt-6">
            <p className="text-sm text-texto-suave">Comprar</p>
            <ul className="mt-1 text-lg">
              <li className="border-b border-borde">
                <FilaMenu href="/cafes" onClick={cerrar}>Todos los cafés</FilaMenu>
              </li>
              <li className="border-b border-borde">
                <FilaMenu href="/tienda-3d" onClick={cerrar}>Tienda 3D</FilaMenu>
              </li>
            </ul>
            <p className="mt-7 text-sm text-texto-suave">Marcas</p>
            <ul className="mt-1 text-lg">
              {marcas.map((marca) => (
                <li key={marca} className="border-b border-borde">
                  <FilaMenu href={`/cafes?marca=${encodeURIComponent(marca)}`} onClick={cerrar}>
                    {marca}
                  </FilaMenu>
                </li>
              ))}
            </ul>
          </nav>
          {redesDe(tienda).length > 0 && (
            <>
              <p className="mt-7 text-sm text-texto-suave">Síguenos</p>
              <RedesSociales tienda={tienda} className="mt-3" claseBoton="ring-1 ring-borde hover:bg-superficie" />
            </>
          )}
        </div>
      )}
    </header>
  );
}

// Una fila del menú de celular: el texto a la izquierda y una flechita a la derecha.
function FilaMenu({ href, onClick, children }) {
  return (
    <Link href={href} onClick={onClick} className="flex items-center justify-between py-3.5">
      {children}
      <svg viewBox="0 0 24 24" className="size-5 text-texto-suave" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M9 6l6 6-6 6" />
      </svg>
    </Link>
  );
}
