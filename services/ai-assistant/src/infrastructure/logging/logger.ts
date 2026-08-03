import pino from "pino";
import type { LoggerPort } from "../../domain/ports/index.js";

export function createLogger(level = "info"): LoggerPort {
  const root = pino({
    level,
    transport:
      process.env.NODE_ENV === "production"
        ? undefined
        : {
            target: "pino-pretty",
            options: { colorize: true, translateTime: "SYS:standard" },
          },
  });

  const wrap = (logger: pino.Logger): LoggerPort => ({
    info: (obj, msg) => logger.info(obj as object, msg),
    warn: (obj, msg) => logger.warn(obj as object, msg),
    error: (obj, msg) => logger.error(obj as object, msg),
    debug: (obj, msg) => logger.debug(obj as object, msg),
    child: (bindings) => wrap(logger.child(bindings)),
  });

  return wrap(root);
}
