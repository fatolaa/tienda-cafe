import Link from "next/link";
import { tienda } from "@/data/tienda";

export default function PiePagina() {
  return (
    <footer className="mt-16 bg-texto text-fondo">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 pb-24 pt-10 sm:grid-cols-2 sm:pb-10">
        <div>
          <p className="font-titulo text-xl">{tienda.nombre}</p>
          <p className="mt-2 text-sm text-fondo/70">{tienda.lema}</p>
        </div>
        <div className="text-sm text-fondo/70 sm:text-right">
          <p>Entregas en {tienda.ciudad}, Bolivia</p>
          <p className="mt-1">Pedidos por WhatsApp · {tienda.envio.horario}</p>
          <Link href="/preguntas-frecuentes" className="mt-3 inline-block font-semibold text-fondo hover:underline">
            Preguntas frecuentes
          </Link>
        </div>
      </div>
    </footer>
  );
}
