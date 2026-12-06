/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Permite subir fotos de hasta 5 MB desde el panel de administrador.
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
