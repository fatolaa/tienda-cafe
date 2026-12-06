// PROPUESTA 2 · Altura: minimalista. El protagonista es un perfil de montaña
// donde cada café aparece a la altura en la que creció. El catálogo se lee como una carta.
import Link from "next/link";
import { Archivo } from "next/font/google";
import { obtenerAjustes, obtenerCafes } from "@/lib/datos";
import { precioDesde } from "@/lib/cafes";
import { formatoBs } from "@/lib/formato";
import { metros, region } from "../utiles";

const letra = Archivo({ subsets: ["latin"], axes: ["wdth"] });

const MIN = 1200;
const MAX = 2100;

function PerfilAltura({ cafes }) {
  const ancho = 1000;
  const alto = 360;
  const y = (m) => alto - ((m - MIN) / (MAX - MIN)) * alto;
  const ordenados = [...cafes].filter((c) => metros(c)).sort((a, b) => metros(a) - metros(b));
  const puntos = ordenados.map((c, i) => ({ c, x: 70 + (i * (ancho - 140)) / Math.max(1, ordenados.length - 1), y: y(metros(c)) }));
  // Montaña: sube por los cafés con un poco de relieve entre medio.
  const cresta = puntos.map((p, i) => `${p.x},${p.y + 18} ${p.x + 40},${p.y + 40 + (i % 2) * 25}`).join(" ");
  const montana = `0,${alto} 0,${y(1300)} ${cresta} ${ancho},${y(1750)} ${ancho},${alto}`;

  return (
    <svg viewBox={`0 0 ${ancho} ${alto + 30}`} className="w-full" role="img" aria-label="Cafés según la altura donde crecieron">
      {[1400, 1600, 1800, 2000].map((m) => (
        <g key={m}>
          <line x1="0" x2={ancho} y1={y(m)} y2={y(m)} className="stroke-borde" strokeDasharray="2 6" />
          <text x="0" y={y(m) - 6} className="fill-texto-suave text-[13px]">{m.toLocaleString("es-BO")} m</text>
        </g>
      ))}
      <polygon points={montana} className="fill-superficie stroke-texto" strokeWidth="1.5" strokeLinejoin="round" />
      {puntos.map(({ c, x, y: py }) => (
        <g key={c.slug}>
          <line x1={x} x2={x} y1={py} y2={py - 34} className="stroke-texto" />
          <circle cx={x} cy={py} r="7" className="fill-acento stroke-texto" strokeWidth="2" />
          <text x={x} y={py - 42} textAnchor="middle" className="fill-texto text-[14px] font-semibold">{region(c)}</text>
        </g>
      ))}
    </svg>
  );
}

export default async function PropuestaAltura() {
  const [cafes, tienda] = await Promise.all([obtenerCafes(), obtenerAjustes()]);
  const carta = [...cafes].sort((a, b) => (metros(b) ?? 0) - (metros(a) ?? 0));

  return (
    <div className={`${letra.className} bg-fondo text-texto`}>
      <header className="mx-auto flex max-w-6xl items-baseline justify-between px-5 py-6">
        <span className="text-xl font-semibold" style={{ fontStretch: "125%" }}>{tienda.nombre}</span>
        <nav className="hidden gap-8 text-[15px] sm:flex">
          <span>Cafés</span>
          <span>Marcas</span>
          <span>Preguntas</span>
          <span>Carrito</span>
        </nav>
      </header>

      <section className="mx-auto max-w-6xl px-5 pt-10">
        <h1 className="max-w-3xl text-5xl font-medium leading-[1.02] tracking-tight sm:text-7xl" style={{ fontStretch: "112%" }}>
          Cada café, a la altura donde creció.
        </h1>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-texto-suave">
          Entre 1.400 y 1.900 metros, en los Yungas, Caranavi y Samaipata. Cuanto más alto, más lento madura el grano y más
          dulce es la taza.
        </p>
        <div className="mt-12">
          <PerfilAltura cafes={cafes} />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="flex items-baseline justify-between border-b-2 border-texto pb-3">
          <h2 className="text-3xl font-medium" style={{ fontStretch: "112%" }}>La carta</h2>
          <span className="text-[15px] text-texto-suave">{cafes.length} cafés, del más alto al más bajo</span>
        </div>
        <ul>
          {carta.map((c) => (
            <li key={c.slug} className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-b border-borde py-5 sm:grid-cols-[5rem_1.4fr_1fr_6rem_6rem]">
              <span className="order-3 text-[15px] tabular-nums text-texto-suave sm:order-none">
                {metros(c)?.toLocaleString("es-BO")} m
              </span>
              <span>
                <span className="block text-xl font-semibold">{c.nombre}</span>
                <span className="text-[15px] text-texto-suave">{c.marca}</span>
              </span>
              <span className="order-4 text-[15px] text-texto-suave sm:order-none">{c.notas.join(", ")}</span>
              <span className="hidden text-[15px] sm:block">Tueste {c.tueste.toLowerCase()}</span>
              <span className="text-right text-lg font-semibold tabular-nums">{formatoBs(precioDesde(c))}</span>
            </li>
          ))}
        </ul>
        <Link href="/cafes" className="mt-8 inline-flex rounded-full bg-texto px-7 py-3.5 font-medium text-fondo hover:bg-salvia">
          Filtrar y comprar
        </Link>
      </section>

      <section className="border-y border-borde">
        <div className="mx-auto grid max-w-6xl gap-px bg-borde sm:grid-cols-3">
          {[
            ["Elige", "Un café de la carta o filtra por marca, región y tueste."],
            ["Ajusta", "Tamaño y molienda. Lo molemos al preparar tu pedido."],
            ["Pide", `Por WhatsApp. Entregamos en ${tienda.ciudad} en ${tienda.envio.plazo}.`],
          ].map(([t, d]) => (
            <div key={t} className="bg-fondo px-5 py-10">
              <h3 className="text-2xl font-medium" style={{ fontStretch: "112%" }}>{t}</h3>
              <p className="mt-2 text-texto-suave">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-5 py-10 text-[15px] text-texto-suave">
        <span>{tienda.nombre}, {tienda.ciudad}</span>
        <span>{tienda.envio.horario}</span>
      </footer>
    </div>
  );
}
