// Botones redondos que llevan a las redes sociales de la tienda.
// Solo aparecen las redes con enlace (se ponen o quitan en /admin/ajustes).
import { IconoFacebook, IconoInstagram, IconoTiktok } from "@/components/Iconos";
import { redesDe } from "@/lib/redes";

const iconos = { instagram: IconoInstagram, tiktok: IconoTiktok, facebook: IconoFacebook };

export default function RedesSociales({ tienda, className = "", claseBoton = "" }) {
  const lista = redesDe(tienda);
  if (lista.length === 0) return null;
  return (
    <ul className={`flex flex-wrap gap-3 ${className}`}>
      {lista.map(({ clave, nombre, url }) => {
        const Icono = iconos[clave];
        return (
          <li key={clave}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${nombre} (se abre en otra pestaña)`}
              title={nombre}
              className={`inline-flex size-11 items-center justify-center rounded-full transition-colors ${claseBoton}`}
            >
              <Icono />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
