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

// Cumbre: la marca pequeña, dos picos con nieve. Toma el color del texto.
export function Cumbre({ className = "size-6" }) {
  return (
    <svg viewBox="0 0 28 20" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M0 20 L10 4 L15 11 L19 6 L28 20 Z" fill="currentColor" />
      <path d="M10 4 L13.4 9.4 L11.6 8.6 L10 10 L8.4 8.4 L6.9 9 Z" className="fill-fondo" />
    </svg>
  );
}
