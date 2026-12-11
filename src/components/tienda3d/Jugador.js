"use client";

// La "persona" que recorre la tienda: la cámara en primera persona.
// - Computadora: arrastrar con el mouse para mirar, W A S D o flechas para caminar, clic en el piso para ir ahí.
// - Celular: deslizar el dedo para mirar, tocar el piso para caminar.
// - Mientras se tiene una bolsa en la mano, arrastrar la hace girar.
import { useEffect, useImperativeHandle, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { LIMITES, OJOS, obstaculos } from "./plano";

const INICIO = { x: 0, z: 4.4, yaw: 0, pitch: 0.04 };
const VELOCIDAD = 2.1; // m/s caminando

// Diferencia entre dos ángulos, por el camino más corto.
const difAngulo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

function salirDeObstaculos(p, cajas) {
  for (const c of cajas) {
    if (p.x > c.x1 && p.x < c.x2 && p.z > c.z1 && p.z < c.z2) {
      const opciones = [
        [p.x - c.x1, () => (p.x = c.x1)],
        [c.x2 - p.x, () => (p.x = c.x2)],
        [p.z - c.z1, () => (p.z = c.z1)],
        [c.z2 - p.z, () => (p.z = c.z2)],
      ].sort((a, b) => a[0] - b[0]);
      opciones[0][1]();
    }
  }
}

export default function Jugador({ ref, sosteniendo, giroBolsa, alMoverse, alEntrar }) {
  const { camera, gl } = useThree();
  const e = useRef({ ...INICIO, adentro: false, meta: null, alLlegar: null, mirar: null, pitchMeta: null, paso: 0, teclas: new Set() });
  const cajas = useRef(obstaculos());
  const sosteniendoRef = useRef(sosteniendo);
  sosteniendoRef.current = sosteniendo;

  useImperativeHandle(ref, () => ({
    entrar() {
      e.current.meta = { x: 0, z: -1.5 };
      e.current.mirar = { x: 0, z: -7 };
      e.current.pitchMeta = -0.04;
      e.current.alLlegar = () => {
        e.current.adentro = true;
        alEntrar?.();
      };
    },
    // Ir a un punto y mirar hacia otro; al llegar, avisa.
    irA({ x, z, mirarX, mirarZ, pitch = -0.08 }, alLlegar) {
      const p = { x, z };
      if (e.current.adentro) {
        p.x = THREE.MathUtils.clamp(p.x, LIMITES.x1, LIMITES.x2);
        p.z = THREE.MathUtils.clamp(p.z, LIMITES.z1, LIMITES.z2);
        salirDeObstaculos(p, cajas.current);
      }
      e.current.meta = p;
      e.current.mirar = mirarX === undefined ? null : { x: mirarX, z: mirarZ };
      e.current.pitchMeta = pitch;
      e.current.alLlegar = alLlegar ?? null;
    },
    caminarAlPiso(punto) {
      if (!e.current.adentro) return;
      this.irA({ x: punto.x, z: punto.z, pitch: null });
    },
    posicion: () => ({ x: e.current.x, z: e.current.z }),
  }));

  // Mirar arrastrando (mouse o dedo) y caminar con el teclado.
  useEffect(() => {
    const el = gl.domElement;
    let abajo = null;
    const down = (ev) => {
      abajo = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, tactil: ev.pointerType === "touch" };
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
      if (!e.current.adentro) return;
      const s = abajo.tactil ? 0.0055 : 0.0038;
      e.current.yaw += dx * s;
      e.current.pitch = THREE.MathUtils.clamp(e.current.pitch + dy * s, -1.1, 0.9);
      e.current.mirar = null;
      e.current.pitchMeta = null;
      alMoverse?.();
    };
    const up = () => (abajo = null);
    const tecla = (ev, apretada) => {
      if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLTextAreaElement) return;
      const k = ev.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        if (apretada) e.current.teclas.add(k);
        else e.current.teclas.delete(k);
        if (apretada && e.current.adentro && !sosteniendoRef.current) {
          ev.preventDefault();
          e.current.meta = null;
          e.current.mirar = null;
          alMoverse?.();
        }
      }
    };
    const kd = (ev) => tecla(ev, true);
    const ku = (ev) => tecla(ev, false);
    const blur = () => e.current.teclas.clear();
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    window.addEventListener("blur", blur);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
      window.removeEventListener("blur", blur);
    };
  }, [gl, giroBolsa, alMoverse]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const s = e.current;
    let moviendo = 0;

    // teclado
    if (s.adentro && !sosteniendoRef.current && s.teclas.size) {
      const t = s.teclas;
      const adelante = (t.has("w") || t.has("arrowup") ? 1 : 0) - (t.has("s") || t.has("arrowdown") ? 1 : 0);
      const lado = (t.has("d") ? 1 : 0) - (t.has("a") ? 1 : 0);
      const giro = (t.has("arrowleft") ? 1 : 0) - (t.has("arrowright") ? 1 : 0);
      s.yaw += giro * dt * 1.8;
      if (adelante || lado) {
        const fx = -Math.sin(s.yaw), fz = -Math.cos(s.yaw);
        const largo = Math.hypot(adelante, lado);
        s.x += ((fx * adelante + -fz * lado) / largo) * VELOCIDAD * dt;
        s.z += ((fz * adelante + fx * lado) / largo) * VELOCIDAD * dt;
        moviendo = 1;
      }
    }

    // caminar hacia un punto (toque en el piso, botones de lugares o al tomar una bolsa)
    if (s.meta) {
      const dx = s.meta.x - s.x, dz = s.meta.z - s.z;
      const dist = Math.hypot(dx, dz);
      const paso = Math.min(dist, VELOCIDAD * dt * Math.min(1, 0.35 + dist));
      if (dist > 0.03) {
        s.x += (dx / dist) * paso;
        s.z += (dz / dist) * paso;
        moviendo = Math.min(1, dist * 2);
        // si no hay hacia dónde mirar, mira hacia donde camina
        if (!s.mirar && dist > 0.4) s.yaw += difAngulo(s.yaw, Math.atan2(-dx, -dz)) * Math.min(1, dt * 3);
      } else {
        s.meta = null;
        const cb = s.alLlegar;
        s.alLlegar = null;
        cb?.();
      }
    }
    if (s.mirar) {
      const objetivo = Math.atan2(-(s.mirar.x - s.x), -(s.mirar.z - s.z));
      const d = difAngulo(s.yaw, objetivo);
      s.yaw += d * Math.min(1, dt * 3.2);
      if (!s.meta && Math.abs(d) < 0.01) s.mirar = null;
    }
    if (s.pitchMeta !== null && s.pitchMeta !== undefined) {
      s.pitch += (s.pitchMeta - s.pitch) * Math.min(1, dt * 3);
      if (Math.abs(s.pitchMeta - s.pitch) < 0.005) s.pitchMeta = null;
    }

    // paredes y muebles
    if (s.adentro) {
      s.x = THREE.MathUtils.clamp(s.x, LIMITES.x1, LIMITES.x2);
      s.z = THREE.MathUtils.clamp(s.z, LIMITES.z1, LIMITES.z2);
      salirDeObstaculos(s, cajas.current);
    }

    // balanceo suave al caminar, como en un juego
    s.paso += dt * 8.5 * moviendo;
    const balanceo = moviendo ? Math.sin(s.paso) * 0.022 * moviendo : 0;
    camera.position.set(s.x, OJOS + balanceo, s.z);
    camera.rotation.set(s.pitch, s.yaw, Math.sin(s.paso * 0.5) * 0.004 * moviendo, "YXZ");
  });

  return null;
}
