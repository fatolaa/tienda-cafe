// Portada: "Síguenos" con botones grandes a cada red social (pedido de Fabian, 2026-12-15:
// en el pie quedaban escondidos). Solo aparecen las redes con enlace (se ponen en /admin/ajustes);
// sin ninguna, la sección no se muestra.
import { IconoFacebook, IconoInstagram, IconoTiktok } from "@/components/Iconos";
import { redesDe } from "@/lib/redes";

const iconos = { instagram: IconoInstagram, tiktok: IconoTiktok, facebook: IconoFacebook };

// "https://www.instagram.com/granoandino/" -> "@granoandino"
function usuarioDe(url) {
  try {
    const parte = new URL(url).pathname.split("/").filter(Boolean)[0];
    return parte ? `@${parte.replace(/^@/, "")}` : null;
  } catch {
    return null;
  }
}

export default function SiguenosRedes({ tienda }) {
  const lista = redesDe(tienda);
  if (lista.length === 0) return null;
  return (
    <section className="mx-auto max-w-6xl px-5 pb-16 sm:pb-20">
      <div className="border-t border-borde pt-10 sm:flex sm:items-center sm:justify-between sm:gap-10">
        <div className="max-w-md">
          <h2 className="font-titulo text-[1.75rem] sm:text-4xl">Síguenos</h2>
          <p className="mt-2 leading-relaxed text-texto-suave">
            Cafés nuevos, ofertas y recomendaciones para preparar, primero en nuestras redes.
          </p>
        </div>
        <ul className="mt-6 flex flex-col gap-3 sm:mt-0 sm:flex-row sm:flex-wrap sm:justify-end">
          {lista.map(({ clave, nombre, url }) => {
            const Icono = iconos[clave];
            const usuario = usuarioDe(url);
            return (
              <li key={clave}>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 rounded-full py-2 pl-2 pr-6 ring-1 ring-borde transition-colors hover:bg-texto hover:text-fondo hover:ring-texto"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-texto text-fondo transition-colors group-hover:bg-acento group-hover:text-fondo">
                    <Icono />
                  </span>
                  <span className="leading-tight">
                    <span className="block font-semibold">{nombre}</span>
                    {usuario && <span className="block text-sm text-texto-suave group-hover:text-fondo/75">{usuario}</span>}
                  </span>
                  <span className="sr-only">(se abre en otra pestaña)</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
