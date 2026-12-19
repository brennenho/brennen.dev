import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    // Let Vite process the CSS modules imported by the tweet components.
    server: { deps: { inline: ["react-tweet"] } },
  },
});
