import { cloudflare } from "@cloudflare/vite-plugin";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), cloudflare()],
  // The brand mark lives at the repo root (assets/brand), outside this app.
  server: { fs: { allow: ["../.."] } },
});
