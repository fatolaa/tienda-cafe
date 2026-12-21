import { Archivo } from "next/font/google";
import "./globals.css";
import { obtenerAjustes } from "@/lib/datos";

// Una sola familia (Archivo): los títulos usan su versión ancha, el texto la normal.
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });

export async function generateMetadata() {
  const tienda = await obtenerAjustes();
  return {
    title: { default: tienda.nombre, template: `%s | ${tienda.nombre}` },
    description: tienda.lema,
  };
}

// Color de la barra del navegador en celular: el crema del logo de Kantu
export const viewport = { themeColor: "#fef5ea" };

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className={`${archivo.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
