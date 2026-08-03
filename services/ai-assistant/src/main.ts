import { loadConfig } from "./config/env.js";
import { createContainer } from "./infrastructure/di/container.js";
import { buildServer } from "./api/server.js";

async function main() {
  const config = loadConfig();
  const container = createContainer(config);
  const app = await buildServer(container.ports);

  const shutdown = async (signal: string) => {
    container.ports.logger.info({ signal }, "shutting down");
    await app.close();
    await container.dispose();
    process.exit(0);
  };
  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));

  await app.listen({ port: config.PORT, host: config.HOST });
  container.ports.logger.info(
    { port: config.PORT, model: config.OLLAMA_CHAT_MODEL },
    "ai-assistant listening",
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
