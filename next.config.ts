import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  turbopack: {
    resolveAlias: {
      fs: { browser: "./src/lib/empty-shim.ts" },
      "node:fs": { browser: "./src/lib/empty-shim.ts" },
      path: { browser: "./src/lib/empty-shim.ts" },
      "node:path": { browser: "./src/lib/empty-shim.ts" },
      crypto: { browser: "./src/lib/empty-shim.ts" },
      "node:crypto": { browser: "./src/lib/empty-shim.ts" },
    },
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
      };
    }
    return config;
  },
};

export default nextConfig;
