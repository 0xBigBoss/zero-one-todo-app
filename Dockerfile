FROM node:22

RUN curl -fsSL https://bun.sh/install | bash
ENV PATH="/root/.bun/bin:$PATH"

WORKDIR /app
COPY package.json bun.lock ./
RUN bun install
COPY . .

EXPOSE 8081 4848
