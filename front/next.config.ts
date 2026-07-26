import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // AVIF en premier : ~30 % plus léger que WebP sur le décor de circuit.
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
