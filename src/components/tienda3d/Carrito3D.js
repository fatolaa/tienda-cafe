"use client";

// El carrito de compras en primera persona: va siempre abajo de la vista, como si lo empujaras.
// Adentro se ven las bolsas que ya agregaste. Al agregar una, la bolsa vuela de tu mano al carrito
// y el carrito rebota: así nunca pasa desapercibido.
import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import Bolsa, { BOLSA } from "./Bolsa";
import { P } from "./texturas";

// Dónde queda la bolsa "en la mano", en coordenadas de la cámara (la usa también la escena).
export function offsetMano(vertical, movil) {
  return vertical ? [0, 0.25, -0.62] : movil ? [-0.13, 0.0, -0.5] : [-0.15, -0.005, -0.52];
}

const CANASTA = { ancho: 0.56, prof: 0.4, alto: 0.27 };
const DISTANCIA = 1.0; // qué tan adelante de los ojos va el carrito
const INCLINACION = 0.72; // se inclina hacia la cámara para que se vea el interior
const ESCALA_ADENTRO = 0.85;
const MAXIMO = 18;

// Lugar de cada bolsa adentro: primero al centro y al fondo, 3 a lo ancho y 2 a lo largo; después una capa encima.
const LUGARES = [[0, -0.1], [-0.15, -0.1], [0.15, -0.1], [0, 0.1], [-0.15, 0.1], [0.15, 0.1]];
function lugar(i) {
  const capa = Math.floor(i / LUGARES.length);
  const [x, z] = LUGARES[i % LUGARES.length];
  return [x + capa * 0.03, 0.035 + capa * 0.075, z];
}
const giroAdentro = (i) => new THREE.Euler(-Math.PI / 2 + 0.12, 0, ((i * 37) % 11) / 40 - 0.12);

function Alambres({ m }) {
  const { ancho: W, prof: D, alto: H } = CANASTA;
  const g = 0.007;
  const piezas = useMemo(() => {
    const r = [];
    // varillas verticales de los cuatro lados
    for (let k = 0; k <= 9; k++) {
      const x = -W / 2 + (W * k) / 9;
      r.push({ p: [x, H / 2, -D / 2], t: [g, H, g] });
      r.push({ p: [x, H / 2 - 0.05, D / 2], t: [g, H - 0.1, g] }); // el lado de la manija es un poco más bajo
    }
    for (let k = 1; k < 6; k++) {
      const z = -D / 2 + (D * k) / 6;
      r.push({ p: [-W / 2, H / 2, z], t: [g, H, g] });
      r.push({ p: [W / 2, H / 2, z], t: [g, H, g] });
    }
    // aros horizontales: abajo, al medio y arriba
    [0.004, H * 0.5, H].forEach((y, i) => {
      const grueso = i === 2 ? 0.014 : g;
      r.push({ p: [0, y, -D / 2], t: [W, grueso, grueso] });
      r.push({ p: [0, i === 2 ? H - 0.1 : y, D / 2], t: [W, grueso, grueso] });
      r.push({ p: [-W / 2, y, 0], t: [grueso, grueso, D] });
      r.push({ p: [W / 2, y, 0], t: [grueso, grueso, D] });
    });
    // fondo en rejilla
    for (let k = 1; k < 8; k++) r.push({ p: [-W / 2 + (W * k) / 8, 0.004, 0], t: [g, g, D] });
    for (let k = 1; k < 5; k++) r.push({ p: [0, 0.004, -D / 2 + (D * k) / 5], t: [W, g, g] });
    return r;
  }, [W, D, H]);
  return (
    <group>
      {piezas.map((a, i) => (
        <mesh key={i} position={a.p} material={m.metal}>
          <boxGeometry args={a.t} />
        </mesh>
      ))}
      {/* manija con agarre verde, del lado de quien empuja */}
      <mesh position={[0, H + 0.04, D / 2 + 0.07]} rotation={[0, 0, Math.PI / 2]} material={m.agarre}>
        <cylinderGeometry args={[0.017, 0.017, W + 0.04, 16]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[(s * W) / 2, H - 0.03, D / 2 + 0.035]} rotation={[0.9, 0, 0]} material={m.metal}>
          <boxGeometry args={[0.012, 0.012, 0.11]} />
        </mesh>
      ))}
      {/* plaquita lima en el frente */}
      <mesh position={[0, H * 0.72, -D / 2 - 0.006]} rotation={[0, Math.PI, 0]} material={m.placa}>
        <boxGeometry args={[0.16, 0.05, 0.004]} />
      </mesh>
    </group>
  );
}

