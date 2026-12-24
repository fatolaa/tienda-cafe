"use client";

// El local: piso de madera, paredes de yeso con zócalo de madera, pared del fondo de ladrillo con el mural,
// techo con vigas, fachada con puerta de vidrio, lámparas colgantes, mesa de destacados y mostrador (la caja).
import { Suspense, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { LOCAL, MESA, MOSTRADOR } from "./plano";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { P, materialGranos, materialHoja, materialMadera, materialParedMural, materialYeso, materialYute, texturaPizarra, texturaSombra } from "./texturas";
import Texto, { FUENTE_NEGRITA } from "./Texto";

const { ancho: A, fondo: F, alto: H, puerta: AP, altoPuerta: HP } = LOCAL;
const GROSOR = 0.2;

function Caja({ pos, tam, mat, sombra = false, ...props }) {
  return (
    <mesh position={pos} castShadow={sombra} receiveShadow material={mat} {...props}>
      <boxGeometry args={tam} />
    </mesh>
  );
}

function useMateriales() {
  return useMemo(() => {
    // Maderas en tonos naturales (roble y nogal), con veta, relieve y brillo de barniz.
    const piso = materialMadera({ base: "#8f7257", tablas: 8, repetir: [4.5, 4], vertical: true, brillo: 0.6, T: 1024 });
    const yeso = materialYeso({ repetir: [4, 2] });
    const techo = new THREE.MeshStandardMaterial({ color: "#ece3d6", roughness: 1 });
    // zócalo de tablas de madera oscura (antes era pintura verde)
    const zocalo = materialMadera({ base: "#4a3426", tablas: 10, semilla: 31, repetir: [6, 1], vertical: true, brillo: 0.4 });
    const fachada = new THREE.MeshStandardMaterial({ color: P.texto, roughness: 0.8 });
    const maderaOscura = materialMadera({ base: "#5a4232", tablas: 4, semilla: 11, brillo: 0.45 });
    const maderaClara = materialMadera({ base: "#b0916f", tablas: 3, semilla: 5, brillo: 0.5 });
    // Vidrio simple (transparente). El vidrio "real" con refracción obliga a dibujar la tienda dos veces por cuadro.
    const vidrio = new THREE.MeshStandardMaterial({ color: "#e6efec", roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.18, depthWrite: false });
    const metal = new THREE.MeshStandardMaterial({ color: "#2f3533", roughness: 0.35, metalness: 0.8 });
    const acero = new THREE.MeshStandardMaterial({ color: "#c9cdc9", roughness: 0.25, metalness: 0.9 });
    const vereda = new THREE.MeshStandardMaterial({ color: "#c8c6bd", roughness: 0.95 });
    const calle = new THREE.MeshStandardMaterial({ color: "#6d6f6b", roughness: 0.95 });
    const listones = new THREE.MeshStandardMaterial({ color: P.salvia, roughness: 0.6 });
    const toldo = new THREE.MeshStandardMaterial({ color: P.acento, roughness: 0.85 });
    const ceramica = new THREE.MeshStandardMaterial({ color: "#fbfaf5", roughness: 0.3 });
    const tapete = materialYute({ base: "#6e5233", repetir: [4, 2.5] });
    return { piso, yeso, techo, zocalo, fachada, maderaOscura, maderaClara, vidrio, metal, acero, vereda, calle, listones, toldo, ceramica, tapete };
  }, []);
}

// Pared del frente (fachada) con la puerta al centro y dos vitrinas.
function Fachada({ m, nombre, abierta }) {
  const vit = { x1: 1.4, x2: 3.3, y1: 0.75, y2: 2.35 }; // vitrina (a cada lado, en x positivo y negativo)
  const lado = (s) => (
    <group key={s} scale={[s, 1, 1]}>
      {/* junto a la puerta */}
      <Caja pos={[(AP / 2 + vit.x1) / 2, H / 2, 0]} tam={[vit.x1 - AP / 2, H, GROSOR]} mat={m.fachada} />
      {/* esquina */}
      <Caja pos={[(vit.x2 + A / 2) / 2, H / 2, 0]} tam={[A / 2 - vit.x2, H, GROSOR]} mat={m.fachada} />
      {/* debajo y encima de la vitrina */}
      <Caja pos={[(vit.x1 + vit.x2) / 2, vit.y1 / 2, 0]} tam={[vit.x2 - vit.x1, vit.y1, GROSOR]} mat={m.fachada} />
      <Caja pos={[(vit.x1 + vit.x2) / 2, (vit.y2 + H) / 2, 0]} tam={[vit.x2 - vit.x1, H - vit.y2, GROSOR]} mat={m.fachada} />
      {/* vidrio de la vitrina */}
      <mesh position={[(vit.x1 + vit.x2) / 2, (vit.y1 + vit.y2) / 2, 0]} material={m.vidrio}>
        <boxGeometry args={[vit.x2 - vit.x1, vit.y2 - vit.y1, 0.02]} />
      </mesh>
      <Caja pos={[(vit.x1 + vit.x2) / 2, vit.y1 + 0.02, 0.06]} tam={[vit.x2 - vit.x1, 0.04, 0.32]} mat={m.maderaClara} />
    </group>
  );
  return (
    <group>
      {lado(1)}
      {lado(-1)}
      {/* sobre la puerta */}
      <Caja pos={[0, (HP + H) / 2, 0]} tam={[AP, H - HP, GROSOR]} mat={m.fachada} />
      {/* letrero */}
      <Suspense fallback={null}>
        <group position={[0, 2.95, GROSOR / 2 + 0.03]}>
          <Texto fuente={FUENTE_NEGRITA} tam={0.27} color={P.fondo} position={[0, 0.12, 0]}>
            {nombre}
          </Texto>
          <Texto tam={0.085} color={P.oliva} position={[0, -0.1, 0]}>
            Café boliviano de especialidad
          </Texto>
        </group>
      </Suspense>
      {/* toldo */}
      <mesh position={[0, 2.58, 0.55]} rotation={[0.32, 0, 0]} castShadow material={m.toldo}>
        <boxGeometry args={[2.3, 0.03, 1.0]} />
      </mesh>
      <Puerta m={m} abierta={abierta} />
    </group>
  );
}

// Puerta de vidrio con marco de madera. Se abre hacia adentro al entrar.
function Puerta({ m, abierta }) {
  const bisagra = useRef();
  useFrame(({ gl }, dt) => {
    if (!bisagra.current) return;
    const meta = abierta ? 1.65 : 0;
    const dif = meta - bisagra.current.rotation.y;
    if (Math.abs(dif) < 0.001) return;
    bisagra.current.rotation.y += dif * Math.min(1, dt * 2.6);
    gl.shadowMap.needsUpdate = true; // las sombras se recalculan solo mientras la puerta se mueve
  });
  const w = AP - 0.04;
  return (
    <group ref={bisagra} position={[-AP / 2 + 0.02, 0, -0.02]}>
      <group position={[w / 2, 0, 0]}>
        <Caja pos={[-w / 2 + 0.05, HP / 2, 0]} tam={[0.1, HP, 0.06]} mat={m.maderaOscura} />
        <Caja pos={[w / 2 - 0.05, HP / 2, 0]} tam={[0.1, HP, 0.06]} mat={m.maderaOscura} />
        <Caja pos={[0, HP - 0.05, 0]} tam={[w, 0.1, 0.06]} mat={m.maderaOscura} />
        <Caja pos={[0, 0.12, 0]} tam={[w, 0.24, 0.06]} mat={m.maderaOscura} />
        <mesh position={[0, HP / 2 + 0.07, 0]} material={m.vidrio}>
          <boxGeometry args={[w - 0.2, HP - 0.34, 0.015]} />
        </mesh>
        {/* manija */}
        <Caja pos={[w / 2 - 0.16, 1.05, 0.06]} tam={[0.025, 0.4, 0.025]} mat={m.acero} />
        <Caja pos={[w / 2 - 0.16, 1.05, -0.06]} tam={[0.025, 0.4, 0.025]} mat={m.acero} />
      </group>
    </group>
  );
}

// Lámpara colgante con foco cálido. La luz cae hacia abajo como un cono (no hacia todos lados):
// deja un círculo de luz sobre la mesa y el piso, y el resto del local queda en penumbra suave.
function Lampara({ pos, m, luz = true }) {
  const [x, y, z] = pos;
  const objetivo = useMemo(() => new THREE.Object3D(), []);
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, (H - y) / 2, 0]}>
        <cylinderGeometry args={[0.006, 0.006, H - y, 6]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh material={m.fachada}>
        <cylinderGeometry args={[0.06, 0.26, 0.24, 32, 1, true]} />
      </mesh>
      {/* el interior de la pantalla, iluminado por el foco */}
      <mesh scale={0.97}>
        <cylinderGeometry args={[0.06, 0.26, 0.24, 32, 1, true]} />
        <meshStandardMaterial color="#f3dcb8" emissive="#ffc98a" emissiveIntensity={0.9} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, -0.08, 0]}>
        <sphereGeometry args={[0.07, 20, 12]} />
        <meshStandardMaterial color="#fff3d6" emissive="#ffd9a0" emissiveIntensity={3} toneMapped={false} />
      </mesh>
      {luz && (
        <>
          <primitive object={objetivo} position={[0, -y, 0]} />
          <spotLight position={[0, -0.12, 0]} target={objetivo} color="#ffd29c" intensity={10} distance={7.5} decay={1.6} angle={0.95} penumbra={0.9} />
        </>
      )}
    </group>
  );
}

