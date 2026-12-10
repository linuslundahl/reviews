import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";

export default defineConfig({
  plugins: [svelte()],
  publicDir: false,
  server: {
    port: 5173,
    hmr: true,
    proxy: {
      "/api": {
        target: "http://localhost:8478",
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: "public",
    emptyOutDir: true,
  },
});
