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
