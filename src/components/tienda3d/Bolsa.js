"use client";

// Una bolsa de café en 3D, fiel a la real (pedido de Fabian, 2026-12-24):
// - Molde: se arma con la FORMA real (doypack, fuelle a los lados, fondo plano o cierre de alambre) y las
//   MEDIDAS reales en centímetros que se cargan en el panel, y cada foto (frente, atrás, costados, base) se pega
//   en su cara. Sin datos, es un doypack genérico de 15 x 24 x 8 cm con la etiqueta dibujada.
// - Escaneo: si el café tiene un escaneo 3D (.glb, hecho con el celular), se usa ese en lugar del molde,
//   llevado al alto real. Mientras carga (o si falla) se ve el molde.
import { Component, Suspense, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { texturaBolsa } from "./texturas";

const TIPOS = ["doypack", "fuelle", "fondo-plano", "alambre"];
const GENERICA = { ancho: 15, alto: 24, fondo: 8 }; // cm

// Medidas de la bolsa en metros (la tienda 3D está a escala real) y su forma.
export function medidasBolsa(cafe) {
  const b = cafe?.bolsa ?? {};
  const cm = (v, d) => (Number.isFinite(v) && v > 0 ? v : d) / 100;
  return {
    tipo: TIPOS.includes(b.tipo) ? b.tipo : "doypack",
    ancho: cm(b.ancho, GENERICA.ancho),
    alto: cm(b.alto, GENERICA.alto),
    prof: cm(b.fondo, GENERICA.fondo),
  };
}

// Medidas de la bolsa genérica (para quien no tiene un café a mano).
export const BOLSA = { ancho: GENERICA.ancho / 100, alto: GENERICA.alto / 100, prof: GENERICA.fondo / 100 };

const suave = (a, b, t) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

// Esquinas redondeadas: lleva el contorno cuadrado a uno con las puntas suaves (p alto = casi recto).
function redondear(X, Z, p) {
  const m = Math.max(Math.abs(X), Math.abs(Z));
  if (m === 0) return 1;
  return m / Math.pow(Math.pow(Math.abs(X), p) + Math.pow(Math.abs(Z), p), 1 / p);
}

// Cómo se deforma una caja para parecerse a cada tipo de bolsa. X y Z van de -1 a 1 (ancho y fondo)
// y t de 0 (base) a 1 (arriba). Devuelve cuánto escalar el ancho (sx), el fondo (sz) y cuánto
// correr hacia adelante (dz, en fracciones del fondo). Las medidas cargadas son las MÁXIMAS de la bolsa.
function forma(tipo, X, Z, t) {
  if (tipo === "doypack") {
    // Como las bolsas reales (fotos de Fabian, 2026-12-24): más gruesa abajo, donde se abre la base
    // ovalada, y cada vez más delgada hasta el sello de arriba. Los costados son costura (casi sin grosor),
    // así que vista desde arriba la bolsa tiene forma de ojo.
    const grosor = 1 - 0.78 * Math.pow(t, 1.15);
    const costura = 0.12 + 0.88 * Math.sqrt(Math.max(0, 1 - Math.pow(X, 4)));
    const cierre = 1 - 0.93 * suave(0.8, 0.95, t);
    return { sx: 1, sz: grosor * costura * cierre, dz: 0 };
  }
  const r = redondear(X, Z, tipo === "fondo-plano" ? 10 : 7);
  if (tipo === "fuelle") {
    // cuerpo de caja con los costados plegados; arriba los fuelles se cierran y queda una lámina sellada
    const panza = (1 + 0.05 * Math.sin(Math.PI * t) * (1 - X * X)) / 1.05;
    const cierre = 1 - 0.94 * suave(0.8, 0.96, t);
    return { sx: r, sz: r * panza * cierre, dz: 0 };
  }
  if (tipo === "fondo-plano") {
    // base cuadrada y costados rectos (como una caja); solo arriba se sella
    const panza = (1 + 0.03 * Math.sin(Math.PI * t) * (1 - X * X)) / 1.03;
    const cierre = 1 - 0.95 * suave(0.88, 0.975, t);
    return { sx: r, sz: r * panza * cierre, dz: 0 };
  }
  // alambre: cuerpo de caja; arriba se dobla hacia adelante (más delgado y corrido al frente)
  const panza = (1 + 0.04 * Math.sin(Math.PI * Math.min(1, t * 1.2)) * (1 - X * X)) / 1.04;
  const doblez = 1 - 0.6 * suave(0.78, 0.88, t);
  return { sx: r, sz: r * panza * doblez, dz: 0.22 * suave(0.8, 0.95, t) };
}

// La forma se arma una vez por tipo y medidas, y la comparten todas las bolsas iguales.
const cacheGeometrias = new Map();
function geometriaBolsa({ tipo, ancho, alto, prof }) {
  const clave = `${tipo}|${ancho}|${alto}|${prof}`;
  if (cacheGeometrias.has(clave)) return cacheGeometrias.get(clave);
  const g = new THREE.BoxGeometry(ancho, alto, prof, 12, 24, 6);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = (y + alto / 2) / alto;
    const X = (2 * x) / ancho;
    const f = forma(tipo, X, (2 * z) / prof, t);
    // en el doypack la base ovalada levanta un poco las esquinas de abajo (el borde de abajo se curva)
    const sube = tipo === "doypack" ? alto * 0.05 * Math.pow(X, 4) * (1 - suave(0, 0.12, t)) : 0;
    pos.setXYZ(i, x * f.sx, y + sube, z * f.sz + f.dz * prof);
  }
  g.computeVertexNormals();
  // Caras (en el orden de la caja): 0 costado derecho, 1 costado izquierdo, 2 arriba, 3 base, 4 frente, 5 atrás.
  cacheGeometrias.set(clave, g);
  return g;
}

