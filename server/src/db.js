import pgPromise from "pg-promise";
import { DB_SSL, DB_URL } from "./config.js";

const pgp = pgPromise({
  error: (error) => {
    console.error("Database error:", error.message || error);
  },
});

// Desactiva SSL en entornos locales / contenedores Docker internos salvo que DB_SSL=true
const isInternalOrLocalDB =
  DB_SSL === "false" ||
  !DB_URL ||
  DB_URL.includes("localhost") ||
  DB_URL.includes("127.0.0.1") ||
  DB_URL.includes("@postgres:") ||
  DB_URL.includes("@db:");

const dbConfig = {
  connectionString: DB_URL,
  ssl:
    DB_SSL === "true"
      ? { rejectUnauthorized: false }
      : isInternalOrLocalDB
      ? false
      : { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 30000,
  keepAlive: true,
};

const db = pgp(dbConfig);

export default db;
