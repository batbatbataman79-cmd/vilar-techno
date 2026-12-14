import { defineConfig } from "astro/config"
export default defineConfig({
  site: process.env.SITE_URL || "http://localhost:4321",
  base: process.env.BASE_PATH || "/",
  trailingSlash: "always",
  output: "static",
  build: { inlineStylesheets: "never" },
  vite: { server: { allowedHosts: ["terminal.local"] } },
})
