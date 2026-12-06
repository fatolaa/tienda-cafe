// Muestra la foto del café si el administrador subió una; si no, la bolsa dibujada
// sobre un fondo suave del color de su bolsa.
import BolsaCafe from "@/components/BolsaCafe";

export default function FotoCafe({ cafe, className = "" }) {
  if (cafe.fotoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={cafe.fotoUrl} alt={cafe.nombre} loading="lazy" className={`bg-superficie object-cover ${className}`} />
    );
  }
  return (
    <div className={`flex items-center justify-center ${className}`} style={{ backgroundColor: `${cafe.color}1f` }}>
      <BolsaCafe cafe={cafe} sinFondo className="h-[86%]" />
    </div>
  );
}
