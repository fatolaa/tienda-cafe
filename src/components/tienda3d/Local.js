"use client";

// El local: piso de madera, paredes de yeso con zócalo verde, techo con vigas, fachada con puerta de vidrio,
// lámparas colgantes, mesa de destacados y mostrador (la caja).
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { LOCAL, MESA, MOSTRADOR } from "./plano";
import { P, texturaLetrero, texturaMadera, texturaMural, texturaYeso } from "./texturas";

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
    const piso = new THREE.MeshStandardMaterial({ map: texturaMadera({ base: "#7d5a3e", tablas: 8, repetir: [4.5, 4], vertical: true }), roughness: 0.42, metalness: 0 });
    const yeso = new THREE.MeshStandardMaterial({ map: texturaYeso({ repetir: [4, 2] }), roughness: 0.95 });
    const techo = new THREE.MeshStandardMaterial({ color: "#e4e1d8", roughness: 1 });
    const zocalo = new THREE.MeshStandardMaterial({ color: P.texto, roughness: 0.7 });
    const fachada = new THREE.MeshStandardMaterial({ color: P.texto, roughness: 0.8 });
    const maderaOscura = new THREE.MeshStandardMaterial({ map: texturaMadera({ base: "#5e3f2a", tablas: 4, semilla: 11 }), roughness: 0.5 });
    const maderaClara = new THREE.MeshStandardMaterial({ map: texturaMadera({ base: "#b08560", tablas: 3, semilla: 5 }), roughness: 0.45 });
    // Vidrio simple (transparente). El vidrio "real" con refracción obliga a dibujar la tienda dos veces por cuadro.
    const vidrio = new THREE.MeshStandardMaterial({ color: "#e6efec", roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.18, depthWrite: false });
    const metal = new THREE.MeshStandardMaterial({ color: "#2f3533", roughness: 0.35, metalness: 0.8 });
    const acero = new THREE.MeshStandardMaterial({ color: "#c9cdc9", roughness: 0.25, metalness: 0.9 });
    const vereda = new THREE.MeshStandardMaterial({ color: "#c8c6bd", roughness: 0.95 });
    const calle = new THREE.MeshStandardMaterial({ color: "#6d6f6b", roughness: 0.95 });
    const verde = new THREE.MeshStandardMaterial({ color: P.salvia, roughness: 0.6 });
    const lima = new THREE.MeshStandardMaterial({ color: P.acento, roughness: 0.6 });
    const hoja = new THREE.MeshStandardMaterial({ color: "#46623a", roughness: 0.75 });
    const maceta = new THREE.MeshStandardMaterial({ color: "#b9a58a", roughness: 0.9 });
    const ceramica = new THREE.MeshStandardMaterial({ color: "#fbfaf5", roughness: 0.3 });
    return { piso, yeso, techo, zocalo, fachada, maderaOscura, maderaClara, vidrio, metal, acero, vereda, calle, verde, lima, hoja, maceta, ceramica };
  }, []);
}

// Pared del frente (fachada) con la puerta al centro y dos vitrinas.
function Fachada({ m, nombre, abierta }) {
  const letrero = useMemo(() => texturaLetrero(nombre, { subtitulo: "Café boliviano de especialidad" }), [nombre]);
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
      <mesh position={[0, 2.95, GROSOR / 2 + 0.03]}>
        <planeGeometry args={[3.2, 0.8]} />
        <meshStandardMaterial map={letrero} roughness={0.6} />
      </mesh>
      {/* toldo */}
      <mesh position={[0, 2.58, 0.55]} rotation={[0.32, 0, 0]} castShadow>
        <boxGeometry args={[2.3, 0.03, 1.0]} />
        <meshStandardMaterial color={P.musgo} roughness={0.8} />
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

// Lámpara colgante con foco cálido.
function Lampara({ pos, m, luz = true }) {
  const [x, y, z] = pos;
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, (H - y) / 2, 0]}>
        <cylinderGeometry args={[0.006, 0.006, H - y, 6]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh material={m.fachada}>
        <cylinderGeometry args={[0.06, 0.26, 0.24, 32, 1, true]} />
      </mesh>
      <mesh position={[0, -0.08, 0]}>
        <sphereGeometry args={[0.07, 20, 12]} />
        <meshStandardMaterial color="#fff3d6" emissive="#ffd9a0" emissiveIntensity={3} toneMapped={false} />
      </mesh>
      {luz && (
        <pointLight
          position={[0, -0.2, 0]}
          color="#ffd9a8"
          intensity={3.6}
          distance={6.5}
          decay={1.7}
        />
      )}
    </group>
  );
}

