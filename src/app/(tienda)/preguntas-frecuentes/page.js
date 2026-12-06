import { armarPreguntas } from "@/data/preguntas";
import { obtenerAjustes } from "@/lib/datos";
import { enlaceWhatsApp } from "@/lib/formato";
import { IconoWhatsApp } from "@/components/Iconos";

export async function generateMetadata() {
  const tienda = await obtenerAjustes();
  return { title: "Preguntas frecuentes", description: `Pedidos, envíos en ${tienda.ciudad}, pagos y molienda.` };
}

export default async function PreguntasFrecuentes() {
  const tienda = await obtenerAjustes();
  const preguntas = armarPreguntas(tienda);
  return (
    <section className="mx-auto max-w-3xl px-5 py-12 sm:py-16">
      <h1 className="font-titulo text-4xl sm:text-5xl">Preguntas frecuentes</h1>
      <p className="mt-3 text-lg text-texto-suave">Todo sobre pedidos, envíos, pagos y cómo elegir tu molienda.</p>

      {preguntas.map((grupo) => (
        <div key={grupo.tema} className="mt-10">
          <h2 className="font-titulo text-2xl">{grupo.tema}</h2>
          <div className="mt-4 divide-y divide-borde border-y border-t-texto border-b-borde">
            {grupo.items.map((item) => (
              // <details> se abre y cierra solo, sin JavaScript.
              <details key={item.pregunta} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                  {item.pregunta}
                  <span className="inline-block text-xl text-acento-fuerte transition group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-3 max-w-prose text-texto-suave">{item.respuesta}</p>
              </details>
            ))}
          </div>
        </div>
      ))}

      <div className="mt-14 bg-texto p-6 text-fondo sm:p-8">
        <p className="font-titulo text-2xl">¿No encontraste tu respuesta?</p>
        <p className="mt-2 text-sm text-fondo/80">Escríbenos y te respondemos. {tienda.envio.horario}.</p>
        <a
          href={enlaceWhatsApp(tienda.whatsapp, tienda.mensajeWhatsApp)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-fondo px-5 py-3 font-semibold text-texto transition hover:bg-superficie"
        >
          <IconoWhatsApp />
          Escribir por WhatsApp
        </a>
      </div>
    </section>
  );
}
