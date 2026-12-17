"use client";

// Botón "Eliminar" de un pedido: solo lo ve el administrador (pedido de Fabian, 2026-12-15).
// Pide confirmación porque un pedido borrado no se recupera. Para pedidos reales que no se
// concretaron conviene "Cancelado", que guarda el historial.
import BotonEnvio from "@/components/admin/BotonEnvio";
import { eliminarPedido } from "@/app/pedidos/acciones";

export default function BotonEliminarPedido({ numero, nombre }) {
  return (
    <form
      action={eliminarPedido}
      onSubmit={(e) => {
        const seguro = window.confirm(
          `¿Eliminar el pedido ${nombre}? No se puede deshacer.\n\nÚsalo solo para pedidos de prueba o falsos. Si el pedido era real y no se concretó, mejor márcalo como "Cancelado".`
        );
        if (!seguro) e.preventDefault();
      }}
    >
      <input type="hidden" name="numero" value={numero} />
      <BotonEnvio className="rounded-full px-3 py-1.5 text-sm text-texto-suave underline decoration-1 underline-offset-4 hover:text-texto">
        Eliminar
      </BotonEnvio>
    </form>
  );
}
