// Cálculos de reseñas sin acceso a la base de datos, para usarlos también en el navegador (tienda 3D).

// Promedio de estrellas, total y cuántas reseñas hay de cada nivel (5 a 1).
export function resumenResenas(resenas) {
  const total = resenas.length;
  const suma = resenas.reduce((s, r) => s + r.estrellas, 0);
  const niveles = [5, 4, 3, 2, 1].map((n) => ({ estrellas: n, cantidad: resenas.filter((r) => r.estrellas === n).length }));
  return { total, promedio: total ? suma / total : 0, niveles };
}
