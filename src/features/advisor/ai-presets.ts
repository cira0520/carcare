export const AI_PROVIDER_PRESETS = [
  {
    id: "ollama-local",
    label: "Ollama (local VPS)",
    baseUrl: "http://ollama:11434/v1",
    model: "qwen2.5:3b",
  },
  {
    id: "ollama-host",
    label: "Ollama (host machine)",
    baseUrl: "http://host.docker.internal:11434/v1",
    model: "qwen2.5:3b",
  },
  {
    id: "deepseek",
    label: "DeepSeek",
    baseUrl: "https://api.deepseek.com/v1",
    model: "deepseek-chat",
  },
  {
    id: "deepseek-reasoner",
    label: "DeepSeek Reasoner",
    baseUrl: "https://api.deepseek.com/v1",
    model: "deepseek-reasoner",
  },
  {
    id: "openai",
    label: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
  },
  {
    id: "groq",
    label: "Groq",
    baseUrl: "https://api.groq.com/openai/v1",
    model: "llama-3.3-70b-versatile",
  },
  {
    id: "openrouter",
    label: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    model: "openai/gpt-4o-mini",
  },
] as const;
