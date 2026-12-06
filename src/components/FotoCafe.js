// Muestra la foto del café si el administrador subió una; si no, la bolsa dibujada.
import BolsaCafe from "@/components/BolsaCafe";

export default function FotoCafe({ cafe, className = "" }) {
  if (cafe.fotoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={cafe.fotoUrl} alt={cafe.nombre} loading="lazy" className={`bg-salvia object-cover ${className}`} />
    );
  }
  return <BolsaCafe cafe={cafe} className={className} />;
}
