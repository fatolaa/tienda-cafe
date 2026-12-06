import FormularioAjustes from "@/components/admin/FormularioAjustes";
import { exigirAdmin } from "@/lib/admin";
import { filaAAjustes } from "@/lib/datos";
import { Aviso } from "@/components/admin/Campos";

export const metadata = { title: "Ajustes" };

export default async function Ajustes() {
  const { supabase } = await exigirAdmin();
  const { data } = await supabase.from("ajustes").select("*").eq("id", 1).maybeSingle();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-titulo text-3xl">Ajustes de la tienda</h1>
        <p className="text-sm text-texto-suave">Nombre, WhatsApp, entregas y pagos. Los cambios se ven al instante.</p>
      </div>
      {data ? <FormularioAjustes ajustes={filaAAjustes(data)} /> : <Aviso>No se encontraron los ajustes.</Aviso>}
    </div>
  );
}
