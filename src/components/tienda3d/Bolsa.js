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

// Foto real (subida desde el panel) pegada sobre una cara: se recorta al centro para llenar la cara sin
// estirarse. "proporcion" = ancho / alto de esa cara. Mientras carga se ve lo de antes.
const cargador = new THREE.TextureLoader();
cargador.setCrossOrigin("anonymous");
function ponerFoto(material, url, proporcionCara, alCargar) {
  cargador.load(url, (tex) => {
    const { width, height } = tex.image;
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
    // Si la foto viene recortada con fondo transparente (PNG o WEBP), lo transparente no se dibuja:
    // así el borde de la bolsa sigue la silueta real de la foto (esquinas curvas, sello dentado).
    material.alphaTest = 0.5;
    material.color.set("#ffffff");
    material.needsUpdate = true;
    alCargar?.(tex.image);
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
