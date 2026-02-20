FROM oven/bun:1

WORKDIR /app
COPY package.json bun.lock ./
RUN bun install
COPY . .

ENV ONE_BUILD_WORKERS=0
RUN bunx one build

EXPOSE 8081 4848
