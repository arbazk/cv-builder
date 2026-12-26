import { defineConfig } from "vite";

export default defineConfig({
  build: {
    outDir: "build",
    rolldownOptions: {
      // Ant Design marks its files "use client" for server rendering, which this app does not use.
      onwarn: (warning, warn) => {
        if (warning.code !== "MODULE_LEVEL_DIRECTIVE") warn(warning);
      },
    },
  },
  server: {
    port: 3000,
    // In development the React app runs on 3000 and passes API calls to Express on 5000.
    proxy: { "/api": "http://localhost:5000" },
  },
});
