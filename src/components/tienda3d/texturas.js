// Texturas de la tienda 3D dibujadas en el navegador (canvas), sin descargar imágenes:
// madera, pared, la etiqueta de cada bolsa, los precios de la repisa y el mural de montañas.
// Así la tienda carga rápido incluso con datos móviles.
import * as THREE from "three";
import { formatoBs } from "@/lib/formato";
import { precioDesde } from "@/lib/cafes";

// Paleta de la tienda (la misma de globals.css). Aquí van en hex porque el canvas no lee clases de Tailwind.
export const P = {
  fondo: "#ffffff",
  superficie: "#f4f6f1",
  borde: "#dde3d6",
  texto: "#243331",
  textoSuave: "#52615d",
  acento: "#eaf63b",
  musgo: "#4f5e3d",
  salvia: "#354441",
  oliva: "#a5b58a",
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

// Mural de la pared del fondo: la cordillera de la tienda, en grande.
export function texturaMural() {
  const [c, x] = lienzo(2048, 768);
  const cielo = x.createLinearGradient(0, 0, 0, 768);
  cielo.addColorStop(0, "#f4f6f1");
  cielo.addColorStop(1, "#e8ecdf");
  x.fillStyle = cielo;
  x.fillRect(0, 0, 2048, 768);
  // sol
  x.fillStyle = P.acento;
  x.beginPath();
  x.arc(1540, 210, 70, 0, Math.PI * 2);
  x.fill();
  const capa = (color, puntos, base = 768) => {
    x.fillStyle = color;
    x.beginPath();
    x.moveTo(0, base);
    puntos.forEach(([px, py]) => x.lineTo(px, py));
    x.lineTo(2048, base);
    x.closePath();
    x.fill();
  };
  const esc = (pts) => pts.map(([px, py]) => [(px / 1440) * 2048, (py / 200) * 560 + 140]);
  capa(P.oliva, esc([[0, 120], [110, 80], [190, 108], [300, 46], [370, 84], [450, 66], [560, 14], [650, 72], [730, 56], [820, 92], [930, 30], [1010, 74], [1090, 58], [1170, 96], [1270, 22], [1350, 70], [1440, 50]]));
  // nieve
  x.fillStyle = "#ffffff";
  [[560, 14], [1270, 22], [930, 30]].forEach(([px, py]) => {
    const [cx, cy] = esc([[px, py]])[0];
    x.beginPath();
    x.moveTo(cx, cy);
    x.lineTo(cx + 48, cy + 34);
    x.lineTo(cx + 22, cy + 28);
    x.lineTo(cx, cy + 46);
    x.lineTo(cx - 22, cy + 30);
    x.lineTo(cx - 46, cy + 36);
    x.closePath();
    x.fill();
  });
  capa(P.salvia, esc([[0, 146], [130, 104], [230, 134], [360, 92], [470, 130], [600, 96], [700, 132], [810, 102], [910, 140], [1040, 98], [1150, 134], [1250, 106], [1350, 138], [1440, 112]]));
  capa(P.texto, esc([[0, 170], [170, 142], [320, 166], [480, 140], [640, 170], [800, 146], [960, 172], [1120, 144], [1280, 168], [1440, 150]]));
  return textura(c);
}
