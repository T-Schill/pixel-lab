import { defineConfig } from "vite";

export default defineConfig({
  // './' makes the build work from any folder: itch.io, GitHub Pages, or your disk.
  base: "./",
  server: { port: 8000, open: true },
  // Phaser is one big library, so the build is bigger than Vite expects. That is fine.
  build: { chunkSizeWarningLimit: 2000 },
});