// Sombra suave pegada al piso, bajo muebles, plantas y sacos: da peso a las cosas (también en celular).
export function SombraSuelo({ pos, tam = [1, 1], fuerza = 0.55, rot = 0 }) {
  return (
    <mesh position={[pos[0], (pos[1] ?? 0) + 0.004, pos[2]]} rotation={[-Math.PI / 2, 0, rot]} renderOrder={1}>
      <planeGeometry args={tam} />
      <meshBasicMaterial map={texturaSombra()} color="#000" transparent opacity={fuerza} depthWrite={false} />
    </mesh>
  );
}

// Azar con semilla: la misma planta se ve igual en cada visita.
function azar(semilla) {
  let s = semilla;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

// Una hoja: lámina en punta, doblada en V por el nervio central y que se curva hacia abajo.
function geometriaHoja(largo, ancho, caida) {
  const g = new THREE.PlaneGeometry(1, 1, 4, 10);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i);
    const v = pos.getY(i) + 0.5;
    const w = Math.pow(Math.sin(Math.PI * Math.min(1, v * 1.02 + 0.02)), 0.8) * (1 - 0.3 * v);
    pos.setXYZ(i, u * ancho * w, v * largo, Math.abs(u) * ancho * 0.35 * w - caida * v * v * largo);
  }
  g.computeVertexNormals();
  return g;
}

