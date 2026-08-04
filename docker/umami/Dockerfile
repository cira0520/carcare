# Umami v2.18.1 built with BASE_PATH=/umami for https://$DOMAIN/umami
# Dockerfile aligned with upstream v2.18.1 (not master — different layout).

FROM node:22-alpine AS source
ARG UMAMI_REF=v2.18.1
RUN apk add --no-cache git
WORKDIR /src
RUN git clone --depth 1 --branch "${UMAMI_REF}" https://github.com/umami-software/umami.git .

FROM node:22-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY --from=source /src/package.json /src/pnpm-lock.yaml ./
# pnpm 10+ blocks postinstall scripts unless strictDepBuilds is disabled (Prisma, esbuild, sharp).
RUN npm install -g pnpm@10.15.1 \
  && printf 'strictDepBuilds: false\n' > pnpm-workspace.yaml \
  && pnpm install --frozen-lockfile

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=source /src/ .
ARG BASE_PATH=/umami
ENV BASE_PATH=${BASE_PATH}
ENV NEXT_TELEMETRY_DISABLED=1
ENV DATABASE_TYPE=postgresql
ENV DATABASE_URL=postgresql://umami:umami@postgres:5432/umami
RUN npm run build-docker

FROM node:22-alpine AS runner
WORKDIR /app
ARG NODE_OPTIONS=""
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_OPTIONS=${NODE_OPTIONS}
ENV BASE_PATH=/umami

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs \
  && npm install -g pnpm@10.15.1 \
  && apk add --no-cache curl

RUN printf 'strictDepBuilds: false\n' > pnpm-workspace.yaml \
  && pnpm add npm-run-all dotenv prisma@6.7.0 \
  && chown -R nextjs:nodejs node_modules/.pnpm/ 2>/dev/null || true

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/scripts ./scripts
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
RUN mv ./.next/routes-manifest.json ./.next/routes-manifest-orig.json

USER nextjs
EXPOSE 3000
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
CMD ["pnpm", "start-docker"]
