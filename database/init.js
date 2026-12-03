import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sqlPath = path.join(__dirname, "mentalsync.sql");

async function initDatabase() {
  const dbUrl = process.env.DB_URL;
  if (!dbUrl) {
    console.error("Error: Falta configurar DB_URL en el archivo .env");
    process.exit(1);
  }

  const isLocal = dbUrl.includes("localhost") || dbUrl.includes("127.0.0.1");
  const sslConfig = isLocal ? false : { rejectUnauthorized: false };

  // Si es local, intentar crear la base de datos si aún no existe
  if (isLocal) {
    const parsed = new URL(dbUrl);
    const dbName = parsed.pathname.replace(/^\//, "");
    const adminUrl = new URL(dbUrl);
    adminUrl.pathname = "/postgres";

    const adminClient = new pg.Client({
      connectionString: adminUrl.toString(),
      ssl: sslConfig,
    });

    try {
      await adminClient.connect();
      const exists = await adminClient.query(
        "SELECT 1 FROM pg_database WHERE datname = $1",
        [dbName]
      );
      if (exists.rowCount === 0) {
        await adminClient.query(`CREATE DATABASE "${dbName}"`);
        console.log(`Base de datos '${dbName}' creada.`);
      }
    } catch (err) {
      console.warn(
        "Aviso: No se pudo verificar/crear la BD automáticamente:",
        err.message
      );
    } finally {
      await adminClient.end().catch(() => {});
    }
  }

  const client = new pg.Client({
    connectionString: dbUrl,
    ssl: sslConfig,
  });

  try {
    await client.connect();
    const sql = fs.readFileSync(sqlPath, "utf8");
    await client.query(sql);
    console.log(
      "Estructura y datos de muestra cargados correctamente desde database/mentalsync.sql"
    );
  } catch (err) {
    console.error("Error al inicializar la base de datos:", err.message);
    process.exit(1);
  } finally {
    await client.end().catch(() => {});
  }
}

initDatabase();
