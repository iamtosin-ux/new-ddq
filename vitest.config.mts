import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"
import path from "node:path"

/**
 * Vitest config for the Next.js app.
 *
 * Tests run under jsdom with MSW lifecycle in test/setup.ts. Keep tests
 * focused on lib/ and components/ — App Router server components
 * (layout.tsx, page.tsx with metadata exports) won't run cleanly under
 * Vitest's edge-less environment and shouldn't be tested directly.
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./"),
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./test/setup.ts"],
    css: true,
    exclude: ["node_modules", ".next", "dist"],
  },
})
