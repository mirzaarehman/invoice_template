import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // alias: {
    //   "@": path.resolve(import.meta.dirname, "client", "src"),
    //   "@shared": path.resolve(import.meta.dirname, "client", "src", "shared"),
    //   "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    // },
    alias: {
      "@": path.resolve(__dirname, "src"),
      "@shared": path.resolve(__dirname, "src", "shared"),
      "@assets": path.resolve(__dirname, "attached_assets"),
    },
  },
  root: ".",
  build: {
    // outDir: path.resolve(import.meta.dirname, "dist"),
    outDir: path.resolve(__dirname, "dist"),
    emptyOutDir: true,
  },
});
