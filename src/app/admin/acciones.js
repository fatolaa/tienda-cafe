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
  const bolsa = leerBolsa3D(datos);
  if (bolsa.error) return { error: bolsa.error };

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
      ...bolsa.fila,
    },
  };
}

// Bolsa 3D: tipo, medidas reales en centímetros y el escaneo 3D (subido antes desde el navegador).
const tiposBolsa = ["doypack", "fuelle", "fondo-plano", "alambre"];
const limitesBolsa = { bolsa_ancho: [3, 60, "ancho"], bolsa_alto: [3, 80, "alto"], bolsa_fondo: [1, 40, "fondo"] };
// Columnas nuevas (2026-12-24): si la base todavía no las tiene, se avisa en vez de fallar.
const columnasBolsa = ["bolsa_tipo", "bolsa_ancho", "bolsa_alto", "bolsa_fondo", "modelo_3d_url", "modelo_3d_giro", "foto_izquierda_url", "foto_derecha_url", "foto_base_url"];

function leerBolsa3D(datos) {
  if (datos.get("bolsa_3d") !== "1") return { fila: {} }; // el formulario no trae esta sección
  const fila = {};
  const tipo = texto(datos, "bolsa_tipo");
  fila.bolsa_tipo = tiposBolsa.includes(tipo) ? tipo : null;
  for (const [columna, [min, max, nombre]] of Object.entries(limitesBolsa)) {
    const valor = texto(datos, columna).replace(",", ".");
    if (!valor) {
      fila[columna] = null;
      continue;
    }
    const n = Number(valor);
    if (!Number.isFinite(n) || n < min || n > max) return { error: `Revisa el ${nombre} de la bolsa: entre ${min} y ${max} cm.` };
    fila[columna] = Math.round(n * 10) / 10;
  }
  // el escaneo se sube directo al depósito "modelos"; aquí solo se acepta una dirección de ese depósito
  const modelo = texto(datos, "modelo_3d_url");
  const base = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/modelos/`;
  if (modelo && !modelo.startsWith(base)) return { error: "El escaneo 3D no se subió bien. Elige el archivo otra vez." };
  fila.modelo_3d_url = modelo || null;
  const giro = Number(texto(datos, "modelo_3d_giro") || 0);
  fila.modelo_3d_giro = [0, 90, 180, 270].includes(giro) ? giro : 0;
  return { fila };
}

const faltaColumna = (error) => error?.code === "PGRST204" || error?.code === "42703";

const tiposFoto = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

// Las tres fotos de un café: la principal (tienda normal) y la bolsa de frente y de atrás (tienda 3D).
// campo del formulario, casilla para quitarla y columna de la base de datos.
const fotosCafe = [
  { campo: "foto", quitar: "quitar_foto", columna: "foto_url", sufijo: "" },
  { campo: "foto_frente", quitar: "quitar_foto_frente", columna: "foto_frente_url", sufijo: "-frente" },
  { campo: "foto_atras", quitar: "quitar_foto_atras", columna: "foto_atras_url", sufijo: "-atras" },
  { campo: "foto_izquierda", quitar: "quitar_foto_izquierda", columna: "foto_izquierda_url", sufijo: "-izquierda" },
  { campo: "foto_derecha", quitar: "quitar_foto_derecha", columna: "foto_derecha_url", sufijo: "-derecha" },
  { campo: "foto_base", quitar: "quitar_foto_base", columna: "foto_base_url", sufijo: "-base" },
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
  for (const deposito of ["fotos", "modelos"]) {
    const ruta = url?.split(`/storage/v1/object/public/${deposito}/`)[1];
    if (ruta) await supabase.storage.from(deposito).remove([decodeURIComponent(ruta)]);
  }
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

  const escribir = (f) =>
    id ? supabase.from("cafes").update(f).eq("id", id) : supabase.from("cafes").insert({ ...f, slug, orden: Date.now() % 1000000000 });
  let { error: errorGuardar } = await escribir(fila);
  if (faltaColumna(errorGuardar)) {
    // La base todavía no tiene las columnas de la bolsa 3D (falta correr el SQL de 2026-12-24).
    const usaBolsa = columnasBolsa.some((c) => fila[c] != null && !(c === "modelo_3d_giro" && fila[c] === 0));
    if (usaBolsa) {
      for (const url of subidas) await borrarFoto(supabase, url);
      return { error: "Para guardar la bolsa 3D falta preparar la base de datos: corre agregar-bolsa-3d-medidas.sql en Supabase." };
    }
    for (const c of columnasBolsa) delete fila[c];
    ({ error: errorGuardar } = await escribir(fila));
  }
  if (errorGuardar) {
    for (const url of subidas) await borrarFoto(supabase, url);
    return { error: "No se pudo guardar. Revisa los datos e intenta de nuevo." };
  }
  // Las fotos (y el escaneo 3D) reemplazados o quitados se borran del depósito.
  for (const { columna } of [...fotosCafe, { columna: "modelo_3d_url" }]) {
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
  for (const { columna } of [...fotosCafe, { columna: "modelo_3d_url" }]) if (data?.[columna]) await borrarFoto(supabase, data[columna]);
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
