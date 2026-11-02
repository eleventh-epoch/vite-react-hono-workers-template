import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api", "/api/*"],
    },
    compatibilityDate: "2026-10-23",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./src/worker/index.ts",
    env: {
      // Plain-text variable, available as `c.env.DEFAULT_NAME`.
      DEFAULT_NAME: bindings.text<string>("Durable"),
      // Declare secrets here and set local values in `.dev.vars`
      // (see `.dev.vars.example`). Production: `pnpm exec cf workers secrets`.
      // API_TOKEN: bindings.secret(),
      // Storage bindings follow the same pattern, for example:
      // DB: bindings.d1(),
      // CACHE: bindings.kv(),
    },
    name: "vite-react-hono-workers-template",
    observability: { enabled: true },
  },
});
