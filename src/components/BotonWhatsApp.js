// Botón redondo de WhatsApp que queda fijo abajo a la derecha en todas las páginas.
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
      className="group fixed bottom-4 right-4 z-30 flex items-center gap-2 rounded-full bg-texto p-3 text-fondo sm:p-4 shadow-lg ring-2 ring-acento transition hover:bg-salvia sm:bottom-6 sm:right-6"
    >
      <IconoWhatsApp width={28} height={28} />
      <span className="hidden pr-1 text-sm font-semibold sm:inline">¿Dudas? Escríbenos</span>
    </a>
  );
}
