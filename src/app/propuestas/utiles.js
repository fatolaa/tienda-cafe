// Ayudas compartidas por las propuestas de diseño.
export function metros(cafe) {
  // "1.400 a 1.700 m" -> 1550 ; "1.600 m" -> 1600
  const numeros = (cafe.altura.match(/\d[\d.]*/g) ?? []).map((n) => Number(n.replace(/\./g, "")));
  if (!numeros.length) return null;
  return Math.round(numeros.reduce((a, b) => a + b, 0) / numeros.length);
}

export function region(cafe) {
  return cafe.origen.split(",")[0].trim();
}
