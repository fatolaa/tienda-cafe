// Redes sociales de la tienda. El administrador pone, cambia o quita cada enlace
// desde /admin/ajustes; en la tienda solo aparecen los botones que tienen enlace.
export const redes = [
  {
    clave: "instagram",
    nombre: "Instagram",
    dominios: ["instagram.com", "instagr.am"],
    perfil: (usuario) => `https://www.instagram.com/${usuario}`,
  },
  {
    clave: "tiktok",
    nombre: "TikTok",
    dominios: ["tiktok.com"],
    perfil: (usuario) => `https://www.tiktok.com/@${usuario}`,
  },
  {
    clave: "facebook",
    nombre: "Facebook",
    dominios: ["facebook.com", "fb.com", "fb.me"],
    perfil: (usuario) => `https://www.facebook.com/${usuario}`,
  },
];

// Las redes que tienen enlace, en el orden de arriba.
export function redesDe(tienda) {
  return redes
    .filter((r) => tienda.redes?.[r.clave])
    .map((r) => ({ clave: r.clave, nombre: r.nombre, url: tienda.redes[r.clave] }));
}

// Convierte lo que escribe el administrador en un enlace limpio.
// Acepta el enlace completo ("https://instagram.com/granoandino"), sin https
// ("instagram.com/granoandino") o solo el usuario ("@granoandino").
// Vacío = sin botón. Devuelve { url } o { error }.
export function limpiarEnlaceRed(red, valor) {
  const texto = String(valor ?? "").trim();
  if (!texto) return { url: "" };

  const usuario = texto.replace(/^@/, "");
  if (/^[\w.]{1,60}$/.test(usuario) && !red.dominios.some((d) => usuario.toLowerCase().endsWith(d))) {
    return { url: red.perfil(usuario) };
  }

  try {
    const url = new URL(/^https?:\/\//i.test(texto) ? texto : `https://${texto}`);
    const host = url.hostname.toLowerCase();
    if (!red.dominios.some((d) => host === d || host.endsWith(`.${d}`))) throw new Error();
    url.protocol = "https:";
    return { url: url.toString() };
  } catch {
    return { error: `El enlace de ${red.nombre} no parece válido. Copia la dirección de tu perfil (por ejemplo ${red.perfil("granoandino")}) o escribe solo tu usuario.` };
  }
}
