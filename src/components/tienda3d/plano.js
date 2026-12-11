// El plano de la tienda: medidas del local, dónde va cada mueble y en qué repisa va cada café.
// Medidas en metros. x: izquierda/derecha, z: hacia adentro es negativo (la puerta está en z = 0), y: altura.
import { marcasDe } from "@/lib/cafes";

export const LOCAL = { ancho: 8, fondo: 11, alto: 3.4, puerta: 1.5, altoPuerta: 2.5 };
export const OJOS = 1.6; // altura de la vista (una persona parada)

export const ESTANTE = { ancho: 2, alto: 2.35, prof: 0.42, niveles: [0.32, 0.82, 1.32, 1.82] };
// Orden en que se llenan los espacios: primero a la altura de la vista, después abajo y arriba.
const ORDEN_NIVELES = [2, 1, 3];

export const MESA = { x: 0, z: -5, ancho: 1.7, prof: 0.95, alto: 0.86 };
export const MOSTRADOR = { x: 0.6, z: -9.5, ancho: 3.4, prof: 0.75, alto: 1.02 };

// Lugares de las secciones de repisas (una marca por sección): pared izquierda y derecha.
function lugaresSecciones(cantidad) {
  const porLado = Math.max(2, Math.ceil(cantidad / 2));
  const desde = -2.4;
  const hasta = -8.6;
  const paso = Math.min(ESTANTE.ancho + 0.25, (desde - hasta) / porLado);
  const lugares = [];
  for (let i = 0; i < porLado; i++) {
    const z = desde - paso * (i + 0.5);
    lugares.push({ lado: "izquierda", x: -LOCAL.ancho / 2 + ESTANTE.prof / 2 + 0.1, z, rot: Math.PI / 2 });
    lugares.push({ lado: "derecha", x: LOCAL.ancho / 2 - ESTANTE.prof / 2 - 0.1, z, rot: -Math.PI / 2 });
  }
  return lugares;
}

// Arma las secciones: cada marca tiene su propio mueble con su letrero, como en una tienda multimarca.
// Dentro, cada café ocupa medio estante (1 m) con varias bolsas iguales una al lado de otra.
export function armarSecciones(cafes) {
  const marcas = marcasDe(cafes);
  const lugares = lugaresSecciones(marcas.length);
  return marcas.slice(0, lugares.length).map((marca, i) => {
    const deMarca = cafes.filter((c) => c.marca === marca);
    const espacios = [];
    ORDEN_NIVELES.forEach((n) => [-0.5, 0.5].forEach((x) => espacios.push({ nivel: n, x })));
    const ubicados = deMarca.slice(0, espacios.length).map((cafe, j) => ({ cafe, ...espacios[j] }));
    const libres = espacios.slice(ubicados.length);
    return { marca, ...lugares[i], ubicados, libres };
  });
}

// Pasa una posición dentro del mueble a coordenadas del local.
export function aMundo(seccion, lx, ly, lz) {
  const c = Math.cos(seccion.rot);
  const s = Math.sin(seccion.rot);
  return [seccion.x + lx * c + lz * s, ly, seccion.z - lx * s + lz * c];
}

// Muebles que no se pueden atravesar (cajas en el piso), con un margen para el cuerpo.
const CUERPO = 0.38;
export function obstaculos() {
  return [
    { x1: MESA.x - MESA.ancho / 2 - CUERPO, x2: MESA.x + MESA.ancho / 2 + CUERPO, z1: MESA.z - MESA.prof / 2 - CUERPO, z2: MESA.z + MESA.prof / 2 + CUERPO },
    { x1: MOSTRADOR.x - MOSTRADOR.ancho / 2 - CUERPO, x2: MOSTRADOR.x + MOSTRADOR.ancho / 2 + CUERPO, z1: -LOCAL.fondo, z2: MOSTRADOR.z + MOSTRADOR.prof / 2 + CUERPO },
  ];
}

// Límites por donde se puede caminar dentro del local.
export const LIMITES = {
  x1: -LOCAL.ancho / 2 + ESTANTE.prof + 0.1 + CUERPO,
  x2: LOCAL.ancho / 2 - ESTANTE.prof - 0.1 - CUERPO,
  z1: -LOCAL.fondo + 0.5,
  z2: -0.6,
};

// Puntos para ir directo con un botón (sirve mucho en el celular).
export function puntosDeInteres(secciones) {
  const puntos = [{ id: "entrada", nombre: "Entrada", x: 0, z: -1.2, mirarX: 0, mirarZ: -6 }];
  secciones.forEach((s) => {
    const haciaAdentro = s.lado === "izquierda" ? 1 : -1;
    puntos.push({ id: `marca-${s.marca}`, nombre: s.marca, x: s.x + haciaAdentro * 1.45, z: s.z, mirarX: s.x, mirarZ: s.z });
  });
  puntos.push({ id: "mesa", nombre: "Destacados", x: 0, z: MESA.z + 1.6, mirarX: 0, mirarZ: MESA.z, bajar: 0.35 });
  puntos.push({ id: "caja", nombre: "Caja", x: MOSTRADOR.x - 0.4, z: MOSTRADOR.z + 1.75, mirarX: MOSTRADOR.x, mirarZ: MOSTRADOR.z });
  return puntos;
}
