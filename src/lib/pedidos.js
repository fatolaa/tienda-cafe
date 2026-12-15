// Reglas de los pedidos guardados: número, estados y mensaje de WhatsApp.
// Se usa en el navegador (carrito) y en el servidor (área de pedidos).
import { formatoBs } from "@/lib/formato";

// 42 -> "#0042"
export const numeroPedido = (numero) => `#${String(numero).padStart(4, "0")}`;

export const estadosPedido = [
  { valor: "nuevo", nombre: "Nuevo" },
  { valor: "confirmado", nombre: "Confirmado" },
  { valor: "entregado", nombre: "Entregado" },
  { valor: "cancelado", nombre: "Cancelado" },
];
export const nombreEstado = (valor) => estadosPedido.find((e) => e.valor === valor)?.nombre ?? valor;

export const enlaceMapa = (lat, lng) => `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}`;

// Texto que llega al WhatsApp de la tienda. "pedido" viene de la base de datos
// (precios calculados por la tienda). Si no hay número, es un pedido sin guardar.
export function mensajePedido({ numero, productos, total, nombre, entrega, referencia, lat, lng }) {
  const lineas = productos.map(
    (p) => `• ${p.cantidad} x ${p.nombre} (${p.marca}), ${p.peso}, ${p.molienda.toLowerCase()}: ${formatoBs(p.subtotal)}`
  );
  return [
    numero ? `Hola, quiero confirmar mi pedido ${numeroPedido(numero)}:` : "Hola, quiero hacer este pedido:",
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
