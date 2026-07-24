FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat git

FROM base AS deps
COPY app/package.json app/package-lock.json* ./
# @prvis/db, @prvis/pbac, @prvis/entitlements resolve via git dependency now (see
# package.json) -- no local packages/ COPY steps needed the way the old monorepo
# Dockerfile required, since this repo doesn't have those folders locally at all.
RUN npm install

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