// Punto de la superficie del frente a una altura t (para poner el sello o el alambre justo encima).
function frenteEn(m, t) {
  const f = forma(m.tipo, 0, 1, t);
  return (m.prof / 2) * f.sz + f.dz * m.prof;
}

// Quita el fondo liso de la foto (blanco u otro color parejo): se busca todo lo que toca el borde de la
// foto y se parece al color del fondo, se recorta al contorno de la bolsa y los huecos que quedan (esquinas
// curvas, sello dentado) se rellenan estirando el color de la bolsa que tienen al lado. Así la cara de la
// bolsa queda entera, sin esquinas blancas ni vacías (pedido de Fabian, 2026-12-24).
// Lo que es del mismo color pero está dentro de la bolsa (una etiqueta blanca) no se toca, porque no
// está conectado con el borde. Si la foto ya trae fondo transparente, o el fondo no es parejo, queda igual.
const MAX_LADO = 1024;
function quitarFondo(imagen) {
  const escala = Math.min(1, MAX_LADO / Math.max(imagen.width, imagen.height));
  const w = Math.max(1, Math.round(imagen.width * escala));
  const h = Math.max(1, Math.round(imagen.height * escala));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(imagen, 0, 0, w, h);
  try {
    const datos = ctx.getImageData(0, 0, w, h);
    const d = datos.data;
    // color del fondo = promedio del borde de la foto; si el borde es muy disparejo, no hay fondo liso
    const borde = [];
    for (let x = 0; x < w; x += 4) borde.push(x, (h - 1) * w + x);
    for (let y = 0; y < h; y += 4) borde.push(y * w, y * w + w - 1);
    let r = 0, g = 0, b = 0, transparentes = 0;
    for (const i of borde) {
      if (d[i * 4 + 3] < 128) transparentes++;
      r += d[i * 4];
      g += d[i * 4 + 1];
      b += d[i * 4 + 2];
    }
    const fondo = new Uint8Array(w * h); // 1 = fondo (se rellena)
    if (transparentes > borde.length * 0.3) {
      // ya viene sin fondo (PNG recortado): lo transparente es el fondo
      for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] < 128) fondo[i] = 1;
      return rellenar(c, ctx, datos, fondo, w, h);
    }
    r /= borde.length;
    g /= borde.length;
    b /= borde.length;
    const TOL = 64 * 64; // cuánto puede variar el fondo (sombras suaves, luz despareja)
    const parecido = (i) => {
      const dr = d[i * 4] - r, dg = d[i * 4 + 1] - g, db = d[i * 4 + 2] - b;
      return dr * dr + dg * dg + db * db < TOL;
    };
    const parecidos = borde.filter(parecido).length;
    if (parecidos < borde.length * 0.6) return c; // fondo no parejo: mejor no tocar nada
    // relleno desde el borde (como el balde de pintura)
    const visto = fondo;
    const pila = [];
    for (let x = 0; x < w; x++) pila.push(x, (h - 1) * w + x);
    for (let y = 0; y < h; y++) pila.push(y * w, y * w + w - 1);
    while (pila.length) {
      const i = pila.pop();
      if (visto[i] || !parecido(i)) continue;
      visto[i] = 1;
      const x = i % w;
      if (x > 0) pila.push(i - 1);
      if (x < w - 1) pila.push(i + 1);
      if (i >= w) pila.push(i - w);
      if (i < w * (h - 1)) pila.push(i + w);
    }
    return rellenar(c, ctx, datos, fondo, w, h);
  } catch {
    return c; // foto de otro sitio sin permiso para leer sus pixeles
  }
}

