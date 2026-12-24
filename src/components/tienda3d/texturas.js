// Texturas de la tienda 3D dibujadas en el navegador (canvas), sin descargar imágenes:
// madera, yeso, ladrillo con el mural de montañas, yute, hojas, la pizarra y la etiqueta de cada bolsa.
// Así la tienda carga rápido incluso con datos móviles.
import * as THREE from "three";
import { formatoBs } from "@/lib/formato";
import { precioDesde } from "@/lib/cafes";

// Paleta de la tienda (la misma de globals.css). Aquí van en hex porque el canvas no lee clases de Tailwind.
export const P = {
  fondo: "#fef5ea",
  superficie: "#f8eadb",
  borde: "#ead6c0",
  texto: "#502103",
  textoSuave: "#7a5238",
  acento: "#b02a3c",
  musgo: "#8a4415",
  salvia: "#6b3312",
  oliva: "#d4b08a",
};

const fuente = () =>
  (typeof document !== "undefined" && getComputedStyle(document.body).fontFamily) || "system-ui, sans-serif";

// "escala" dibuja con más pixeles sin cambiar las medidas del dibujo: textos más nítidos de cerca.
function lienzo(ancho, alto, escala = 1) {
  const c = document.createElement("canvas");
  c.width = Math.round(ancho * escala);
  c.height = Math.round(alto * escala);
  const x = c.getContext("2d");
  if (escala !== 1) x.scale(escala, escala);
  return [c, x];
}

function textura(c, { repetir, anisotropia = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropia;
  if (repetir) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repetir);
  }
  return t;
}

