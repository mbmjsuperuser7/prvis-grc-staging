# syntax=docker/dockerfile:1
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat git

FROM base AS deps
COPY app/package.json app/package-lock.json* ./
# @prvis/db, @prvis/pbac, @prvis/entitlements are PRIVATE repos, resolved via git
# dependency (see package.json). Needs real authentication to fetch during the
# build -- using a BuildKit secret mount so the token is used only for this RUN
# step and never persisted in any image layer (a plain ARG/ENV would leak it into
# image history permanently, which a --mount=type=secret does not).
RUN --mount=type=secret,id=github_token \
    git config --global url."https://x-access-token:$(cat /run/secrets/github_token)@github.com/".insteadOf "https://github.com/" \
    && npm install

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY app/ .
RUN npx next build

FROM base AS runner
ENV NODE_ENV=production
RUN addgroup -g 1001 nodejs && adduser -S nextjs -u 1001
RUN mkdir -p /app/.next/cache && chown -R nextjs:nodejs /app
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
USER nextjs
EXPOSE 3002
ENV PORT=3002
ENV HOSTNAME=0.0.0.0
CMD ["node", "server.js"]
