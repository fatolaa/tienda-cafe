"use client";

// Mapa para que el cliente marque dónde quiere recibir su pedido.
// Usa OpenStreetMap (gratis, sin clave). Toca el mapa o arrastra el pin para elegir el punto.
import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { IconoUbicacion } from "@/components/Iconos";

// Centro de Cochabamba (plaza 14 de Septiembre)
const CENTRO = [-17.3935, -66.157];

// Pin dibujado en SVG con el verde musgo de la tienda (sin imágenes externas).
const pinSvg = `<svg width="34" height="44" viewBox="0 0 34 44" xmlns="http://www.w3.org/2000/svg">
  <path d="M17 43s15-14.2 15-26A15 15 0 0 0 2 17c0 11.8 15 26 15 26z" fill="#4F5E3D" stroke="#fff" stroke-width="2"/>
  <circle cx="17" cy="17" r="5.5" fill="#fff"/>
</svg>`;

export default function MapaUbicacion({ ubicacion, cambiar }) {
  const contenedor = useRef(null);
  const mapa = useRef(null);
  const pin = useRef(null);
  const L = useRef(null);
  const [buscando, setBuscando] = useState(false);
  const [aviso, setAviso] = useState("");

  // Crea el mapa una sola vez (Leaflet solo funciona en el navegador).
  useEffect(() => {
    let cancelado = false;
    import("leaflet").then((mod) => {
      if (cancelado || mapa.current) return;
      L.current = mod.default ?? mod;
      const m = L.current.map(contenedor.current, { scrollWheelZoom: false, zoomControl: true }).setView(ubicacion ?? CENTRO, ubicacion ? 16 : 13);
      L.current
        .tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        })
        .addTo(m);
      m.on("click", (e) => cambiar([e.latlng.lat, e.latlng.lng]));
      mapa.current = m;
      if (ubicacion) ponerPin(ubicacion);
    });
    return () => {
      cancelado = true;
      mapa.current?.remove();
      mapa.current = null;
      pin.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function ponerPin(punto) {
    if (!L.current || !mapa.current) return;
    if (pin.current) {
      pin.current.setLatLng(punto);
      return;
    }
    const icono = L.current.divIcon({ html: pinSvg, className: "", iconSize: [34, 44], iconAnchor: [17, 43] });
    pin.current = L.current.marker(punto, { icon: icono, draggable: true, keyboard: false }).addTo(mapa.current);
    pin.current.on("dragend", () => {
      const { lat, lng } = pin.current.getLatLng();
      cambiar([lat, lng]);
    });
  }

  // Mueve el pin cuando cambia la ubicación elegida.
  useEffect(() => {
    if (!ubicacion) {
      pin.current?.remove();
      pin.current = null;
      return;
    }
    ponerPin(ubicacion);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ubicacion]);

  function usarMiUbicacion() {
    if (!navigator.geolocation) {
      setAviso("Tu navegador no permite compartir la ubicación. Marca el punto tocando el mapa.");
      return;
    }
    setBuscando(true);
    setAviso("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const punto = [coords.latitude, coords.longitude];
        cambiar(punto);
        mapa.current?.setView(punto, 17);
        setBuscando(false);
      },
      () => {
        setAviso("No pudimos ver tu ubicación. Revisa el permiso del navegador o toca el mapa para marcarla.");
        setBuscando(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div className="space-y-2">
      {/* Botón principal: lo más fácil, sobre todo en el celular */}
      <button
        type="button"
        onClick={usarMiUbicacion}
        disabled={buscando}
        className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-musgo bg-fondo px-4 py-3 font-semibold text-musgo transition-colors hover:bg-musgo hover:text-fondo disabled:opacity-60"
      >
        <IconoUbicacion width={20} height={20} />
        {buscando ? "Buscando tu ubicación…" : "Usar mi ubicación actual"}
      </button>
      <p className="text-center text-xs text-texto-suave">o toca el mapa para marcarla</p>
      <div
        ref={contenedor}
        className="relative z-0 h-60 w-full overflow-hidden rounded-lg border border-borde bg-borde/40"
        role="application"
        aria-label="Mapa para marcar tu ubicación de entrega"
      />
      {ubicacion && (
        <div className="text-right text-sm">
          <button type="button" onClick={() => cambiar(null)} className="text-texto-suave hover:underline">
            Quitar el punto
          </button>
        </div>
      )}
      <p className="text-xs text-texto-suave" aria-live="polite">
        {aviso || (ubicacion ? "Listo, punto marcado. Puedes arrastrar el pin para ajustarlo." : "")}
      </p>
    </div>
  );
}
