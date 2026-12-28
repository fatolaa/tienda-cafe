"use client";

// Repisas de madera, una por marca, con las bolsas de cada café, su precio y el letrero de la marca.
// También la mesa de destacados. Al tocar una bolsa se avisa a la escena para "tomarla".
import { Suspense, useMemo, useState } from "react";
import * as THREE from "three";
import Bolsa, { medidasBolsa } from "./Bolsa";
import { ESTANTE, MESA, aMundo } from "./plano";
import { P, materialMadera } from "./texturas";
import Texto, { FUENTE_NEGRITA, FUENTE_SEMI } from "./Texto";
import { formatoBs } from "@/lib/formato";
import { precioDesde } from "@/lib/cafes";
import { Frasco, Gotero, Planta, Saco, SombraSuelo, Taza } from "./Local";

// Cada café tiene medio estante (1 m): entran hasta 4 bolsas iguales, menos si la bolsa es ancha.
const ESPACIO_CAFE = 0.92;
function filaDeBolsas(cafe) {
  const m = medidasBolsa(cafe);
  const cantidad = Math.max(1, Math.min(4, Math.floor(ESPACIO_CAFE / (m.ancho + 0.03))));
  return { m, cantidad, separacion: Math.max(0.21, m.ancho + 0.03) };
}

function useMateriales() {
  return useMemo(
    () => ({
      madera: materialMadera({ base: "#76583f", tablas: 3, semilla: 21, brillo: 0.5 }),
      fondo: materialMadera({ base: "#4e3a2c", tablas: 7, semilla: 4, vertical: true, brillo: 0.25 }),
      vidrio: new THREE.MeshStandardMaterial({ color: "#e6efec", roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.18, depthWrite: false }),
      maderaClara: materialMadera({ base: "#b0916f", tablas: 3, semilla: 5, brillo: 0.5 }),
      ceramica: new THREE.MeshStandardMaterial({ color: "#fbfaf5", roughness: 0.3 }),
      led: new THREE.MeshStandardMaterial({ color: "#fff4dc", emissive: "#ffe2b0", emissiveIntensity: 2.2, toneMapped: false }),
    }),
    []
  );
}

// Etiqueta de precio al borde de la repisa. Las letras son vectoriales (no una imagen):
// se ven nítidas a cualquier distancia y en cualquier pantalla.
function Precio({ cafe, ...props }) {
  const oferta = cafe.descuento > 0 && !cafe.agotado;
  const fondo = cafe.agotado ? P.borde : oferta ? P.acento : "#fbfaf5";
  const letra = oferta ? P.fondo : P.texto;
  const nombre = cafe.nombre.length > 24 ? `${cafe.nombre.slice(0, 23).trim()}…` : cafe.nombre;
  return (
    <group {...props}>
      <mesh>
        <planeGeometry args={[0.24, 0.09]} />
        <meshStandardMaterial color={fondo} roughness={0.7} />
      </mesh>
      <Suspense fallback={null}>
        <Texto fuente={FUENTE_SEMI} tam={0.0175} position={[-0.108, 0.022, 0.001]} anchorX="left" color={oferta ? P.fondo : P.textoSuave}>
          {nombre}
        </Texto>
        <Texto fuente={FUENTE_NEGRITA} tam={0.036} position={[-0.108, -0.016, 0.001]} anchorX="left" color={letra}>
          {cafe.agotado ? "Agotado" : formatoBs(precioDesde(cafe))}
        </Texto>
        {cafe.descuento > 0 && !cafe.agotado && (
          <Texto fuente={FUENTE_NEGRITA} tam={0.022} position={[0.108, -0.016, 0.001]} anchorX="right" color={letra}>
            {`-${cafe.descuento}%`}
          </Texto>
        )}
      </Suspense>
    </group>
  );
}

// Adornos para los espacios libres de la repisa, que cambian según el lugar.
function Adorno({ tipo, m, x, y }) {
  if (tipo === 0) return <group><Frasco pos={[x - 0.2, y, 0]} m={m} /><Frasco pos={[x, y, 0]} m={m} alto={0.26} /><Frasco pos={[x + 0.2, y, 0]} m={m} /></group>;
  if (tipo === 1) return <group><Taza pos={[x - 0.25, y, 0.02]} m={m} /><Taza pos={[x - 0.05, y, 0.02]} m={m} rot={0.6} /><Gotero pos={[x + 0.25, y + 0.03, 0]} m={m} /></group>;
  return <Planta pos={[x, y, 0]} escala={0.55} m={m} />;
}

