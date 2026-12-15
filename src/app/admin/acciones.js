"use server";

// Acciones del panel de administrador. Corren en el servidor y la base de datos
// vuelve a comprobar que quien las usa sea administrador (reglas de seguridad).
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clienteConSesion } from "@/lib/supabase/servidor";
import { exigirAdmin } from "@/lib/admin";
import { tuestes } from "@/lib/cafes";
import { normalizar } from "@/lib/texto";
import { limpiarEnlaceRed, redes } from "@/lib/redes";

// Después de cada cambio, la tienda pública se vuelve a generar con los datos nuevos.
function actualizarTienda() {
  revalidatePath("/", "layout");
}

const texto = (datos, campo) => String(datos.get(campo) ?? "").trim();

// ---------- Inicio y cierre de sesión ----------

export async function entrar(_estado, datos) {
  const supabase = await clienteConSesion();
  const { error } = await supabase.auth.signInWithPassword({
    email: texto(datos, "email"),
    password: String(datos.get("password") ?? ""),
  });
  if (error) return { error: "Correo o contraseña incorrectos." };
  const { data: esAdmin } = await supabase.rpc("es_admin");
  if (!esAdmin) {
    await supabase.auth.signOut();
    return { error: "Esta cuenta no tiene permiso para administrar la tienda." };
  }
  redirect("/admin");
}

export async function salir() {
  const supabase = await clienteConSesion();
  await supabase.auth.signOut();
  redirect("/admin/entrar");
}

// ---------- Cafés ----------

function crearSlug(nombre) {
  return (
    normalizar(nombre)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "cafe"
  );
}

