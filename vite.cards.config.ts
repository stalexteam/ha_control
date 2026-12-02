import { readFileSync } from "node:fs";
import { defineConfig } from "vite";

// The dashboard cards: a second, self-contained bundle next to the panel's (loaded on every dashboard page, so it
// carries only the cards and the render / live modules they use). The same version define as the panel.
const manifest = JSON.parse(readFileSync("custom_components/plan_studio/manifest.json", "utf-8")) as { version: string };

export default defineConfig({
  define: { __PLAN_STUDIO_VERSION__: JSON.stringify(manifest.version) },
  build: {
    lib: {
      entry: "frontend/src/cards/index.ts",
      formats: ["es"],
      fileName: () => "plan-studio-cards.js",
    },
    outDir: "custom_components/plan_studio/frontend",
    emptyOutDir: false,
  },
});