// Ruido suave con semilla, para que la madera y la pared se vean iguales en cada visita.
function azar(semilla) {
  let s = semilla;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

// Relieve (normal map) a partir de un lienzo: lo oscuro se hunde (juntas, vetas, poros).
// Así la luz marca las juntas y la veta como en una madera o un yeso de verdad, sin descargar imágenes.
function relieveDe(c, fuerza = 2, repetir) {
  const w = c.width, h = c.height;
  const datos = c.getContext("2d").getImageData(0, 0, w, h).data;
  const alto = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) alto[i] = (datos[i * 4] * 0.3 + datos[i * 4 + 1] * 0.59 + datos[i * 4 + 2] * 0.11) / 255;
  const [n, x] = lienzo(w, h);
  const img = x.createImageData(w, h);
  const a = (px, py) => alto[((py + h) % h) * w + ((px + w) % w)];
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const dx = (a(px + 1, py) - a(px - 1, py)) * fuerza;
      const dy = (a(px, py + 1) - a(px, py - 1)) * fuerza;
      const largo = Math.hypot(dx, dy, 1);
      const i = (py * w + px) * 4;
      img.data[i] = ((-dx / largo) * 0.5 + 0.5) * 255;
      img.data[i + 1] = ((dy / largo) * 0.5 + 0.5) * 255;
      img.data[i + 2] = ((1 / largo) * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  const t = textura(n, { repetir });
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

// Aspereza: lo oscuro (juntas, poros) brilla menos que la superficie lustrada.
function asperezaDe(c, { base = 0.5, variacion = 0.25 } = {}, repetir) {
  const w = c.width, h = c.height;
  const datos = c.getContext("2d").getImageData(0, 0, w, h).data;
  const [r, x] = lienzo(w, h);
  const img = x.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const l = (datos[i * 4] + datos[i * 4 + 1] + datos[i * 4 + 2]) / 765;
    const v = Math.min(1, Math.max(0, base + (0.5 - l) * variacion * 2)) * 255;
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = textura(r, { repetir });
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

// Tablas de madera: veta fina y continua (muchas líneas suaves, no rayas dibujadas),
// tonos que cambian un poco entre tablas, poros y juntas hundidas.
function lienzoMadera({ base, tablas, semilla, T = 512 }) {
  const [c, x] = lienzo(T, T);
  const k1 = T / 1024;
  const r = azar(semilla);
  const alto = T / tablas;
  for (let i = 0; i < tablas; i++) {
    const y0 = i * alto;
    const tono = new THREE.Color(base).offsetHSL((r() - 0.5) * 0.01, (r() - 0.5) * 0.05, (r() - 0.5) * 0.07);
    x.fillStyle = `#${tono.getHexString()}`;
    x.fillRect(0, y0, T, alto);
    // bandas anchas y suaves (anillos de crecimiento vistos de costado)
    const fase = r() * 100;
    for (let v = 0; v < 70; v++) {
      const y = y0 + r() * alto;
      const claro = r() > 0.5;
      x.strokeStyle = claro ? `rgba(255,236,210,${0.025 + r() * 0.04})` : `rgba(45,25,12,${0.03 + r() * 0.07})`;
      x.lineWidth = 1 + r() * (r() > 0.85 ? 7 : 2.5);
      x.beginPath();
      const amp = 0.5 + r() * 2.2;
      const largo = 120 + r() * 260;
      for (let px = -8; px <= T + 8; px += 16) {
        const yy = y + Math.sin((px + fase * 10) / largo) * amp + Math.sin(px / 37 + v) * 0.4;
        px < 0 ? x.moveTo(px, yy) : x.lineTo(px, yy);
      }
      x.stroke();
    }
    // poros: trazos cortitos a lo largo de la veta
    for (let k = 0; k < 900 * k1; k++) {
      x.fillStyle = `rgba(35,18,8,${0.06 + r() * 0.1})`;
      x.fillRect(r() * T, y0 + r() * alto, (2 + r() * 9) * k1, 0.8 + r() * 0.8);
    }
    // nudo ocasional, chico y con aureola
    if (r() > 0.75) {
      const nx = r() * T, ny = y0 + alto * (0.3 + r() * 0.4);
      for (let k = 6; k > 0; k--) {
        x.strokeStyle = `rgba(55,30,14,${0.05 + (6 - k) * 0.025})`;
        x.lineWidth = 1.4;
        x.beginPath();
        x.ellipse(nx, ny, (4 + k * 5) * k1, (2 + k * 1.6) * k1, 0, 0, Math.PI * 2);
        x.stroke();
      }
    }
    // junta entre tablas (hundida) y corte a lo largo
    x.fillStyle = "rgba(20,11,5,0.45)";
    x.fillRect(0, y0, T, 2);
    x.fillStyle = "rgba(255,240,220,0.08)";
    x.fillRect(0, y0 + 3, T, 2);
    x.fillStyle = "rgba(20,11,5,0.4)";
    x.fillRect((((i * 397) % 820) + 80) * k1, y0, 3, alto);
  }
  return c;
}

function girar(c) {
  const [c2, x2] = lienzo(c.height, c.width);
  x2.translate(c.height / 2, c.width / 2);
  x2.rotate(Math.PI / 2);
  x2.drawImage(c, -c.width / 2, -c.height / 2);
  return c2;
}

const cacheMadera = new Map();
// Material de madera completo: color, relieve y brillo. "brillo" 0 = mate, 1 = barnizada.
export function materialMadera({ base = "#8a6243", tablas = 6, semilla = 7, repetir = [1, 1], vertical = false, brillo = 0.5, T = 512 } = {}) {
  const clave = [base, tablas, semilla, repetir, vertical, brillo, T].join("|");
  if (cacheMadera.has(clave)) return cacheMadera.get(clave);
  let c = lienzoMadera({ base, tablas, semilla, T });
  if (vertical) c = girar(c);
  const mat = new THREE.MeshStandardMaterial({
    map: textura(c, { repetir }),
    normalMap: relieveDe(c, 3.2, repetir),
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: asperezaDe(c, { base: 0.62 - brillo * 0.3, variacion: 0.3 }, repetir),
    roughness: 1,
  });
  cacheMadera.set(clave, mat);
  return mat;
}

// Solo el color de la madera (para quien necesite la textura sola).
export function texturaMadera({ base = "#8a6243", tablas = 6, semilla = 7, repetir = [1, 1], vertical = false } = {}) {
  return materialMadera({ base, tablas, semilla, repetir, vertical }).map;
}

// Pared de yeso pintado: manchas muy suaves y granito fino, con un relieve apenas visible.
export function materialYeso({ base = "#efede6", repetir = [2, 1] } = {}) {
  const [c, x] = lienzo(512, 512);
  x.fillStyle = base;
  x.fillRect(0, 0, 512, 512);
  const r = azar(3);
  // nubes suaves (pintura con rodillo)
  for (let i = 0; i < 90; i++) {
    const g = x.createRadialGradient(r() * 512, r() * 512, 0, r() * 512, r() * 512, 40 + r() * 120);
    const oscuro = r() > 0.5;
    g.addColorStop(0, oscuro ? "rgba(90,80,60,0.035)" : "rgba(255,255,255,0.05)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 512, 512);
  }
  for (let i = 0; i < 16000; i++) {
    x.fillStyle = r() > 0.5 ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.07)";
    x.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);
  }
  return new THREE.MeshStandardMaterial({
    map: textura(c, { repetir }),
    normalMap: relieveDe(c, 4, repetir),
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: 0.92,
  });
}

export function texturaYeso(opciones) {
  return materialYeso(opciones).map;
}

// Ajusta un texto a un ancho máximo, partiéndolo en líneas.
function lineas(x, texto, ancho) {
  const palabras = String(texto).split(" ");
  const res = [];
  let actual = "";
  for (const p of palabras) {
    const prueba = actual ? `${actual} ${p}` : p;
    if (x.measureText(prueba).width > ancho && actual) {
      res.push(actual);
      actual = p;
    } else actual = prueba;
  }
  if (actual) res.push(actual);
  return res;
}

// Frente de la bolsa: el color de la bolsa, una etiqueta clara con la marca, el nombre y el tueste,
// y la cordillera como sello. Si el café tiene foto subida desde el panel, esa foto se usa aparte.
export function texturaBolsa(cafe) {
  const [c, x] = lienzo(512, 768, 1.75);
  const f = fuente();
  const color = new THREE.Color(cafe.color || P.salvia);
  const claro = color.getHSL({}).l > 0.55;

  // fondo de la bolsa con un brillo vertical (papel kraft / plástico mate)
  const g = x.createLinearGradient(0, 0, 512, 0);
  g.addColorStop(0, `#${color.clone().offsetHSL(0, 0, -0.06).getHexString()}`);
  g.addColorStop(0.45, `#${color.clone().offsetHSL(0, 0, 0.05).getHexString()}`);
  g.addColorStop(1, `#${color.clone().offsetHSL(0, 0, -0.08).getHexString()}`);
  x.fillStyle = g;
  x.fillRect(0, 0, 512, 768);

  // franja de cierre arriba
  x.fillStyle = "rgba(0,0,0,0.18)";
  x.fillRect(0, 40, 512, 6);

  // marca arriba, sobre el color
  x.fillStyle = claro ? P.texto : P.fondo;
  x.textAlign = "center";
  x.font = `600 34px ${f}`;
  x.fillText(cafe.marca, 256, 118);

  // etiqueta clara
  const ex = 52, ey = 170, ew = 408, eh = 470;
  x.fillStyle = "#fbfaf5";
  x.fillRect(ex, ey, ew, eh);
  x.strokeStyle = P.texto;
  x.lineWidth = 3;
  x.strokeRect(ex + 12, ey + 12, ew - 24, eh - 24);

  // cordillera
  x.fillStyle = P.oliva;
  x.beginPath();
  x.moveTo(ex + 40, ey + 140);
  x.lineTo(ex + 130, ey + 66);
  x.lineTo(ex + 175, ey + 104);
  x.lineTo(ex + 230, ey + 52);
  x.lineTo(ex + 290, ey + 108);
  x.lineTo(ex + 330, ey + 84);
  x.lineTo(ex + ew - 40, ey + 140);
  x.closePath();
  x.fill();
  x.fillStyle = "#fbfaf5";
  x.beginPath();
  x.moveTo(ex + 230, ey + 52);
  x.lineTo(ex + 250, ey + 71);
  x.lineTo(ex + 238, ey + 68);
  x.lineTo(ex + 230, ey + 76);
  x.lineTo(ex + 220, ey + 68);
  x.lineTo(ex + 210, ey + 71);
  x.closePath();
  x.fill();

  // nombre
  x.fillStyle = P.texto;
  x.font = `700 52px ${f}`;
  const ls = lineas(x, cafe.nombre, ew - 70).slice(0, 3);
  ls.forEach((l, i) => x.fillText(l, 256, ey + 212 + i * 56));

  // tueste y origen
  const y2 = ey + 212 + ls.length * 56 + 14;
  x.font = `500 30px ${f}`;
  x.fillStyle = P.musgo;
  x.fillText(`Tueste ${String(cafe.tueste || "").toLowerCase()}`, 256, y2);
  x.fillStyle = P.textoSuave;
  x.fillText(cafe.origen || "", 256, y2 + 36);

  // pie de etiqueta
  x.fillStyle = P.texto;
  x.font = `600 24px ${f}`;
  x.fillText("Café de Bolivia", 256, ey + eh - 40);

  // peso abajo
  x.fillStyle = claro ? P.texto : P.fondo;
  x.font = `500 28px ${f}`;
  x.fillText(cafe.tamanos?.[0]?.peso ? `desde ${cafe.tamanos[0].peso}` : "", 256, 712);

  return textura(c, { anisotropia: 16 });
}

// Cartelito de precio en el borde de la repisa, como en un almacén.
export function texturaPrecio(cafe) {
  const [c, x] = lienzo(256, 96, 4);
  const f = fuente();
  x.fillStyle = cafe.agotado ? P.borde : cafe.descuento > 0 ? P.acento : "#fbfaf5";
  x.fillRect(0, 0, 256, 96);
  x.fillStyle = P.texto;
  x.textAlign = "left";
  x.font = `600 22px ${f}`;
  const nombre = lineas(x, cafe.nombre, 236)[0];
  x.fillText(nombre, 12, 32);
  x.font = `700 36px ${f}`;
  x.fillText(cafe.agotado ? "Agotado" : formatoBs(precioDesde(cafe)), 12, 78);
  if (cafe.descuento > 0 && !cafe.agotado) {
    x.textAlign = "right";
    x.font = `700 24px ${f}`;
    x.fillText(`-${cafe.descuento}%`, 244, 78);
  }
  return textura(c, { anisotropia: 16 });
}

// Letrero con el nombre de la tienda (fachada y pared del fondo).
export function texturaLetrero(nombre, { fondo = P.texto, texto = P.fondo, ancho = 1024, alto = 256, subtitulo } = {}) {
  const [c, x] = lienzo(ancho, alto, 2);
  const f = fuente();
  x.fillStyle = fondo;
  x.fillRect(0, 0, ancho, alto);
  x.fillStyle = texto;
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.font = `700 ${Math.round(alto * 0.36)}px ${f}`;
  x.fillText(nombre, ancho / 2, subtitulo ? alto * 0.42 : alto / 2);
  if (subtitulo) {
    x.font = `500 ${Math.round(alto * 0.13)}px ${f}`;
    x.globalAlpha = 0.75;
    x.fillText(subtitulo, ancho / 2, alto * 0.76);
  }
  return textura(c, { anisotropia: 16 });
}

// Pared de ladrillo visto (la del fondo, detrás de la caja) con el mural de la cordillera pintado encima:
// la pintura deja ver las juntas y el relieve de los ladrillos, como un mural de verdad en un café.
// Todo se dibuja aquí, sin descargar fotos. Medidas de la pared en metros (ancho y alto).
export function materialParedMural({ ancho = 8, alto = 3.4, mural = { ancho: 6.4, alto: 2.3, centroY: 2.1 } } = {}) {
  const PX = 256; // pixeles por metro
  const W = Math.round(ancho * PX), Hh = Math.round(alto * PX);
  const [c, x] = lienzo(W, Hh);
  const [rel, xr] = lienzo(W, Hh); // alto/bajo para el relieve: juntas hundidas
  const r = azar(17);
  // ladrillo de 24 x 7 cm con juntas de 1 cm
  const lw = 0.25 * PX, lh = 0.08 * PX, junta = 0.012 * PX;
  x.fillStyle = "#cdbba5"; // mortero
  x.fillRect(0, 0, W, Hh);
  xr.fillStyle = "#555";
  xr.fillRect(0, 0, W, Hh);
  const filas = Math.ceil(Hh / lh) + 1;
  for (let f = 0; f < filas; f++) {
    const y = Hh - (f + 1) * lh;
    const desfase = f % 2 ? lw / 2 : 0;
    for (let px = -lw; px < W + lw; px += lw) {
      const bx = px + desfase;
      const tono = new THREE.Color("#93583f").offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.12, (r() - 0.5) * 0.14);
      x.fillStyle = `#${tono.getHexString()}`;
      x.fillRect(bx + junta / 2, y + junta / 2, lw - junta, lh - junta);
      // manchas y desgaste de cada ladrillo
      for (let k = 0; k < 6; k++) {
        x.fillStyle = r() > 0.5 ? `rgba(40,18,8,${0.05 + r() * 0.08})` : `rgba(255,225,195,${0.04 + r() * 0.06})`;
        x.fillRect(bx + junta / 2 + r() * (lw - junta - 8), y + junta / 2 + r() * (lh - junta - 4), 3 + r() * 12, 2 + r() * 5);
      }
      xr.fillStyle = `rgb(${200 + r() * 30},${200 + r() * 30},${200 + r() * 30})`;
      xr.fillRect(bx + junta / 2 + 1, y + junta / 2 + 1, lw - junta - 2, lh - junta - 2);
    }
  }
  // granito fino (poros del ladrillo)
  for (let i = 0; i < W * Hh * 0.02; i++) {
    const px = r() * W, py = r() * Hh;
    x.fillStyle = r() > 0.5 ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.06)";
    x.fillRect(px, py, 1 + r() * 2, 1 + r() * 2);
    xr.fillStyle = "rgba(0,0,0,0.12)";
    xr.fillRect(px, py, 1.5, 1.5);
  }

  // el mural: pintura un poco gastada sobre los ladrillos
  const mw = mural.ancho * PX, mh = mural.alto * PX;
  const mx = (W - mw) / 2, my = Hh - mural.centroY * PX - mh / 2;
  const [m, xm] = lienzo(mw, mh);
  const cielo = xm.createLinearGradient(0, 0, 0, mh);
  cielo.addColorStop(0, P.fondo);
  cielo.addColorStop(1, P.superficie);
  xm.fillStyle = cielo;
  xm.fillRect(0, 0, mw, mh);
  xm.fillStyle = "#e2a35a"; // sol de la tarde
  xm.beginPath();
  xm.arc(mw * 0.76, mh * 0.3, mh * 0.09, 0, Math.PI * 2);
  xm.fill();
  const esc = (pts) => pts.map(([px, py]) => [(px / 1440) * mw, (py / 200) * mh * 0.72 + mh * 0.2]);
  const capa = (color, puntos) => {
    xm.fillStyle = color;
    xm.beginPath();
    xm.moveTo(0, mh);
    esc(puntos).forEach(([px, py]) => xm.lineTo(px, py));
    xm.lineTo(mw, mh);
    xm.closePath();
    xm.fill();
  };
  capa(P.oliva, [[0, 120], [110, 80], [190, 108], [300, 46], [370, 84], [450, 66], [560, 14], [650, 72], [730, 56], [820, 92], [930, 30], [1010, 74], [1090, 58], [1170, 96], [1270, 22], [1350, 70], [1440, 50]]);
  xm.fillStyle = P.fondo; // nieve
  [[560, 14], [1270, 22], [930, 30]].forEach((p) => {
    const [cx, cy] = esc([p])[0];
    const s = mh / 560;
    xm.beginPath();
    xm.moveTo(cx, cy);
    xm.lineTo(cx + 48 * s, cy + 34 * s);
    xm.lineTo(cx + 22 * s, cy + 28 * s);
    xm.lineTo(cx, cy + 46 * s);
    xm.lineTo(cx - 22 * s, cy + 30 * s);
    xm.lineTo(cx - 46 * s, cy + 36 * s);
    xm.closePath();
    xm.fill();
  });
  capa(P.musgo, [[0, 146], [130, 104], [230, 134], [360, 92], [470, 130], [600, 96], [700, 132], [810, 102], [910, 140], [1040, 98], [1150, 134], [1250, 106], [1350, 138], [1440, 112]]);
  capa(P.texto, [[0, 170], [170, 142], [320, 166], [480, 140], [640, 170], [800, 146], [960, 172], [1120, 144], [1280, 168], [1440, 150]]);
  // bordes del mural algo irregulares y pintura gastada en algunas partes
  xm.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 1400; i++) {
    const enBorde = r() < 0.5;
    const px = enBorde ? (r() < 0.5 ? r() * 10 : mw - r() * 10) : r() * mw;
    const py = enBorde ? r() * mh : r() * mh;
    xm.fillStyle = `rgba(0,0,0,${enBorde ? 0.5 : 0.18 + r() * 0.2})`;
    xm.fillRect(px, py, 2 + r() * 6, 1 + r() * 3);
  }
  xm.globalCompositeOperation = "source-over";
  x.globalAlpha = 0.93;
  x.drawImage(m, mx, my);
  x.globalAlpha = 1;
  // las juntas de los ladrillos se notan a través de la pintura
  x.globalCompositeOperation = "multiply";
  x.globalAlpha = 0.35;
  x.drawImage(rel, mx, my, mw, mh, mx, my, mw, mh);
  x.globalAlpha = 1;
  x.globalCompositeOperation = "source-over";

  const mat = new THREE.MeshStandardMaterial({
    map: textura(c),
    normalMap: relieveDe(rel, 2.5),
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughness: 0.95,
  });
  return mat;
}

