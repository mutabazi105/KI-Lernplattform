import { defineConfig, loadEnv } from "vite";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const proxy = {
    "/backend": {
      target: env.BACKEND_URL || "http://127.0.0.1:8000",
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/backend/, ""),
    },
  };
  // START.bat erkennt damit den bereits laufenden Server dieses Projektordners.
  const projectMarker = {
    name: "lernwerk-project",
    configureServer(server) {
      server.middlewares.use("/__lernwerk_frontend", (request, response) => {
        response.setHeader("Content-Type", "application/json");
        response.end(JSON.stringify({ root: server.config.root }));
      });
    },
  };
  return { plugins: [projectMarker], server: { proxy }, preview: { proxy } };
});
