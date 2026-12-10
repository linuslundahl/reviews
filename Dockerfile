# Multi-stage Bun build. Uses standard Dockerfile syntax for Synology Container Manager.
FROM oven/bun:1-alpine AS base

ENV TZ=Europe/Stockholm
WORKDIR /usr/src/app

FROM base AS deps
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production --ignore-scripts

FROM base AS build
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --ignore-scripts
COPY . .
RUN bun run check && bun run build

FROM base AS production
ENV NODE_ENV=production
ENV PORT=8478

RUN addgroup -S app && adduser -S app -G app
COPY --from=deps /usr/src/app/node_modules ./node_modules
COPY package.json ./
COPY --from=build /usr/src/app/public ./public
COPY src/server.ts src/reviews.ts ./src/
RUN chown -R app:app /usr/src/app

USER app
EXPOSE 8478
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost:8478/api/reviews > /dev/null || exit 1

CMD [ "bun", "run", "src/server.ts" ]
