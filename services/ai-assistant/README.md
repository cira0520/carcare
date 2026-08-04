# CarCare AI Assistant (RAG + Ollama + pgvector)

Production-ready **microservice** under `services/ai-assistant`.

The main Next.js app keeps Drizzle for product data. The AI subsystem uses **Prisma + pgvector** on a dedicated database, **Redis** for cache/rate-limit helpers, and **Ollama** for chat + embeddings.

## Automotive knowledge base

Bundled datasets live in `data/knowledge/` (600+ detailed OBD DTCs, 900+ skeletons,
80+ manufacturers, models/engines, OEM DTCs, TSBs/recalls).

```bash
npm run kb:generate          # regenerate JSON packs
npm run kb:import            # load into Prisma tables
npm run kb:import:embed      # + embed into pgvector for RAG
```

Importers accept JSON packs, CSV DTC tables, and PDF/MD/TXT OEM manuals.
See `data/knowledge/README.md`.

## Architecture

```
api/                Fastify REST + Swagger + JWT + rate limit + SSE streaming
application/        Use-cases (chat, search, ingest, embeddings)
domain/             Entities + ports (interfaces)
infrastructure/     Prisma, Redis, Ollama, JWT, repositories, DI container
```

Patterns: **clean architecture**, **repository ports**, **constructor/DI container**, async-first I/O.

### Guarantees

- Always **retrieve** (semantic search) before generating answers
- If `REQUIRE_RAG=true` and no chunks found → **refuse to hallucinate**
- Answers in **Markdown** with **confidence** + **citations**
- Vehicle profile auto-loaded from CarCare DB when `vehicleId` is sent
- Model switching via allow-list (`qwen3:8b`, Gemma, Llama, …)

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Liveness |
| GET | `/health/ready` | Readiness |
| GET | `/docs` | Swagger UI |
| POST | `/chat` | RAG chat (`stream: true` → SSE) |
| POST | `/search` | Semantic search |
| POST | `/embeddings` | Embed texts |
| POST | `/documents` | Ingest PDF/MD/TXT/CSV (multipart) |
| GET | `/vehicle/:vin` | VIN profile + prefix decode |
| GET | `/dtc/:code` | OBD DTC knowledge |
| GET | `/maintenance` | Maintenance intervals |

All routes except health/docs require `Authorization: Bearer <JWT>`.

JWT claims: `sub` (user id), optional `email`, `plan`.  
Signed with `AI_JWT_SECRET`, issuer `AI_JWT_ISSUER`, audience `AI_JWT_AUDIENCE`.

### Chat body

```json
{
  "question": "Analiziraj P0299",
  "vehicleId": "uuid-of-user-vehicle",
  "locale": "sr",
  "model": "qwen3:8b",
  "stream": false
}
```

Streaming: `stream: true` → `text/event-stream` events:
`meta` → `token*` → `done`.

## Automotive schema (Prisma)

Manufacturers, Models, Generations, Engine variants, VIN prefixes, ECU modules, OBD-II DTC, Manufacturer DTC, Symptoms, Causes, Repair procedures, Maintenance intervals, TSBs, Recalls, Known failures, Part numbers, Fluid specs, repair cost/time/difficulty.

RAG tables: `documents`, `document_chunks` (`vector(768)`).

## Docker (production)

Profile **`ai`** (includes Ollama + Redis + AI Postgres + AI API):

```bash
cd /opt/carcare
# ensure .env.production has AI_* vars (see .env.production.example)
docker compose -f docker-compose.prod.yml --env-file .env.production --profile ai up -d --build
```

GPU (NVIDIA): uncomment `deploy.resources` on `ollama` in `docker-compose.prod.yml` and install nvidia-container-toolkit.

Default models:

- Chat: `qwen3:8b`
- Embeddings: `nomic-embed-text`

Switch chat model per request or via `OLLAMA_CHAT_MODEL` / allow-list `OLLAMA_ALLOWED_MODELS`.

## Local development

```bash
cd services/ai-assistant
cp .env.example .env
npm install
npx prisma generate
# start pgvector + redis + ollama, then:
npm run prisma:push
npm run prisma:seed
npm run dev
```

Tests:

```bash
npm test
```

## Ingestion pipeline

1. Upload via `POST /documents` (PDF / Markdown / TXT / CSV)
2. Extract text
3. Chunk (size/overlap configurable)
4. Embed with Ollama
5. Store vectors in pgvector
6. `POST /search` / chat retrieval uses cosine distance (`<=>`)

## Security

- JWT on every mutating/query route
- Rate limiting (`RATE_LIMIT_MAX` / window)
- Structured logging (Pino)
- No answer fabrication when RAG misses (default)

## Integration with Next.js

Issue short-lived AI JWTs from the web app (shared `AI_JWT_SECRET`) and call:

`http://ai-assistant:4100/chat` from server-side code, passing the logged-in user's `vehicleId`.
