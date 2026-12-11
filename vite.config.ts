import { copyFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ command, isPreview }) => ({
  base:
    process.env.VITE_BASE_PATH ??
    (command === "build" || isPreview ? "/Estetica-Marcos/" : "/"),
  plugins: [
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
    }),
    react(),
    tailwindcss(),
    {
      name: "gh-pages-spa-fallback",
      closeBundle() {
        if (command !== "build") return;
        const distDir = fileURLToPath(new URL("./dist", import.meta.url));
        const indexHtml = resolve(distDir, "index.html");
        if (existsSync(indexHtml)) {
          copyFileSync(indexHtml, resolve(distDir, "404.html"));
        }
      },
    },
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    port: 8080,
  },
}));

