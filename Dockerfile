FROM oven/bun:1 AS builder

RUN apt-get update && apt-get install -y build-essential python3 && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json bun.lock ./
RUN bun install
COPY . .
RUN bun run build

FROM node:22-slim
WORKDIR /app
COPY --from=builder /app .
EXPOSE 8081 4848
