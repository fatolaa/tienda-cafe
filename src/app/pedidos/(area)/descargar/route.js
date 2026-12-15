// Descarga todos los pedidos como archivo de Excel (.xlsx), que también abre en Google Sheets.
// Una fila por producto (así se puede sumar por café o por marca). Los datos del pedido
// (número, fecha, estado, cliente, entrega, mapa y total) van en celdas combinadas
// cuando el pedido tiene varios productos, para que se lea como un solo pedido.
import ExcelJS from "exceljs";
import { exigirEncargado } from "@/lib/admin";
import { enlaceMapa, nombreEstado, numeroPedido } from "@/lib/pedidos";

export const runtime = "nodejs";

const columnas = [
  { titulo: "Pedido", ancho: 10, delPedido: true },
  { titulo: "Fecha", ancho: 17, delPedido: true },
  { titulo: "Estado", ancho: 12, delPedido: true },
  { titulo: "Nombre", ancho: 22, delPedido: true },
  { titulo: "Entrega", ancho: 26, delPedido: true },
  { titulo: "Referencia", ancho: 30, delPedido: true },
  { titulo: "Mapa", ancho: 12, delPedido: true },
  { titulo: "Café", ancho: 26 },
  { titulo: "Marca", ancho: 18 },
  { titulo: "Tamaño", ancho: 9 },
  { titulo: "Molienda", ancho: 10 },
  { titulo: "Cantidad", ancho: 9 },
  { titulo: "Precio (Bs)", ancho: 11 },
  { titulo: "Subtotal (Bs)", ancho: 12 },
  { titulo: "Total del pedido (Bs)", ancho: 14, delPedido: true },
];

const fecha = (iso) =>
  new Date(iso).toLocaleString("es-BO", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "America/La_Paz",
  });

export async function GET() {
  const { supabase } = await exigirEncargado();
  const { data } = await supabase.from("pedidos").select("*").order("numero");

  const libro = new ExcelJS.Workbook();
  const hoja = libro.addWorksheet("Pedidos", { views: [{ state: "frozen", ySplit: 1 }] });
  hoja.columns = columnas.map((c) => ({ header: c.titulo, width: c.ancho }));

  const encabezado = hoja.getRow(1);
  encabezado.font = { bold: true, color: { argb: "FFFFFFFF" } };
  encabezado.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF243331" } };
  encabezado.alignment = { vertical: "middle", wrapText: true };
  encabezado.height = 30;

  for (const p of data ?? []) {
    const primera = hoja.rowCount + 1;
    for (const l of p.productos) {
      hoja.addRow([
        numeroPedido(p.numero),
        fecha(p.creado_en),
        nombreEstado(p.estado),
        p.nombre,
        p.entrega,
        p.referencia,
        p.lat != null && p.lng != null ? { text: "Ver mapa", hyperlink: enlaceMapa(p.lat, p.lng) } : "",
        l.nombre,
        l.marca,
        l.peso,
        l.molienda,
        l.cantidad,
        l.precio,
        l.subtotal,
        p.total,
      ]);
    }
    const ultima = hoja.rowCount;

    // Combina los datos del pedido en una sola celda alta.
    columnas.forEach((c, i) => {
      if (!c.delPedido) return;
      const col = i + 1;
      if (ultima > primera) hoja.mergeCells(primera, col, ultima, col);
      const celda = hoja.getCell(primera, col);
      celda.alignment = { vertical: "middle", horizontal: col === 1 || col === 3 ? "center" : "left", wrapText: true };
      if (c.titulo === "Mapa" && celda.value) celda.font = { color: { argb: "FF4F5E3D" }, underline: true };
    });
    for (let f = primera; f <= ultima; f++) {
      hoja.getRow(f).getCell(15).alignment = { vertical: "middle", horizontal: "right" };
    }
    // Línea que separa un pedido del siguiente.
    hoja.getRow(ultima).eachCell({ includeEmpty: true }, (celda) => {
      celda.border = { bottom: { style: "thin", color: { argb: "FFA5B58A" } } };
    });
  }

  const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/La_Paz" });
  const archivo = await libro.xlsx.writeBuffer();
  return new Response(archivo, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="pedidos-${hoy}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
