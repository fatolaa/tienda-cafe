// Preguntas frecuentes de la página /preguntas-frecuentes.
// PROVISIONAL: respuestas de ejemplo; ajustarlas cuando Fabian defina envíos, pagos y cambios.
// Recibe los ajustes de la tienda para usar el horario, plazo y pagos actuales.
export const armarPreguntas = (tienda) => [
  {
    tema: "Pedidos",
    items: [
      {
        pregunta: "¿Cómo hago un pedido?",
        respuesta: `Elige tu café, el tamaño y la molienda, y agrégalo al carrito. Desde el carrito envías el pedido completo por WhatsApp y te respondemos para confirmar. Aunque pidas un solo café, el pedido pasa por el carrito para que nos dejes tu nombre y dónde entregarlo.`,
      },
      {
        pregunta: "¿Necesito crear una cuenta?",
        respuesta: "No. Solo necesitas WhatsApp para enviarnos el pedido.",
      },
      {
        pregunta: "¿En qué horario atienden?",
        respuesta: `${tienda.envio.horario}. Puedes escribirnos a cualquier hora y te respondemos en ese horario.`,
      },
    ],
  },
  {
    tema: "Envíos",
    items: [
      {
        pregunta: "¿A dónde hacen entregas?",
        respuesta: `Por ahora entregamos en ${tienda.ciudad}. Pronto llegaremos a otras ciudades de Bolivia.`,
      },
      {
        pregunta: "¿Cuánto tarda la entrega?",
        respuesta: `Entre ${tienda.envio.plazo} desde que confirmamos el pedido.`,
      },
      {
        pregunta: "¿Cuánto cuesta el envío?",
        respuesta: `${tienda.envio.costo}.`,
      },
    ],
  },
  {
    tema: "Pagos",
    items: [
      {
        pregunta: "¿Cómo puedo pagar?",
        respuesta: `${tienda.envio.pagos}. Te enviamos el QR por WhatsApp al confirmar el pedido.`,
      },
    ],
  },
  {
    tema: "El café",
    items: [
      {
        pregunta: "¿Qué molienda elijo?",
        respuesta: "En grano si tienes molino en casa: así el café dura fresco más tiempo. Molido si no tienes molino; lo molemos al preparar tu pedido. Si quieres un molido especial para tu cafetera, escríbenos por WhatsApp.",
      },
      {
        pregunta: "¿Cuándo muelen el café?",
        respuesta: "Lo molemos al preparar tu pedido, para que llegue lo más fresco posible.",
      },
      {
        pregunta: "¿Cómo lo guardo para que dure más?",
        respuesta: "En su bolsa bien cerrada o en un frasco hermético, lejos del sol, el calor y la humedad. No hace falta guardarlo en el refrigerador.",
      },
    ],
  },
  {
    tema: "Cambios",
    items: [
      {
        pregunta: "¿Qué pasa si mi pedido llega mal?",
        respuesta: "Escríbenos por WhatsApp el mismo día con una foto y lo solucionamos: te lo cambiamos o te devolvemos el dinero.",
      },
    ],
  },
];