// Tela de yute (sacos de café y tapete de la entrada): trama cruzada, con relieve.
export function materialYute({ base = "#b08f62", repetir = [3, 2], sello } = {}) {
  const T = 256;
  const [c, x] = lienzo(T, T);
  const r = azar(29);
  x.fillStyle = base;
  x.fillRect(0, 0, T, T);
  const paso = 8;
  for (let i = 0; i < T; i += paso) {
    for (let j = 0; j < T; j += paso) {
      const arriba = ((i + j) / paso) % 2 === 0;
      x.fillStyle = arriba ? `rgba(255,235,200,${0.08 + r() * 0.1})` : `rgba(50,30,10,${0.12 + r() * 0.12})`;
      x.fillRect(i + 1, j + 1, arriba ? paso - 2 : paso - 3, arriba ? paso - 3 : paso - 2);
    }
  }
  for (let k = 0; k < 500; k++) {
    x.strokeStyle = `rgba(${r() > 0.5 ? "255,240,210" : "40,25,10"},${0.08 + r() * 0.1})`;
    x.lineWidth = 0.6;
    x.beginPath();
    const px = r() * T, py = r() * T;
    x.moveTo(px, py);
    x.lineTo(px + (r() - 0.5) * 14, py + (r() - 0.5) * 14);
    x.stroke();
  }
  const rel = relieveDe(c, 5, repetir);
  if (sello) {
    // sello pintado del saco (una sola vez por vuelta)
    const [s, xs] = lienzo(T * 4, T * 2);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) xs.drawImage(c, i * T, j * T);
    xs.fillStyle = "rgba(60,25,10,0.62)";
    xs.textAlign = "center";
    xs.font = `800 64px ${fuente()}`;
    xs.fillText(sello[0], T * 2, T * 0.95);
    xs.font = `700 40px ${fuente()}`;
    xs.fillText(sello[1], T * 2, T * 1.25);
    const mat = new THREE.MeshStandardMaterial({ map: textura(s), normalMap: relieveDe(s, 5), normalScale: new THREE.Vector2(0.8, 0.8), roughness: 1 });
    return mat;
  }
  return new THREE.MeshStandardMaterial({ map: textura(c, { repetir }), normalMap: rel, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 1 });
}

