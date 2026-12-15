# vite-react-hono-workers-template

A React single-page application with a Hono API, deployed as one Cloudflare Worker. The [official Cloudflare template for this stack](https://github.com/cloudflare/templates/tree/main/vite-react-template) is outdated; this one moves to Vite+ and the `cf` CLI and adds some opinions:

1. **Ultracite lint and format rules** – especially helpful for keeping AI output readable.
2. **A typed API contract without RPC** – Zod schemas on the Worker produce an OpenAPI spec, and Orval generates typed SWR hooks and fetchers from it.
3. **Wouter routing** – the simplest router for a single-page application.
4. **Feature-first structure** – conventions documented below that hold up as the project grows.
5. **Unit and end-to-end tests** – Vitest, plus a Playwright smoke test against the production build.

<!-- dash-content-end -->

## Getting started

Create a repository from this template, then install with pnpm `12.15.0` (pinned in `package.json`) on Node.js 24 LTS or newer:

```bash
gh repo create my-app --template jainil/vite-react-hono-workers-template --private --clone
```

```bash
pnpm install
```

```bash
pnpm run dev
```

The app runs at [http://localhost:5173](http://localhost:5173). For local secrets or variable overrides, copy `.dev.vars.example` to `.dev.vars`.

### Template cleanup checklist

- [ ] Replace the package name and description in `package.json`, and review its `cloudflare` metadata (label, preview images, categories, publishing intent).
- [ ] Replace `worker.name` in `cloudflare.config.ts` and set `compatibilityDate` to today's date.
- [ ] Replace the README title, copy and clone command, and point `src/react-app/shared/lib/repository.ts` at your repository (or remove the GitHub links in the layout, home and about pages).
- [ ] Replace the title and favicon in `index.html`; add a description and social preview metadata.
- [ ] Replace the `Template API` title and version in `src/worker/openapi.ts`.
- [ ] Delete the demo pages in `src/react-app/features/home` and `features/about`, their routes and unused assets; adjust the tokens in `styles/globals.css` and the header in `app/layouts/app-layout.tsx`.
- [ ] Replace the greeting feature and `DEFAULT_NAME` variable with your first real feature; update its Worker, frontend and smoke tests.

## Scripts

| Command | Purpose |
| --- | --- |
| `pnpm run dev` | Regenerate the API client and start local development |
| `pnpm run check` | Regenerate, then format check, type-aware lint and type check |
| `pnpm test` | Vitest suites plus the native Node Worker test |
| `pnpm run test:coverage` | The same with V8 coverage (80% thresholds) in `coverage/` |
| `pnpm run test:smoke` | Playwright smoke test against the built app |
| `pnpm run api:generate` | Export `openapi/openapi.json` and regenerate the Orval client |
| `pnpm run cf-typegen` | Regenerate `Env` types from `cloudflare.config.ts` |
| `pnpm run build` / `preview` | Production build / serve it in the local Workers runtime |
| `pnpm run check:deploy` | Build and validate deployment without uploading |
| `pnpm run deploy` | Build and deploy to Cloudflare |

Worker configuration (bindings, variables, assets) lives in `cloudflare.config.ts`; build, lint, format and test configuration lives in `vite.config.ts`. Stream production logs with `pnpm exec wrangler tail <worker-name>`.

CI (`.github/workflows/ci.yml`) runs `check`, coverage, a deploy dry run and the smoke test, and fails if the committed OpenAPI spec or generated client is stale.

## Folder structure

```text
src/
├── react-app/
│   ├── main.tsx                 # Bootstrap and global styles
│   ├── app.tsx                  # Error boundary, providers, routes
│   ├── app/
│   │   ├── error-boundary.tsx
│   │   ├── layouts/app-layout.tsx   # Header, navigation and <main>
│   │   ├── not-found-page.tsx
│   │   ├── providers.tsx        # SWRConfig (retry policy)
│   │   └── routes.tsx           # Top-level Wouter routes and fallback
│   ├── features/                # Demo: home (API playground) and about
│   ├── shared/api/
│   │   ├── request.ts           # Transport and ApiError used by generated code
│   │   └── generated/client.ts  # Orval output – never edit
│   ├── styles/globals.css       # Design tokens, reset and base element styles
│   └── test/                    # jsdom setup and renderWithProviders
└── worker/
    ├── index.ts                 # Worker entry point
    ├── app.ts                   # Middleware, route composition, error handling
    ├── types.ts                 # Hono env: generated Env bindings and variables
    ├── features/greeting/       # routes.ts, schemas.ts, routes.test.ts
    ├── shared/
    │   ├── errors.ts            # ApiError schema, AppError, error handler
    │   ├── logger.ts            # Structured logging
    │   └── validation.ts        # validate(): Zod input validation and docs
    └── test/env.ts              # Bindings for Node tests
```

## Conventions

### Frontend

A feature owns its pages, components, hooks and styles, and can grow into `routes.tsx`, `pages/`, `components/`, `hooks/` and `utils.ts`.

- Keep pages thin: compose the screen, read route parameters and call hooks.
- Dependencies flow `app` → `features` → `shared`. Shared code never imports features; promote code to `shared/` (`ui/`, `components/`, `hooks/`, `lib/`) only when several features need it.
- Server data lives in SWR through generated hooks, URL state in the URL, and transient UI state in components. Add shared client state only for state that spans features.
- Add `app/layouts/`, `app/guards/` and `app/paths.ts` when needed. Client guards do not replace API authorization.
- Lazy-load substantial pages with `React.lazy` and Suspense.
- Style components with the CSS variables in `styles/globals.css` rather than raw colours or sizes; keep feature styles beside the feature. Set each page's title with a React `<title>` element.
- Colocate tests and styles. Render components that use SWR with `renderWithProviders` from `~/test/render` for an isolated cache.

Routing is explicit. Give larger features their own `routes.tsx` and mount them with a nested route; each nested `Switch` needs its own fallback, and `~/` navigates from the application root. See [Wouter route nesting](https://github.com/molefrog/wouter#route-nesting).

```tsx
<Route path="/projects" nest>
  <ProjectRoutes />
</Route>
```

### Worker

Group code by feature and mount each feature router at `/api/<feature>` in `app.ts`. Add layers only when a feature needs them:

| File | Responsibility |
| --- | --- |
| `routes.ts` | Validate requests, enforce access, call services, return responses |
| `schemas.ts` | Zod request and response schemas |
| `service.ts` | Business rules and multi-step operations |
| `repository.ts` | Persistence |

- Keep Hono `Context` in the HTTP layer; pass plain values and bindings (`c.env.DB`) into services.
- Throw `AppError(status, code, message, details?)` for expected failures; the shared handler returns it as an `ApiError` body. Other `HTTPException`s map to a status-specific code (`UNAUTHORIZED`, `CONFLICT`, …), and anything else becomes a logged, generic 500.
- Log with `log(level, event, fields)` so Workers Logs can index the fields. Every `/api` response carries an `X-Request-Id`, also available as `c.get("requestId")`.
- Declare bindings, variables and secrets in `cloudflare.config.ts` (see the commented examples) and run `pnpm run cf-typegen`. Never duplicate binding types. `scripts/fix-worker-types.ts` marks the generated types folder as CommonJS so its config import resolves under NodeNext; without it, every `Env` binding is silently `any`.
- Use the `#worker/*` imports from `package.json`. Relative imports need `.ts`, and only erasable TypeScript syntax is allowed (no parameter properties or enums), because `api:generate` and the native test run the source with Node's type stripping.

Security headers come from Hono's `secureHeaders()` for API responses and from `public/_headers` for static assets, which also marks fingerprinted `/assets/*` as immutable.

### API contracts

1. Define Zod request and response schemas in `worker/features/<feature>/schemas.ts`. Give shared shapes a `.meta({ ref })` so they become named OpenAPI components.
2. In `routes.ts`, document the route with `describeRoute` (a stable `operationId`, plus every status and body via `resolver` and `errorResponse`). Validate every input with `validate("query" | "json" | "param" | …, schema)`, read it with `c.req.valid()`, and `.parse()` the response body before returning it.
3. Run `pnpm run api:generate` and commit `openapi/openapi.json` and `src/react-app/shared/api/generated/client.ts`. Dev, build and check regenerate them automatically.
4. On the frontend, use generated SWR hooks for queries (`useGetGreeting`) and mutations (`useCreateGreeting`), or generated plain fetchers in event handlers. Failures reject with `ApiError` from `shared/api/request.ts`, carrying `status`, `code`, `message` and `details`. Never add handwritten fetch calls, other HTTP clients, Hono RPC clients or duplicate DTOs.

The spec is also served at `/api/openapi.json`.

## Testing

Tests sit beside the code they cover as `*.test.ts(x)`. React suites run in jsdom and Worker suites in Node; pass bindings to `app.request(path, init, testEnv)`. `scripts/worker-native.test.ts` additionally loads the Worker entry point with Node's built-in TypeScript support.

These Node tests exercise Hono routing, not the Workers runtime or real bindings. When you add D1, KV, Durable Objects or similar, add runtime integration tests with [the Workers Vitest integration](https://developers.cloudflare.com/workers/testing/vitest-integration/) as a separate Vitest project; check that it supports the installed Vitest version first.

The Playwright smoke test builds the app, serves it on `127.0.0.1:4173` in the local Workers runtime and checks the home page, the API query and mutation, asset headers, the SPA fallback for unknown pages and the JSON 404 for unknown API routes, with nothing mocked. Install Chromium once (`--with-deps` on Linux):

```bash
pnpm exec playwright install chromium
```

```bash
pnpm run test:smoke
```

`/api` and `/api/*` are routed to the Worker before static assets, so API navigations get JSON rather than the SPA shell ([SPA routing](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/#advanced-routing-control)).

## CI runners

Set the GitHub Actions repository variable `USE_SELF_HOSTED_RUNNERS` to `true` to run CI on a trusted runner with Playwright's Chromium dependencies installed or permission to install them. The runner must have the `self-hosted`, `linux`, and `x64` labels. Self-hosted jobs skip remote pnpm cache restores and saves. Leave the variable unset or set it to `false` to use GitHub-hosted `ubuntu-latest` with pnpm caching. Fork pull requests and Dependabot runs stay on GitHub-hosted runners. Use isolated, ephemeral runners for pull requests.
