// Settings for `pnpm site:serve`, which shows the built preview site (site/)
// on this computer with Vite's preview server. Each game has its own Vite
// config in its own folder; this file is not used to build any game.

export default {
  // Each game is its own page, so a wrong address is "not found" and not the
  // home page.
  appType: "mpa",
  build: { outDir: "site" },
  preview: {
    // Only this computer can reach it. http://localhost:4173/ works as well.
    host: "127.0.0.1",
    port: 4173,
    // If the port is taken, say so and stop. Do not quietly pick another.
    strictPort: true,
  },
};
