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
        {/* En celular cada bloque lleva una línea fina arriba; en PC son columnas con su título */}
        <nav className="border-t border-fondo/15 pt-8 text-[15px] sm:border-0 sm:pt-0">
          <p className="text-sm text-fondo/50">La tienda</p>
          <ul className="mt-3 flex flex-col gap-2.5">
            <li><Link href="/cafes" className="hover:underline">Todos los cafés</Link></li>
            <li><Link href="/tienda-3d" className="hover:underline">Tienda 3D</Link></li>
            <li><Link href="/carrito" className="hover:underline">Carrito</Link></li>
          </ul>
        </nav>
        <div className="border-t border-fondo/15 pt-8 text-[15px] sm:border-0 sm:pt-0">
          <p className="text-sm text-fondo/50">Entregas</p>
          <ul className="mt-3 flex flex-col gap-2.5 text-fondo/80">
            <li>{tienda.ciudad}, Bolivia</li>
            <li>Pedidos por WhatsApp</li>
            <li>{tienda.envio.horario}</li>
          </ul>
        </div>
      </div>
      </div>
    </footer>
  );
}
