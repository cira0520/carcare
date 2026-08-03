# CarCare Digital — AI Assistant subsystem

See the full guide in [`services/ai-assistant/README.md`](../services/ai-assistant/README.md).

## Quick start (VPS)

```bash
cd /opt/carcare
git pull origin main
# fill AI_* variables in .env.production
docker compose -f docker-compose.prod.yml --env-file .env.production --profile ai up -d --build
```

- API: `https://$DOMAIN/ai/` (Caddy strips `/ai` prefix)
- Swagger: `https://$DOMAIN/ai/docs`
- Health: `https://$DOMAIN/ai/health`

Default chat model: **qwen3:8b**. Embeddings: **nomic-embed-text**.  
Switch to Gemma/Llama via `OLLAMA_ALLOWED_MODELS` + per-request `model`.

GPU: uncomment NVIDIA `deploy.resources` on the `ollama` service.
