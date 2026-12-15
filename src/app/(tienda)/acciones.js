"use server";

// Acciones de la tienda pública (las usan los clientes, sin cuenta).
import { clientePublico } from "@/lib/supabase/publico";

const texto = (datos, campo) => String(datos.get(campo) ?? "").trim();

// Guarda una reseña nueva. Siempre entra oculta: aparece cuando el administrador la aprueba.
export async function enviarResena(_estado, datos) {
  // Campo trampa invisible: las personas no lo ven, los robots de spam lo llenan.
  if (texto(datos, "sitio_web")) return { ok: true };

  const supabase = clientePublico();
  if (!supabase) return { error: "Las reseñas todavía no están activadas en esta tienda." };

  const nombre = texto(datos, "nombre");
  const estrellas = Number(datos.get("estrellas"));
  const titulo = texto(datos, "titulo");
  const comentario = texto(datos, "texto");
  const valores = { nombre, estrellas, titulo, texto: comentario };

  if (!Number.isInteger(estrellas) || estrellas < 1 || estrellas > 5)
    return { error: "Elige de 1 a 5 estrellas.", valores };
  if (nombre.length < 2 || nombre.length > 60) return { error: "Escribe tu nombre (de 2 a 60 letras).", valores };
  if (titulo.length > 80) return { error: "El título puede tener hasta 80 letras.", valores };
  if (comentario.length < 10) return { error: "Cuéntanos un poco más: al menos 10 letras.", valores };
  if (comentario.length > 1500) return { error: "La reseña puede tener hasta 1.500 letras.", valores };

  const { error } = await supabase.from("resenas").insert({
    cafe_id: texto(datos, "cafe_id"),
    nombre,
    estrellas,
    titulo,
    texto: comentario,
  });
  if (error) {
    console.error("No se pudo guardar la reseña:", error.message);
    return { error: "No pudimos guardar tu reseña. Inténtalo de nuevo en un momento.", valores };
  }
  return { ok: true };
}

// Guarda el pedido del carrito. El cliente solo manda qué quiere; los precios y el total
// los calcula la base de datos (función crear_pedido), así nadie puede cambiarlos.
// Devuelve el pedido guardado, con su código, para armar el mensaje de WhatsApp.
export async function crearPedido(lineas, datos) {
  const supabase = clientePublico();
  if (!supabase) return { sinGuardar: true };

  const numeroValido = (n) => (typeof n === "number" && Number.isFinite(n) ? n : null);
  const [lat, lng] = Array.isArray(datos?.ubicacion) ? datos.ubicacion.map(numeroValido) : [null, null];
  const { data, error } = await supabase.rpc("crear_pedido", {
    p_lineas: (Array.isArray(lineas) ? lineas : []).map((l) => ({
      slug: String(l.slug ?? ""),
      peso: String(l.peso ?? ""),
      molienda: String(l.molienda ?? ""),
      cantidad: Number(l.cantidad),
    })),
    p_nombre: String(datos?.nombre ?? ""),
    p_entrega: String(datos?.entrega ?? ""),
    p_referencia: String(datos?.referencia ?? ""),
    p_lat: lat,
    p_lng: lng,
  });
  if (error) {
    console.error("No se pudo guardar el pedido:", error.message);
    return { sinGuardar: true };
  }
  // El número correlativo se queda en el servidor: el navegador del cliente nunca lo ve
  // (dejaría ver cuántos pedidos tiene la tienda).
  const { numero, id, ...pedido } = data;
  return { pedido };
}