// Recorta al contorno de la bolsa (para que llene la cara) y pinta cada pixel de fondo con el color del
// pixel de bolsa más cercano (se va extendiendo desde el borde de la bolsa hacia afuera).
function rellenar(c, ctx, datos, fondo, w, h) {
  const d = datos.data;
  const visto = fondo;
  {
    let x0 = w, x1 = -1, y0 = h, y1 = -1;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (!visto[y * w + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    if (x1 - x0 < w * 0.2 || y1 - y0 < h * 0.2) return c; // casi todo era "fondo": algo salió mal
    // el borde de la bolsa en la foto suele tener un halo claro (fondo, sombra, reflejo): se come un poco
    // antes de estirar el color, para no estirar ese halo
    const comer = Math.max(2, Math.round(Math.min(x1 - x0, y1 - y0) * 0.012));
    for (let paso = 0; paso < comer; paso++) {
      const orilla = [];
      for (let i = 0; i < w * h; i++) {
        if (fondo[i]) continue;
        const x = i % w;
        if ((x > 0 && fondo[i - 1]) || (x < w - 1 && fondo[i + 1]) || (i >= w && fondo[i - w]) || (i < w * (h - 1) && fondo[i + w])) orilla.push(i);
      }
      for (const i of orilla) fondo[i] = 1;
    }
    const relleno = fondo.slice(); // qué pixeles se rellenan (para suavizarlos después)
    // extender el color de la bolsa hacia los huecos, capa por capa
    let frente = [];
    for (let i = 0; i < w * h; i++) {
      if (!fondo[i]) continue;
      const x = i % w;
      if ((x > 0 && !fondo[i - 1]) || (x < w - 1 && !fondo[i + 1]) || (i >= w && !fondo[i - w]) || (i < w * (h - 1) && !fondo[i + w])) frente.push(i);
    }
    while (frente.length) {
      const pintados = [];
      for (const i of frente) {
        if (!fondo[i]) continue;
        const x = i % w;
        let r = 0, g = 0, b = 0, n = 0;
        for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
          if (j < 0 || j >= w * h || fondo[j]) continue;
          r += d[j * 4];
          g += d[j * 4 + 1];
          b += d[j * 4 + 2];
          n++;
        }
        if (!n) continue;
        d[i * 4] = r / n;
        d[i * 4 + 1] = g / n;
        d[i * 4 + 2] = b / n;
        d[i * 4 + 3] = 255;
        pintados.push(i);
      }
      for (const i of pintados) fondo[i] = 0;
      const siguiente = [];
      for (const i of pintados) {
        const x = i % w;
        for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w])
          if (j >= 0 && j < w * h && fondo[j] === 1) {
            fondo[j] = 2; // en la fila de espera
            siguiente.push(j);
          }
      }
      for (const j of siguiente) fondo[j] = 1;
      if (!pintados.length) break;
      frente = siguiente;
    }
    // suavizar lo rellenado para que no queden rayas: cada pixel toma el promedio de sus vecinos
    const lista = [];
    for (let i = 0; i < w * h; i++) if (relleno[i]) lista.push(i);
    for (let vuelta = 0; vuelta < 12; vuelta++)
      for (const i of lista) {
        const x = i % w;
        for (let k = 0; k < 3; k++) {
          let suma = d[i * 4 + k] * 2, n = 2;
          if (x > 0) (suma += d[(i - 1) * 4 + k]), n++;
          if (x < w - 1) (suma += d[(i + 1) * 4 + k]), n++;
          if (i >= w) (suma += d[(i - w) * 4 + k]), n++;
          if (i < w * (h - 1)) (suma += d[(i + w) * 4 + k]), n++;
          d[i * 4 + k] = suma / n;
        }
      }
    ctx.putImageData(datos, 0, 0);
    const recorte = document.createElement("canvas");
    recorte.width = x1 - x0 + 1;
    recorte.height = y1 - y0 + 1;
    recorte.getContext("2d").drawImage(c, -x0, -y0);
    return recorte;
  }
}

