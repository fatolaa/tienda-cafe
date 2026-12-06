// Botón redondo de WhatsApp que queda fijo abajo a la derecha en todas las páginas.
// Solo muestra el logo; en computadora, al pasar el cursor, se despliega el mensaje.
import { tienda } from "@/data/tienda";
import { enlaceWhatsApp } from "@/lib/formato";
import { IconoWhatsApp } from "@/components/Iconos";

export default function BotonWhatsApp() {
  return (
    <a
      href={enlaceWhatsApp(tienda.whatsapp, tienda.mensajeWhatsApp)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      className="group fixed bottom-4 right-4 z-30 flex items-center rounded-full bg-texto p-3 text-fondo shadow-lg ring-2 ring-acento transition-colors hover:bg-salvia sm:bottom-6 sm:right-6 sm:p-4"
    >
      <IconoWhatsApp width={28} height={28} />
      {/* Oculto (ancho 0) hasta que el cursor o el teclado llegan al botón. */}
      <span
        aria-hidden="true"
        className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold opacity-0 transition-all duration-300 group-hover:ml-2 group-hover:max-w-48 group-hover:pr-1 group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:max-w-48 group-focus-visible:pr-1 group-focus-visible:opacity-100"
      >
        ¿Dudas? Escríbenos
      </span>
    </a>
  );
}