// Toques sobre un mueble entero (repisa de una marca o mesa de destacados): si la cámara está lejos,
// tocar cualquier parte del mueble la lleva hasta ahí. Ya enfrente, el mueble no hace nada y se toca
// cada café. "cerca" dice si la cámara ya está frente a ese mueble.
function tocarMueble(estacion, cerca, alTocar) {
  return {
    onPointerOver: (e) => {
      if (cerca) return;
      e.stopPropagation();
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      if (!cerca) document.body.style.cursor = "";
    },
    onClick: (e) => {
      if (cerca || e.delta > 8) return;
      e.stopPropagation();
      document.body.style.cursor = "";
      alTocar({ estacion });
    },
  };
}

// Toques sobre una bolsa: de cerca se resalta y se toma; de lejos deja pasar el toque al mueble.
function tocarBolsaEn(cerca, clave, setResaltado, tomar) {
  return {
    onPointerOver: (e) => {
      if (!cerca) return;
      e.stopPropagation();
      setResaltado(clave);
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      if (!cerca) return;
      setResaltado(null);
      document.body.style.cursor = "";
    },
    onClick: (e) => {
      if (!cerca) return;
      e.stopPropagation();
      if (e.delta > 8) return;
      tomar();
    },
  };
}

function Seccion({ seccion, m, seleccion, alTocar, aqui, resaltado, setResaltado }) {
  const { ancho, alto, prof, niveles } = ESTANTE;
  const estacion = `marca-${seccion.marca}`;
  const cerca = aqui === estacion;
  return (
    <group position={[seccion.x, 0, seccion.z]} rotation={[0, seccion.rot, 0]} {...tocarMueble(estacion, cerca, alTocar)}>
      {/* mueble */}
      <mesh position={[0, alto / 2, -prof / 2 + 0.01]} material={m.fondo} receiveShadow>
        <boxGeometry args={[ancho, alto, 0.02]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[(s * (ancho - 0.04)) / 2, alto / 2, 0]} material={m.madera} castShadow receiveShadow>
          <boxGeometry args={[0.04, alto, prof]} />
        </mesh>
      ))}
      <mesh position={[0, alto - 0.02, 0]} material={m.madera} castShadow>
        <boxGeometry args={[ancho, 0.04, prof]} />
      </mesh>
      {niveles.map((y) => (
        <group key={y}>
          <mesh position={[0, y - 0.015, 0]} material={m.madera} receiveShadow>
            <boxGeometry args={[ancho - 0.08, 0.03, prof]} />
          </mesh>
          {/* tira de luz bajo cada repisa */}
          <mesh position={[0, y + 0.455, prof / 2 - 0.05]} material={m.led}>
            <boxGeometry args={[ancho - 0.12, 0.008, 0.01]} />
          </mesh>
        </group>
      ))}
      {/* letrero de la marca arriba del mueble */}
      <group position={[0, alto + 0.22, 0.02]}>
        <mesh>
          <planeGeometry args={[1.5, 0.234]} />
          <meshStandardMaterial color={P.texto} roughness={0.7} />
        </mesh>
        <Suspense fallback={null}>
          <Texto fuente={FUENTE_NEGRITA} tam={0.1} position={[0, 0, 0.002]} color={P.fondo} maxWidth={1.4}>
            {seccion.marca}
          </Texto>
        </Suspense>
      </group>

      {/* cafés: varias bolsas iguales, una al lado de otra, y su precio al borde */}
      {seccion.ubicados.map((u, j) => {
        const { m, cantidad, separacion } = filaDeBolsas(u.cafe);
        return Array.from({ length: cantidad }, (_, k) => {
          const id = `${seccion.marca}-${j}-${k}`;
          const lx = u.x + (k - (cantidad - 1) / 2) * separacion;
          const y = niveles[u.nivel];
          if (seleccion?.id === id) return null;
          return (
            <Bolsa
              key={id}
              cafe={u.cafe}
              position={[lx, y, 0.03 - (k % 2) * 0.012]}
              rotation={[0, (k - 1.5) * 0.025, 0]}
              resaltada={cerca && resaltado === u.cafe.slug}
              {...tocarBolsaEn(cerca, u.cafe.slug, setResaltado, () =>
                alTocar({ cafe: u.cafe, id, origen: aMundo(seccion, lx, y + m.alto / 2, 0.03), rotY: seccion.rot, estacion })
              )}
            />
          );
        });
      })}
      {seccion.ubicados.map((u) => (
        <Precio key={`p${u.cafe.slug}`} cafe={u.cafe} position={[u.x, niveles[u.nivel] - 0.052, prof / 2 + 0.002]} />
      ))}
      {seccion.libres.map((l, i) => (
        <Adorno key={`a${i}`} tipo={(i + seccion.marca.length) % 3} m={m} x={l.x} y={niveles[l.nivel]} />
      ))}
      {/* abajo: sacos de yute */}
      <Saco pos={[-0.55, 0.32, 0]} escala={0.62} />
      <Saco pos={[0, 0.32, 0.02]} rot={0.9} escala={0.6} />
      <Saco pos={[0.55, 0.32, 0]} rot={2} escala={0.62} />
      <SombraSuelo pos={[0, 0, 0.05]} tam={[2.5, 1.0]} fuerza={0.55} />
    </group>
  );
}

