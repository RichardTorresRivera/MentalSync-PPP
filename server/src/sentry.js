import * as Sentry from "@sentry/node";
import { APP_VERSION, INSTANCE_NAME, SENTRY_DSN } from "./config.js";

let sentryEnabled = false;

export function initSentry() {
  if (!SENTRY_DSN) {
    console.log(
      `[Observabilidad] SENTRY_DSN no configurado. Modo telemetría local estructurada activo (instancia=${INSTANCE_NAME}, versión=${APP_VERSION}).`
    );
    return false;
  }

  Sentry.init({
    dsn: SENTRY_DSN,
    release: `mentalsync-backend@${APP_VERSION}`,
    environment: process.env.NODE_ENV || "production",
    tracesSampleRate: 0.2,
  });

  sentryEnabled = true;
  console.log(
    `[Observabilidad] Sentry inicializado (instancia=${INSTANCE_NAME}, versión=${APP_VERSION}).`
  );
  return true;
}

export function setSentryUser(user) {
  if (!sentryEnabled || !user) return;
  Sentry.setUser({
    id: String(user.id),
    role: user.rol,
  });
}

export function captureBackendError(err, req) {
  const telemetry = {
    level: "error",
    timestamp: new Date().toISOString(),
    instance: INSTANCE_NAME,
    version: APP_VERSION,
    method: req?.method || "UNKNOWN",
    path: req?.originalUrl || "UNKNOWN",
    user: req?.userId
      ? { id: req.userId, role: req.userRole || "unknown" }
      : "anonymous",
    message: err?.message || "Error interno del servidor",
    stack: err?.stack ? err.stack.split("\n").slice(0, 6) : [],
  };

  let eventId = `local-${Date.now()}`;

  if (sentryEnabled) {
    Sentry.withScope((scope) => {
      scope.setTag("instance", INSTANCE_NAME);
      scope.setTag("version", APP_VERSION);
      scope.setContext("request_info", {
        method: telemetry.method,
        path: telemetry.path,
      });
      if (req?.userId) {
        scope.setUser({ id: String(req.userId), role: req.userRole });
      }
      eventId = Sentry.captureException(err);
    });
  }

  console.error("[OBSERVABILITY_EVENT]", JSON.stringify({ eventId, ...telemetry }));
  return eventId;
}

export { Sentry };
