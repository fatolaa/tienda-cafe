// Perfil de montaña: cada café aparece a la altura en la que creció y lleva a su ficha.
// Es la pieza que recuerda a los Andes en la portada.
import { formatoBs } from "@/lib/formato";
import { metros, precioDesde, region } from "@/lib/cafes";

const ANCHO = 1000;
const ALTO = 340;

export default function PerfilAltura({ cafes }) {
  const conAltura = cafes.filter((c) => metros(c)).sort((a, b) => metros(a) - metros(b));
  if (conAltura.length < 2) return null;

  // La escala se adapta a los cafés que haya, con un margen arriba y abajo.
  const min = Math.floor((metros(conAltura[0]) - 250) / 100) * 100;
  const max = Math.ceil((metros(conAltura.at(-1)) + 150) / 100) * 100;
  const y = (m) => ALTO - ((m - min) / (max - min)) * ALTO;
  const paso = (ANCHO - 190) / (conAltura.length - 1);
  const puntos = conAltura.map((c, i) => ({ c, x: 130 + i * paso, y: y(metros(c)) }));

  // La cresta pasa un poco por debajo de cada café, con valles entre uno y otro.
  const cresta = puntos
    .map((p, i) => `${p.x},${p.y + 20} ${p.x + paso / 2},${p.y + 48 + (i % 2) * 22}`)
    .join(" ");
  const montana = `0,${ALTO} 0,${puntos[0].y + 60} ${cresta} ${ANCHO},${puntos.at(-1).y + 60} ${ANCHO},${ALTO}`;

  const lineas = [];
  for (let m = Math.ceil((min + 200) / 200) * 200; m < max; m += 200) lineas.push(m);

  return (
    <svg viewBox={`0 -60 ${ANCHO} ${ALTO + 60}`} className="w-full" role="img" aria-labelledby="perfil-titulo">
      <title id="perfil-titulo">Nuestros cafés según la altura donde crecieron</title>
      {lineas.map((m) => (
        <g key={m}>
          <line x1="0" x2={ANCHO} y1={y(m)} y2={y(m)} className="stroke-borde" strokeDasharray="2 6" />
          <text x="0" y={y(m) - 6} className="fill-texto-suave text-[13px]">{m.toLocaleString("es-BO")} m</text>
        </g>
      ))}
      <polygon points={montana} className="fill-superficie stroke-texto" strokeWidth="1.5" strokeLinejoin="round" />
      {puntos.map(({ c, x, y: py }) => (
        <a key={c.slug} href={`/cafes/${c.slug}`} className="group outline-none">
          <title>{`${c.nombre}, de ${c.marca}. Desde ${formatoBs(precioDesde(c))}`}</title>
          <line x1={x} x2={x} y1={py} y2={py - 30} className="stroke-texto" />
          <rect
            x={x - 7}
            y={py - 7}
            width="14"
            height="14"
            transform={`rotate(45 ${x} ${py})`}
            className="fill-acento stroke-texto transition-colors group-hover:fill-vino group-focus-visible:fill-vino"
            strokeWidth="2"
          />
          <text x={x} y={py - 54} textAnchor="middle" className="fill-texto text-[15px] font-semibold group-hover:underline">
            {region(c)}
          </text>
          <text x={x} y={py - 36} textAnchor="middle" className="fill-texto-suave text-[13px]">
            {metros(c).toLocaleString("es-BO")} m
          </text>
        </a>
      ))}
    </svg>
  );
}
