// Datos generales de RESPALDO. Los datos reales se cambian desde /admin/ajustes (base de datos).
// Esta copia solo se usa si la base de datos no está configurada o no responde.
export const tienda = {
  nombre: "Grano Andino",
  lema: "Café boliviano de varias marcas, entregado en Cochabamba",
  ciudad: "Cochabamba",
  // Número de WhatsApp en formato internacional, sin "+" ni espacios (591 = Bolivia).
  // PROVISIONAL: celular personal de Fabian para pruebas; cambiar por el número oficial.
  whatsapp: "59161612279",
  // Mensaje que aparece escrito al tocar el botón flotante de WhatsApp.
  mensajeWhatsApp: "Hola, tengo una consulta sobre sus cafés.",
  // Condiciones de entrega que se muestran en la ficha y en las preguntas frecuentes.
  envio: {
    plazo: "24 a 48 horas hábiles",
    costo: "Según tu zona; te lo confirmamos por WhatsApp antes de cerrar el pedido",
    pagos: "Pago por QR o en efectivo al recibir",
    horario: "Lunes a sábado, de 9:00 a 19:00",
  },
  // Enlaces a las redes sociales. Vacío = no se muestra el botón.
  redes: { instagram: "", tiktok: "", facebook: "" },
};
