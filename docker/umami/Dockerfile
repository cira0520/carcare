# Umami built with BASE_PATH=/umami so it runs on https://$DOMAIN/umami
# (official image ignores runtime BASE_PATH and breaks on subpaths).
ARG UMAMI_REF=v2.18.1
ARG BASE_PATH=/umami

FROM node:22-alpine AS source
RUN apk add --no-cache git
WORKDIR /src
RUN git clone --depth 1 --branch "${UMAMI_REF}" https://github.com/umami-software/umami.git .

FROM node:22-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY --from=source /src/package.json /src/pnpm-lock.yaml ./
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
ENV DATABASE_URL=postgresql://user:pass@localhost:5432/dummy
RUN npm run build-docker

FROM node:22-alpine AS runner
WORKDIR /app
ARG NODE_OPTIONS=""
ARG PRISMA_VERSION=7.8.0
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_OPTIONS=${NODE_OPTIONS}
ENV BASE_PATH=/umami

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs \
  && apk add --no-cache curl libc6-compat \
  && npm install -g pnpm@10.15.1

RUN echo {} > package.json \
  && printf "allowBuilds:\n '@prisma/engines': true\n prisma: false\nverifyDepsBeforeRun: false\n" > pnpm-workspace.yaml \
  && pnpm add npm-run-all dotenv chalk semver \
       prisma@${PRISMA_VERSION} \
       @prisma/client@${PRISMA_VERSION} \
       @prisma/adapter-pg@${PRISMA_VERSION}

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts
COPY --from=builder /app/scripts ./scripts
COPY --from=builder /app/generated ./generated
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
CMD ["npm", "run", "start-docker"]
