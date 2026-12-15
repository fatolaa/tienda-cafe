// Íconos minimalistas de línea. Toman el color del texto (currentColor).
const base = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  className: "shrink-0",
};

export function IconoCarrito(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="9" cy="20" r="1.2" />
      <circle cx="18" cy="20" r="1.2" />
      <path d="M2.5 3h2.2l2.4 11.2a1.8 1.8 0 0 0 1.8 1.4h8.6a1.8 1.8 0 0 0 1.8-1.4L21 7H6" />
    </svg>
  );
}

export function IconoWhatsApp(props) {
  // Globo de conversación con un teléfono adentro, al estilo del logo de WhatsApp.
  return (
    <svg {...base} {...props}>
      <path d="M3.5 20.5l1.3-4.2A8.6 8.6 0 1 1 8 19.3z" />
      <path
        d="M9 8.6c.2-.5.5-.7.8-.7h.6c.2 0 .4.1.5.4l.6 1.5c.1.2 0 .5-.1.6l-.5.6c.6 1.2 1.6 2.2 2.8 2.8l.6-.5c.2-.2.4-.2.6-.1l1.5.6c.3.1.4.3.4.5v.6c0 .3-.2.6-.7.8-.7.3-1.6.3-2.5-.1-1.8-.8-3.4-2.4-4.2-4.2-.4-.9-.4-1.8-.2-2.5z"
        strokeWidth="1.3"
      />
    </svg>
  );
}

export function IconoCamion(props) {
  return (
    <svg {...base} {...props}>
      <path d="M3 6h11v10H3z" />
      <path d="M14 10h4l3 3v3h-7" />
      <circle cx="7" cy="18" r="1.8" />
      <circle cx="17" cy="18" r="1.8" />
    </svg>
  );
}

export function IconoPago(props) {
  return (
    <svg {...base} {...props}>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M3 10h18M7 15h3" />
    </svg>
  );
}

export function IconoMolino(props) {
  // Grano de café.
  return (
    <svg {...base} {...props}>
      <ellipse cx="12" cy="12" rx="6" ry="8.5" transform="rotate(30 12 12)" />
      <path d="M9 18c2-3 1-6 3-9s3-3 3-3" />
    </svg>
  );
}

// ---------- Íconos de las características del café ----------

export function IconoEtiqueta(props) {
  return (
    <svg {...base} {...props}>
      <path d="M3 12V4.5A1.5 1.5 0 0 1 4.5 3H12l9 9-9 9z" />
      <circle cx="7.5" cy="7.5" r="1.2" />
    </svg>
  );
}

export function IconoUbicacion(props) {
  return (
    <svg {...base} {...props}>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.3" />
    </svg>
  );
}

export function IconoLlama(props) {
  return (
    <svg {...base} {...props}>
      <path d="M12 21a6 6 0 0 0 6-6c0-4-3-5.5-4-10-2.5 2-3.5 4-3.5 6.5C9 10.5 8 9.5 8 8c-1.5 1.8-2 4-2 7a6 6 0 0 0 6 6z" />
    </svg>
  );
}

export function IconoTaza(props) {
  return (
    <svg {...base} {...props}>
      <path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" />
      <path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16" />
      <path d="M8 3.5c-.6.8-.6 1.7 0 2.5M12 3.5c-.6.8-.6 1.7 0 2.5" />
    </svg>
  );
}

export function IconoMontana(props) {
  return (
    <svg {...base} {...props}>
      <path d="M2.5 20 9 8l3.5 6.2L15 10l6.5 10z" />
      <path d="m7.2 11.3 1.8 1.2 1.6-1.4" />
    </svg>
  );
}

export function IconoGota(props) {
  return (
    <svg {...base} {...props}>
      <path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z" />
    </svg>
  );
}

export function IconoGrano(props) {
  return (
    <svg {...base} {...props}>
      <ellipse cx="12" cy="12" rx="6.5" ry="8.5" transform="rotate(35 12 12)" />
      <path d="M15.5 6.5c-3 2-4 4.5-3.5 6.5s-.5 3.8-3.5 5" />
    </svg>
  );
}

export function IconoEstrella(props) {
  return (
    <svg {...base} {...props}>
      <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" />
    </svg>
  );
}

// ---------- Íconos de las pestañas de la ficha ----------

export function IconoTexto(props) {
  return (
    <svg {...base} {...props}>
      <path d="M6 3h8.5L19 7.5V21H6z" />
      <path d="M14 3v5h5M9 12h7M9 15.5h7M9 19h4" />
    </svg>
  );
}

export function IconoMedalla(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="9" r="6" />
      <path d="m8.5 13.8-1.5 7.2 5-2.5 5 2.5-1.5-7.2" />
      <path d="m12 6.2.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3z" strokeWidth="1.4" />
    </svg>
  );
}

export function IconoComentario(props) {
  return (
    <svg {...base} {...props}>
      <path d="M4 5h16v11H9l-5 4z" />
      <path d="M8 9.5h8M8 12.5h5" />
    </svg>
  );
}

export function IconoInstagram(props) {
  return (
    <svg {...base} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
    </svg>
  );
}

export function IconoTiktok(props) {
  // Nota musical con la curva del logo de TikTok.
  return (
    <svg {...base} {...props}>
      <path d="M14 3v11.6a3.6 3.6 0 1 1-3.6-3.6" />
      <path d="M14 3c.3 2.7 2.1 4.6 5 4.9" />
    </svg>
  );
}

export function IconoFacebook(props) {
  return (
    <svg {...base} {...props}>
      <path d="M15.5 3H14a4 4 0 0 0-4 4v3H7.5v3.6H10V21h3.6v-7.4h2.6l.5-3.6h-3.1V7.6c0-.6.4-1 1-1h1.9z" />
    </svg>
  );
}

export function IconoLupa(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

export function IconoFiltros(props) {
  return (
    <svg {...base} {...props}>
      <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" />
      <circle cx="16" cy="6" r="2" />
      <circle cx="10" cy="12" r="2" />
      <circle cx="18" cy="18" r="2" />
    </svg>
  );
}

export function IconoCubo(props) {
  // Cubo en perspectiva: la experiencia 3D.
  return (
    <svg {...base} {...props}>
      <path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z" />
      <path d="M4 7.4l8 4.6 8-4.6M12 12v9.2" />
    </svg>
  );
}
