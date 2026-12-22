import Link from "next/link";
import { Cordillera } from "@/components/Andino";
import RedesSociales from "@/components/RedesSociales";

export default function PiePagina({ tienda }) {
  return (
    <footer className="mt-20 text-fondo">
      <Cordillera className="-mb-px" />
      <div className="bg-texto">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-28 pt-12 sm:grid-cols-[1.4fr_1fr_1fr] sm:pb-14">
        <div>
          {/* Logo completo con el subtítulo, en crema sobre el café del pie */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/kantu-horizontal-claro.svg" alt={tienda.nombre} width={655} height={196} className="h-16 w-auto sm:h-20" loading="lazy" />
          <p className="mt-3 max-w-xs text-fondo/70">{tienda.lema}</p>
          <RedesSociales
            tienda={tienda}
            className="mt-6"
            claseBoton="ring-1 ring-fondo/30 hover:bg-acento hover:text-fondo hover:ring-acento focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acento"
          />
        </div>
        <nav className="flex flex-col gap-2 text-[15px]">
          <Link href="/cafes" className="hover:underline">Todos los cafés</Link>
          <Link href="/preguntas-frecuentes" className="hover:underline">Preguntas frecuentes</Link>
          <Link href="/tienda-3d" className="hover:underline">Tienda 3D</Link>
          <Link href="/carrito" className="hover:underline">Carrito</Link>
        </nav>
        <div className="text-[15px] text-fondo/70">
          <p>Entregas en {tienda.ciudad}, Bolivia</p>
          <p className="mt-2">Pedidos por WhatsApp</p>
          <p className="mt-2">{tienda.envio.horario}</p>
        </div>
      </div>
      </div>
    </footer>
  );
}
