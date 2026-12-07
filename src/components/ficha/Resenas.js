// Reseñas de un café: resumen (promedio y reparto por estrellas), formulario y lista.
import Estrellas, { formatoEstrellas } from "./Estrellas";
import FormularioResena from "./FormularioResena";
import { resumenResenas } from "@/lib/datos";

const fecha = (iso) =>
  new Date(iso).toLocaleDateString("es-BO", { day: "numeric", month: "long", year: "numeric", timeZone: "America/La_Paz" });

export default function Resenas({ cafe, resenas, activas }) {
  const { total, promedio, niveles } = resumenResenas(resenas);

  return (
    <div>
      {total > 0 ? (
        <div className="grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-10">
          <div>
            <p className="font-titulo text-5xl leading-none tabular-nums">{formatoEstrellas(promedio)}</p>
            <Estrellas valor={promedio} className="mt-2" />
            <p className="mt-1 text-sm text-texto-suave">
              {total} {total === 1 ? "reseña" : "reseñas"}
            </p>
          </div>
          <ul className="space-y-1.5">
            {niveles.map(({ estrellas, cantidad }) => (
              <li key={estrellas} className="grid grid-cols-[1.5rem_1fr_2rem] items-center gap-3 text-sm">
                <span className="tabular-nums text-texto-suave">{estrellas}★</span>
                <span className="h-1.5 bg-borde">
                  <span className="block h-full bg-caramelo" style={{ width: `${(cantidad / total) * 100}%` }} />
                </span>
                <span className="text-right tabular-nums text-texto-suave">{cantidad}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-texto-suave">
          Todavía nadie escribió sobre este café. Si ya lo probaste, cuéntales a los demás qué te pareció.
        </p>
      )}

      {activas ? (
        <FormularioResena cafeId={cafe.id} nombreCafe={cafe.nombre} />
      ) : (
        <p className="mt-6 text-sm text-texto-suave">Las reseñas se podrán escribir cuando la tienda esté conectada a la base de datos.</p>
      )}

      {total > 0 && (
        <ul className="mt-8 divide-y divide-borde border-t border-borde">
          {resenas.map((r) => (
            <li key={r.id} className="py-6">
              <Estrellas valor={r.estrellas} tamano={15} />
              {r.titulo && <p className="mt-2 font-medium">{r.titulo}</p>}
              <p className="mt-2 whitespace-pre-line leading-relaxed text-texto-suave">{r.texto}</p>
              <p className="mt-3 text-sm">
                <span className="font-medium">{r.nombre}</span>
                <span className="text-texto-suave">, {fecha(r.fecha)}</span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
