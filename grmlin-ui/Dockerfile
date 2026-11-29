# Grmlin UI is a static site: build it, then serve build/client with nginx.
# (Most hosts don't need this: upload build/client to Netlify, Cloudflare Pages, etc.)
FROM oven/bun:1 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

FROM nginx:alpine
COPY --from=build /app/build/client /usr/share/nginx/html
