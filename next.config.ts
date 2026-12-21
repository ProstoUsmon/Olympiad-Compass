import type { NextConfig } from "next";

// The whole app runs in the browser (profile and progress live in localStorage),
// so it is exported as static files. `out/` can be hosted on GitHub Pages, Vercel,
// Netlify or any plain web server.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  reactStrictMode: true,
  images: { unoptimized: true },
  ...(basePath ? { basePath } : {}),
};

export default config;
