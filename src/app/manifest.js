// Datos para cuando alguien guarda la tienda en la pantalla de inicio del celular:
// aparece como una app con el ícono de Kantu (filtro, gota y taza sobre crema).
import { obtenerAjustes } from "@/lib/datos";

export default async function manifest() {
  const tienda = await obtenerAjustes();
  return {
    name: tienda.nombre,
    short_name: tienda.nombre,
    description: tienda.lema,
    start_url: "/",
    display: "standalone",
    background_color: "#fef5ea",
    theme_color: "#fef5ea",
    icons: [
      { src: "/marca/kantu-icono-192.png", sizes: "192x192", type: "image/png" },
      { src: "/marca/kantu-icono-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
