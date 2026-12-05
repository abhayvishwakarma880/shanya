import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/", // <-- Yahan /admin/ ki jagah / kar do
  resolve: {
    alias: [{ find: "@", replacement: "/src" }],
  },
});