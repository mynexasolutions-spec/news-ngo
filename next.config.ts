import type { NextConfig } from "next";

// Website photos are served from ImageKit, under /newsngo in this account's URL endpoint.
const imagekit = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT?.replace(/\/+$/, "");

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: imagekit ? [new URL(`${imagekit}/newsngo/**`)] : [],
  },
  experimental: {
    // Donation proofs and photos are uploaded through Server Actions (5 MB file + form fields).
    serverActions: { bodySizeLimit: "6mb" },
  },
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