// Granos de café tostado vistos desde arriba (la boca abierta de los sacos).
export function materialGranos() {
  const T = 256;
  const [c, x] = lienzo(T, T);
  const r = azar(41);
  x.fillStyle = "#2a160b";
  x.fillRect(0, 0, T, T);
  for (let i = 0; i < 420; i++) {
    const px = r() * T, py = r() * T, a = r() * Math.PI, rx = 7 + r() * 3, ry = 5 + r() * 2;
    const tono = new THREE.Color("#5a3220").offsetHSL(0, (r() - 0.5) * 0.1, (r() - 0.5) * 0.12);
    x.save();
    x.translate(px, py);
    x.rotate(a);
    const g = x.createRadialGradient(-2, -2, 1, 0, 0, rx);
    g.addColorStop(0, `#${tono.clone().offsetHSL(0, 0, 0.12).getHexString()}`);
    g.addColorStop(1, `#${tono.getHexString()}`);
    x.fillStyle = g;
    x.beginPath();
    x.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = "rgba(20,8,2,0.75)"; // la rayita del grano
    x.lineWidth = 1.3;
    x.beginPath();
    x.moveTo(-rx * 0.75, 0);
    x.quadraticCurveTo(0, ry * 0.35, rx * 0.75, 0);
    x.stroke();
    x.restore();
  }
  return new THREE.MeshStandardMaterial({ map: textura(c, { repetir: [1, 1] }), normalMap: relieveDe(c, 4), normalScale: new THREE.Vector2(1, 1), roughness: 0.45 });
}

