// Reglas de los pedidos guardados: número, estados y mensaje de WhatsApp.
// Se usa en el navegador (carrito) y en el servidor (área de pedidos).
import { formatoBs } from "@/lib/formato";

// Cómo se nombra un pedido: por su código al azar ("K7Q3MZ"), nunca por el número correlativo,
// para no dejar ver cuántos pedidos hay (pedido de Fabian, 2026-12-15). El número queda solo por dentro.
// Si la base de datos aún no tiene códigos, se usa el número (solo lo ve el personal).
export const nombrePedido = ({ codigo, numero }) => codigo ?? `#${String(numero).padStart(4, "0")}`;

export const estadosPedido = [
  { valor: "nuevo", nombre: "Nuevo" },
  { valor: "confirmado", nombre: "Confirmado" },
  { valor: "entregado", nombre: "Entregado" },
  { valor: "cancelado", nombre: "Cancelado" },
];
export const nombreEstado = (valor) => estadosPedido.find((e) => e.valor === valor)?.nombre ?? valor;

export const enlaceMapa = (lat, lng) => `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}`;

// Texto que llega al WhatsApp de la tienda. "pedido" viene de la base de datos
// (precios calculados por la tienda). Si no hay código, se manda sin él.
export function mensajePedido({ codigo, productos, total, nombre, entrega, referencia, lat, lng }) {
  const lineas = productos.map(
    (p) => `• ${p.cantidad} x ${p.nombre} (${p.marca}), ${p.peso}, ${p.molienda.toLowerCase()}: ${formatoBs(p.subtotal)}`
  );
  return [
    codigo ? `Hola, quiero confirmar mi pedido ${codigo}:` : "Hola, quiero hacer este pedido:",
    ...lineas,
    `Total: ${formatoBs(total)}`,
    nombre?.trim() && `Nombre: ${nombre.trim()}`,
    entrega?.trim() && `Entrega en: ${entrega.trim()}`,
    lat != null && lng != null && `Ubicación en el mapa: ${enlaceMapa(lat, lng)}`,
    referencia?.trim() && `Referencia: ${referencia.trim()}`,
  ]
    .filter(Boolean)
    .join("\n");
}
