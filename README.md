# Todo App — One + Zero + on-zero

Toy todo app demonstrating the full OneStack: [One](https://github.com/onejs/one) framework, [Zero](https://github.com/rocicorp/mono) sync engine, and [on-zero](https://github.com/onejs/on-zero) DRY wrapper.

## Architecture

```
Browser (SPA)
  ├── One framework (Vite + React + file-system routing)
  ├── on-zero client (createZeroClient → ProvideZero, useQuery, zero.mutate)
  └── @rocicorp/zero client (local normalized datastore, WebSocket sync)
        │
        ▼ WebSocket
  zero-cache (port 4848)
  ├── SQLite replica of Postgres (read path)
  ├── Forwards custom mutations to --mutate-url (write path)
  └── Forwards custom queries to --query-url (query transform)
        │
        ▼ HTTP POST
  One API routes (port 8081)
  ├── /api/zero/push  → on-zero server handleMutationRequest
  └── /api/zero/pull  → on-zero server handleQueryRequest
        │
        ▼ pg
  PostgreSQL (port 5432, wal_level=logical)
```

## Quick Start

```bash
# 1. Install
bun install

# 2. Configure environment
cp .env.example .env

# 3. Trust native build scripts (required for zero-cache SQLite bindings)
bun pm trust @rocicorp/zero-sqlite3 @swc/core

# 4. Start Postgres
npm run db:up
npm run db:seed

# 5. Start zero-cache (in a separate terminal)
npm run zero-cache

# 6. Start dev server (in a separate terminal)
npm run dev

# 7. Open browser
open http://localhost:8081
```

## Teardown

```bash
# Stop zero-cache and dev server (Ctrl+C in their terminals)
npm run db:down
```

## Public Toy Mode Notes (Intentional)

This app is intentionally open to the public, but still follows Zero's server trust boundary:

- Any browser can request a session from `/api/session`.
- Server routes (`/api/zero/push`, `/api/zero/pull`) require a signed session token.
- Mutations derive identity from server `authData` (`ctx.authData`), not client-provided `userId`.

This keeps the toy app open while preventing trivial identity spoofing and unauthenticated write access to Zero endpoints.

## Project Structure

```
todo-app/
├── app/
│   ├── _layout.tsx              # Root layout, wraps app in ZeroProvider
│   ├── index.tsx                # Todo list UI (add, toggle, delete)
│   └── api/zero/
│       ├── push+api.ts          # Server-side mutation endpoint
│       └── pull+api.ts          # Server-side query transform endpoint
├── src/
│   ├── data/
│   │   ├── schema.ts            # Zero createSchema (tables + relationships)
│   │   ├── models/
│   │   │   └── todo.ts          # on-zero model: schema + permissions + mutations
│   │   ├── queries/
│   │   │   └── todo.ts          # on-zero query: plain function using zql
│   │   └── generated/           # on-zero generate output (do not edit)
│   │       ├── models.ts        # Re-exports all models
│   │       ├── tables.ts        # Re-exports table schemas
│   │       ├── types.ts         # TypeScript types from schemas
│   │       ├── groupedQueries.ts # Namespaced query re-exports
│   │       └── syncedQueries.ts # defineQuery wrappers for server
│   └── zero/
│       ├── client.ts            # createZeroClient setup
│       ├── server.ts            # createZeroServer setup
│       └── types.ts             # on-zero Config type augmentation
├── scripts/
│   └── seed.sql                 # Postgres schema + seed data
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## How on-zero Works

### Models

A model co-locates table schema, permissions, and mutations in one file:

```ts
// src/data/models/todo.ts
import { string, boolean, number, table } from '@rocicorp/zero'
import { mutations, serverWhere } from 'on-zero'

export const schema = table('todo')
  .columns({
    id: string(),
    title: string(),
    completed: boolean(),
    createdAt: number().from('created_at'),  // maps TS name → Postgres column
  })
  .primaryKey('id')

export const permissions = serverWhere('todo', (_eb, auth) => Boolean(auth?.id))

export const mutate = mutations(schema, permissions, {
  // custom mutations alongside auto-generated CRUD (insert/update/delete/upsert)
  async add(ctx, props: { id: string; title: string }) {
    await ctx.tx.mutate.todo.insert({ ... })
  },
})
```

### Queries

Plain functions using the `zql` global builder:

```ts
// src/data/queries/todo.ts
import { zql } from 'on-zero'

export const allTodos = () => {
  return zql.todo.orderBy('createdAt', 'desc')
}
```

### Code Generation

`on-zero generate src/data` scans `models/` and `queries/` directories and produces glue files in `generated/`. Run after changing models or queries:

```bash
bun on-zero generate src/data
bun on-zero generate src/data --watch  # watch mode
```

### Client Setup

```ts
import { createZeroClient } from 'on-zero'
const { ProvideZero, useQuery, zero } = createZeroClient({ schema, models, groupedQueries })
```

- `ProvideZero` — React provider wrapping the app, connects to zero-cache
- `useQuery(queryFn)` — reactive hook, returns `[data, status]`
- `zero.mutate.tableName.mutationName(args)` — fire mutations

### Server Setup

Required for on-zero mutations to persist. on-zero wraps all mutations (including CRUD) as custom mutators, which zero-cache forwards to your mutate endpoint.

```ts
import { createZeroServer } from 'on-zero/server'
const zeroServer = createZeroServer({ schema, models, database: DATABASE_URL, queries, createServerActions: () => ({}) })
```

## Gotchas & Lessons Learned

### 1. zero-cache in production mode requires admin password

This app now defaults to secure settings (`NODE_ENV=production` in Docker), so set `ZERO_ADMIN_PASSWORD` in `.env`.

### 2. on-zero mutations require a server-side endpoint

on-zero wraps ALL mutations (including built-in CRUD like insert/update/delete) as Zero custom mutators. Zero custom mutators require zero-cache to be configured with `--mutate-url` pointing to your push endpoint.

Without this, mutations appear optimistically then silently revert. The error in zero-cache logs:

```
A ZERO_MUTATE_URL must be set in order to process custom mutations.
```

Fix: create API routes and pass `--mutate-url` / `--query-url` to zero-cache.

### 3. Vite SSR must externalize on-zero and @rocicorp/zero

on-zero uses module-level global state (`setSchema()`, `zql` builder) that must be shared across all imports. Vite's SSR module runner creates isolated module instances by default, breaking this shared state.

Symptom: `"Haven't called createZeroClient or createZeroServer yet!"` errors in zero-cache logs when transforming queries.

Fix in `vite.config.ts`:

```ts
export default defineConfig({
  ssr: {
    external: [
      'pg',
      'on-zero',
      'on-zero/server',
      '@rocicorp/zero',
      '@rocicorp/zero/pg',
      '@rocicorp/zero/server',
    ],
  },
})
```

### 4. Bun blocks native postinstall scripts by default

`@rocicorp/zero-sqlite3` needs to build a native SQLite binding. Bun blocks this unless you explicitly trust the package:

```bash
bun pm trust @rocicorp/zero-sqlite3 @swc/core
```

Without this, zero-cache fails with `Could not locate the bindings file`.

### 5. Postgres needs `wal_level=logical`

Zero's change detection reads the Postgres WAL. Without logical replication enabled, zero-cache can't sync changes:

```bash
docker run -d ... postgres:16-alpine postgres -c wal_level=logical
```

### 6. Column name mapping with `.from()`

Zero schema uses TypeScript-friendly camelCase names. Map to Postgres snake_case columns:

```ts
createdAt: number().from('created_at')
```

### 7. `kvStore: "mem"` in on-zero's ProvideZero

on-zero's `createZeroClient` hardcodes `kvStore: "mem"` in the ZeroProvider. This means the client store is in-memory only — data doesn't persist across page refreshes, which is fine for dev but worth knowing. Each refresh re-syncs from zero-cache.

### 8. The `server` prop on ZeroProvider is deprecated

Use `cacheURL` instead:

```tsx
<ProvideZero cacheURL="http://localhost:4848" ... />
```

### 9. Startup order matters

The three processes have hard dependencies:

```
Postgres → zero-cache → One dev server (functional)
```

zero-cache will crash if Postgres isn't running. The dev server will start without zero-cache, but mutations silently fail until zero-cache connects. If you see `PushProcessor Failed to parse push body` or `TransformRequest Failed to parse query request` in dev server logs, it usually means zero-cache forwarded a request before the server-side modules were properly initialized (e.g., before the SSR externals fix). Restart both zero-cache and the dev server after config changes.

### 10. Zero requires real Postgres — PGlite won't work

Zero cannot use [PGlite](https://pglite.dev/) (Postgres-in-WASM) as its upstream database. zero-cache depends on:

- **Logical replication** (`wal_level=logical`) to detect row changes
- **Replication slots** to maintain position in the WAL stream
- **Publications** to control which tables replicate
- **Event triggers** to detect schema changes

PGlite runs Postgres in single-process WASM mode — no background workers, no WAL senders, no logical replication. These are fundamental Postgres server features that can't exist in a single-process WASM build.

### 11. on-zero `createZeroServer` has more capabilities than the toy app uses

The server object returned by `createZeroServer` exposes several useful methods beyond HTTP handlers:

```ts
const zeroServer = createZeroServer({ ... })

// HTTP handlers (used in API routes)
zeroServer.handleMutationRequest({ authData, request })
zeroServer.handleQueryRequest({ authData, request })

// Direct server-side mutations (useful for seeds, cron jobs, scripts)
await zeroServer.mutate(async (tx, mutators) => {
  await mutators.todo.insert({ id: '...', title: '...', completed: false, createdAt: Date.now() })
})

// Direct query execution
const todos = await zeroServer.query((q) => q.todo.orderBy('createdAt', 'desc'))

// Raw transaction access
await zeroServer.transaction(async (tx) => {
  const result = await tx.run(someQuery)
})
```

It also accepts `validateQuery` and `validateMutation` hooks for request-level authorization, and `defaultAllowAdminRole` for admin bypass modes (`'all'` | `'queries'` | `'mutations'` | `'off'`).

### 12. on-zero auth wiring: `authData` flows through three places

Auth in on-zero requires consistent `authData` across three integration points:

1. **`ProvideZero`** (client) — sends `auth` token and `authData` for client context
2. **`push+api.ts`** (server) — verifies token and passes `authData` to `handleMutationRequest`
3. **`pull+api.ts`** (server) — verifies token and passes `authData` to `handleQueryRequest`

In this app, `/api/session` issues a signed anonymous session token so anyone can join, but requests are still authenticated at the server boundary. In a production app, replace session issuance with real login/session identity. The `on-zero` Config type augmentation (`src/zero/types.ts`) keeps all three locations type-safe.

### 13. Zero auth rules this repo follows

Based on Zero docs:

- Do not trust mutator args for identity/credentials.
- Derive identity from server auth context.
- Return `401/403` for unauthorized mutate/query requests.
- Treat `userID` as a client partition key, not an auth boundary.

If switching to cookie-only auth (instead of `Authorization: Bearer`), configure zero-cache cookie forwarding (`ZERO_QUERY_FORWARD_COOKIES`, `ZERO_MUTATE_FORWARD_COOKIES`) and use secure/same-site cookie settings.

References:
- https://zero.rocicorp.dev/docs/auth
- https://zero.rocicorp.dev/docs/mutators
- https://zero.rocicorp.dev/docs/zero-cache-config

### 14. on-zero's client recreates Zero on auth change

When `authData` changes on `ProvideZero`, on-zero recreates the mutators via `useMemo` keyed on `authData`, which causes `ZeroProvider` to create a fresh Zero instance. This means auth changes trigger a full re-sync from zero-cache. This is intentional — permissions may differ per user, so the local store needs to be rebuilt.

### 15. `ONE_BUILD_WORKERS=0` required for Docker/bun builds

`one build` uses Node's `worker_threads` for parallel static route building. Bun's `worker_threads` implementation is incomplete — the worker pool crashes during the build with errors like `TypeError: (intermediate value).on is not a function`.

Setting `ONE_BUILD_WORKERS=0` disables the worker pool and falls back to async concurrency in the main thread. With workers disabled, bun handles the build fine — no need for a separate node runtime:

```dockerfile
ENV ONE_BUILD_WORKERS=0
RUN bunx one build
```

This produces `dist/buildInfo.json` and the full production bundle, which `one serve` then serves.

## Debugging Tips

### Reading zero-cache logs

zero-cache is the most informative process for debugging sync issues. Key log patterns:

| Log message | Meaning |
|-------------|---------|
| `A ZERO_MUTATE_URL must be set` | Missing `--mutate-url` flag |
| `Haven't called createZeroClient or createZeroServer yet!` | SSR module isolation — add packages to `ssr.external` |
| `PushProcessor Failed to parse push body` | Malformed request reaching the push endpoint (often transient during dev restarts) |
| `TransformRequest Failed to parse query request` | Same, but for queries |

### Reading dev server logs

The One dev server logs routing activity. Watch for:

- `[one] routing error /api/zero/push: ...` — server-side API route crashed
- `SSR handler didn't send a response` — the API route threw before returning a Response
- `[vite] Internal server error: require is not defined` — a CJS module isn't in `ssr.external`

### Quick health check

After starting all three processes, verify the stack is working:

```bash
# Check Postgres
psql "$DATABASE_URL" -c "SELECT count(*) FROM todo"

# Check zero-cache is syncing (should return JSON)
curl -s http://localhost:4848/ | head -1

# Check dev server
curl -s http://localhost:8081/ | head -5
```

## Potential Improvements

Things worth doing if this grows beyond a toy:

- **Error handling in API routes** — the push/pull endpoints can still be wrapped with structured JSON errors for cleaner client diagnostics.
- **Account auth** — current auth is signed anonymous sessions. Add real login if identity needs to be persistent across devices.
- **Operational cleanup** — add background retention cleanup for activity/presence rows if running this long-term.
- **Optimistic UI feedback** — `useQuery` returns `[data, status]` where `status` includes connection state. Use it to show loading/offline indicators.
- **`generate:watch` in dev** — run `npm run generate:watch` alongside the dev server so model/query changes auto-generate glue code.

## npm Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start One dev server (port 8081) |
| `npm run zero-cache` | Start zero-cache with mutate/query URLs (port 4848) |
| `npm run db:up` | Start Postgres Docker container |
| `npm run db:down` | Stop and remove Postgres container |
| `npm run db:seed` | Create todo table and insert seed data |
| `npm run generate` | Run on-zero code generation |
| `npm run generate:watch` | Run on-zero generation in watch mode |
| `npm run build` | Production build |
| `npm run serve` | Serve production build |

## Version Reference

| Package | Version |
|---------|---------|
| one | 1.9.5 |
| @rocicorp/zero | 0.25.12 |
| on-zero | 0.1.30 |
| react | 19.1.0 |
| vite | 7.x |
| node | 22.x |
| bun | 1.3.9 |
| postgres | 16-alpine |
