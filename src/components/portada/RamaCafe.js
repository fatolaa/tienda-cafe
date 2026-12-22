// Rama de cafeto con cerezas maduras: adorno de la bienvenida de la portada, encima de los
// granos. Las cerezas llevan el rojo de los botones (`acento`) y las hojas el café del logo,
// para que todo salga de la misma paleta. Dibujo propio en SVG (liviano y nítido).

// Tallo: arco suave que cae un poco hacia la derecha, como una rama cargada de fruta
const P0 = [14, 152];
const P1 = [170, 90];
const P2 = [380, 124];
const P3 = [592, 210];

function punto(t) {
  const u = 1 - t;
  return [0, 1].map(
    (i) => u * u * u * P0[i] + 3 * u * u * t * P1[i] + 3 * u * t * t * P2[i] + t * t * t * P3[i],
  );
}

// Hoja que nace en (0,0) y apunta a la derecha, de largo L; "c" curva la punta hacia un lado
function hoja(L, c) {
  const w = L * 0.3;
  return `M0 0 C${L * 0.2} ${-w} ${L * 0.66} ${-w + c * 0.7} ${L} ${c} C${L * 0.66} ${w + c * 0.7} ${L * 0.2} ${w} 0 0Z`;
}

// Nudos: en cada uno nace un par de hojas (ángulo, largo, curva) y un racimo de cerezas
// pegado al tallo (dx, dy, tamaño, tono: 0 rojo, 1 más oscuro, 2 más claro)
const nudos = [
  {
    t: 0.16,
    hojas: [[-118, 92, 10], [62, 124, -14]],
    cerezas: [[-17, 14, 21, 0], [12, 20, 22, 1], [-3, 42, 21, 0], [26, 42, 18, 2]],
  },
  {
    t: 0.4,
    hojas: [[-70, 104, -12], [104, 138, 16]],
    cerezas: [[-29, 17, 21, 1], [0, 14, 24, 0], [29, 22, 21, 0], [-14, 45, 22, 0], [17, 48, 21, 2], [46, 48, 18, 1]],
  },
  {
    t: 0.64,
    hojas: [[-58, 96, 10], [118, 128, -12]],
    cerezas: [[-20, 20, 21, 0], [9, 17, 22, 2], [35, 28, 20, 1], [-3, 45, 21, 0], [26, 53, 20, 0]],
  },
  {
    t: 0.86,
    hojas: [[-40, 80, -8], [86, 100, 12]],
    cerezas: [[-9, 17, 20, 0], [17, 25, 18, 1], [3, 42, 18, 2]],
  },
];

const tonos = [0, 0.24, -0.1];

function Cereza({ x, y, r, tono }) {
  const sombra = tonos[tono];
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={r} ry={r * 1.1} className="fill-acento" />
      {sombra > 0 && <ellipse rx={r} ry={r * 1.1} className="fill-texto" opacity={sombra} />}
      {sombra < 0 && <ellipse rx={r} ry={r * 1.1} className="fill-fondo" opacity={-sombra} />}
      <ellipse cx={r * 0.25} cy={r * 0.3} rx={r * 0.78} ry={r * 0.82} className="fill-texto" opacity="0.14" />
      <ellipse cx={-r * 0.36} cy={-r * 0.4} rx={r * 0.24} ry={r * 0.36} className="fill-fondo" opacity="0.55" transform={`rotate(28 ${-r * 0.36} ${-r * 0.4})`} />
      <circle cy={r * 1.0} r={r * 0.16} className="fill-texto" opacity="0.6" />
    </g>
  );
}

export default function RamaCafe({ className = "" }) {
  const camino = `M${P0} C${P1} ${P2} ${P3}`;
  return (
    <svg viewBox="0 0 600 300" className={className} aria-hidden="true">
      {/* hojas detrás del tallo */}
      {nudos.map(({ t, hojas }) => {
        const [x, y] = punto(t);
        return hojas.map(([giro, largo, c], i) => (
          <g key={`${t}-${i}`} transform={`translate(${x} ${y}) rotate(${giro})`}>
            <path d={hoja(largo, c)} className={i ? "fill-salvia" : "fill-texto"} />
            <path
              d={`M6 0 Q${largo * 0.5} ${c * 0.55} ${largo * 0.9} ${c * 0.92}`}
              fill="none"
              strokeWidth="1.6"
              strokeLinecap="round"
              className="stroke-oliva"
              opacity="0.75"
            />
          </g>
        ));
      })}
      <path d={camino} fill="none" strokeWidth="5.5" strokeLinecap="round" className="stroke-texto" />
      {nudos.map(({ t, cerezas }) => {
        const [x, y] = punto(t);
        return cerezas.map(([dx, dy, r, tono], i) => (
          <Cereza key={`${t}-c${i}`} x={x + dx} y={y + dy - 4} r={r} tono={tono} />
        ));
      })}
    </svg>
  );
}
