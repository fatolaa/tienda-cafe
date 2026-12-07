"use client";
import { useState } from "react";
import { enviarResena } from "@/app/(tienda)/acciones";
import { useFormulario } from "@/components/admin/useFormulario";

const nombresEstrellas = ["No me gustó", "Regular", "Bueno", "Muy bueno", "Excelente"];
const camino = "m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z";

const campo =
  "w-full border-0 border-b border-borde bg-transparent px-0 py-2.5 text-base outline-none transition-colors placeholder:text-texto-suave/60 focus:border-texto focus:ring-0";

export default function FormularioResena({ cafeId, nombreCafe }) {
  const [abierto, setAbierto] = useState(false);
  const [estrellas, setEstrellas] = useState(0);
  const [sobre, setSobre] = useState(0);
  const { estado, ocupado, alEnviar } = useFormulario(enviarResena);

  if (estado?.ok) {
    return (
      <div className="mt-6 bg-superficie px-5 py-4" role="status">
        <p className="font-medium">Reseña enviada. ¡Gracias!</p>
        <p className="text-[15px] text-texto-suave">La revisamos y aparecerá aquí en cuanto la publiquemos.</p>
      </div>
    );
  }

  if (!abierto) {
    return (
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="mt-6 rounded-full border border-texto px-5 py-2.5 font-medium transition-colors hover:bg-texto hover:text-fondo"
      >
        Escribir una reseña
      </button>
    );
  }

  const marcadas = sobre || estrellas;
  const v = estado?.valores ?? {};

  return (
    <form onSubmit={alEnviar} className="mt-6 space-y-6 border-t-2 border-texto pt-6">
      <p className="font-medium">¿Qué te pareció {nombreCafe}?</p>
      <input type="hidden" name="cafe_id" value={cafeId} />

      <fieldset>
        <legend className="text-sm text-texto-suave">Tu calificación</legend>
        <div className="mt-2 flex items-center gap-4">
          <div className="flex" onMouseLeave={() => setSobre(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className="cursor-pointer p-0.5" onMouseEnter={() => setSobre(n)}>
                <input
                  type="radio"
                  name="estrellas"
                  value={n}
                  checked={estrellas === n}
                  onChange={() => setEstrellas(n)}
                  className="peer sr-only"
                  required
                />
                <span className="sr-only">{n} {n === 1 ? "estrella" : "estrellas"}</span>
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className={`transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-texto ${
                    n <= marcadas ? "text-caramelo" : "text-borde"
                  }`}
                >
                  <path d={camino} fill="currentColor" />
                </svg>
              </label>
            ))}
          </div>
          <span className="text-sm text-texto-suave">{marcadas ? nombresEstrellas[marcadas - 1] : "Toca una estrella"}</span>
        </div>
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm text-texto-suave">Tu nombre</span>
          <input name="nombre" required minLength={2} maxLength={60} defaultValue={v.nombre} autoComplete="given-name" className={campo} placeholder="Ej.: Carla R." />
        </label>
        <label className="block">
          <span className="text-sm text-texto-suave">Título (opcional)</span>
          <input name="titulo" maxLength={80} defaultValue={v.titulo} className={campo} placeholder="En pocas palabras" />
        </label>
      </div>

      <label className="block">
        <span className="text-sm text-texto-suave">Tu reseña</span>
        <textarea
          name="texto"
          required
          minLength={10}
          maxLength={1500}
          rows={4}
          defaultValue={v.texto}
          className={`${campo} resize-y`}
          placeholder="¿Cómo lo preparaste? ¿Qué sabores notaste?"
        />
      </label>

      {/* Trampa para robots: invisible para las personas */}
      <input type="text" name="sitio_web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {estado?.error && <p className="text-sm font-medium text-vino" role="alert">{estado.error}</p>}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={ocupado}
          className="rounded-full bg-texto px-6 py-3 font-semibold text-fondo transition hover:bg-salvia disabled:opacity-60"
        >
          {ocupado ? "Enviando…" : "Enviar reseña"}
        </button>
        <button type="button" onClick={() => setAbierto(false)} className="text-texto-suave hover:text-texto hover:underline">
          Cancelar
        </button>
      </div>
      <p className="text-xs text-texto-suave">Revisamos cada reseña antes de publicarla.</p>
    </form>
  );
}
