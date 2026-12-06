import { cloudflare } from "@cloudflare/vite-plugin";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { ENVIRONMENTS, SNAPSHOT, competitors } from "./src/data.ts";

const ORIGIN = "https://policyclash.com";

// sitemap.xml from the same data the pages render, so a new environment or
// competitor is listed without editing a static file.
function sitemap(): Plugin {
  return {
    name: "policyclash-sitemap",
    applyToEnvironment: (env) => env.name === "client",
    generateBundle() {
      const paths = [
        "/",
        "/environments",
        "/competitions",
        "/rankings",
        ...ENVIRONMENTS.map((e) => `/environments/${e.id}`),
        ...competitors(SNAPSHOT).map((c) => `/u/${c.login}`),
      ];
      const urls = paths.map((p) => `  <url><loc>${ORIGIN}${p}</loc></url>`).join("\n");
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), cloudflare(), sitemap()],
  // The brand mark lives at the repo root (assets/brand), outside this app.
  server: { fs: { allow: ["../.."] } },
});
