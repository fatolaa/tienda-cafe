// Descarga todos los pedidos como archivo CSV, para abrirlo en Google Sheets o Excel.
// Una fila por producto (así se puede sumar por café o por marca), con el número de pedido en cada fila.
import { exigirEncargado } from "@/lib/admin";
import { enlaceMapa, nombreEstado, numeroPedido } from "@/lib/pedidos";

// Separador ";" para que Excel en español lo abra en columnas; Sheets lo detecta solo.
const celda = (valor) => `"${String(valor ?? "").replaceAll('"', '""')}"`;
const fila = (valores) => valores.map(celda).join(";");

export async function GET() {
  const { supabase } = await exigirEncargado();
  const { data } = await supabase.from("pedidos").select("*").order("numero");

  const filas = [
    fila(["Pedido", "Fecha", "Estado", "Nombre", "Entrega", "Referencia", "Mapa", "Café", "Marca", "Tamaño", "Molienda", "Cantidad", "Precio (Bs)", "Subtotal (Bs)", "Total del pedido (Bs)"]),
  ];
  for (const p of data ?? []) {
    const fecha = new Date(p.creado_en).toLocaleString("es-BO", { timeZone: "America/La_Paz" });
    const mapa = p.lat != null && p.lng != null ? enlaceMapa(p.lat, p.lng) : "";
    for (const l of p.productos) {
      filas.push(
        fila([numeroPedido(p.numero), fecha, nombreEstado(p.estado), p.nombre, p.entrega, p.referencia, mapa, l.nombre, l.marca, l.peso, l.molienda, l.cantidad, l.precio, l.subtotal, p.total])
      );
    }
  }

  const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/La_Paz" });
  // "﻿" al inicio: así Excel muestra bien las tildes.
  return new Response("﻿" + filas.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pedidos-${hoy}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
