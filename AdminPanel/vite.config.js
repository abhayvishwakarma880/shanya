import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/admin/",  // Yahan /admin/ likhein, / nahi
  resolve: {
    alias: [{ find: "@", replacement: "/src" }],
  },
});