# syntax=docker/dockerfile:1
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat

FROM base AS deps
# @prvis/db, @prvis/pbac, @prvis/entitlements, @prvis/storage are vendored as local
# files (packages/), not git dependencies -- npm has a known, longstanding bug where
# git+https:// GitHub URLs get silently rewritten to ssh:// internally, before any
# git config url.insteadOf rewrite can intercept it (confirmed via multiple real,
# independent bug reports, some dating back to 2017, still occurring). Fighting that
# with SSH keys/secrets was more fragile than just vendoring the source directly --
# no network access needed for these four packages at all during the build.
COPY packages/ /packages/
COPY app/package.json app/package-lock.json* ./
RUN npm install

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /packages /packages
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
