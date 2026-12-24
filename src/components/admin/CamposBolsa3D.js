"use client";

// Sección "Bolsa en la tienda 3D" del formulario de un café (pedido de Fabian, 2026-12-24):
// tipo de bolsa y medidas reales, fotos de cada cara y, si se quiere, un escaneo 3D (.glb).
import { useState } from "react";
import { Campo, Entrada, Seccion, estiloEntrada } from "@/components/admin/Campos";
import { clienteNavegador } from "@/lib/supabase/navegador";

// Siluetas simples de cada tipo de bolsa, para reconocerla sin saber el nombre.
const tipos = [
  {
    id: "doypack",
    nombre: "Doypack",
    ayuda: "Se para sola, base ovalada, más ancha abajo y sellada arriba. Suele tener cierre zip.",
    dibujo: "M7 4h10v3c0 6 3 9 3 13H4c0-4 3-7 3-13z",
  },
  {
    id: "fuelle",
    nombre: "Con fuelle a los lados",
    ayuda: "Costados plegados hacia adentro; arriba se sella plana. Muchas tienen válvula.",
    dibujo: "M6 3h12v2l1 15H5L6 5z M9 5v15 M15 5v15",
  },
  {
    id: "fondo-plano",
    nombre: "Fondo plano (tipo caja)",
    ayuda: "Base cuadrada y costados rectos, como una caja con la parte de arriba sellada.",
    dibujo: "M5 3h14v2H5z M5 5h14v15H5z M5 20l3-2h8l3 2",
  },
  {
    id: "alambre",
    nombre: "Con cierre de alambre",
    ayuda: "La parte de arriba se dobla y se cierra con una tira de alambre (tin-tie).",
    dibujo: "M5 7h14v13H5z M4 4h16l-1 3H5z M2 5h3 M19 5h3",
  },
];

export default function CamposBolsa3D({ cafe }) {
  const b = cafe.bolsa ?? {};
  const [tipo, setTipo] = useState(b.tipo ?? "");
  return (
    <Seccion titulo="Bolsa en la tienda 3D">
      {/* marca que el formulario trae esta sección (para no borrar datos desde otros formularios) */}
      <input type="hidden" name="bolsa_3d" value="1" />
      <p className="text-sm text-texto-suave">
        Para que la bolsa 3D sea igual a la real: elige su forma, ponle las medidas y sube una foto de cada lado.
        Si no llenas nada, se usa una bolsa genérica con la etiqueta dibujada.
      </p>

      <fieldset>
        <legend className="text-sm font-semibold">1. Forma de la bolsa</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {tipos.map((t) => (
            <label key={t.id} className={`flex cursor-pointer items-start gap-3 rounded-xl bg-fondo p-3 ring-1 ${tipo === t.id ? "ring-2 ring-texto" : "ring-borde"}`}>
              <input type="radio" name="bolsa_tipo" value={t.id} checked={tipo === t.id} onChange={() => setTipo(t.id)} className="sr-only" />
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" className="size-10 shrink-0 text-musgo" aria-hidden="true">
                <path d={t.dibujo} />
              </svg>
              <span>
                <span className="block text-sm font-semibold">{t.nombre}</span>
                <span className="block text-xs text-texto-suave">{t.ayuda}</span>
              </span>
            </label>
          ))}
        </div>
        {tipo && (
          <button type="button" onClick={() => setTipo("")} className="mt-2 text-sm text-texto-suave underline">
            No sé / usar la bolsa genérica
          </button>
        )}
      </fieldset>

      <div>
        <p className="text-sm font-semibold">2. Medidas de la bolsa llena (en centímetros)</p>
        <p className="mt-0.5 text-xs text-texto-suave">Mide con una regla la bolsa llena, parada sobre la mesa. Fondo = de adelante hacia atrás, en la parte más gruesa.</p>
        <div className="mt-2 grid grid-cols-3 gap-3">
          <Campo etiqueta="Ancho">
            <Entrada name="bolsa_ancho" defaultValue={b.ancho ?? ""} inputMode="decimal" placeholder="15" />
          </Campo>
          <Campo etiqueta="Alto">
            <Entrada name="bolsa_alto" defaultValue={b.alto ?? ""} inputMode="decimal" placeholder="24" />
          </Campo>
          <Campo etiqueta="Fondo">
            <Entrada name="bolsa_fondo" defaultValue={b.fondo ?? ""} inputMode="decimal" placeholder="8" />
          </Campo>
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold">3. Fotos de cada lado</p>
        <p className="mt-0.5 text-xs text-texto-suave">
          Cada foto bien de frente a ese lado, con buena luz y recortada justo al borde de la bolsa (sin fondo
          alrededor: lo que quede en la foto se ve pegado en la bolsa).
        </p>
        <div className="mt-3 grid gap-5 sm:grid-cols-2">
          <FotoBolsa3D etiqueta="Frente" campo="foto_frente" actual={cafe.fotoFrenteUrl} />
          <FotoBolsa3D etiqueta="Atrás" campo="foto_atras" actual={cafe.fotoAtrasUrl} />
          <FotoBolsa3D etiqueta="Costado izquierdo" campo="foto_izquierda" actual={b.fotoIzquierdaUrl} forma="aspect-[1/3] w-10 mx-5" />
          <FotoBolsa3D etiqueta="Costado derecho" ayuda="Si es igual al izquierdo, déjalo vacío." campo="foto_derecha" actual={b.fotoDerechaUrl} forma="aspect-[1/3] w-10 mx-5" />
          <FotoBolsa3D etiqueta="Base (abajo)" ayuda="Solo se ve al girar la bolsa en la mano." campo="foto_base" actual={b.fotoBaseUrl} forma="aspect-[2/1] w-20" />
        </div>
      </div>

      <Escaneo3D actual={b.modeloUrl} giro={b.modeloGiro ?? 0} />
    </Seccion>
  );
}

