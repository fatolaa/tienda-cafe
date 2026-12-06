// Propuestas de diseño para elegir. No son parte de la tienda: se borran cuando Fabian elija una.
export const metadata = { title: "Propuestas de diseño", robots: { index: false } };
export const revalidate = 300;

export default function LayoutPropuestas({ children }) {
  return children;
}
