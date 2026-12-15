"use client";
import { entrar } from "@/app/admin/acciones";
import { Aviso, Campo, Entrada } from "@/components/admin/Campos";
import BotonGuardar from "@/components/admin/BotonGuardar";
import { useFormulario } from "@/components/admin/useFormulario";

// "accion": entrar al panel (por defecto) o al área de pedidos.
export default function FormularioEntrar({ errorInicial, accion = entrar }) {
  const { estado, ocupado, alEnviar } = useFormulario(accion, { error: errorInicial });
  return (
    <form onSubmit={alEnviar} className="space-y-4">
      {estado?.error && <Aviso>{estado.error}</Aviso>}
      <Campo etiqueta="Correo">
        <Entrada name="email" type="email" required autoComplete="email" />
      </Campo>
      <Campo etiqueta="Contraseña">
        <Entrada name="password" type="password" required autoComplete="current-password" />
      </Campo>
      <BotonGuardar ocupado={ocupado} className="w-full">Entrar</BotonGuardar>
    </form>
  );
}