// Una foto de la bolsa (frente, atrás, costado o base), con vista previa y opción de quitarla.
function FotoBolsa3D({ etiqueta, ayuda, campo, actual, forma = "aspect-[5/8] w-20" }) {
  const [vista, setVista] = useState(actual);
  const [quitar, setQuitar] = useState(false);
  return (
    <div className="flex items-start gap-4">
      <div className={`grid ${forma} shrink-0 place-items-center overflow-hidden rounded-lg bg-superficie ring-1 ring-borde`}>
        {vista && !quitar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={vista} alt={`Vista previa: ${etiqueta.toLowerCase()}`} className="size-full object-cover" />
        ) : (
          <span className="px-1 text-center text-xs text-texto-suave">Sin foto</span>
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <Campo etiqueta={etiqueta} ayuda={ayuda ?? "JPG, PNG o WEBP, hasta 5 MB."}>
          <input
            type="file"
            name={campo}
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const archivo = e.target.files?.[0];
              if (archivo) {
                setVista(URL.createObjectURL(archivo));
                setQuitar(false);
              }
            }}
            className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-texto file:px-4 file:py-2 file:font-semibold file:text-fondo"
          />
        </Campo>
        {actual && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name={`quitar_${campo}`} checked={quitar} onChange={(e) => setQuitar(e.target.checked)} className="size-4 accent-texto" />
            Quitar esta foto
          </label>
        )}
      </div>
    </div>
  );
}

const MAX_MB = 25;

// Escaneo 3D opcional (.glb). Se sube apenas se elige, directo al depósito "modelos";
// el formulario solo guarda su dirección. Si hay escaneo, se usa en lugar del molde.
function Escaneo3D({ actual, giro }) {
  const [url, setUrl] = useState(actual ?? "");
  const [estado, setEstado] = useState(null); // null | "subiendo" | { error } | { pesado }

  async function elegir(e) {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    if (!/\.glb$/i.test(archivo.name)) return setEstado({ error: "El escaneo debe ser un archivo .glb (en Polycam: Exportar → GLB)." });
    if (archivo.size > MAX_MB * 1024 * 1024) return setEstado({ error: `El archivo pesa más de ${MAX_MB} MB. Expórtalo en calidad media o baja.` });
    setEstado("subiendo");
    const supabase = clienteNavegador();
    const ruta = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.glb`;
    const { error } = await supabase.storage.from("modelos").upload(ruta, archivo, { contentType: "model/gltf-binary" });
    if (error) return setEstado({ error: "No se pudo subir el escaneo. Revisa que ya se haya corrido el SQL de la bolsa 3D en Supabase e intenta de nuevo." });
    setUrl(supabase.storage.from("modelos").getPublicUrl(ruta).data.publicUrl);
    setEstado(archivo.size > 8 * 1024 * 1024 ? { pesado: true } : null);
  }

  return (
    <div className="rounded-xl bg-fondo p-4 ring-1 ring-borde">
      <p className="text-sm font-semibold">4. Escaneo 3D (opcional, para bolsas especiales)</p>
      <p className="mt-0.5 text-xs text-texto-suave">
        Escanea la bolsa con el celular (apps Polycam o KIRI Engine: das una vuelta alrededor sacando fotos) y
        exporta en GLB. Si subes un escaneo, la tienda 3D lo usa en vez del molde, con el alto de arriba. Las bolsas
        muy brillantes o metalizadas salen mejor con el molde y las fotos.
      </p>
      <input type="hidden" name="modelo_3d_url" value={url} />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="cursor-pointer rounded-full bg-texto px-4 py-2 text-sm font-semibold text-fondo hover:bg-salvia">
          {url ? "Cambiar escaneo" : "Subir escaneo .glb"}
          <input type="file" accept=".glb,model/gltf-binary" onChange={elegir} className="sr-only" disabled={estado === "subiendo"} />
        </label>
        {estado === "subiendo" && <span className="text-sm text-texto-suave">Subiendo…</span>}
        {url && estado !== "subiendo" && (
          <>
            <span className="text-sm text-musgo">Escaneo listo ✓</span>
            <button type="button" onClick={() => setUrl("")} className="text-sm text-texto-suave underline">
              Quitar escaneo
            </button>
          </>
        )}
      </div>
      {estado?.error && <p className="mt-2 text-sm text-acento">{estado.error}</p>}
      {estado?.pesado && <p className="mt-2 text-sm text-texto-suave">Pesa bastante: la tienda 3D tardará un poco más en mostrar esta bolsa.</p>}
      {url && (
        <div className="mt-3">
          <Campo etiqueta="Girar el escaneo" ayuda="Si en la tienda la bolsa aparece de costado o de espaldas, gírala aquí.">
            <select name="modelo_3d_giro" defaultValue={giro} className={`${estiloEntrada} w-full sm:w-60`}>
              <option value={0}>Sin girar</option>
              <option value={90}>Un cuarto de vuelta</option>
              <option value={180}>Media vuelta (de espaldas)</option>
              <option value={270}>Tres cuartos de vuelta</option>
            </select>
          </Campo>
        </div>
      )}
      <p className="mt-2 text-xs text-texto-suave">Los cambios se guardan al presionar “Guardar cambios”.</p>
    </div>
  );
}