// Plantas: todas las hojas (y todos los tallos) de una planta van juntas en una sola pieza,
// así cada planta cuesta lo mismo que dos objetos simples aunque tenga muchas hojas.
const formasPlanta = new Map();
function formaPlanta(variante) {
  if (formasPlanta.has(variante)) return formasPlanta.get(variante);
  const r = azar(11 + variante * 97);
  const hojas = [];
  const tallos = [];
  const base = new THREE.Vector3(0, 0.3, 0);
  const n = 12 + variante * 2;
  for (let i = 0; i < n; i++) {
    const az = i * 2.4 + r() * 0.4;
    const alto = 0.18 + r() * 0.5;
    const lejos = 0.04 + r() * 0.12 + (0.6 - alto) * 0.1;
    const punta = new THREE.Vector3(-Math.sin(az) * lejos, base.y + alto, -Math.cos(az) * lejos);
    const elev = 0.25 + r() * 0.75;
    const h = geometriaHoja(0.24 + r() * 0.14, 0.12 + r() * 0.07, 0.12 + r() * 0.22);
    h.rotateX(-(Math.PI / 2 - elev));
    h.rotateY(az);
    h.translate(punta.x, punta.y, punta.z);
    hojas.push(h);
    const dir = punta.clone().sub(base);
    const largo = dir.length();
    const t = new THREE.CylinderGeometry(0.004, 0.006, largo, 5, 1, true);
    t.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()));
    t.translate((base.x + punta.x) / 2, (base.y + punta.y) / 2, (base.z + punta.z) / 2);
    tallos.push(t);
  }
  const res = { hojas: mergeGeometries(hojas), tallos: mergeGeometries(tallos) };
  hojas.concat(tallos).forEach((g) => g.dispose());
  formasPlanta.set(variante, res);
  return res;
}

