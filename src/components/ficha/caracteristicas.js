// Lista de características de un café, con su ícono. La usan la ficha y la tienda 3D.
import { IconoEtiqueta, IconoGota, IconoGrano, IconoLlama, IconoMontana, IconoTaza, IconoUbicacion } from "@/components/Iconos";

const tieneValor = (v) => v !== null && v !== undefined && v !== "";

export function caracteristicasDe(cafe) {
  return [
    ["Marca", cafe.marca, IconoEtiqueta],
    ["Origen", cafe.origen, IconoUbicacion],
    ["Tueste", cafe.tueste, IconoLlama],
    ["Notas de cata", (cafe.notas ?? []).join(", "), IconoTaza],
    ["Altura", cafe.altura, IconoMontana],
    ["Proceso", cafe.proceso, IconoGota],
    ["Variedad", cafe.variedad, IconoGrano],
  ].filter(([, valor]) => tieneValor(valor));
}

export const tienePuntaje = (cafe) => tieneValor(cafe.puntaje);
