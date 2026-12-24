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
    // Fotos de la bolsa para la tienda 3D (frente y atrás); sin ellas se dibuja la etiqueta.
    fotoFrenteUrl: f.foto_frente_url ?? null,
    fotoAtrasUrl: f.foto_atras_url ?? null,
    // Bolsa 3D fiel a la real: tipo y medidas en cm, fotos de costados y base, o un escaneo 3D (.glb).
    bolsa: {
      tipo: f.bolsa_tipo ?? null,
      ancho: f.bolsa_ancho == null ? null : Number(f.bolsa_ancho),
      alto: f.bolsa_alto == null ? null : Number(f.bolsa_alto),
      fondo: f.bolsa_fondo == null ? null : Number(f.bolsa_fondo),
      fotoIzquierdaUrl: f.foto_izquierda_url ?? null,
      fotoDerechaUrl: f.foto_derecha_url ?? null,
      fotoBaseUrl: f.foto_base_url ?? null,
      modeloUrl: f.modelo_3d_url ?? null,
      modeloGiro: f.modelo_3d_giro ?? 0,
    },
    color: f.color,
    destacado: f.destacado,
    agotado: f.agotado,
    publicado: f.publicado,
  };
}

const respaldo = () =>
  cafesRespaldo.map((c) => ({ ...c, id: c.slug, descuento: 0, fotoUrl: null, fotoFrenteUrl: null, fotoAtrasUrl: null, bolsa: {}, agotado: false, publicado: true }));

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
    redes: { instagram: f.instagram ?? "", tiktok: f.tiktok ?? "", facebook: f.facebook ?? "" },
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

// Reseñas aprobadas de un café, de la más nueva a la más antigua.
// Sin Supabase no hay reseñas (los cafés de respaldo no tienen dónde guardarlas).
export function filaAResena(f) {
  return {
    id: f.id,
    cafeId: f.cafe_id,
    nombre: f.nombre,
    estrellas: f.estrellas,
    titulo: f.titulo,
    texto: f.texto,
    aprobada: f.aprobada,
    fecha: f.creado_en,
  };
}

export const obtenerResenas = cache(async (cafeId) => {
  const supabase = clientePublico();
  if (!supabase || !cafeId) return [];
  const { data, error } = await supabase
    .from("resenas")
    .select("*")
    .eq("cafe_id", cafeId)
    .eq("aprobada", true)
    .order("creado_en", { ascending: false });
  if (error) {
    console.error("No se pudieron leer las reseñas:", error.message);
    return [];
  }
  return data.map(filaAResena);
});

// Reseñas aprobadas de todos los cafés, agrupadas por café (para la tienda 3D).
export const obtenerResenasPorCafe = cache(async () => {
  const supabase = clientePublico();
  if (!supabase) return {};
  const { data, error } = await supabase.from("resenas").select("*").eq("aprobada", true).order("creado_en", { ascending: false });
  if (error) {
    console.error("No se pudieron leer las reseñas:", error.message);
    return {};
  }
  const porCafe = {};
  for (const r of data.map(filaAResena)) (porCafe[r.cafeId] ??= []).push(r);
  return porCafe;
});

export { resumenResenas } from "@/lib/resenas";