let matsPlanta = null;
function materialesPlanta() {
  if (matsPlanta) return matsPlanta;
  // maceta de barro con borde
  const perfil = [[0, 0], [0.12, 0], [0.135, 0.015], [0.155, 0.27], [0.172, 0.28], [0.175, 0.325], [0.16, 0.33], [0.152, 0.3]].map(([a, b]) => new THREE.Vector2(a, b));
  matsPlanta = {
    hoja: materialHoja(),
    tallo: new THREE.MeshStandardMaterial({ color: "#4f6b38", roughness: 0.8 }),
    maceta: new THREE.MeshStandardMaterial({ color: "#a9643f", roughness: 0.85 }),
    tierra: new THREE.MeshStandardMaterial({ color: "#3a2516", roughness: 1 }),
    formaMaceta: new THREE.LatheGeometry(perfil, 32),
  };
  return matsPlanta;
}

// Planta en maceta de barro (para dar vida al local).
export function Planta({ pos, escala = 1, variante }) {
  const v = variante ?? Math.abs(Math.round(pos[0] * 3 + pos[2] * 5)) % 3;
  const forma = formaPlanta(v);
  const mp = materialesPlanta();
  return (
    <group position={pos} scale={escala} rotation={[0, v * 1.3, 0]}>
      <mesh geometry={mp.formaMaceta} material={mp.maceta} castShadow receiveShadow />
      <mesh position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mp.tierra}>
        <circleGeometry args={[0.152, 24]} />
      </mesh>
      <mesh geometry={forma.hojas} material={mp.hoja} castShadow />
      <mesh geometry={forma.tallos} material={mp.tallo} />
    </group>
  );
}

// Taza de café con plato.
export function Taza({ pos, m, rot = 0 }) {
  return (
    <group position={pos} rotation={[0, rot, 0]}>
      <mesh position={[0, 0.006, 0]} material={m.ceramica} receiveShadow>
        <cylinderGeometry args={[0.075, 0.07, 0.012, 32]} />
      </mesh>
      <mesh position={[0, 0.05, 0]} material={m.ceramica}>
        <cylinderGeometry args={[0.045, 0.035, 0.07, 32]} />
      </mesh>
      <mesh position={[0, 0.082, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.041, 32]} />
        <meshStandardMaterial color="#4a2c1a" roughness={0.2} />
      </mesh>
      <mesh position={[0.05, 0.05, 0]} rotation={[0, 0, Math.PI / 2]} material={m.ceramica}>
        <torusGeometry args={[0.018, 0.005, 8, 16]} />
      </mesh>
    </group>
  );
}

// Frasco de vidrio lleno de granos (decoración de repisas).
export function Frasco({ pos, m, alto = 0.22 }) {
  return (
    <group position={pos}>
      <mesh position={[0, alto * 0.42, 0]}>
        <cylinderGeometry args={[0.062, 0.062, alto * 0.84, 24]} />
        <meshStandardMaterial color="#3b2416" roughness={0.6} />
      </mesh>
      <mesh position={[0, alto / 2, 0]} material={m.vidrio}>
        <cylinderGeometry args={[0.07, 0.07, alto, 24]} />
      </mesh>
      <mesh position={[0, alto + 0.015, 0]} material={m.maderaClara}>
        <cylinderGeometry args={[0.072, 0.072, 0.03, 24]} />
      </mesh>
    </group>
  );
}

