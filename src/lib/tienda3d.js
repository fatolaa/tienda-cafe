// Recuerda (solo en esta pestaña del navegador) que la persona entró a la tienda 3D.
// Así, si después pasa a la tienda en lista, le aparece el botón "Volver a la tienda 3D".
// Quien eligió ver la lista desde el principio no la ve.
const CLAVE = "entro-tienda-3d";

export function marcarEntrada3D() {
  try {
    sessionStorage.setItem(CLAVE, "1");
  } catch {
    // navegación privada o almacenamiento bloqueado: simplemente no aparece el botón
  }
}

export function entroATienda3D() {
  try {
    return sessionStorage.getItem(CLAVE) === "1";
  } catch {
    return false;
  }
}