// Foto real (subida desde el panel) pegada sobre una cara: sin su fondo y recortada al centro para
// llenar la cara sin estirarse. "proporcion" = ancho / alto de esa cara. Mientras carga se ve lo de antes.
const cargador = new THREE.ImageLoader();
cargador.setCrossOrigin("anonymous");
function ponerFoto(material, url, proporcionCara, alCargar) {
  cargador.load(url, (original) => {
    const imagen = quitarFondo(original);
    const tex = new THREE.CanvasTexture(imagen);
    const { width, height } = imagen;
    const proporcion = width / height;
    if (proporcion > proporcionCara) {
      tex.repeat.set(proporcionCara / proporcion, 1);
      tex.offset.set((1 - tex.repeat.x) / 2, 0);
    } else {
      tex.repeat.set(1, proporcion / proporcionCara);
      tex.offset.set(0, (1 - tex.repeat.y) / 2);
    }
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 16;
    material.map = tex;
    material.color.set("#ffffff");
    material.needsUpdate = true;
    alCargar?.(imagen);
  });
}

// Color cerca de los bordes izquierdo y derecho de la foto del frente: así las caras sin foto toman el
// color real de la bolsa en vez del color del dibujo. Se salta lo transparente (fondo recortado).
function colorDeBordes(imagen) {
  try {
    const c = document.createElement("canvas");
    c.width = 32;
    c.height = 32;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(imagen, 0, 0, 32, 32);
    let r = 0, g = 0, b = 0, n = 0;
    for (const x of [2, 3, 28, 29]) {
      const d = ctx.getImageData(x, 8, 1, 18).data; // sin la parte de arriba (cierre) ni la base
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 200) continue;
        r += d[i];
        g += d[i + 1];
        b += d[i + 2];
        n++;
      }
    }
    if (!n) return null;
    return new THREE.Color().setRGB(r / n / 255, g / n / 255, b / n / 255, THREE.SRGBColorSpace);
  } catch {
    return null;
  }
}

// Materiales por café (se guardan para no repetir la etiqueta en cada bolsa igual).
const cacheMateriales = new Map();
export function materialesBolsa(cafe) {
  const b = cafe.bolsa ?? {};
  const m = medidasBolsa(cafe);
  const clave = [cafe.slug, cafe.color, cafe.nombre, cafe.marca, cafe.fotoFrenteUrl, cafe.fotoAtrasUrl, b.fotoIzquierdaUrl, b.fotoDerechaUrl, b.fotoBaseUrl, m.ancho, m.alto, m.prof].join("|");
  if (cacheMateriales.has(clave)) return cacheMateriales.get(clave);
  const color = new THREE.Color(cafe.color || "#6b3312");
  // Papel mate con un leve brillo (como una bolsa de café real), no plástico.
  // Bolsa de lámina satinada (como la mayoría de las bolsas de café): mate con un brillo suave.
  const nuevo = () => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05 });
  const lado = nuevo();
  const costura = new THREE.MeshStandardMaterial({ color: color.clone().offsetHSL(0, 0, -0.12), roughness: 0.5 });
  const frente = new THREE.MeshStandardMaterial({ map: texturaBolsa(cafe), roughness: 0.55, metalness: 0.05 });
  if (cafe.fotoFrenteUrl)
    ponerFoto(frente, cafe.fotoFrenteUrl, m.ancho / m.alto, (imagen) => {
      const borde = colorDeBordes(imagen);
      if (!borde) return;
      lado.color.copy(borde);
      costura.color.copy(borde).offsetHSL(0, 0, -0.05);
    });
  const conFoto = (url, proporcion) => {
    if (!url) return lado;
    const mat = nuevo();
    ponerFoto(mat, url, proporcion);
    return mat;
  };
  const atras = conFoto(cafe.fotoAtrasUrl, m.ancho / m.alto);
  const izquierda = conFoto(b.fotoIzquierdaUrl, m.prof / m.alto);
  // si no hay foto del costado derecho, se usa la del izquierdo
  const derecha = b.fotoDerechaUrl ? conFoto(b.fotoDerechaUrl, m.prof / m.alto) : izquierda;
  const base = conFoto(b.fotoBaseUrl, m.ancho / m.prof);
  const mats = [derecha, izquierda, lado, base, frente, atras];
  mats.costura = costura;
  cacheMateriales.set(clave, mats);
  return mats;
}