// Gotero tipo V60 (cono) sobre su base: decoración de café de especialidad.
export function Gotero({ pos, m }) {
  return (
    <group position={pos}>
      <mesh position={[0, 0.08, 0]} rotation={[Math.PI, 0, 0]} material={m.ceramica}>
        <cylinderGeometry args={[0.03, 0.075, 0.1, 32, 1, true]} />
      </mesh>
      <mesh position={[0, 0.025, 0]} material={m.ceramica}>
        <cylinderGeometry args={[0.055, 0.055, 0.012, 32]} />
      </mesh>
      <mesh position={[0, 0.0, 0]} material={m.vidrio}>
        <cylinderGeometry args={[0.05, 0.06, 0.05, 24]} />
      </mesh>
    </group>
  );
}

// Saco de yute con granos: tela con trama y sello pintado, la boca enrollada y los granos a la vista.
let piezasSaco = null;
function saco() {
  if (piezasSaco) return piezasSaco;
  const perfil = [[0, 0], [0.14, 0], [0.18, 0.03], [0.2, 0.12], [0.198, 0.24], [0.185, 0.31], [0.176, 0.345], [0.19, 0.36], [0.198, 0.378], [0.185, 0.392], [0.168, 0.385]].map(([a, b]) => new THREE.Vector2(a, b));
  piezasSaco = {
    forma: new THREE.LatheGeometry(perfil, 36),
    tela: materialYute({ sello: ["CAFÉ", "DE BOLIVIA"] }),
    granos: materialGranos(),
  };
  return piezasSaco;
}

export function Saco({ pos, rot = 0, escala = 1 }) {
  const s = saco();
  return (
    <group position={pos} rotation={[0, rot, 0]} scale={[escala, escala, escala * 0.85]}>
      <mesh geometry={s.forma} material={s.tela} castShadow receiveShadow />
      <mesh position={[0, 0.372, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1, 0.5]} material={s.granos}>
        <sphereGeometry args={[0.17, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
    </group>
  );
}

// Molino de café sobre el mostrador (con granos en la tolva de vidrio).
function Molino({ pos, m }) {
  const s = saco();
  return (
    <group position={pos} rotation={[0, 0.3, 0]}>
      <Caja pos={[0, 0.02, 0.02]} tam={[0.16, 0.04, 0.2]} mat={m.metal} />
      <mesh position={[0, 0.16, -0.02]} material={m.metal}>
        <cylinderGeometry args={[0.055, 0.065, 0.24, 24]} />
      </mesh>
      <mesh position={[0, 0.3, -0.02]} material={m.acero}>
        <cylinderGeometry args={[0.06, 0.055, 0.04, 24]} />
      </mesh>
      <mesh position={[0, 0.37, -0.02]} material={s.granos}>
        <cylinderGeometry args={[0.065, 0.03, 0.08, 20]} />
      </mesh>
      <mesh position={[0, 0.39, -0.02]} material={m.vidrio}>
        <cylinderGeometry args={[0.08, 0.035, 0.14, 24]} />
      </mesh>
      <Caja pos={[0, 0.1, 0.06]} tam={[0.05, 0.05, 0.04]} mat={m.acero} />
    </group>
  );
}

// Pizarra de tiza en la pared del fondo, junto a la caja.
function Pizarra({ m, nombre, ...props }) {
  const tex = useMemo(() => texturaPizarra(nombre), [nombre]);
  return (
    <group {...props}>
      <Caja pos={[0, 0, 0]} tam={[0.86, 1.12, 0.04]} mat={m.maderaOscura} />
      <mesh position={[0, 0, 0.021]}>
        <planeGeometry args={[0.76, 1.02]} />
        <meshStandardMaterial map={tex} roughness={0.95} />
      </mesh>
    </group>
  );
}

function Mesa({ m }) {
  const { x, z, ancho, prof, alto } = MESA;
  return (
    <group position={[x, 0, z]}>
      <Caja pos={[0, alto - 0.03, 0]} tam={[ancho, 0.06, prof]} mat={m.maderaClara} sombra />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
        <Caja key={i} pos={[sx * (ancho / 2 - 0.08), (alto - 0.06) / 2, sz * (prof / 2 - 0.08)]} tam={[0.06, alto - 0.06, 0.06]} mat={m.metal} />
      ))}
      <Caja pos={[0, 0.2, 0]} tam={[ancho - 0.16, 0.03, prof - 0.16]} mat={m.maderaClara} />
      <Saco pos={[-0.45, 0.215, 0]} escala={0.8} />
      <Saco pos={[0.4, 0.215, 0.05]} rot={1} escala={0.75} />
      <SombraSuelo pos={[0, 0, 0]} tam={[2.4, 1.6]} fuerza={0.6} />
    </group>
  );
}