// Hoja de planta: verde con nervio central y nervios laterales.
export function materialHoja({ base = "#3f6a35" } = {}) {
  const [c, x] = lienzo(128, 256);
  const g = x.createLinearGradient(0, 0, 128, 0);
  const col = new THREE.Color(base);
  g.addColorStop(0, `#${col.clone().offsetHSL(0, 0, -0.06).getHexString()}`);
  g.addColorStop(0.5, `#${col.clone().offsetHSL(0.01, 0.02, 0.05).getHexString()}`);
  g.addColorStop(1, `#${col.clone().offsetHSL(0, 0, -0.06).getHexString()}`);
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 256);
  x.strokeStyle = "rgba(210,230,170,0.55)";
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(64, 256);
  x.lineTo(64, 0);
  x.stroke();
  x.lineWidth = 1.2;
  x.strokeStyle = "rgba(200,225,160,0.3)";
  for (let y = 240; y > 10; y -= 18) {
    [-1, 1].forEach((s) => {
      x.beginPath();
      x.moveTo(64, y);
      x.quadraticCurveTo(64 + s * 30, y - 12, 64 + s * 64, y - 34);
      x.stroke();
    });
  }
  return new THREE.MeshStandardMaterial({ map: textura(c), normalMap: relieveDe(c, 3), normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.55, side: THREE.DoubleSide });
}

