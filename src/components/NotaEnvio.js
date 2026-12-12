// Resumen de entrega, molienda y pago que aparece al final de la ficha de cada café.
import Link from "next/link";
import { IconoCamion, IconoMolino, IconoPago } from "@/components/Iconos";

// `angosta`: en un panel estrecho (tienda 3D) va una debajo de otra, sin columnas.
export default function NotaEnvio({ tienda, angosta = false }) {
  const filas = [
    { Icono: IconoCamion, titulo: `Entrega en ${tienda.ciudad}`, texto: `En ${tienda.envio.plazo}. Costo según tu zona.` },
    { Icono: IconoMolino, titulo: "Molido a pedido", texto: "Lo molemos al preparar tu pedido, para que llegue fresco." },
    { Icono: IconoPago, titulo: "Pago fácil", texto: `${tienda.envio.pagos}.` },
  ];

  return (
    <div className="border-t border-borde pt-8">
      <ul className={`grid gap-6 ${angosta ? "" : "sm:grid-cols-3 sm:gap-8"}`}>
        {filas.map(({ Icono, titulo, texto }) => (
          <li key={titulo} className="flex gap-3">
            <span className="mt-0.5 text-musgo"><Icono width={24} height={24} /></span>
            <div>
              <p className="font-medium">{titulo}</p>
              <p className="text-[15px] text-texto-suave">{texto}</p>
            </div>
          </li>
        ))}
      </ul>
      <Link href="/preguntas-frecuentes" className="mt-6 inline-block font-medium text-acento-fuerte underline decoration-1 underline-offset-4">
        Ver preguntas frecuentes
      </Link>
    </div>
  );
}
