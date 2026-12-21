// Detalles de identidad boliviana, usados con medida sobre una base minimalista.
// El motivo es la cordillera de los Andes, el mismo de la montaña de la portada.

// Cordillera: tres capas de montañas que bajan hasta el pie de página.
// En pantallas angostas se recorta a los lados en vez de aplastarse.
// La de atrás tiene nieve en la cumbre más alta, como el Illimani o el Tunari.
export function Cordillera({ className = "" }) {
  return (
    <svg
      viewBox="0 0 1440 200"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      className={`block h-24 w-full sm:h-36 lg:h-44 ${className}`}
    >
      {/* Atrás: picos altos y claros */}
      <path
        className="fill-oliva"
        d="M0 200 L0 120 L110 80 L190 108 L300 46 L370 84 L450 66 L560 14 L650 72 L730 56 L820 92 L930 30 L1010 74 L1090 58 L1170 96 L1270 22 L1350 70 L1440 50 L1440 200 Z"
      />
      {/* Nieve en las cumbres más altas */}
      <path className="fill-fondo" d="M560 14 L594 36 L578 32 L566 42 L552 33 L538 38 Z" />
      <path className="fill-fondo" d="M1270 22 L1302 42 L1287 39 L1275 48 L1262 40 L1248 44 Z" />
      <path className="fill-fondo" d="M930 30 L956 47 L944 45 L933 52 L922 46 L912 48 Z" />
      <path className="fill-fondo" d="M300 46 L322 60 L312 58 L302 64 L292 59 L284 61 Z" />
      {/* Medio */}
      <path
        className="fill-salvia"
        d="M0 200 L0 146 L130 104 L230 134 L360 92 L470 130 L600 96 L700 132 L810 102 L910 140 L1040 98 L1150 134 L1250 106 L1350 138 L1440 112 L1440 200 Z"
      />
      {/* Adelante: se funde con el pie de página */}
      <path
        className="fill-texto"
        d="M0 200 L0 170 L170 142 L320 166 L480 140 L640 170 L800 146 L960 172 L1120 144 L1280 168 L1440 150 L1440 200 Z"
      />
    </svg>
  );
}

// Cumbre: la marca pequeña. Desde 2026-12-21 es el dibujo del logo de Kantu (filtro de café,
// gota y taza), en lugar de los dos picos con nieve. Toma el color del texto; las estrías del
// filtro van del color del fondo.
export function Cumbre({ className = "size-6" }) {
  return (
    <svg viewBox="0 0 100 124" aria-hidden="true" className={`shrink-0 ${className}`}>
      <ellipse cx="50" cy="14" rx="41" ry="9" fill="none" stroke="currentColor" strokeWidth="5.5"/><path d="M11.5 17 C24 25 76 25 88.5 17 L60 60 C56 65 44 65 40 60 Z" fill="currentColor"/><path d="M31 28 C35 38 39 47 44 56 M50 30 C50 40 50 48 50 58 M69 28 C65 38 61 47 56 56" fill="none" className="stroke-fondo" strokeWidth="3.6" strokeLinecap="round"/><path d="M50 68 C46 74 42.5 78.5 42.5 82.5 A7.5 7.5 0 0 0 57.5 82.5 C57.5 78.5 54 74 50 68 Z" fill="currentColor"/><path d="M14 96 H80 C79 112 67 122 47 122 C27 122 15 112 14 96 Z" fill="currentColor"/><path d="M79 100 C92 99 94 112 77 113" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round"/>
    </svg>
  );
}
