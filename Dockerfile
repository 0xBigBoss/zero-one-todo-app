# Stage 1: install deps with bun (respects bun.lock)
FROM oven/bun:1 AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install
COPY . .

# Stage 2: app — bun-only, production build + serve
FROM deps AS app
ENV ONE_BUILD_WORKERS=0
RUN bunx one build
USER bun
EXPOSE 8081

# Stage 3: zero-cache — needs node for better-sqlite3
FROM node:22-slim AS zero-cache
WORKDIR /app
COPY --from=deps /app .
RUN npm rebuild @rocicorp/zero-sqlite3
RUN mkdir -p /tmp/zero-data && chown node:node /tmp/zero-data
USER node
EXPOSE 4848
