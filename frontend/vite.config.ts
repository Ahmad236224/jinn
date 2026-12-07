import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// When the build is served from WordPress (e.g. /jinn/frontend/dist), set
// VITE_BASE in .env so asset URLs resolve. Defaults to root for `npm run dev`.
export default defineConfig({
  base: process.env.VITE_BASE || "/",
  plugins: [react()],
  server: { port: 5173 },
});
