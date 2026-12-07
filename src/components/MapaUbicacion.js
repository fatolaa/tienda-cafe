"use client";

// Mapa para que el cliente marque dónde quiere recibir su pedido.
// Usa OpenStreetMap (gratis, sin clave). Toca el mapa o arrastra el pin para elegir el punto.
import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";

// Centro de Cochabamba (plaza 14 de Septiembre)
const CENTRO = [-17.3935, -66.157];

// Pin dibujado en SVG con el color vino de la tienda (sin imágenes externas).
const pinSvg = `<svg width="34" height="44" viewBox="0 0 34 44" xmlns="http://www.w3.org/2000/svg">
  <path d="M17 43s15-14.2 15-26A15 15 0 0 0 2 17c0 11.8 15 26 15 26z" fill="#873F50" stroke="#fff" stroke-width="2"/>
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
      <div
        ref={contenedor}
        className="relative z-0 h-60 w-full overflow-hidden rounded-lg border border-borde bg-borde/40"
        role="application"
        aria-label="Mapa para marcar tu ubicación de entrega"
      />
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
        <button type="button" onClick={usarMiUbicacion} disabled={buscando} className="font-semibold text-acento-fuerte hover:underline disabled:opacity-60">
          {buscando ? "Buscando tu ubicación…" : "Usar mi ubicación actual"}
        </button>
        {ubicacion && (
          <button type="button" onClick={() => cambiar(null)} className="text-texto-suave hover:underline">
            Quitar el punto
          </button>
        )}
      </div>
      <p className="text-xs text-texto-suave" aria-live="polite">
        {aviso || (ubicacion ? "Listo, punto marcado. Puedes arrastrar el pin para ajustarlo." : "Toca el mapa donde quieres recibir tu pedido.")}
      </p>
    </div>
  );
}
