"use client";
import { borrarCafe } from "@/app/admin/acciones";

// Pide confirmación antes de borrar, para evitar accidentes.
export default function BotonBorrar({ id, nombre }) {
  return (
    <form
      action={borrarCafe}
      onSubmit={(e) => {
        if (!confirm(`¿Borrar “${nombre}” de la tienda? Esto no se puede deshacer. Si solo quieres esconderlo, apaga “Visible”.`)) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="text-sm font-semibold text-musgo hover:underline">
        Borrar este café
      </button>
    </form>
  );
}
