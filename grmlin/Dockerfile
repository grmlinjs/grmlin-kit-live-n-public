# syntax=docker/dockerfile:1
# For grmlin.config mode "ssr" + target "node". (Mode "spa" deploys to Netlify instead.)
# Build with Bun (matches bun.lock), run on Node 24.
#
#   docker build --secret id=env,src=.env.production --build-arg APP_URL=https://acme.com -t acme .
#   docker run --rm --env-file .env.production acme npm run grm:db:deploy   # migrations (release step)
#   docker run -p 3000:3000 --env-file .env.production acme
#
# The build reads .env.production through a secret mount, so the browser gets
# your sign-in buttons, uploads and PUBLIC_* settings, while no secret ends up
# in an image layer. Without --secret the build still works, with those off.
FROM oven/bun:1 AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

FROM deps AS build
COPY . .
# Marketing pages are prerendered here. APP_URL is the app's public origin;
# the sitemap uses PUBLIC_SITE_URL, or https://<domain> from grmlin.config.ts.
ARG APP_URL
ENV APP_URL=${APP_URL}
RUN --mount=type=secret,id=env,target=/app/.env.production,required=false \
  bun run build

FROM oven/bun:1 AS prod-deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json ./
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/build ./build
# `npm run grm:db:deploy` (neon/migrate.ts) applies these with production deps only.
COPY neon/migrate.ts neon/database-url.ts ./neon/
COPY neon/migrations ./neon/migrations
# Runtime env (DATABASE_URL, BETTER_AUTH_SECRET, APP_URL, RESEND_API_KEY, …) comes
# from the platform. Run `npm run grm:db:deploy` as a release step before starting.
CMD ["npm", "run", "start"]
