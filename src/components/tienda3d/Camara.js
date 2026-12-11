"use client";

// La cámara de la tienda: viaja sola, suave, entre puntos fijos (estaciones) cuando se presiona un botón.
// No se camina ni se choca con nada. Lo único que se arrastra es la bolsa que se tiene en la mano, para girarla.
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { desvioMesa } from "./plano";

const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function Camara({ destino, alLlegar, sosteniendo, giroBolsa }) {
  const { camera, gl } = useThree();
  const pos = useRef(new THREE.Vector3(...destino.pos));
  const mira = useRef(new THREE.Vector3(...destino.mira));
  const viaje = useRef(null);
  const alLlegarRef = useRef(alLlegar);
  alLlegarRef.current = alLlegar;
  const sosteniendoRef = useRef(sosteniendo);
  sosteniendoRef.current = sosteniendo;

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

  // Arrastrar solo sirve para girar la bolsa que se tiene en la mano.
  useEffect(() => {
    const el = gl.domElement;
    let abajo = null;
    const down = (ev) => (abajo = { x: ev.clientX, y: ev.clientY, id: ev.pointerId });
    const move = (ev) => {
      if (!abajo || ev.pointerId !== abajo.id || !sosteniendoRef.current) return;
      giroBolsa.current.y += (ev.clientX - abajo.x) * 0.012;
      giroBolsa.current.x = THREE.MathUtils.clamp(giroBolsa.current.x + (ev.clientY - abajo.y) * 0.006, -0.6, 0.6);
      abajo.x = ev.clientX;
      abajo.y = ev.clientY;
    };
    const up = () => (abajo = null);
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
  }, [gl, giroBolsa]);

  const mirada = useRef(new THREE.Vector3());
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
    camera.position.copy(pos.current);
    camera.lookAt(mirada.current);
  });

  return null;
}
