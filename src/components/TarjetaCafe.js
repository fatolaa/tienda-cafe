import Link from "next/link";
import FotoCafe from "@/components/FotoCafe";
import { EtiquetasCafe } from "@/components/EtiquetasCafe";
import { metros, precioAntesDesde, precioDesde, region } from "@/lib/cafes";
import { formatoBs } from "@/lib/formato";

// Tarjeta sin caja: la foto sobre un fondo del color de la bolsa y los datos debajo.
export default function TarjetaCafe({ cafe }) {
  const altura = metros(cafe);
  return (
    <Link href={`/cafes/${cafe.slug}`} className="group flex flex-col">
      <div className="relative overflow-hidden">
        <FotoCafe cafe={cafe} className="aspect-[4/5] w-full" />
        <EtiquetasCafe cafe={cafe} className="absolute left-3 top-3" />
      </div>
      <p className="mt-3 text-sm text-texto-suave">{cafe.marca}</p>
      <h3 className="font-titulo text-lg leading-snug group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
        {cafe.nombre}
      </h3>
      <p className="mt-0.5 text-sm text-texto-suave">
        {region(cafe)}
        {altura ? `, ${altura.toLocaleString("es-BO")} m` : ""}
      </p>
      <p className="mt-2 font-semibold tabular-nums">
        <span className="font-normal text-texto-suave">Desde </span>
        {formatoBs(precioDesde(cafe))}
        {cafe.descuento > 0 && (
          <span className="ml-2 text-sm font-normal text-texto-suave line-through">{formatoBs(precioAntesDesde(cafe))}</span>
        )}
      </p>
    </Link>
  );
}
