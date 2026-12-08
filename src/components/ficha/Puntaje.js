// Puntaje de taza (catación SCA) explicado con una escala sencilla de 80 a 100.
const niveles = [
  { desde: 80, hasta: 85, nombre: "Muy bueno" },
  { desde: 85, hasta: 90, nombre: "Excelente" },
  { desde: 90, hasta: 100, nombre: "Excepcional" },
];

export default function Puntaje({ puntaje }) {
  const nivel = niveles.find((n) => puntaje >= n.desde && puntaje < n.hasta) ?? (puntaje >= 100 ? niveles[2] : null);
  const posicion = Math.max(0, Math.min(100, ((puntaje - 80) / 20) * 100));

  return (
    <div>
      <div className="flex items-end gap-4">
        <p className="font-titulo text-6xl leading-none tabular-nums">
          {puntaje}
          <span className="ml-1 text-xl text-texto-suave">/100</span>
        </p>
        <p className="pb-1 font-medium">{nivel ? nivel.nombre : "Café de consumo diario"}</p>
      </div>

      {/* Escala: cada tramo es un nivel; el tramo del café va resaltado */}
      <div className="relative mt-8">
        <div className="flex gap-1">
          {niveles.map((n) => (
            <div key={n.nombre} className="flex-1" style={{ flexGrow: n.hasta - n.desde }}>
              <div className={`h-2 ${n === nivel ? "bg-texto" : "bg-borde"}`} />
              <p className={`mt-2 text-sm ${n === nivel ? "font-medium text-texto" : "text-texto-suave"}`}>{n.nombre}</p>
              <p className="text-xs text-texto-suave tabular-nums">{n.desde}{n.hasta === 100 ? "+" : `–${n.hasta - 1}`}</p>
            </div>
          ))}
        </div>
        <span
          className="absolute -top-2.5 h-0 w-0 -translate-x-1/2 border-x-[7px] border-t-[8px] border-x-transparent border-t-musgo"
          style={{ left: `${posicion}%` }}
          aria-hidden="true"
        />
      </div>

      <p className="mt-6 text-[15px] leading-relaxed text-texto-suave">
        Catadores certificados califican el aroma, el sabor, la acidez, el cuerpo y el dulzor de cada café.
        Desde 80 puntos un café se considera de especialidad.
      </p>
    </div>
  );
}
