import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { obtenerAjustes } from "@/lib/datos";

const titulos = Fraunces({ variable: "--font-titulos", subsets: ["latin"] });
const texto = Inter({ variable: "--font-texto", subsets: ["latin"] });

export async function generateMetadata() {
  const tienda = await obtenerAjustes();
  return {
    title: { default: tienda.nombre, template: `%s | ${tienda.nombre}` },
    description: tienda.lema,
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className={`${titulos.variable} ${texto.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
