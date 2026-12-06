// Lee los cafés y los ajustes de la tienda desde la base de datos (Supabase).
// Si Supabase no está configurado o no responde, usa los datos de respaldo de src/data/.
import { cache } from "react";
import { clientePublico } from "@/lib/supabase/publico";
import { cafes as cafesRespaldo } from "@/data/cafes";
import { tienda as tiendaRespaldo } from "@/data/tienda";

// Convierte una fila de la base de datos al formato que usan los componentes.
export function filaACafe(f) {
  return {
    id: f.id,
    slug: f.slug,
    nombre: f.nombre,
    marca: f.marca,
    descripcion: f.descripcion,
    origen: f.origen,
    tueste: f.tueste,
    notas: f.notas ?? [],
    altura: f.altura,
    proceso: f.proceso,
    variedad: f.variedad,
    puntaje: f.puntaje,
    tamanos: (f.tamanos ?? []).map((t) => ({ peso: String(t.peso), precio: Number(t.precio) })),
    descuento: f.descuento ?? 0,
    fotoUrl: f.foto_url,
    color: f.color,
    destacado: f.destacado,
    agotado: f.agotado,
    publicado: f.publicado,
  };
}

const respaldo = () =>
  cafesRespaldo.map((c) => ({ ...c, id: c.slug, descuento: 0, fotoUrl: null, agotado: false, publicado: true }));

export const obtenerCafes = cache(async () => {
  const supabase = clientePublico();
  if (!supabase) return respaldo();
  const { data, error } = await supabase
    .from("cafes")
    .select("*")
    .eq("publicado", true)
    .order("orden")
    .order("creado_en");
  if (error) {
    console.error("No se pudieron leer los cafés:", error.message);
    return respaldo();
  }
  return data.map(filaACafe);
});

export async function obtenerCafe(slug) {
  return (await obtenerCafes()).find((c) => c.slug === slug) ?? null;
}

export function filaAAjustes(f) {
  return {
    nombre: f.nombre,
    lema: f.lema,
    ciudad: f.ciudad,
    whatsapp: f.whatsapp,
    mensajeWhatsApp: f.mensaje_whatsapp,
    envio: { plazo: f.envio_plazo, costo: f.envio_costo, pagos: f.envio_pagos, horario: f.horario },
  };
}

export const obtenerAjustes = cache(async () => {
  const supabase = clientePublico();
  if (!supabase) return tiendaRespaldo;
  const { data, error } = await supabase.from("ajustes").select("*").eq("id", 1).maybeSingle();
  if (error || !data) {
    if (error) console.error("No se pudieron leer los ajustes:", error.message);
    return tiendaRespaldo;
  }
  return filaAAjustes(data);
});
