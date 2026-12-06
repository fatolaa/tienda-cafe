// Ilustraciones del recorrido "del cafetal a tu taza" de la portada.
// Dibujos planos con la paleta de la tienda, en un lienzo de 400 x 400.

function Hoja({ x, y, giro, tono = "fill-oliva", largo = 80 }) {
  const m = largo / 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro})`}>
      <path d={`M0 0 C ${m * 0.5} -${m * 0.45}, ${m * 1.5} -${m * 0.45}, ${largo} 0 C ${m * 1.5} ${m * 0.45}, ${m * 0.5} ${m * 0.45}, 0 0 Z`} className={tono} />
      <path d={`M4 0 L${largo - 6} 0`} className="stroke-texto/25" strokeWidth="1.5" />
    </g>
  );
}

function Cereza({ x, y, r = 20, tono = "fill-vino" }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} className={tono} />
      <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.22} className="fill-fondo" opacity="0.35" />
      <circle cx={x + r * 0.2} cy={y + r * 0.25} r={r * 0.12} className="fill-texto" opacity="0.18" />
    </g>
  );
}

export function Grano({ x, y, giro = 0, tam = 1, tono = "fill-tostado", raya = "stroke-tostado-claro" }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${tam})`}>
      <ellipse rx="24" ry="33" className={tono} />
      <path d="M2 -28 C -12 -10, 12 10, -2 28" fill="none" className={raya} strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

// 1. La rama del cafeto con cerezas maduras.
export function Rama() {
  return (
    <g>
      <path d="M30 110 C 130 140, 230 170, 380 310" fill="none" className="stroke-texto" strokeWidth="7" strokeLinecap="round" />
      <Hoja x={70} y={122} giro={-60} largo={90} />
      <Hoja x={110} y={133} giro={35} tono="fill-salvia" largo={95} />
      <Hoja x={250} y={190} giro={-75} largo={100} tono="fill-salvia" />
      <Hoja x={300} y={235} giro={20} largo={90} />
      <Hoja x={340} y={275} giro={-40} largo={70} tono="fill-salvia" />
      <Cereza x={168} y={178} r={21} />
      <Cereza x={200} y={168} r={22} />
      <Cereza x={186} y={205} r={22} />
      <Cereza x={220} y={198} r={20} tono="fill-caramelo" />
      <Cereza x={154} y={213} r={19} />
      <Cereza x={208} y={232} r={19} />
      <Cereza x={238} y={226} r={17} tono="fill-caramelo" />
    </g>
  );
}

// 2. La cereza abierta: adentro, dos granos verdes.
export function CerezaAbierta() {
  return (
    <g>
      <path d="M200 70 C 205 45, 225 30, 250 28" fill="none" className="stroke-texto" strokeWidth="6" strokeLinecap="round" />
      <Hoja x={248} y={28} giro={-20} largo={70} tono="fill-salvia" />
      <circle cx="200" cy="205" r="130" className="fill-vino" />
      <circle cx="160" cy="160" r="22" className="fill-fondo" opacity="0.25" />
      <circle cx="200" cy="210" r="98" className="fill-fondo" />
      <g transform="translate(200 212)">
        <g transform="translate(-34 0)">
          <ellipse rx="34" ry="58" className="fill-oliva" />
          <path d="M22 -52 C 6 -20, 6 20, 22 52" fill="none" className="stroke-salvia/50" strokeWidth="4" strokeLinecap="round" />
        </g>
        <g transform="translate(34 0)">
          <ellipse rx="34" ry="58" className="fill-oliva" />
          <path d="M-22 -52 C -6 -20, -6 20, -22 52" fill="none" className="stroke-salvia/50" strokeWidth="4" strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
}

// 3. Granos tostados.
export function Tostado() {
  const granos = [
    [150, 150, -25, 1.6],
    [252, 140, 30, 1.4],
    [205, 225, 5, 1.9],
    [120, 255, 60, 1.3],
    [290, 240, -40, 1.5],
    [178, 318, 80, 1.2],
    [262, 320, -10, 1.3],
  ];
  return (
    <g>
      {granos.map(([x, y, g, t], i) => (
        <Grano key={i} x={x} y={y} giro={g} tam={t} tono={i % 3 === 1 ? "fill-tostado-claro" : "fill-tostado"} raya={i % 3 === 1 ? "stroke-tostado" : "stroke-tostado-claro"} />
      ))}
    </g>
  );
}

// 4. La taza servida, con vapor.
export function Taza() {
  return (
    <g>
      <g className="stroke-texto-suave" fill="none" strokeWidth="5" strokeLinecap="round">
        <path className="vapor" d="M165 120 C 150 100, 180 85, 165 60" />
        <path className="vapor [animation-delay:1s]" d="M200 112 C 185 92, 215 77, 200 52" />
        <path className="vapor [animation-delay:2s]" d="M235 120 C 220 100, 250 85, 235 60" />
      </g>
      <ellipse cx="200" cy="318" rx="150" ry="30" className="fill-superficie stroke-texto" strokeWidth="4" />
      <path d="M90 160 L310 160 C 305 250, 270 300, 200 302 C 130 300, 95 250, 90 160 Z" className="fill-fondo stroke-texto" strokeWidth="5" strokeLinejoin="round" />
      <path d="M308 185 C 360 180, 365 250, 290 255" fill="none" className="stroke-texto" strokeWidth="12" strokeLinecap="round" />
      <path d="M308 185 C 360 180, 365 250, 290 255" fill="none" className="stroke-fondo" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="200" cy="160" rx="110" ry="22" className="fill-tostado stroke-texto" strokeWidth="5" />
      <ellipse cx="200" cy="160" rx="62" ry="10" className="fill-tostado-claro" />
      <path d="M150 158 C 180 150, 220 168, 250 158" fill="none" className="stroke-caramelo" strokeWidth="3" strokeLinecap="round" />
      <Grano x={58} y={345} giro={-40} tam={0.75} />
      <Grano x={345} y={350} giro={30} tam={0.7} tono="fill-tostado-claro" raya="stroke-tostado" />
    </g>
  );
}