function Mostrador({ m }) {
  const { x, z, ancho, prof, alto } = MOSTRADOR;
  return (
    <group position={[x, 0, z]}>
      <Caja pos={[0, alto / 2 - 0.02, 0]} tam={[ancho, alto - 0.04, prof]} mat={m.fachada} sombra />
      {/* listones verticales del frente */}
      {Array.from({ length: 14 }, (_, i) => (
        <Caja key={i} pos={[-ancho / 2 + 0.12 + i * ((ancho - 0.24) / 13), alto / 2 - 0.02, prof / 2 + 0.012]} tam={[0.05, alto - 0.12, 0.025]} mat={m.listones} sombra={false} />
      ))}
      <Caja pos={[0, alto, 0.02]} tam={[ancho + 0.08, 0.05, prof + 0.1]} mat={m.maderaClara} />
      {/* máquina de espresso */}
      <group position={[0.85, alto + 0.025, -0.1]}>
        <Caja pos={[0, 0.22, 0]} tam={[0.62, 0.44, 0.45]} mat={m.acero} />
        <Caja pos={[0, 0.47, 0]} tam={[0.64, 0.06, 0.47]} mat={m.metal} />
        <Caja pos={[0, 0.3, 0.235]} tam={[0.5, 0.1, 0.02]} mat={m.metal} />
        {[-0.14, 0.14].map((px) => (
          <group key={px}>
            <Caja pos={[px, 0.2, 0.27]} tam={[0.07, 0.05, 0.08]} mat={m.metal} />
            <mesh position={[px, 0.2, 0.36]} rotation={[Math.PI / 2, 0, 0]} material={m.maderaOscura}>
              <cylinderGeometry args={[0.012, 0.012, 0.12, 8]} />
            </mesh>
          </group>
        ))}
        <Taza pos={[-0.14, 0.03, 0.22]} m={m} />
        <Taza pos={[0.14, 0.03, 0.22]} m={m} />
      </group>
      {/* caja registradora (tablet) */}
      <group position={[-0.7, alto + 0.025, 0.05]} rotation={[0, 0.25, 0]}>
        <Caja pos={[0, 0.08, 0]} tam={[0.06, 0.16, 0.06]} mat={m.metal} />
        <mesh position={[0, 0.2, 0]} rotation={[-0.35, 0, 0]} material={m.metal}>
          <boxGeometry args={[0.32, 0.22, 0.015]} />
        </mesh>
        <mesh position={[0, 0.2, 0.009]} rotation={[-0.35, 0, 0]}>
          <planeGeometry args={[0.29, 0.19]} />
          <meshStandardMaterial color="#1d1a18" emissive={P.superficie} emissiveIntensity={0.18} roughness={0.15} />
        </mesh>
      </group>
      <Gotero pos={[-0.15, alto + 0.05, 0.12]} m={m} />
      <Frasco pos={[0.25, alto + 0.025, 0.15]} m={m} alto={0.18} />
      <Molino pos={[-1.3, alto + 0.025, 0.02]} m={m} />
      <SombraSuelo pos={[0, 0, 0]} tam={[ancho + 0.9, prof + 0.9]} fuerza={0.5} />
    </group>
  );
}

