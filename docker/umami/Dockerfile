# Umami v2.18.1 with BASE_PATH=/umami — mirrors upstream Dockerfile + git clone.
# Tested build args: BASE_PATH, DATABASE_TYPE, UMAMI_REF.

FROM node:22-alpine AS source
ARG UMAMI_REF=v2.18.1
RUN apk add --no-cache git
WORKDIR /src
RUN git clone --depth 1 --branch "${UMAMI_REF}" https://github.com/umami-software/umami.git .

# deps — pnpm 9 avoids pnpm10 "Ignored build scripts" failure (Prisma/esbuild/sharp).
FROM node:22-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY --from=source /src/package.json /src/pnpm-lock.yaml ./
RUN npm install -g pnpm@9.15.4 \
  && pnpm install --frozen-lockfile

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=source /src/ .
ARG BASE_PATH=/umami
ARG DATABASE_TYPE=postgresql
ENV BASE_PATH=${BASE_PATH}
ENV DATABASE_TYPE=${DATABASE_TYPE}
ENV NEXT_TELEMETRY_DISABLED=1
ENV DATABASE_URL=postgresql://build:build@127.0.0.1:5432/umami
RUN npm run build-docker \
  && test -n "$BASE_PATH" \
  && grep -rq "$BASE_PATH" .next/static/chunks/ \
  && echo "OK: BASE_PATH=$BASE_PATH found in client bundle"

FROM node:22-alpine AS runner
WORKDIR /app
ARG NODE_OPTIONS=""
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_OPTIONS=${NODE_OPTIONS}
ENV BASE_PATH=/umami

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs \
  && npm install -g pnpm@9.15.4 \
  && apk add --no-cache curl

RUN pnpm add npm-run-all dotenv prisma@6.7.0 \
  && chown -R nextjs:nodejs node_modules/.pnpm/ 2>/dev/null || true

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/scripts ./scripts
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --chown=nextjs:nodejs entrypoint.sh ./entrypoint.sh
RUN mv ./.next/routes-manifest.json ./.next/routes-manifest-orig.json \
  && chmod +x ./entrypoint.sh

USER nextjs
EXPOSE 3000
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
CMD ["./entrypoint.sh"]
