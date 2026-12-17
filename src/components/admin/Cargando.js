// Lo que se ve mientras llega una página del panel o de pedidos: así, al tocar un enlace,
// la pantalla responde al instante en vez de quedarse quieta (pedido de Fabian, 2026-12-17).
import { Girando } from "@/components/admin/BotonEnvio";

export default function Cargando() {
  return (
    <div className="space-y-6" role="status" aria-label="Cargando">
      <div className="flex items-center gap-3 text-texto-suave">
        <Girando className="size-5" />
        <span>Cargando…</span>
      </div>
      <div className="space-y-3 motion-safe:animate-pulse">
        <div className="h-9 w-48 rounded-lg bg-borde/70" />
        <div className="h-4 w-80 max-w-full rounded bg-borde/60" />
        <div className="h-40 rounded-2xl bg-fondo ring-1 ring-borde" />
        <div className="h-40 rounded-2xl bg-fondo ring-1 ring-borde" />
      </div>
    </div>
  );
}