export default function Local({ nombre, abierta, movil }) {
  const m = useMateriales();
  const pared = useMemo(() => materialParedMural({ ancho: A, alto: H, mural: { ancho: 5.4, alto: 2.3, centroY: 2.1 } }), []);
  return (
    <group>
      {/* exterior: vereda y calle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 4]} receiveShadow material={m.vereda}>
        <planeGeometry args={[30, 8]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 14]} material={m.calle}>
        <planeGeometry args={[60, 12]} />
      </mesh>
      {/* fachadas vecinas para que no se vea el vacío */}
      <Caja pos={[-A / 2 - 6, 2.4, -0.4]} tam={[12, 4.8, 0.4]} mat={m.yeso} sombra={false} />
      <Caja pos={[A / 2 + 6, 2.4, -0.4]} tam={[12, 4.8, 0.4]} mat={m.yeso} sombra={false} />
      <Caja pos={[0, H + 0.7, -0.4]} tam={[A + 0.4, 1.4, 0.4]} mat={m.yeso} sombra={false} />

      {/* piso y techo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -F / 2]} receiveShadow material={m.piso}>
        <planeGeometry args={[A, F]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, H, -F / 2]} material={m.techo}>
        <planeGeometry args={[A, F]} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => (
        <Caja key={i} pos={[0, H - 0.09, -1 - i * 1.8]} tam={[A, 0.18, 0.14]} mat={m.maderaOscura} sombra={false} />
      ))}

      {/* paredes */}
      <Caja pos={[-A / 2 - GROSOR / 2, H / 2, -F / 2]} tam={[GROSOR, H, F]} mat={m.yeso} sombra={false} />
      <Caja pos={[A / 2 + GROSOR / 2, H / 2, -F / 2]} tam={[GROSOR, H, F]} mat={m.yeso} sombra={false} />
      {/* pared del fondo: ladrillo visto con el mural de la cordillera pintado encima */}
      <mesh position={[0, H / 2, -F]} material={pared} receiveShadow>
        <planeGeometry args={[A, H]} />
      </mesh>
      {/* zócalo de tablas de madera en los costados, con su moldura arriba */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Caja pos={[s * (A / 2 - 0.01), 0.45, -F / 2]} tam={[0.02, 0.9, F]} mat={m.zocalo} sombra={false} />
          <Caja pos={[s * (A / 2 - 0.025), 0.91, -F / 2]} tam={[0.05, 0.04, F]} mat={m.maderaOscura} sombra={false} />
        </group>
      ))}
      <Pizarra m={m} nombre={nombre} position={[3.32, 1.75, -F + 0.03]} />
      <Suspense fallback={null}>
        <Texto fuente={FUENTE_NEGRITA} tam={0.19} position={[0, 2.85, -F + 0.05]}>
          {nombre}
        </Texto>
      </Suspense>

      <Fachada m={m} nombre={nombre} abierta={abierta} />
      <Mesa m={m} />
      <Mostrador m={m} />

      {[
        [[-A / 2 + 0.5, 0, -1.0], 1.6],
        [[A / 2 - 0.5, 0, -1.0], 1.4],
        [[-A / 2 + 0.55, 0, -F + 0.6], 1.9],
        [[A / 2 - 0.55, 0, -8.4], 1.3],
      ].map(([p, e], i) => (
        <group key={i}>
          <Planta pos={p} escala={e} />
          <SombraSuelo pos={p} tam={[0.75 * e, 0.75 * e]} fuerza={0.6} />
        </group>
      ))}
      <Saco pos={[-0.9, 0, 0.7]} rot={0.4} />
      <Saco pos={[-1.25, 0, 0.6]} rot={1.2} escala={0.85} />
      <SombraSuelo pos={[-1.07, 0, 0.65]} tam={[0.95, 0.65]} fuerza={0.5} />
      {/* tapete de fibra en la entrada */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, -0.6]} material={m.tapete} receiveShadow>
        <planeGeometry args={[1.3, 0.8]} />
      </mesh>

      {/* luces: cálidas, como un café de barrio a la tarde */}
      <hemisphereLight args={["#fff8ec", "#8a6a4f", 0.25]} />
      <directionalLight
        position={[3, 6, 6]}
        intensity={0.95}
        color="#fff1dc"
        castShadow={!movil}
        shadow-mapSize={[2048, 2048]}
        shadow-radius={4}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-far={30}
        shadow-bias={-0.0008}
      />
      {[-2.6, -4.3, -6.0].map((zz) => (
        <Lampara key={zz} pos={[0, 2.55, zz]} m={m} />
      ))}
      <Lampara pos={[-0.3, 2.45, MOSTRADOR.z + 0.1]} m={m} />
      <Lampara pos={[1.5, 2.45, MOSTRADOR.z + 0.1]} m={m} luz={!movil} />
    </group>
  );
}
