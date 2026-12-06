import Link from "next/link";
import { notFound } from "next/navigation";
import FormularioCafe from "@/components/admin/FormularioCafe";
import BotonBorrar from "@/components/admin/BotonBorrar";
import { exigirAdmin } from "@/lib/admin";
import { filaACafe } from "@/lib/datos";
import { marcasDe } from "@/lib/cafes";

export const metadata = { title: "Editar café" };

export default async function EditarCafe({ params }) {
  const { id } = await params;
  const { supabase } = await exigirAdmin();
  const [{ data: fila }, { data: todas }] = await Promise.all([
    supabase.from("cafes").select("*").eq("id", id).maybeSingle(),
    supabase.from("cafes").select("marca"),
  ]);
  if (!fila) notFound();
  const cafe = filaACafe(fila);

  return (
    <div className="space-y-6">
      <Link href="/admin" className="text-sm font-semibold text-acento-fuerte hover:underline">← Volver a cafés</Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-titulo text-3xl">{cafe.nombre}</h1>
        {cafe.publicado && (
          <a href={`/cafes/${cafe.slug}`} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-acento-fuerte hover:underline">
            Ver en la tienda ↗
          </a>
        )}
      </div>
      <FormularioCafe cafe={cafe} marcas={marcasDe(todas ?? [])} />
      <div className="border-t border-borde pt-6">
        <BotonBorrar id={cafe.id} nombre={cafe.nombre} />
      </div>
    </div>
  );
}
