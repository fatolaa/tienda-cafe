// Resumen de entrega, molienda y pago que aparece en la ficha de cada café.
import Link from "next/link";
import { tienda } from "@/data/tienda";
import { IconoCamion, IconoMolino, IconoPago } from "@/components/Iconos";

export default function NotaEnvio() {
  const filas = [
    { Icono: IconoCamion, titulo: `Entrega en ${tienda.ciudad}`, texto: `En ${tienda.envio.plazo}. Costo según tu zona.` },
    { Icono: IconoMolino, titulo: "Molido a pedido", texto: "Lo molemos al preparar tu pedido, para que llegue fresco." },
    { Icono: IconoPago, titulo: "Pago fácil", texto: `${tienda.envio.pagos}.` },
  ];

  return (
    <div className="rounded-2xl bg-superficie p-5 ring-1 ring-borde">
      <ul className="space-y-4">
        {filas.map(({ Icono, titulo, texto }) => (
          <li key={titulo} className="flex gap-3">
            <span className="mt-0.5 text-acento-fuerte"><Icono /></span>
            <div>
              <p className="text-sm font-semibold">{titulo}</p>
              <p className="text-sm text-texto-suave">{texto}</p>
            </div>
          </li>
        ))}
      </ul>
      <Link href="/preguntas-frecuentes" className="mt-4 inline-block text-sm font-semibold text-acento-fuerte hover:underline">
        Ver preguntas frecuentes
      </Link>
    </div>
  );
}
