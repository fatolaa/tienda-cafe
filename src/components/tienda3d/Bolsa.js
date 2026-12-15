"use client";

// Una bolsa de café en 3D: bolsa "doypack" que se cierra arriba, con la etiqueta de cada café al frente.
import { useMemo } from "react";
import * as THREE from "three";
import { texturaBolsa } from "./texturas";

const BOLSA_ANCHO = 0.15;
const BOLSA_ALTO = 0.24;
export const BOLSA = { ancho: BOLSA_ANCHO, alto: BOLSA_ALTO, prof: 0.08 };

// La forma se arma una sola vez y la comparten todas las bolsas.
let geometria = null;
function geometriaBolsa() {
  if (geometria) return geometria;
  const { ancho, alto, prof } = BOLSA;
  const g = new THREE.BoxGeometry(ancho, alto, prof, 10, 18, 4);
  const pos = g.attributes.position;
  const suave = (a, b, t) => {
    const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);
    const t = (y + alto / 2) / alto; // 0 abajo, 1 arriba
    const u = (2 * x) / ancho; // -1 a 1
    // panza: la bolsa llena se abomba al centro
    z *= 1 + 0.18 * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (1 - u * u * 0.7);
    // cierre: arriba se aplasta hasta quedar como una lámina
    z *= 1 - 0.93 * suave(0.7, 0.93, t);
    // base: un poco más ancha, como bolsa que se para sola
    const xBase = x * (1 + 0.04 * (1 - suave(0, 0.2, t)));
    pos.setXYZ(i, xBase, y, z);
  }
  g.computeVertexNormals();
  // Menos dibujos por bolsa: los costados, arriba y abajo van juntos con un solo material (0), el frente con la
  // etiqueta (1) y atrás (2), que es el mismo material de los costados salvo que haya foto de atrás.
  const [px, nx, py, ny, frente, atras] = g.groups;
  g.clearGroups();
  g.addGroup(px.start, px.count + nx.count + py.count + ny.count, 0);
  g.addGroup(frente.start, frente.count, 1);
  g.addGroup(atras.start, atras.count, 2);
  geometria = g;
  return g;
}

// Foto real de la bolsa (subida desde el panel) pegada sobre una cara: se recorta al centro para
// llenar la cara sin estirarse. Mientras carga se ve lo de antes (etiqueta dibujada o color).
const cargador = new THREE.TextureLoader();
cargador.setCrossOrigin("anonymous");
const PROPORCION_CARA = BOLSA_ANCHO / BOLSA_ALTO;
function ponerFoto(material, url, alCargar) {
  cargador.load(url, (tex) => {
    const { width, height } = tex.image;
    const proporcion = width / height;
    if (proporcion > PROPORCION_CARA) {
      tex.repeat.set(PROPORCION_CARA / proporcion, 1);
      tex.offset.set((1 - tex.repeat.x) / 2, 0);
    } else {
      tex.repeat.set(1, proporcion / PROPORCION_CARA);
      tex.offset.set(0, (1 - tex.repeat.y) / 2);
    }
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 16;
    material.map = tex;
    material.color.set("#ffffff");
    material.needsUpdate = true;
    alCargar?.(tex.image);
  });
}

// Color de los bordes izquierdo y derecho de la foto: así los costados de la bolsa 3D
// toman el color real de la bolsa en vez del color del dibujo.
function colorDeBordes(imagen) {
  try {
    const c = document.createElement("canvas");
    c.width = 16;
    c.height = 32;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(imagen, 0, 0, 16, 32);
    let r = 0, g = 0, b = 0, n = 0;
    for (const x of [0, 1, 14, 15]) {
      const d = ctx.getImageData(x, 8, 1, 20).data; // sin la parte de arriba (cierre) ni la base
      for (let i = 0; i < d.length; i += 4) {
        r += d[i];
        g += d[i + 1];
        b += d[i + 2];
        n++;
      }
    }
    return new THREE.Color().setRGB(r / n / 255, g / n / 255, b / n / 255, THREE.SRGBColorSpace);
  } catch {
    return null;
  }
}

// Materiales por café (se guardan para no repetir la etiqueta en cada bolsa igual).
const cacheMateriales = new Map();
export function materialesBolsa(cafe) {
  const clave = `${cafe.slug}|${cafe.color}|${cafe.nombre}|${cafe.marca}|${cafe.fotoFrenteUrl}|${cafe.fotoAtrasUrl}`;
  if (cacheMateriales.has(clave)) return cacheMateriales.get(clave);
  const color = new THREE.Color(cafe.color || "#354441");
  // Papel mate con un leve brillo (como una bolsa de café real), no plástico.
  const lado = new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0 });
  const costura = new THREE.MeshStandardMaterial({ color: color.clone().offsetHSL(0, 0, -0.12), roughness: 0.5 });
  const frente = new THREE.MeshStandardMaterial({ map: texturaBolsa(cafe), roughness: 0.66, metalness: 0 });
  let atras = lado;
  if (cafe.fotoFrenteUrl)
    ponerFoto(frente, cafe.fotoFrenteUrl, (imagen) => {
      const borde = colorDeBordes(imagen);
      if (!borde) return;
      lado.color.copy(borde);
      costura.color.copy(borde).offsetHSL(0, 0, -0.12);
    });
  if (cafe.fotoAtrasUrl) {
    atras = new THREE.MeshStandardMaterial({ color, roughness: 0.66, metalness: 0 });
    ponerFoto(atras, cafe.fotoAtrasUrl);
  }
  const mats = [lado, frente, atras];
  mats.costura = costura;
  cacheMateriales.set(clave, mats);
  return mats;
}

export default function Bolsa({ cafe, resaltada = false, ...props }) {
  const geo = useMemo(geometriaBolsa, []);
  const mats = useMemo(() => materialesBolsa(cafe), [cafe]);
  return (
    <group {...props}>
      <mesh geometry={geo} material={mats} receiveShadow position={[0, BOLSA.alto / 2, 0]} />
      {/* costura del cierre */}
      <mesh position={[0, BOLSA.alto - 0.022, 0]}>
        <boxGeometry args={[BOLSA.ancho * 1.002, 0.012, 0.011]} />
        <primitive object={mats.costura} attach="material" />
      </mesh>
      {resaltada && (
        <mesh position={[0, BOLSA.alto / 2, 0]} scale={1.08}>
          <boxGeometry args={[BOLSA.ancho, BOLSA.alto, BOLSA.prof * 1.2]} />
          <meshBasicMaterial color="#eaf63b" transparent opacity={0.18} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}
