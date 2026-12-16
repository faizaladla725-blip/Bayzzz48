import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents Next 16 bentrok dengan `export const revalidate` per-halaman,
  // jadi ISR klasik dipakai (revalidate di route + fetch).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
