import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// same-origin API calls are proxied to the backend so the integration flow
// works in dev and in hosted previews (browser never calls localhost directly)
const backendProxies = Object.fromEntries(
  [
    "/user",
    "/department",
    "/sub-department",
    "/post-department",
    "/user-department",
    "/complaint-management",
    "/public-portal",
    "/data-to-export",
    "/api-docs",
    "/api-docs.json",
  ].map((p) => [p, { target: "http://127.0.0.1:3013", changeOrigin: false }])
);

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 5173,
    allowedHosts: true,
    proxy: backendProxies,
  },
});
