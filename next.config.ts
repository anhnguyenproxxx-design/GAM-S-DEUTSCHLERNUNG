import type { NextConfig } from "next";

// Plain, conventional server rendering (no experimental dynamicIO/cache
// components): every page here reads live data from Supabase per request,
// which is simplest and most predictable with the stable Next.js data model.
// The turbopack.rules block is required by the create-next-app "app-tw"
// template so Tailwind v4's `@theme` at-rule in globals.css is understood.
const nextConfig: NextConfig = {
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
