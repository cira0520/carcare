# Lokalni AI asistent (Ollama) na VPS — bez plaćenih API-ja

CarCare već koristi OpenAI-kompatibilan `/chat/completions` klijent.
Na VPS-u pokrećeš **Ollama** u Docker-u, a web app ga vidi kao lokalni model.

Specijalizacija:
- lokalni system prompt (DTC + osnovna dijagnostika)
- ugrađena DTC referentna baza (`src/features/advisor/dtc-knowledge.ts`)
- nema potrebe za OpenAI / Groq / OpenRouter ključem

## Zahtevi

| Resurs | Minimum | Preporuka |
|--------|---------|-----------|
| RAM | 4 GB slobodno | 8 GB+ |
| Disk | ~3–6 GB za model | SSD |
| CPU | 2+ vCPU | 4 vCPU |
| GPU | nije obavezno | NVIDIA ubrzava |

Predloženi model: **`qwen2.5:3b`** (dobar odnos kvalitet/RAM za DTC i kratka pitanja).

Alternatives: `llama3.2:3b`, `phi3:mini`.

## Instalacija na VPS

```bash
cd /opt/carcare
git pull origin main
```

U `.env.production` dodaj / izmeni:

```bash
# Lokalni AI (Ollama u Docker mreži)
OPENAI_BASE_URL=http://ollama:11434/v1
OPENAI_MODEL=qwen2.5:3b
OPENAI_API_KEY=local
OLLAMA_MODEL=qwen2.5:3b
```

Pokreni stack **sa** local-ai profilom:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production --profile local-ai up -d --build
```

Prvi `ollama pull` traje nekoliko minuta. Provera:

```bash
docker logs -f carcare-ollama-init
docker exec -it carcare-ollama ollama list
curl -s http://127.0.0.1:11434/api/tags   # samo ako si mapirao port; inače iz web kontejnera:
docker exec -it carcare-web wget -qO- http://ollama:11434/api/tags
```

Admin panel → **AI**:
- Preset: **Ollama (local VPS)**
- Base URL: `http://ollama:11434/v1`
- Model: `qwen2.5:3b`
- API key može ostati prazan za lokalni endpoint (koristi se `local`)

## Test u aplikaciji

1. Uloguj se → vozilo → AI Assistant
2. Pitaj npr. `Šta znači P0420?` ili `P0300 na mom autu`
3. Odgovor treba da ima hitnost 🟢🟡🔴 i korake dijagnostike

## Brzina

- **DTC analiza** (`Analiziraj DTC` / pitanje sa P0xxx kodom) ide **trenutno** iz lokalne baze — bez čekanja Ollame.
- Produkcijski RAG stack (Prisma + pgvector + Redis + streaming): `docker compose ... --profile ai` — vidi `docs/AI_ASSISTANT.md`.
- Opšta pitanja i dalje idu na lokalni model (CPU može biti spor, 5–30s).
- Za brži LLM: manji model (`qwen2.5:3b` / `llama3.2:3b`) ili GPU (`qwen3:8b` u AI profilu).
- Ako VPS ima NVIDIA GPU, u `docker-compose.prod.yml` otkomentariši `deploy.resources` blok za `ollama` i instaliraj nvidia-container-toolkit.
- Pro plan i quota i dalje važe (besplatni limiti); lokalni model samo zamenjuje plaćeni API.
- DTC baza nije OEM katalog svih proizvođača — pokriva česte kodove; nepoznati kodovi dobijaju oprezan generički odgovor.
- Ovo **ne zamenjuje** dijagnostiku u servisu.

## Isključivanje

Ukloni `--profile local-ai` i vrati cloud URL/key u `.env.production`, pa:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production up -d
docker rm -f carcare-ollama carcare-ollama-init 2>/dev/null || true
```
