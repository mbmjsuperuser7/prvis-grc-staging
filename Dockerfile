# syntax=docker/dockerfile:1
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat

FROM base AS deps
# @prvis/db, @prvis/pbac, @prvis/entitlements, @prvis/storage are vendored as local
# files (app/packages/) instead of git dependencies -- npm has a known, longstanding
# bug where git+https://github.com URLs get silently rewritten to ssh:// internally,
# before any git config url.insteadOf rewrite can intercept it (confirmed via
# multiple real, independent bug reports, some dating to 2017, still occurring).
# Nested INSIDE app/ (not a sibling) so Node's module resolution can actually find
# app/node_modules when resolving imports from the vendored package code -- a
# sibling directory would be invisible to Node's normal upward directory walk.
# Their own transitive dependencies (mongodb, @aws-sdk/*) are added directly to
# app/package.json itself, since a plain file: reference doesn't auto-install a
# vendored package's own separate dependencies the way real npm workspaces would.
COPY app/package.json app/package-lock.json* ./
COPY app/packages/ ./packages/
RUN npm install

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/packages ./packages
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
