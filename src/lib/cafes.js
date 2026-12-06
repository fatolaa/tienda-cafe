// Reglas de los cafés que usa toda la tienda: precios, ofertas, marcas.

export const moliendas = ["En grano", "Molido medio", "Molido fino (espresso)"];
export const tuestes = ["Claro", "Medio", "Oscuro"];

// Precio final de un tamaño, con el descuento aplicado (redondeado a bolivianos enteros).
export function precioFinal(cafe, precio) {
  return cafe.descuento > 0 ? Math.round(precio * (1 - cafe.descuento / 100)) : precio;
}

// El precio más bajo del café, ya con descuento.
export function precioDesde(cafe) {
  const precios = cafe.tamanos.map((t) => t.precio);
  return precios.length ? precioFinal(cafe, Math.min(...precios)) : 0;
}

export function precioAntesDesde(cafe) {
  const precios = cafe.tamanos.map((t) => t.precio);
  return precios.length ? Math.min(...precios) : 0;
}

// "Caranavi, La Paz" -> "La Paz"
export function departamento(cafe) {
  return cafe.origen.split(",").pop().trim();
}

export function marcasDe(cafes) {
  return [...new Set(cafes.map((c) => c.marca))].sort((a, b) => a.localeCompare(b, "es"));
}

// Altura promedio en metros a partir del texto: "1.400 a 1.700 m" -> 1550 ; "1.600 m" -> 1600.
export function metros(cafe) {
  const numeros = (cafe.altura?.match(/\d[\d.]*/g) ?? []).map((n) => Number(n.replace(/\./g, "")));
  if (!numeros.length) return null;
  return Math.round(numeros.reduce((a, b) => a + b, 0) / numeros.length);
}

// "Caranavi, La Paz" -> "Caranavi"
export function region(cafe) {
  return cafe.origen.split(",")[0].trim();
}
