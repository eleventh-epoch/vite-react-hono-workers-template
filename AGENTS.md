# Cloudflare Workers

STOP. Your knowledge of Cloudflare Workers APIs and limits may be outdated. Always retrieve current documentation before any Workers, KV, R2, D1, Durable Objects, Queues, Vectorize, AI, or Agents SDK task.

## Docs

- https://developers.cloudflare.com/workers/
- https://developers.cloudflare.com/cf/projects/
- MCP: `https://docs.mcp.cloudflare.com/mcp`

For all limits and quotas, retrieve from the product's `/platform/limits/` page. eg. `/workers/platform/limits`

## Commands

| Command | Purpose |
|---------|---------|
| `pnpm run dev` | Local development (`cf dev`) |
| `pnpm run build` | Generate types, type-check, and build with Vite Plus |
| `pnpm run check:deploy` | Build and validate deployment without uploading |
| `pnpm run deploy` | Build and deploy to Cloudflare |
| `pnpm run cf-typegen` | Generate TypeScript types (`cf workers types`) |

Worker configuration lives in `cloudflare.config.ts`. Run `pnpm run cf-typegen` after changing bindings; generated types live in `.cloudflare/types/index.d.ts`. Build settings, including Worker source maps, live in `vite.config.ts`.

Use the pnpm scripts above so builds retain type checking and Vite Plus integration. Wrangler commands ignore `cloudflare.config.ts`.

## Local Explorer (Debugging & Inspection)

When running `pnpm run dev`, a Local Explorer API is available for inspecting and debugging local Workers, bindings, and storage state. The API base URL is printed in the terminal when the dev server starts.

Key endpoints (relative to the dev server URL):

| Endpoint | Description |
|----------|-------------|
| `GET /cdn-cgi/local/explorer/api/local/workers` | List local Workers and their bindings |
| `GET /cdn-cgi/local/explorer/api/storage/kv/namespaces` | List KV namespaces |
| `GET /cdn-cgi/local/explorer/api/d1/database` | List D1 databases |
| `GET /cdn-cgi/local/explorer/api/r2/buckets` | List R2 buckets |
| `GET /cdn-cgi/local/explorer/api/workers/durable_objects/namespaces` | List Durable Object namespaces |
| `GET /cdn-cgi/local/explorer/api/workflows` | List Workflows |
| `POST /cdn-cgi/local/explorer/api/local/observability/query` | Run a read-only SQL query (SELECT/WITH only) over captured request traces and console logs. Tables: `spans`, `logs` (read attributes via `json(attributes)`). Example: `curl -X POST <base>/cdn-cgi/local/explorer/api/local/observability/query -H 'Content-Type: application/json' -d '{"sql":"SELECT service, name, outcome, duration_ms FROM spans WHERE parent_id IS NULL LIMIT 20"}'` |
| `POST /cdn-cgi/local/explorer/api/local/observability/clear` | Clear all captured traces and logs |

If the routes above don't cover what you need, fetch the full OpenAPI schema (large - use only as a last resort): `GET /cdn-cgi/local/explorer/api`

Use the Local Explorer to debug issues by inspecting storage state (KV keys, D1 rows, R2 objects, DO storage), viewing Worker bindings, and querying request traces and logs captured during the dev session.

## Node.js Compatibility

https://developers.cloudflare.com/workers/runtime-apis/nodejs/

## Errors

- **Error 1102** (CPU/Memory exceeded): Retrieve limits from `/workers/platform/limits/`
- **All errors**: https://developers.cloudflare.com/workers/observability/errors/

## Product Docs

Retrieve API references and limits from:
`/kv/` · `/r2/` · `/d1/` · `/durable-objects/` · `/queues/` · `/vectorize/` · `/workers-ai/` · `/agents/`

## Best Practices (conditional)

If the application uses Durable Objects or Workflows, refer to the relevant best practices:

- Durable Objects: https://developers.cloudflare.com/durable-objects/best-practices/rules-of-durable-objects/
- Workflows: https://developers.cloudflare.com/workflows/build/rules-of-workflows/

## API contracts and frontend data fetching

All frontend API data fetching must use Orval-generated SWR hooks or plain fetchers. Use SWR hooks for cached queries that benefit from caching, deduplication, and revalidation. Orval-generated plain fetchers may be called directly in click handlers where they fit better; callers must manage loading, errors, and returned data themselves. Both use the generated types and shared transport. Define request and response schemas in the Worker feature's `schemas.ts` using Zod. Follow https://honohub.dev/docs/openapi/zod: validate every request input with the shared `validate(target, schema)` helper from `#worker/shared/validation` (it wraps `hono-openapi`'s validator and returns a 400 `VALIDATION_ERROR`), and consume parsed values via `c.req.valid()`. Throw `AppError` from `#worker/shared/errors` for expected failures and log with `#worker/shared/logger`. Use stable `operationId` values in `describeRoute`, and `resolver(responseSchema)` in response documentation. Validate outgoing response bodies with the same Zod schema using `.parse()` before returning them. Document every response status and body.

Run `pnpm run api:generate` after API changes. It exports the Hono OpenAPI contract to `openapi/openapi.json` and regenerates `src/react-app/shared/api/generated/client.ts`. Commit both artifacts; never hand-edit them. Development, builds, and checks regenerate automatically. The same spec is served at `/api/openapi.json`. Keep generating SWR query and mutation hooks, and use generated hooks or plain fetchers in features according to the guidance above; do not add handwritten fetch calls, Axios clients, Hono RPC clients, or duplicate frontend DTOs. See `src/worker/features/greeting/` and `src/react-app/features/home/` for a query and a mutation end to end, and the README's Conventions section for project structure.
