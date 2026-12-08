"use client";
import { guardarAjustes } from "@/app/admin/acciones";
import { Aviso, Campo, Entrada, Seccion } from "@/components/admin/Campos";
import BotonGuardar from "@/components/admin/BotonGuardar";
import { useFormulario } from "@/components/admin/useFormulario";
import { redes } from "@/lib/redes";

export default function FormularioAjustes({ ajustes }) {
  const { estado, ocupado, alEnviar } = useFormulario(guardarAjustes);
  // Muestra el número sin el 591 para que sea más fácil de leer.
  const numero = ajustes.whatsapp.startsWith("591") ? ajustes.whatsapp.slice(3) : ajustes.whatsapp;

  return (
    <form onSubmit={alEnviar} className="space-y-6">
      {estado?.error && <Aviso>{estado.error}</Aviso>}
      {estado?.ok && <Aviso tipo="ok">{estado.ok}</Aviso>}

      <Seccion titulo="La tienda">
        <Campo etiqueta="Nombre de la tienda">
          <Entrada name="nombre" defaultValue={ajustes.nombre} required maxLength={60} />
        </Campo>
        <Campo etiqueta="Frase de la portada" ayuda="Aparece debajo del título principal y en el pie de página.">
          <Entrada name="lema" defaultValue={ajustes.lema} maxLength={140} />
        </Campo>
        <Campo etiqueta="Ciudad de entrega">
          <Entrada name="ciudad" defaultValue={ajustes.ciudad} maxLength={60} />
        </Campo>
      </Seccion>

      <Seccion titulo="WhatsApp">
        <Campo etiqueta="Número de WhatsApp" ayuda="Los 8 dígitos de Bolivia, por ejemplo 71234567. Aquí llegan todos los pedidos.">
          <Entrada name="whatsapp" defaultValue={numero} inputMode="tel" required className="w-full max-w-xs" />
        </Campo>
        <Campo etiqueta="Mensaje del botón flotante" ayuda="Lo que aparece ya escrito cuando alguien toca el botón de WhatsApp.">
          <Entrada name="mensaje_whatsapp" defaultValue={ajustes.mensajeWhatsApp} maxLength={200} />
        </Campo>
      </Seccion>

      <Seccion titulo="Redes sociales">
        <p className="text-sm text-texto-suave">
          Pega el enlace de tu perfil o escribe solo tu usuario. Cada red con enlace aparece como un botón al pie de la
          tienda; deja el espacio vacío para quitar su botón.
        </p>
        {redes.map((red) => (
          <Campo key={red.clave} etiqueta={red.nombre} ayuda={`Ej.: ${red.perfil("granoandino")}`}>
            <Entrada
              name={red.clave}
              defaultValue={ajustes.redes?.[red.clave] ?? ""}
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Sin enlace"
              maxLength={200}
            />
          </Campo>
        ))}
      </Seccion>

      <Seccion titulo="Entregas y pagos">
        <p className="text-sm text-texto-suave">Se muestran en la ficha de cada café y en las preguntas frecuentes.</p>
        <Campo etiqueta="Tiempo de entrega" ayuda="Ej.: 24 a 48 horas hábiles">
          <Entrada name="envio_plazo" defaultValue={ajustes.envio.plazo} />
        </Campo>
        <Campo etiqueta="Costo de envío" ayuda="Ej.: Gratis desde Bs 150; si no, según tu zona">
          <Entrada name="envio_costo" defaultValue={ajustes.envio.costo} />
        </Campo>
        <Campo etiqueta="Formas de pago" ayuda="Ej.: Pago por QR o en efectivo al recibir">
          <Entrada name="envio_pagos" defaultValue={ajustes.envio.pagos} />
        </Campo>
        <Campo etiqueta="Horario de atención" ayuda="Ej.: Lunes a sábado, de 9:00 a 19:00">
          <Entrada name="horario" defaultValue={ajustes.envio.horario} />
        </Campo>
      </Seccion>

      <div className="sticky bottom-0 -mx-4 border-t border-borde bg-superficie/95 px-4 py-4 backdrop-blur">
        <BotonGuardar ocupado={ocupado} />
      </div>
    </form>
  );
}
