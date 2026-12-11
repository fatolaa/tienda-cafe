"use client";

// La escena 3D completa: local, repisas, la persona (cámara) y la bolsa que se tiene en la mano.
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Bloom, EffectComposer, N8AO, SMAA, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import Local from "./Local";
import Repisas from "./Repisas";
import Jugador from "./Jugador";
import Bolsa, { BOLSA } from "./Bolsa";
import { LOCAL } from "./plano";

// Ajusta el ángulo de visión: en un celular parado se abre un poco más para ver las repisas.
function Lente() {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspecto = size.width / size.height;
    camera.fov = aspecto < 0.8 ? 78 : aspecto < 1.2 ? 72 : 62;
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

// La bolsa elegida viaja desde la repisa hasta quedar frente a los ojos, y se puede girar.
function BolsaEnMano({ seleccion, giro, movil }) {
  const grupo = useRef();
  const { camera, size } = useThree();
  const t = useRef(0);
  const desde = useMemo(() => new THREE.Vector3(...seleccion.origen), [seleccion]);
  const rotDesde = useMemo(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(0, seleccion.rotY, 0)), [seleccion]);
  const meta = useMemo(() => new THREE.Vector3(), []);
  const qMeta = useMemo(() => new THREE.Quaternion(), []);
  const qGiro = useMemo(() => new THREE.Quaternion(), []);

  useEffect(() => {
    t.current = 0;
    giro.current.x = 0;
    giro.current.y = 0;
  }, [seleccion, giro]);

  useFrame((estado, delta) => {
    if (!grupo.current) return;
    t.current = Math.min(1, t.current + delta / 0.65);
    const k = 1 - Math.pow(1 - t.current, 3);
    const vertical = size.width / size.height < 0.9;
    // en celular parado la bolsa queda arriba (abajo va la ficha); en PC, a la izquierda (a la derecha va la ficha)
    const offset = vertical ? [0, 0.2, -0.55] : movil ? [-0.13, 0.0, -0.5] : [-0.15, -0.005, -0.52];
    meta.set(...offset);
    const flota = Math.sin(estado.clock.elapsedTime * 1.6) * 0.004;
    meta.y += flota;
    camera.localToWorld(meta);
    grupo.current.position.lerpVectors(desde, meta, k);
    qGiro.setFromEuler(new THREE.Euler(giro.current.x, giro.current.y + Math.sin(estado.clock.elapsedTime * 0.7) * 0.08, 0));
    qMeta.copy(camera.quaternion).multiply(qGiro);
    grupo.current.quaternion.slerpQuaternions(rotDesde, qMeta, k);
  });

  return (
    <group ref={grupo}>
      <Bolsa cafe={seleccion.cafe} position={[0, -BOLSA.alto / 2, 0]} />
    </group>
  );
}

function Iluminacion() {
  // Reflejos suaves (como ventanas y lámparas), sin descargar imágenes de afuera.
  return (
    <Environment resolution={128} frames={1}>
      <color attach="background" args={["#6b5a4a"]} />
      <Lightformer intensity={2.2} color="#fff4e2" position={[0, 5, -5]} rotation-x={Math.PI / 2} scale={[8, 10, 1]} />
      <Lightformer intensity={1.2} color="#e9f0ff" position={[0, 2, 6]} scale={[6, 3, 1]} />
      <Lightformer intensity={0.6} color="#ffe1b8" position={[-5, 2, -5]} rotation-y={Math.PI / 2} scale={[10, 2, 1]} />
      <Lightformer intensity={0.6} color="#ffe1b8" position={[5, 2, -5]} rotation-y={-Math.PI / 2} scale={[10, 2, 1]} />
    </Environment>
  );
}

function PisoTocable({ alTocar }) {
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0.002, -LOCAL.fondo / 2]}
      onClick={(e) => {
        if (e.delta > 8) return; // fue un arrastre para mirar, no un toque
        alTocar(e.point);
      }}
    >
      <planeGeometry args={[LOCAL.ancho, LOCAL.fondo]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

export default function Escena({ nombre, secciones, destacados, abierta, seleccion, jugador, giro, alTocarBolsa, alTocarCaja, alMoverse, alEntrar, movil, alListo }) {
  // Calidad automática: 2 alta, 1 media, 0 baja. Si la computadora no llega a dibujar fluido, baja sola.
  const maxima = movil ? 1 : 2;
  const [calidad, setCalidad] = useState(1);
  const resolucion = calidad === 2 ? 1.5 : calidad === 1 ? 1.25 : 1;
  return (
    <Canvas
      shadows={!movil}
      dpr={[1, resolucion]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: 62, near: 0.05, far: 80, position: [0, 1.6, 4.4] }}
      onCreated={({ gl }) => {
        // La tienda no se mueve: las sombras se calculan una vez (y mientras se abre la puerta), no en cada cuadro.
        gl.shadowMap.autoUpdate = false;
        gl.shadowMap.needsUpdate = true;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        requestAnimationFrame(() => alListo?.());
      }}
      style={{ touchAction: "none" }}
    >
      <PerformanceMonitor
        flipflops={4}
        onIncline={() => setCalidad((c) => Math.min(maxima, c + 1))}
        onDecline={() => setCalidad((c) => Math.max(0, c - 1))}
        onFallback={() => setCalidad(0)}
      />
      <color attach="background" args={["#dfe7e5"]} />
      <fog attach="fog" args={["#dfe7e5", 18, 45]} />
      <Lente />
      <Iluminacion />
      <Local nombre={nombre} abierta={abierta} movil={movil} />
      <Repisas
        secciones={secciones}
        destacados={destacados}
        seleccion={seleccion}
        alTocar={(datos) => !seleccion && alTocarBolsa(datos)}
      />
      {/* zona de la caja: tocarla abre el resumen del carrito */}
      <mesh
        position={[0.6, 0.6, -9.5]}
        onClick={(e) => {
          if (e.delta > 8) return;
          e.stopPropagation();
          alTocarCaja();
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <boxGeometry args={[3.5, 1.4, 0.85]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <PisoTocable alTocar={(p) => !seleccion && jugador.current?.caminarAlPiso(p)} />
      <Jugador ref={jugador} sosteniendo={!!seleccion} giroBolsa={giro} alMoverse={alMoverse} alEntrar={alEntrar} />
      {/* acabado de cine: sombras de contacto en rincones, brillo suave de las luces y bordes oscurecidos */}
      {/* (en calidad baja se apagan para que todo vaya fluido) */}
      {calidad > 0 && (
        <EffectComposer multisampling={0} enableNormalPass={false}>
          {calidad === 2 ? <N8AO aoRadius={0.6} distanceFalloff={0.6} intensity={2.2} quality="performance" halfRes /> : <></>}
          <Bloom mipmapBlur intensity={0.45} luminanceThreshold={0.95} levels={5} />
          <Vignette offset={0.3} darkness={0.55} />
          <SMAA />
        </EffectComposer>
      )}
      {seleccion && <BolsaEnMano key={seleccion.id} seleccion={seleccion} giro={giro} movil={movil} />}
    </Canvas>
  );
}
