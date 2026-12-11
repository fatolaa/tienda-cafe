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

// Puntos fijos de la cámara (estaciones). La cámara viaja sola entre ellos al presionar un botón:
// no hay que caminar ni se choca con los muebles.
// "vertical" = celular parado: se ve menos de costado, así que la cámara se aleja un poco de las repisas.
export function estaciones(secciones, vertical = false) {
  const lista = [
    { id: "afuera", nombre: "Afuera", pos: [0, OJOS, 4.4], mira: [0, 1.55, 0] },
    { id: "entrada", nombre: "Entrada", pos: [0, OJOS, -1.2], mira: [0, 1.25, -7] },
  ];
  const distancia = vertical ? 2.05 : 1.8;
  const deLado = (lado) =>
    secciones
      .filter((s) => s.lado === lado)
      .sort((a, b) => b.z - a.z)
      .map((s) => {
        const haciaAdentro = s.lado === "izquierda" ? 1 : -1;
        return { id: `marca-${s.marca}`, nombre: s.marca, pos: [s.x + haciaAdentro * distancia, OJOS, s.z], mira: [s.x, vertical ? 1.45 : 1.25, s.z] };
      });
  lista.push(...deLado("izquierda"));
  lista.push({ id: "mesa", nombre: "Destacados", pos: [0, OJOS, MESA.z + (vertical ? 2.2 : 2.0)], mira: [0, 0.95, MESA.z] });
  lista.push(...deLado("derecha"));
  lista.push({ id: "caja", nombre: "Caja", pos: [MOSTRADOR.x - 0.3, OJOS, MOSTRADOR.z + 2.9], mira: [MOSTRADOR.x, 1.25, MOSTRADOR.z] });
  return lista;
}

// Para que la cámara no atraviese la mesa al viajar: si el camino la cruza, pasa por el pasillo de al lado.
const MARGEN_MESA = 0.55;
export function desvioMesa([ax, , az], [bx, , bz]) {
  const x1 = MESA.x - MESA.ancho / 2 - MARGEN_MESA, x2 = MESA.x + MESA.ancho / 2 + MARGEN_MESA;
  const z1 = MESA.z - MESA.prof / 2 - MARGEN_MESA, z2 = MESA.z + MESA.prof / 2 + MARGEN_MESA;
  for (let i = 1; i < 30; i++) {
    const t = i / 30;
    const x = ax + (bx - ax) * t, z = az + (bz - az) * t;
    if (x > x1 && x < x2 && z > z1 && z < z2) {
      const lado = ax + bx >= 0 ? 1 : -1;
      return [lado * 1.9, OJOS, MESA.z];
    }
  }
  return null;
}