// Pizarra de tiza junto a la caja.
export function texturaPizarra(nombre) {
  const [c, x] = lienzo(512, 680, 2);
  const f = fuente();
  x.fillStyle = "#2b2b28";
  x.fillRect(0, 0, 512, 680);
  const r = azar(53);
  // restos de tiza borrada
  for (let i = 0; i < 40; i++) {
    const g = x.createRadialGradient(r() * 512, r() * 680, 0, r() * 512, r() * 680, 40 + r() * 90);
    g.addColorStop(0, "rgba(255,255,255,0.05)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 512, 680);
  }
  x.fillStyle = "rgba(250,245,235,0.92)";
  x.textAlign = "center";
  x.font = `700 58px ${f}`;
  x.fillText(nombre, 256, 105);
  x.strokeStyle = "rgba(250,245,235,0.7)";
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(130, 135);
  x.lineTo(382, 135);
  x.stroke();
  x.font = `500 34px ${f}`;
  ["Cafés de especialidad", "de toda Bolivia", "", "Molemos tu café", "al momento:", "en grano o molido"].forEach((l, i) => x.fillText(l, 256, 205 + i * 48));
  // dibujito de taza humeante
  x.lineWidth = 4;
  x.strokeStyle = "rgba(230,170,110,0.9)";
  x.beginPath();
  x.moveTo(206, 560);
  x.lineTo(214, 620);
  x.lineTo(298, 620);
  x.lineTo(306, 560);
  x.closePath();
  x.stroke();
  x.beginPath();
  x.arc(314, 585, 16, -Math.PI / 2, Math.PI / 2);
  x.stroke();
  [232, 256, 280].forEach((sx) => {
    x.beginPath();
    x.moveTo(sx, 545);
    x.bezierCurveTo(sx - 10, 530, sx + 10, 520, sx, 500);
    x.stroke();
  });
  // polvo de tiza: granito claro por toda la pizarra
  for (let i = 0; i < 5000; i++) {
    x.fillStyle = `rgba(255,255,255,${r() * 0.05})`;
    x.fillRect(r() * 512, r() * 680, 1, 1);
  }
  return textura(c, { anisotropia: 16 });
}

// Sombra suave pegada al piso (bajo muebles, plantas y sacos). Es solo una imagen difuminada:
// da peso a los objetos también en celular, donde no se calculan sombras.
let texSombra = null;
export function texturaSombra() {
  if (texSombra) return texSombra;
  const [c, x] = lienzo(128, 128);
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0,0.55)");
  g.addColorStop(0.45, "rgba(0,0,0,0.3)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  texSombra = new THREE.CanvasTexture(c);
  return texSombra;
}
