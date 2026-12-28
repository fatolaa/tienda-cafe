"use client";

// La escena 3D completa: local, repisas, la persona (cámara) y la bolsa que se tiene en la mano.
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Bloom, EffectComposer, N8AO, SMAA, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import Local from "./Local";
import Repisas from "./Repisas";
import Camara from "./Camara";
import Carrito3D, { offsetMano } from "./Carrito3D";
import Bolsa, { medidasBolsa } from "./Bolsa";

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

  const tamanoEnMano = useMemo(() => {
    const m = medidasBolsa(seleccion.cafe);
    return Math.min(1, 0.27 / m.alto, 0.2 / m.ancho);
  }, [seleccion]);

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
    meta.set(...offsetMano(vertical, movil));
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
      {/* a tamaño real; solo las bolsas muy grandes se achican un poco para que entren en la vista */}
      <Bolsa cafe={seleccion.cafe} centrada scale={tamanoEnMano} />
    </group>
  );
}

function Iluminacion() {
  // Luz de ambiente tomada de una foto 360° de un interior real (Poly Haven, libre de uso, 380 KB):
  // da reflejos y sombras suaves como en una foto. Encima, las ventanas y lámparas del local.
  return (
    <Environment files="/tienda3d/interior.hdr" resolution={256} frames={1} environmentIntensity={0.6}>
      <Lightformer intensity={1.1} color="#fff4e2" position={[0, 5, -5]} rotation-x={Math.PI / 2} scale={[8, 10, 1]} />
      <Lightformer intensity={0.9} color="#eef3ff" position={[0, 2, 6]} scale={[6, 3, 1]} />
    </Environment>
  );
}

export default function Escena({ nombre, secciones, destacados, abierta, seleccion, destino, alLlegar, giro, alTocarBolsa, aqui, alTocarCaja, movil, vertical, bolsas, volando, alAterrizar, alListo, mirarLibre, centrar, alDesviar }) {
  // Calidad automática: 2 alta, 1 media, 0 baja. Si la computadora no llega a dibujar fluido, baja sola.
  const maxima = movil ? 1 : 2;
  const [calidad, setCalidad] = useState(1);
  // Sombras de rincones (N8AO): se deciden una sola vez y no se prenden y apagan con la calidad,
  // porque cambiaban la luz de golpe y la tienda se veía más opaca o más brillante "de la nada"
  // (lo notó Fabian, 2026-12-15). Solo se apagan para siempre si el equipo de verdad no puede.
  const [sombrasRincones, setSombrasRincones] = useState(!movil);
  // Pixeles por punto de pantalla. Los celulares tienen pantallas muy densas: con menos de 2 los
  // letreros y etiquetas se ven borrosos. Si el equipo no llega a dibujar fluido, baja solo.
  const resolucion = calidad === 2 ? 2 : calidad === 1 ? (movil ? 2.5 : 1.75) : movil ? 1.75 : 1.25;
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
        // Tono de cámara de fotos (AgX): colores naturales, sin el aspecto saturado de dibujo animado.
        gl.toneMapping = THREE.AgXToneMapping;
        gl.toneMappingExposure = 0.95;
        requestAnimationFrame(() => alListo?.());
      }}
      style={{ touchAction: "none" }}
    >
      <PerformanceMonitor
        flipflops={4}
        onIncline={() => setCalidad((c) => Math.min(maxima, c + 1))}
        onDecline={() => setCalidad((c) => Math.max(0, c - 1))}
        onFallback={() => {
          setCalidad(0);
          setSombrasRincones(false);
        }}
      />
      <color attach="background" args={["#e8e2d8"]} />
      <fog attach="fog" args={["#e8e2d8", 18, 45]} />
      <Lente />
      <Iluminacion />
      <Local nombre={nombre} abierta={abierta} movil={movil} />
      <Repisas
        secciones={secciones}
        destacados={destacados}
        seleccion={seleccion}
        alTocar={(datos) => !seleccion && alTocarBolsa(datos)}
        aqui={aqui}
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
      <Camara destino={destino} alLlegar={alLlegar} sosteniendo={!!seleccion} giroBolsa={giro} libre={mirarLibre} centrar={centrar} alDesviar={alDesviar} />
      {/* va después de la cámara para seguirla en el mismo cuadro */}
      <Carrito3D bolsas={bolsas} volando={volando} alAterrizar={alAterrizar} vertical={vertical} movil={movil} />
      {/* acabado de cine: sombras de contacto en rincones, brillo suave de las luces y bordes oscurecidos */}
      {/* Siempre los mismos efectos, para que la luz no cambie sola: la calidad automática
          solo sube o baja la resolución (los pixeles), que no cambia el brillo. */}
      <EffectComposer multisampling={0} enableNormalPass={false}>
        {/* sombra en rincones y bajo los objetos: en PC (en celular sería muy pesada) */}
        {sombrasRincones ? <N8AO aoRadius={0.6} distanceFalloff={0.6} intensity={2.2} quality="performance" halfRes /> : <></>}
        <Bloom mipmapBlur intensity={0.45} luminanceThreshold={0.95} levels={5} />
        <Vignette offset={0.3} darkness={0.55} />
        <SMAA />
      </EffectComposer>
      {seleccion && <BolsaEnMano key={seleccion.id} seleccion={seleccion} giro={giro} movil={movil} />}
    </Canvas>
  );
}
