import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { peisarPlugin } from "vite-plugin-peisar";
// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), peisarPlugin()],
});
