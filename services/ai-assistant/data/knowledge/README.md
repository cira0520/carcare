# Automotive Knowledge Base

Structured OE-oriented knowledge for CarCare AI RAG.

## Bundled datasets (`data/knowledge/`)

| File | Contents |
|------|----------|
| `obd-generic-dtcs.json` | Detailed generic OBD-II DTCs (P/B/C/U) with symptoms, causes, diagnostic steps, procedures, costs, labor, OEM parts |
| `obd-generic-skeletons.json` | Lightweight coverage across SAE code space |
| `obd-code-families.json` | Family meaning templates (P0/P1/…/U1) for RAG fallback |
| `manufacturers.json` | Major manufacturers worldwide + VIN WMI prefixes |
| `manufacturer-dtcs.json` | OEM-specific DTCs |
| `models-engines.json` | Popular models, generations, engines, maintenance, fluids, known failures |
| `tsbs-recalls.json` | TSB + recall rows (examples clearly labeled) |
| `samples/sample-dtcs.csv` | CSV importer smoke sample |

Regenerate:

```bash
npm run kb:generate
```

## Import into Postgres (Prisma)

```bash
export AI_DATABASE_URL=postgresql://...
npm run kb:import                 # structured tables only (stub embeddings)
npm run kb:import:embed           # also materialize RAG docs + pgvector embeddings via Ollama
npm run kb:import -- --file ./data/knowledge/samples/sample-dtcs.csv
npm run kb:import -- --file ./manuals/focus-workshop.pdf --embed
```

Supported ingest inputs:

- **JSON** knowledge packs (auto-detected by filename)
- **CSV** DTC tables (`code,titleEn,meaningEn,...`)
- **PDF / Markdown / TXT** OEM or service manuals → extract → chunk → embed

## Schema coverage

Manufacturers, models, generations, engines, VIN prefixes, ECU modules, OBD + manufacturer DTCs, symptoms, causes, **diagnostic steps**, repair procedures (cost / labor / difficulty), part numbers, fluid specs, maintenance intervals, TSBs, recalls, known failures, code families, import audit log.

## RAG

`embedKnowledgeBase()` converts DTC/TSB/recall/maintenance rows into Markdown documents stored in `documents` / `document_chunks` with `vector(768)` embeddings for `POST /search` and `POST /chat`.
