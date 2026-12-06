import Link from "next/link";
import FormularioCafe from "@/components/admin/FormularioCafe";
import { exigirAdmin } from "@/lib/admin";
import { marcasDe } from "@/lib/cafes";

export const metadata = { title: "Agregar café" };

export default async function NuevoCafe() {
  const { supabase } = await exigirAdmin();
  const { data } = await supabase.from("cafes").select("marca");
  return (
    <div className="space-y-6">
      <Link href="/admin" className="text-sm font-semibold text-acento-fuerte hover:underline">← Volver a cafés</Link>
      <h1 className="font-titulo text-3xl">Agregar café</h1>
      <FormularioCafe marcas={marcasDe(data ?? [])} />
    </div>
  );
}