// Planta en maceta (para dar vida al local).
export function Planta({ pos, escala = 1, m }) {
  const hojas = useMemo(() => {
    const r = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      r.push({ a, alto: 0.35 + (i % 3) * 0.12, inclin: 0.5 + (i % 2) * 0.25 });
    }
    return r;
  }, []);
  return (
    <group position={pos} scale={escala}>
      <mesh position={[0, 0.16, 0]} receiveShadow material={m.maceta}>
        <cylinderGeometry args={[0.16, 0.12, 0.32, 24]} />
      </mesh>
      {hojas.map((h, i) => (
        <mesh key={`h${i}`} position={[Math.cos(h.a) * 0.16, 0.3 + h.alto * 0.75, Math.sin(h.a) * 0.16]} rotation={[Math.sin(h.a) * h.inclin, h.a, -Math.cos(h.a) * h.inclin]} scale={[0.09, h.alto * 0.5, 0.02]} material={m.hoja}>
          <sphereGeometry args={[1, 12, 8]} />
        </mesh>
      ))}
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

// Saco de yute con granos (abajo en las repisas y junto a la puerta).
export function Saco({ pos, rot = 0, escala = 1 }) {
  return (
    <group position={pos} rotation={[0, rot, 0]} scale={escala}>
      <mesh position={[0, 0.17, 0]} scale={[1, 1.15, 0.8]} receiveShadow>
        <sphereGeometry args={[0.18, 20, 14]} />
        <meshStandardMaterial color="#b49a6c" roughness={1} />
      </mesh>
      <mesh position={[0, 0.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.12, 20]} />
        <meshStandardMaterial color="#4a2c1a" roughness={0.9} />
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
        <Caja key={i} pos={[-ancho / 2 + 0.12 + i * ((ancho - 0.24) / 13), alto / 2 - 0.02, prof / 2 + 0.012]} tam={[0.05, alto - 0.12, 0.025]} mat={m.verde} sombra={false} />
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
          <meshStandardMaterial color={P.acento} emissive={P.acento} emissiveIntensity={0.35} />
        </mesh>
      </group>
      <Gotero pos={[-0.15, alto + 0.05, 0.12]} m={m} />
      <Frasco pos={[0.25, alto + 0.025, 0.15]} m={m} alto={0.18} />
    </group>
  );
}

export default function Local({ nombre, abierta, movil }) {
  const m = useMateriales();
  const mural = useMemo(() => texturaMural(), []);
  const letreroFondo = useMemo(() => texturaLetrero(nombre, { fondo: "#f3f1ea", texto: P.texto, alto: 200 }), [nombre]);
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
      <Caja pos={[0, H / 2, -F - GROSOR / 2]} tam={[A, H, GROSOR]} mat={m.yeso} sombra={false} />
      {/* zócalo verde */}
      <Caja pos={[-A / 2 + 0.01, 0.45, -F / 2]} tam={[0.02, 0.9, F]} mat={m.zocalo} sombra={false} />
      <Caja pos={[A / 2 - 0.01, 0.45, -F / 2]} tam={[0.02, 0.9, F]} mat={m.zocalo} sombra={false} />
      <Caja pos={[0, 0.45, -F + 0.01]} tam={[A, 0.9, 0.02]} mat={m.zocalo} sombra={false} />

      {/* mural de la cordillera y letrero en la pared del fondo */}
      <mesh position={[0, 2.15, -F + 0.03]}>
        <planeGeometry args={[6.4, 2.4]} />
        <meshStandardMaterial map={mural} roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.85, -F + 0.05]}>
        <planeGeometry args={[2.6, 0.52]} />
        <meshStandardMaterial map={letreroFondo} transparent roughness={0.9} />
      </mesh>

      <Fachada m={m} nombre={nombre} abierta={abierta} />
      <Mesa m={m} />
      <Mostrador m={m} />

      <Planta pos={[-A / 2 + 0.5, 0, -1.0]} escala={1.6} m={m} />
      <Planta pos={[A / 2 - 0.5, 0, -1.0]} escala={1.4} m={m} />
      <Planta pos={[-A / 2 + 0.55, 0, -F + 0.6]} escala={1.9} m={m} />
      <Planta pos={[A / 2 - 0.55, 0, -8.4]} escala={1.3} m={m} />
      <Saco pos={[-0.9, 0, 0.7]} rot={0.4} />
      <Saco pos={[-1.25, 0, 0.6]} rot={1.2} escala={0.85} />

      {/* luces: cálidas, como un café de barrio a la tarde */}
      <hemisphereLight args={["#fff8ec", "#8a6a4f", 0.55]} />
      <ambientLight intensity={0.15} />
      <directionalLight
        position={[3, 6, 6]}
        intensity={1.4}
        color="#fff1dc"
        castShadow={!movil}
        shadow-mapSize={[1024, 1024]}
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
