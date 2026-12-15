"use client";

// La cámara de la tienda: viaja sola, suave, entre puntos fijos (estaciones) cuando se presiona un botón.
// No se camina ni se choca con nada. Arrastrar (mouse o dedo) gira la mirada desde donde se está parado,
// para ver toda la tienda; con una bolsa en la mano, arrastrar gira la bolsa.
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { desvioMesa } from "./plano";

const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Cuánto se puede mirar hacia arriba y hacia abajo (en radianes, contando desde el horizonte).
const ARRIBA = 0.75;
const ABAJO = -1.0;

export default function Camara({ destino, alLlegar, sosteniendo, giroBolsa, libre, centrar, alDesviar }) {
  const { camera, gl } = useThree();
  const pos = useRef(new THREE.Vector3(...destino.pos));
  const mira = useRef(new THREE.Vector3(...destino.mira));
  const viaje = useRef(null);
  const alLlegarRef = useRef(alLlegar);
  alLlegarRef.current = alLlegar;
  const sosteniendoRef = useRef(sosteniendo);
  sosteniendoRef.current = sosteniendo;
  const libreRef = useRef(libre);
  libreRef.current = libre;
  const alDesviarRef = useRef(alDesviar);
  alDesviarRef.current = alDesviar;
  // giro de la mirada sobre la dirección de la estación: "meta" es adonde lleva el dedo, "vista" la sigue suave
  const meta = useRef({ yaw: 0, pitch: 0 });
  const vista = useRef({ yaw: 0, pitch: 0 });
  const desviada = useRef(false);

  // Al ir a otro lugar (o al pedir "mirar al frente") la mirada vuelve sola hacia el frente.
  useEffect(() => {
    meta.current.yaw = 0;
    meta.current.pitch = 0;
  }, [destino, centrar]);

  // Cada vez que cambia el destino, arma el viaje desde donde está la cámara ahora.
  useEffect(() => {
    const desde = pos.current.clone();
    const hasta = new THREE.Vector3(...destino.pos);
    const desvio = desvioMesa(desde.toArray(), destino.pos);
    const camino = desvio
      ? new THREE.CatmullRomCurve3([desde, new THREE.Vector3(...desvio), hasta], false, "centripetal")
      : new THREE.LineCurve3(desde, hasta);
    const largo = camino.getLength();
    viaje.current = {
      camino,
      miraDesde: mira.current.clone(),
      miraHasta: new THREE.Vector3(...destino.mira),
      t: 0,
      duracion: largo < 0.01 ? 0.6 : THREE.MathUtils.clamp(largo / 2.3, 0.9, 3.2),
    };
  }, [destino]);

  // Arrastrar: con una bolsa en la mano la gira; si no, gira la mirada (como en un recorrido virtual:
  // la tienda se mueve con el dedo).
  useEffect(() => {
    const el = gl.domElement;
    let abajo = null;
    const down = (ev) => {
      if (abajo) return; // un segundo dedo no hace nada
      abajo = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, movio: false };
    };
    const move = (ev) => {
      if (!abajo || ev.pointerId !== abajo.id) return;
      const dx = ev.clientX - abajo.x;
      const dy = ev.clientY - abajo.y;
      abajo.x = ev.clientX;
      abajo.y = ev.clientY;
      if (sosteniendoRef.current) {
        giroBolsa.current.y += dx * 0.012;
        giroBolsa.current.x = THREE.MathUtils.clamp(giroBolsa.current.x + dy * 0.006, -0.6, 0.6);
        return;
      }
      if (!libreRef.current) return;
      // un píxel de arrastre = lo que ocupa un píxel en pantalla, así la tienda queda "pegada" al dedo
      const porPixel = THREE.MathUtils.degToRad(camera.fov) / el.clientHeight;
      meta.current.yaw += dx * porPixel;
      meta.current.pitch += dy * porPixel;
      if (!abajo.movio) {
        abajo.movio = true;
        el.style.cursor = "grabbing";
      }
    };
    const up = (ev) => {
      if (!abajo || ev.pointerId !== abajo.id) return;
      abajo = null;
      el.style.cursor = "";
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [gl, camera, giroBolsa]);

  const mirada = useRef(new THREE.Vector3());
  const dir = useRef(new THREE.Vector3());
  useFrame((estado, delta) => {
    const v = viaje.current;
    if (v) {
      v.t = Math.min(1, v.t + Math.min(delta, 0.1) / v.duracion);
      const k = suave(v.t);
      v.camino.getPointAt(k, pos.current);
      // la mirada gira un poco antes de llegar, como haría una persona
      mira.current.lerpVectors(v.miraDesde, v.miraHasta, suave(Math.min(1, v.t * 1.25)));
      if (v.t >= 1) {
        viaje.current = null;
        alLlegarRef.current?.();
      }
    }
    // respiración muy leve para que la escena se sienta viva aunque la cámara esté quieta
    const r = estado.clock.elapsedTime;
    mirada.current.copy(mira.current);
    mirada.current.x += Math.sin(r * 0.5) * 0.015;
    mirada.current.y += Math.sin(r * 0.8) * 0.008;
    // giro libre de la mirada: se suma a la dirección de la estación
    const base = dir.current.subVectors(mirada.current, pos.current);
    const yawBase = Math.atan2(base.x, base.z);
    const pitchBase = Math.atan2(base.y, Math.hypot(base.x, base.z));
    const m = meta.current;
    m.pitch = THREE.MathUtils.clamp(m.pitch, ABAJO - pitchBase, ARRIBA - pitchBase);
    const k = 1 - Math.exp(-Math.min(delta, 0.1) * (viaje.current ? 4 : 14));
    vista.current.yaw += (m.yaw - vista.current.yaw) * k;
    vista.current.pitch += (m.pitch - vista.current.pitch) * k;
    // al soltar no se acumulan vueltas: se guarda el ángulo más corto para volver al frente
    if (Math.abs(m.yaw) > Math.PI && Math.abs(vista.current.yaw - m.yaw) < 0.01) {
      const vueltas = Math.round(m.yaw / (2 * Math.PI)) * 2 * Math.PI;
      m.yaw -= vueltas;
      vista.current.yaw -= vueltas;
    }
    const yaw = yawBase + vista.current.yaw;
    const pitch = pitchBase + vista.current.pitch;
    base.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    camera.position.copy(pos.current);
    camera.lookAt(base.add(pos.current));

    const ahora = Math.abs(m.yaw) > 0.35 || Math.abs(m.pitch) > 0.3;
    if (ahora !== desviada.current) {
      desviada.current = ahora;
      alDesviarRef.current?.(ahora);
    }
  });

  return null;
}
