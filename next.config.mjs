/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Permite subir hasta 3 fotos de un café (principal y bolsa 3D). El panel las achica antes
    // de enviarlas, así que normalmente pesan mucho menos.
    serverActions: { bodySizeLimit: "16mb" },
  },
};

export default nextConfig;
