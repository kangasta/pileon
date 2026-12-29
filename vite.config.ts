import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    svelte(),
    VitePWA({
      manifest: false,
      // Include license files (txt) to be able to open them also when offline
      workbox: { globPatterns: ["**/*.{js,css,html,txt}"] },
    }),
  ],
});
