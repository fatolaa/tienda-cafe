"use client";

// Formulario para agregar o editar un café. Todo en lenguaje sencillo, con ayudas.
import { useState } from "react";
import Link from "next/link";
import { guardarCafe } from "@/app/admin/acciones";
import { Aviso, Campo, Entrada, Interruptor, Seccion, estiloEntrada } from "@/components/admin/Campos";
import BotonGuardar from "@/components/admin/BotonGuardar";
import { useFormulario } from "@/components/admin/useFormulario";
import BolsaCafe from "@/components/BolsaCafe";
import { tuestes } from "@/lib/cafes";

const vacio = {
  nombre: "",
  marca: "",
  descripcion: "",
  origen: "",
  tueste: "Medio",
  notas: [],
  altura: "",
  proceso: "",
  variedad: "",
  puntaje: null,
  tamanos: [{ peso: "250 g", precio: "" }],
  descuento: 0,
  fotoUrl: null,
  fotoFrenteUrl: null,
  fotoAtrasUrl: null,
  color: "#6F4E37",
  destacado: false,
  agotado: false,
  publicado: true,
};

export default function FormularioCafe({ cafe = vacio, marcas = [] }) {
  const { estado, ocupado, alEnviar } = useFormulario(guardarCafe);
  const [tamanos, setTamanos] = useState(cafe.tamanos.length ? cafe.tamanos : vacio.tamanos);
  const [vistaFoto, setVistaFoto] = useState(cafe.fotoUrl);
  const [quitarFoto, setQuitarFoto] = useState(false);
  const [color, setColor] = useState(cafe.color);
  const nuevo = !cafe.id;

  function elegirFoto(e) {
    const archivo = e.target.files?.[0];
    if (archivo) {
      setVistaFoto(URL.createObjectURL(archivo));
      setQuitarFoto(false);
    }
  }

  return (
    <form onSubmit={alEnviar} className="space-y-6">
      {cafe.id && <input type="hidden" name="id" value={cafe.id} />}
      {estado?.error && <Aviso>{estado.error}</Aviso>}

      <Seccion titulo="Lo principal">
        <Campo etiqueta="Nombre del café" ayuda="Como aparecerá en la tienda. Ej.: Caranavi Tueste Medio">
          <Entrada name="nombre" defaultValue={cafe.nombre} required maxLength={80} />
        </Campo>
        <Campo etiqueta="Marca" ayuda="Escribe una nueva o elige una que ya existe.">
          <Entrada name="marca" defaultValue={cafe.marca} required list="marcas" maxLength={60} />
          <datalist id="marcas">
            {marcas.map((m) => <option key={m} value={m} />)}
          </datalist>
        </Campo>
        <Campo etiqueta="Descripción" ayuda="Dos o tres frases: cómo sabe y para qué cafetera va bien.">
          <textarea name="descripcion" defaultValue={cafe.descripcion} rows={3} className={`${estiloEntrada} w-full`} />
        </Campo>
      </Seccion>

      <Seccion titulo="Tamaños y precios">
        <p className="text-sm text-texto-suave">Cada tamaño con su precio en bolivianos. El cliente elige uno en la ficha.</p>
        <div className="space-y-2">
          {tamanos.map((t, i) => (
            <div key={i} className="flex items-center gap-2">
              <Entrada name="tamano_peso" defaultValue={t.peso} placeholder="250 g" aria-label="Peso" className="min-w-0 flex-1" />
              <span className="text-sm text-texto-suave">Bs</span>
              <Entrada name="tamano_precio" defaultValue={t.precio} placeholder="45" inputMode="decimal" aria-label="Precio en Bs" className="w-28" />
              <button
                type="button"
                onClick={() => setTamanos(tamanos.filter((_, j) => j !== i))}
                disabled={tamanos.length === 1}
                className="rounded-full px-3 py-2 text-sm text-texto-suave hover:text-musgo disabled:invisible"
                aria-label="Quitar este tamaño"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setTamanos([...tamanos, { peso: "", precio: "" }])}
          className="text-sm font-semibold text-acento-fuerte hover:underline"
        >
          + Agregar otro tamaño
        </button>
        <Campo etiqueta="Descuento (%)" ayuda="0 = sin oferta. Si pones 10, todos los tamaños bajan 10% y aparece la etiqueta “Oferta”.">
          <Entrada name="descuento" type="number" min={0} max={90} defaultValue={cafe.descuento} className="w-28" />
        </Campo>
      </Seccion>

      <Seccion titulo="Foto">
        <div className="flex flex-wrap items-start gap-5">
          <div className="w-32 shrink-0 overflow-hidden rounded-xl ring-1 ring-borde">
            {vistaFoto && !quitarFoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={vistaFoto} alt="Vista previa" className="aspect-[5/6] w-full bg-salvia object-cover" />
            ) : (
              <BolsaCafe cafe={{ nombre: "", marca: "", tueste: "Medio", color }} className="aspect-[5/6] w-full" />
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-3">
            <Campo etiqueta={vistaFoto ? "Cambiar foto" : "Subir foto"} ayuda="JPG, PNG o WEBP, hasta 5 MB. Mejor si es vertical y con fondo limpio.">
              <input type="file" name="foto" accept="image/jpeg,image/png,image/webp" onChange={elegirFoto} className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-texto file:px-4 file:py-2 file:font-semibold file:text-fondo" />
            </Campo>
            {cafe.fotoUrl && (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="quitar_foto" checked={quitarFoto} onChange={(e) => setQuitarFoto(e.target.checked)} className="size-4 accent-texto" />
                Quitar la foto y usar el dibujo
              </label>
            )}
            <Campo etiqueta="Color del dibujo" ayuda="Se usa solo cuando no hay foto.">
              <input type="color" name="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 w-20 cursor-pointer rounded-lg border border-borde bg-fondo" />
            </Campo>
          </div>
        </div>
      </Seccion>

      <Seccion titulo="Bolsa en la tienda 3D">
        <p className="text-sm text-texto-suave">
          Fotos de la bolsa bien de frente y recta, con buena luz, recortadas justo al borde de la bolsa (sin fondo
          alrededor: lo que quede en la foto se ve pegado en la bolsa). Si no subes nada, la bolsa 3D usa la etiqueta
          dibujada.
        </p>
        <div className="grid gap-5 sm:grid-cols-2">
          <FotoBolsa3D etiqueta="Frente de la bolsa" campo="foto_frente" actual={cafe.fotoFrenteUrl} />
          <FotoBolsa3D etiqueta="Atrás de la bolsa" campo="foto_atras" actual={cafe.fotoAtrasUrl} />
        </div>
      </Seccion>

      <Seccion titulo="Características">
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Origen" ayuda="Lugar, departamento. Ej.: Caranavi, La Paz">
            <Entrada name="origen" defaultValue={cafe.origen} />
          </Campo>
          <Campo etiqueta="Tueste">
            <select name="tueste" defaultValue={cafe.tueste} className={`${estiloEntrada} w-full`}>
              {tuestes.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Campo>
          <Campo etiqueta="Notas de sabor" ayuda="Separadas por comas. Ej.: Chocolate, Caramelo, Nuez">
            <Entrada name="notas" defaultValue={cafe.notas.join(", ")} />
          </Campo>
          <Campo etiqueta="Altura" ayuda="Ej.: 1.600 m">
            <Entrada name="altura" defaultValue={cafe.altura} />
          </Campo>
          <Campo etiqueta="Proceso" ayuda="Ej.: Lavado, Natural, Honey">
            <Entrada name="proceso" defaultValue={cafe.proceso} />
          </Campo>
          <Campo etiqueta="Variedad" ayuda="Ej.: Typica, Caturra, Geisha">
            <Entrada name="variedad" defaultValue={cafe.variedad} />
          </Campo>
          <Campo etiqueta="Puntaje de taza" ayuda="De 0 a 100. Déjalo vacío si no lo sabes.">
            <Entrada name="puntaje" type="number" min={0} max={100} defaultValue={cafe.puntaje ?? ""} className="w-28" />
          </Campo>
        </div>
      </Seccion>

      <Seccion titulo="En la tienda">
        <div className="grid gap-3 sm:grid-cols-3">
          <Interruptor nombre="publicado" etiqueta="Visible" ayuda="Si lo apagas, nadie lo ve, pero no se borra." marcado={cafe.publicado} />
          <Interruptor nombre="destacado" etiqueta="Destacado" ayuda="Aparece en la portada." marcado={cafe.destacado} />
          <Interruptor nombre="agotado" etiqueta="Agotado" ayuda="Se ve, pero no se puede comprar." marcado={cafe.agotado} />
        </div>
      </Seccion>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-3 border-t border-borde bg-superficie/95 px-4 py-4 backdrop-blur">
        <BotonGuardar ocupado={ocupado}>{nuevo ? "Agregar café" : "Guardar cambios"}</BotonGuardar>
        <Link href="/admin" className="rounded-full px-5 py-3 font-semibold text-texto-suave hover:text-texto">
          Cancelar
        </Link>
      </div>
    </form>
  );
}

// Una foto de la bolsa para la tienda 3D (frente o atrás), con vista previa y opción de quitarla.
function FotoBolsa3D({ etiqueta, campo, actual }) {
  const [vista, setVista] = useState(actual);
  const [quitar, setQuitar] = useState(false);
  return (
    <div className="flex items-start gap-4">
      <div className="grid aspect-[5/8] w-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-superficie ring-1 ring-borde">
        {vista && !quitar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={vista} alt={`Vista previa: ${etiqueta.toLowerCase()}`} className="size-full object-cover" />
        ) : (
          <span className="px-1 text-center text-xs text-texto-suave">Etiqueta dibujada</span>
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <Campo etiqueta={etiqueta} ayuda="JPG, PNG o WEBP, hasta 5 MB.">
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
