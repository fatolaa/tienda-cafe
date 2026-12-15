"use client";

// Una bolsa de café en 3D: bolsa "doypack" que se cierra arriba, con la etiqueta de cada café al frente.
import { useMemo } from "react";
import * as THREE from "three";
import { texturaBolsa } from "./texturas";

export const BOLSA = { ancho: 0.15, alto: 0.24, prof: 0.08 };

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
  // Menos dibujos por bolsa: los costados, arriba, abajo y atrás van juntos con un solo material (0) y el frente con la etiqueta (1).
  const [px, nx, py, ny, frente, atras] = g.groups;
  g.clearGroups();
  g.addGroup(px.start, px.count + nx.count + py.count + ny.count, 0);
  g.addGroup(frente.start, frente.count, 1);
  g.addGroup(atras.start, atras.count, 0);
  geometria = g;
  return g;
}

// Materiales por café (se guardan para no repetir la etiqueta en cada bolsa igual).
const cacheMateriales = new Map();
export function materialesBolsa(cafe) {
  const clave = `${cafe.slug}|${cafe.color}|${cafe.nombre}|${cafe.marca}`;
  if (cacheMateriales.has(clave)) return cacheMateriales.get(clave);
  const color = new THREE.Color(cafe.color || "#354441");
  // Papel mate con un leve brillo (como una bolsa de café real), no plástico.
  const lado = new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0 });
  const frente = new THREE.MeshStandardMaterial({ map: texturaBolsa(cafe), roughness: 0.66, metalness: 0 });
  const mats = [lado, frente];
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
        <meshStandardMaterial color={mats[0].color.clone().offsetHSL(0, 0, -0.12)} roughness={0.5} />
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