function MesaDestacados({ cafes, m, seleccion, alTocar, aqui, resaltado, setResaltado }) {
  const cerca = aqui === "mesa";
  const lista = cafes.slice(0, 4);
  const y = MESA.alto;
  // separación según la bolsa más ancha, para que no se toquen
  const paso = Math.max(0.36, ...lista.map((c) => medidasBolsa(c).ancho * 1.15 + 0.05));
  return (
    <group position={[MESA.x, 0, MESA.z]} {...tocarMueble("mesa", cerca, alTocar)}>
      {lista.map((cafe, i) => {
        const id = `destacado-${i}`;
        const lx = (i - (lista.length - 1) / 2) * paso;
        const rot = (i - (lista.length - 1) / 2) * -0.12;
        if (seleccion?.id === id) return null;
        return (
          <Bolsa
            key={id}
            cafe={cafe}
            position={[lx, y, 0.12]}
            rotation={[0, rot, 0]}
            scale={1.15}
            resaltada={cerca && resaltado === `d-${cafe.slug}`}
            {...tocarBolsaEn(cerca, `d-${cafe.slug}`, setResaltado, () =>
              alTocar({ cafe, id, origen: [MESA.x + lx, y + medidasBolsa(cafe).alto * 0.575, MESA.z + 0.12], rotY: 0, estacion: "mesa" })
            )}
          />
        );
      })}
      {/* cartel acrílico */}
      <group position={[0, y, -0.25]}>
        <mesh position={[0, 0.13, 0]} material={m.vidrio}>
          <boxGeometry args={[0.5, 0.26, 0.01]} />
        </mesh>
        <mesh position={[0, 0.13, 0.006]}>
          <planeGeometry args={[0.46, 0.115]} />
          <meshStandardMaterial color={P.acento} roughness={0.6} />
        </mesh>
        <Suspense fallback={null}>
          <Texto fuente={FUENTE_NEGRITA} tam={0.05} position={[0, 0.13, 0.008]} color={P.fondo}>
            Destacados
          </Texto>
        </Suspense>
        <mesh position={[0, 0.01, 0]} material={m.maderaClara}>
          <boxGeometry args={[0.52, 0.02, 0.08]} />
        </mesh>
      </group>
      <Planta pos={[-0.62, y, -0.22]} escala={0.6} m={m} />
      <Taza pos={[0.66, y, -0.2]} m={m} />
    </group>
  );
}

export default function Repisas({ secciones, destacados, seleccion, alTocar, aqui }) {
  const m = useMateriales();
  const [resaltado, setResaltado] = useState(null);
  const comun = { m, seleccion, alTocar, aqui, resaltado, setResaltado };
  return (
    <group>
      {secciones.map((s) => (
        <Seccion key={s.marca} seccion={s} {...comun} />
      ))}
      {destacados.length > 0 && <MesaDestacados cafes={destacados} {...comun} />}
    </group>
  );
}
