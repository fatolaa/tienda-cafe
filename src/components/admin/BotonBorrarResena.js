"use client";
import BotonEnvio from "@/components/admin/BotonEnvio";
import { borrarResena } from "@/app/admin/acciones";

// Pide confirmación antes de borrar una reseña para siempre.
export default function BotonBorrarResena({ id, nombre }) {
  return (
    <form
      action={borrarResena}
      onSubmit={(e) => {
        if (!confirm(`¿Borrar la reseña de ${nombre}? Esto no se puede deshacer.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <BotonEnvio className="text-sm font-semibold text-musgo hover:underline">
        Borrar
      </BotonEnvio>
    </form>
  );
}