async function slugLibre(supabase, nombre) {
  const base = crearSlug(nombre);
  const { data } = await supabase.from("cafes").select("slug").like("slug", `${base}%`);
  const usados = new Set((data ?? []).map((f) => f.slug));
  if (!usados.has(base)) return base;
  let n = 2;
  while (usados.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

// Lee y revisa los datos del formulario. Devuelve { fila } o { error }.
function leerFormularioCafe(datos) {
  const nombre = texto(datos, "nombre");
  const marca = texto(datos, "marca");
  if (!nombre) return { error: "Escribe el nombre del café." };
  if (!marca) return { error: "Escribe la marca del café." };

  const pesos = datos.getAll("tamano_peso").map((p) => String(p).trim());
  const precios = datos.getAll("tamano_precio").map((p) => String(p).trim());
  const tamanos = [];
  for (let i = 0; i < pesos.length; i++) {
    if (!pesos[i] && !precios[i]) continue; // fila vacía
    const precio = Number(precios[i].replace(",", "."));
    if (!pesos[i]) return { error: "A un tamaño le falta el peso (por ejemplo 250 g)." };
    if (!Number.isFinite(precio) || precio <= 0) return { error: `Revisa el precio del tamaño ${pesos[i]}.` };
    tamanos.push({ peso: pesos[i], precio: Math.round(precio * 100) / 100 });
  }
  if (tamanos.length === 0) return { error: "Agrega al menos un tamaño con su precio." };

  const puntajeTexto = texto(datos, "puntaje");
  const puntaje = puntajeTexto ? Number(puntajeTexto) : null;
  if (puntaje !== null && (!Number.isInteger(puntaje) || puntaje < 0 || puntaje > 100)) {
    return { error: "El puntaje debe ser un número entero entre 0 y 100." };
  }
  const descuento = Number(texto(datos, "descuento") || 0);
  if (!Number.isInteger(descuento) || descuento < 0 || descuento > 90) {
    return { error: "El descuento debe ser un número entero entre 0 y 90." };
  }
  const tueste = texto(datos, "tueste");
  const color = texto(datos, "color");

  return {
    fila: {
      nombre,
      marca,
      descripcion: texto(datos, "descripcion"),
      origen: texto(datos, "origen"),
      tueste: tuestes.includes(tueste) ? tueste : "Medio",
      notas: texto(datos, "notas")
        .split(",")
        .map((n) => n.trim())
        .filter(Boolean),
      altura: texto(datos, "altura"),
      proceso: texto(datos, "proceso"),
      variedad: texto(datos, "variedad"),
      puntaje,
      tamanos,
      descuento,
      color: /^#[0-9a-fA-F]{6}$/.test(color) ? color : "#6F4E37",
      destacado: datos.get("destacado") === "on",
      agotado: datos.get("agotado") === "on",
      publicado: datos.get("publicado") === "on",
    },
  };
}

const tiposFoto = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

// Las tres fotos de un café: la principal (tienda normal) y la bolsa de frente y de atrás (tienda 3D).
// campo del formulario, casilla para quitarla y columna de la base de datos.
const fotosCafe = [
  { campo: "foto", quitar: "quitar_foto", columna: "foto_url", sufijo: "" },
  { campo: "foto_frente", quitar: "quitar_foto_frente", columna: "foto_frente_url", sufijo: "-frente" },
  { campo: "foto_atras", quitar: "quitar_foto_atras", columna: "foto_atras_url", sufijo: "-atras" },
];

// Sube la foto elegida y devuelve su dirección pública (o null si no se eligió ninguna).
async function subirFoto(supabase, archivo, slug) {
  if (!archivo || typeof archivo === "string" || archivo.size === 0) return { url: null };
  if (!tiposFoto[archivo.type]) return { error: "La foto debe ser JPG, PNG o WEBP." };
  if (archivo.size > 5 * 1024 * 1024) return { error: "La foto pesa más de 5 MB. Prueba con una más liviana." };
  const ruta = `${slug}-${Date.now()}.${tiposFoto[archivo.type]}`;
  const { error } = await supabase.storage.from("fotos").upload(ruta, archivo, { contentType: archivo.type });
  if (error) return { error: "No se pudo subir la foto. Intenta de nuevo." };
  return { url: supabase.storage.from("fotos").getPublicUrl(ruta).data.publicUrl };
}

async function borrarFoto(supabase, url) {
  const ruta = url?.split("/storage/v1/object/public/fotos/")[1];
  if (ruta) await supabase.storage.from("fotos").remove([decodeURIComponent(ruta)]);
}

export async function guardarCafe(_estado, datos) {
  const { supabase } = await exigirAdmin();
  const id = texto(datos, "id");
  const { fila, error } = leerFormularioCafe(datos);
  if (error) return { error };

  let anterior = null;
  if (id) {
    const { data } = await supabase.from("cafes").select("*").eq("id", id).maybeSingle();
    if (!data) return { error: "Este café ya no existe." };
    anterior = data;
  }
  const slug = anterior?.slug ?? (await slugLibre(supabase, fila.nombre));

  const subidas = [];
  for (const f of fotosCafe) {
    const foto = await subirFoto(supabase, datos.get(f.campo), `${slug}${f.sufijo}`);
    if (foto.error) {
      for (const url of subidas) await borrarFoto(supabase, url);
      return { error: foto.error };
    }
    if (foto.url) {
      fila[f.columna] = foto.url;
      subidas.push(foto.url);
    } else if (datos.get(f.quitar) === "on") fila[f.columna] = null;
  }

  const consulta = id
    ? supabase.from("cafes").update(fila).eq("id", id)
    : supabase.from("cafes").insert({ ...fila, slug, orden: Date.now() % 1000000000 });
  const { error: errorGuardar } = await consulta;
  if (errorGuardar) {
    for (const url of subidas) await borrarFoto(supabase, url);
    return { error: "No se pudo guardar. Revisa los datos e intenta de nuevo." };
  }
  // Las fotos reemplazadas o quitadas se borran del depósito.
  for (const { columna } of fotosCafe) {
    if (anterior?.[columna] && columna in fila && fila[columna] !== anterior[columna]) {
      await borrarFoto(supabase, anterior[columna]);
    }
  }

  actualizarTienda();
  redirect(`/admin?ok=${id ? "editado" : "creado"}`);
}

export async function borrarCafe(datos) {
  const { supabase } = await exigirAdmin();
  const id = texto(datos, "id");
  const { data } = await supabase.from("cafes").select("*").eq("id", id).maybeSingle();
  await supabase.from("cafes").delete().eq("id", id);
  for (const { columna } of fotosCafe) if (data?.[columna]) await borrarFoto(supabase, data[columna]);
  actualizarTienda();
  redirect("/admin?ok=borrado");
}

// Interruptores rápidos de la lista: agotado y publicado.
export async function cambiarEstado(datos) {
  const { supabase } = await exigirAdmin();
  const campo = texto(datos, "campo");
  if (!["agotado", "publicado"].includes(campo)) return;
  await supabase
    .from("cafes")
    .update({ [campo]: texto(datos, "valor") === "true" })
    .eq("id", texto(datos, "id"));
  actualizarTienda();
  revalidatePath("/admin");
}

// ---------- Ajustes de la tienda ----------

export async function guardarAjustes(_estado, datos) {
  const { supabase } = await exigirAdmin();
  const nombre = texto(datos, "nombre");
  if (!nombre) return { error: "La tienda necesita un nombre." };

  // Acepta el número como lo escriba la persona: "+591 7123 4567", "71234567", etc.
  let whatsapp = texto(datos, "whatsapp").replace(/\D/g, "");
  if (whatsapp.length === 8) whatsapp = `591${whatsapp}`;
  if (whatsapp.length < 10) return { error: "Revisa el número de WhatsApp: deben ser 8 dígitos de Bolivia (por ejemplo 71234567)." };

  // Redes sociales: enlace completo o solo el usuario; vacío quita el botón.
  const enlacesRedes = {};
  for (const red of redes) {
    const { url, error } = limpiarEnlaceRed(red, datos.get(red.clave));
    if (error) return { error };
    enlacesRedes[red.clave] = url;
  }

  const { error } = await supabase
    .from("ajustes")
    .update({
      nombre,
      lema: texto(datos, "lema"),
      ciudad: texto(datos, "ciudad"),
      whatsapp,
      mensaje_whatsapp: texto(datos, "mensaje_whatsapp"),
      envio_plazo: texto(datos, "envio_plazo"),
      envio_costo: texto(datos, "envio_costo"),
      envio_pagos: texto(datos, "envio_pagos"),
      horario: texto(datos, "horario"),
    })
    .eq("id", 1);
  if (error) return { error: "No se pudieron guardar los ajustes. Intenta de nuevo." };

  // Aparte, para que el resto se guarde aunque falte instalar las columnas de redes.
  const { error: errorRedes } = await supabase.from("ajustes").update(enlacesRedes).eq("id", 1);
  actualizarTienda();
  if (errorRedes) {
    return { error: "Se guardó todo menos las redes sociales: falta instalar sus columnas en la base de datos (archivo agregar-redes.sql)." };
  }
  return { ok: "¡Listo! Los cambios ya se ven en la tienda." };
}

// ---------- Reseñas ----------

// Aprobar (se ve en la tienda) u ocultar una reseña.
export async function aprobarResena(datos) {
  const { supabase } = await exigirAdmin();
  await supabase
    .from("resenas")
    .update({ aprobada: texto(datos, "valor") === "true" })
    .eq("id", texto(datos, "id"));
  actualizarTienda();
  revalidatePath("/admin/resenas");
}

export async function borrarResena(datos) {
  const { supabase } = await exigirAdmin();
  await supabase.from("resenas").delete().eq("id", texto(datos, "id"));
  actualizarTienda();
  revalidatePath("/admin/resenas");
}
