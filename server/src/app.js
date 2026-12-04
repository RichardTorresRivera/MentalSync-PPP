import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import psicologoRouter from "../routes/psicologos.routes.js";
import turnoRouter from "../routes/turnos.routes.js";
import especialidadRouter from "../routes/especialidad.routes.js";
import authRouter from "../routes/auth.routes.js";
import pacienteRouter from "../routes/paciente.routes.js";
import citaRouter from "../routes/citas.routes.js";
import notificacionRouter from "../routes/notificacion.routes.js";
import db from "./db.js";
import { APP_VERSION, FRONTEND_URL, INSTANCE_NAME } from "./config.js";
import { captureBackendError, initSentry } from "./sentry.js";

initSentry();

const app = express();

// Cabeceras básicas de seguridad
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-MentalSync-Instance", INSTANCE_NAME);
  res.setHeader("X-MentalSync-Version", APP_VERSION);
  next();
});

const allowedOrigins = [
  FRONTEND_URL,
  "http://localhost:5173",
  "http://localhost:8080",
  "http://localhost",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);
app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());

// Rutas base y observabilidad
app.get("/", (req, res) => {
  res.send("¡Servidor funcionando!");
});

app.get("/api/health", async (req, res) => {
  try {
    await db.one("SELECT 1 AS ok");
    return res.status(200).json({
      status: "ok",
      instance: INSTANCE_NAME,
      version: APP_VERSION,
      db: "connected",
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    const eventId = captureBackendError(err, req);
    return res.status(503).json({
      status: "degraded",
      instance: INSTANCE_NAME,
      version: APP_VERSION,
      db: "disconnected",
      eventId,
    });
  }
});

// Endpoint controlado para demostrar Escenario 1 (Observabilidad / Sentry)
app.get("/api/debug-sentry", (req, res, next) => {
  const err = new Error(
    `Error controlado de demostración (instancia=${INSTANCE_NAME}, versión=${APP_VERSION})`
  );
  next(err);
});

app.use("/api", authRouter);
app.use("/api", psicologoRouter);
app.use("/api", turnoRouter);
app.use("/api", especialidadRouter);
app.use("/api", pacienteRouter);
app.use("/api", citaRouter);
app.use("/api", notificacionRouter);

// Manejador global de errores con captura para observabilidad
app.use((err, req, res, next) => {
  const eventId = captureBackendError(err, req);
  return res.status(500).json({
    status: "error",
    message: err.message,
    eventId,
    instance: INSTANCE_NAME,
    version: APP_VERSION,
  });
});

export default app;