// La bolsa armada con el molde de su tipo y sus medidas.
function Molde({ cafe, m }) {
  const geo = useMemo(() => geometriaBolsa(m), [m]);
  const mats = useMemo(() => materialesBolsa(cafe), [cafe]);
  const alambre = m.tipo === "alambre";
  const ySello = m.alto * (alambre ? 0.84 : 0.91);
  return (
    <group>
      <mesh geometry={geo} material={mats} receiveShadow position={[0, m.alto / 2, 0]} />
      {alambre ? (
        // tira de alambre bajo el doblez, que sobresale a los dos lados
        <mesh position={[0, ySello, frenteEn(m, 0.84) + 0.002]}>
          <boxGeometry args={[m.ancho * 1.16, 0.009, 0.004]} />
          <meshStandardMaterial color="#c9b98f" metalness={0.7} roughness={0.35} />
        </mesh>
      ) : cafe.fotoFrenteUrl ? null : (
        // costura del cierre (franja sellada con calor); con foto real, el sello ya se ve en la foto
        <mesh position={[0, m.alto - m.alto * 0.06, 0]}>
          <boxGeometry args={[m.ancho * 1.002, m.alto * 0.05, Math.max(0.006, frenteEn(m, 0.94) * 2 + 0.002)]} />
          <primitive object={mats.costura} attach="material" />
        </mesh>
      )}
    </group>
  );
}

// Escaneo 3D (.glb): se centra, se apoya en el piso y se lleva al alto real de la bolsa.
function Escaneo({ url, giro, m }) {
  const { scene } = useGLTF(url, true, true);
  const modelo = useMemo(() => {
    const copia = scene.clone(true);
    copia.rotation.y = THREE.MathUtils.degToRad(giro || 0);
    copia.updateMatrixWorld(true);
    const caja = new THREE.Box3().setFromObject(copia);
    const tam = caja.getSize(new THREE.Vector3());
    const escala = tam.y > 0 ? m.alto / tam.y : 1;
    const centro = caja.getCenter(new THREE.Vector3());
    const raiz = new THREE.Group();
    copia.position.set(-centro.x, -caja.min.y, -centro.z);
    raiz.add(copia);
    raiz.scale.setScalar(escala);
    raiz.traverse((o) => {
      if (o.isMesh) o.receiveShadow = true;
    });
    return raiz;
  }, [scene, giro, m.alto]);
  return <primitive object={modelo} />;
}

// Si el escaneo no se puede leer (archivo roto o borrado), se queda el molde.
class SiFalla extends Component {
  state = { fallo: false };
  static getDerivedStateFromError() {
    return { fallo: true };
  }
  render() {
    return this.state.fallo ? this.props.respaldo : this.props.children;
  }
}

// "centrada": el punto de apoyo queda en el centro de la bolsa (para tenerla en la mano o en el carrito);
// si no, queda en la base (para pararla en una repisa).
export default function Bolsa({ cafe, resaltada = false, centrada = false, ...props }) {
  const m = useMemo(() => medidasBolsa(cafe), [cafe]);
  const modelo = cafe.bolsa?.modeloUrl;
  const molde = <Molde cafe={cafe} m={m} />;
  return (
    <group {...props}>
      <group position={[0, centrada ? -m.alto / 2 : 0, 0]}>
        {modelo ? (
          <SiFalla respaldo={molde}>
            <Suspense fallback={molde}>
              <Escaneo url={modelo} giro={cafe.bolsa.modeloGiro} m={m} />
            </Suspense>
          </SiFalla>
        ) : (
          molde
        )}
        {resaltada && (
          <mesh position={[0, m.alto / 2, 0]} scale={1.08}>
            <boxGeometry args={[m.ancho, m.alto, m.prof * 1.2]} />
            <meshBasicMaterial color="#fef5ea" transparent opacity={0.22} depthWrite={false} />
          </mesh>
        )}
      </group>
    </group>
  );
}