export default function Carrito3D({ bolsas, volando, alAterrizar, vertical, movil }) {
  const { camera } = useThree();
  const raiz = useRef(); // sigue a la cámara
  const carrito = useRef();
  const canasta = useRef();
  const voladora = useRef();
  const rebote = useRef(0);
  const vuelo = useRef({ id: null, t: 0 });
  const m = useMemo(
    () => ({
      metal: new THREE.MeshStandardMaterial({ color: "#c9cfcb", metalness: 0.85, roughness: 0.3 }),
      agarre: new THREE.MeshStandardMaterial({ color: P.musgo, roughness: 0.55 }),
      placa: new THREE.MeshStandardMaterial({ color: P.acento, roughness: 0.5 }),
    }),
    []
  );
  const tmp = useMemo(
    () => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), qa: new THREE.Quaternion(), qb: new THREE.Quaternion(), qc: new THREE.Quaternion() }),
    []
  );

  useFrame((estado, delta) => {
    if (!raiz.current) return;
    raiz.current.position.copy(camera.position);
    raiz.current.quaternion.copy(camera.quaternion);

    // el carrito queda pegado al borde de abajo de la pantalla, en cualquier tamaño de pantalla
    const mitad = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * DISTANCIA;
    rebote.current = Math.max(0, rebote.current - delta * 2.2);
    const r = rebote.current;
    const salto = Math.sin(r * Math.PI * 3) * r * 0.035;
    const balanceo = Math.sin(estado.clock.elapsedTime * 1.3) * 0.004;
    carrito.current.position.set(vertical ? 0 : 0.05, -mitad + (vertical ? 0.13 : 0.15) - salto + balanceo, -DISTANCIA);
    carrito.current.scale.setScalar(vertical ? 0.74 : 0.8);
    carrito.current.rotation.set(INCLINACION + salto * 1.5, 0, Math.sin(r * Math.PI * 4) * r * 0.03);

    // bolsa volando de la mano al carrito
    const v = voladora.current;
    if (!v) return;
    if (!volando) {
      v.visible = false;
      return;
    }
    if (vuelo.current.id !== volando.id) vuelo.current = { id: volando.id, t: 0 };
    vuelo.current.t = Math.min(1, vuelo.current.t + Math.min(delta, 0.05) / 1.0);
    const t = vuelo.current.t;
    const k = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    v.visible = true;
    tmp.a.set(...offsetMano(vertical, movil));
    // destino: el siguiente lugar libre dentro del carrito, pasado a coordenadas de la cámara
    tmp.b.set(...lugar(Math.min(bolsas.length, MAXIMO - 1)));
    tmp.b.y += 0.12 * (1 - k);
    canasta.current.localToWorld(tmp.b);
    raiz.current.worldToLocal(tmp.b);
    v.position.lerpVectors(tmp.a, tmp.b, k);
    v.position.y += Math.sin(Math.PI * k) * 0.12; // sube un poco y cae, como al soltarla
    tmp.qa.identity();
    tmp.qb.setFromEuler(new THREE.Euler(INCLINACION, 0, 0)).multiply(tmp.qc.setFromEuler(giroAdentro(bolsas.length)));
    v.quaternion.slerpQuaternions(tmp.qa, tmp.qb, k);
    v.scale.setScalar(THREE.MathUtils.lerp(1, ESCALA_ADENTRO, k));
    if (t >= 1) {
      v.visible = false;
      rebote.current = 1;
      vuelo.current.id = null;
      alAterrizar?.();
    }
  });

  return (
    <group ref={raiz}>
      <group ref={carrito}>
        <group ref={canasta}>
          <Alambres m={m} />
          {bolsas.slice(0, MAXIMO).map((cafe, i) => (
            <group key={`${cafe.slug}-${i}`} position={lugar(i)} rotation={giroAdentro(i)} scale={ESCALA_ADENTRO}>
              <Bolsa cafe={cafe} position={[0, -BOLSA.alto / 2, 0]} />
            </group>
          ))}
        </group>
      </group>
      <group ref={voladora} visible={false}>
        {volando && <Bolsa cafe={volando.cafe} position={[0, -BOLSA.alto / 2, 0]} />}
      </group>
    </group>
  );
}
