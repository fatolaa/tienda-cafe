"use client";

// Letras vectoriales en 3D (SDF, con drei/troika): nítidas a cualquier distancia, a diferencia
// de un texto dibujado como imagen. Usa la misma fuente de la tienda (Archivo, licencia OFL),
// guardada en public/tienda3d/fuentes para no depender de otro servidor.
import { Text } from "@react-three/drei";
import { P } from "./texturas";

export const FUENTE_SEMI = "/tienda3d/fuentes/archivo-latin-600-normal.woff";
export const FUENTE_NEGRITA = "/tienda3d/fuentes/archivo-latin-700-normal.woff";

export default function Texto({ fuente = FUENTE_SEMI, tam, color = P.texto, children, ...props }) {
  return (
    <Text font={fuente} fontSize={tam} color={color} anchorX="center" anchorY="middle" sdfGlyphSize={128} {...props}>
      {children}
    </Text>
  );
}
