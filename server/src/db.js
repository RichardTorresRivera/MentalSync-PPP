import pgPromise from "pg-promise";
import { DB_URL } from "./config.js";

const pgp = pgPromise({
  error: (error, e) => {
    console.error("Database error:", error);
  },
});

const isLocalOrDockerDB =
  !DB_URL ||
  DB_URL.includes("localhost") ||
  DB_URL.includes("127.0.0.1") ||
  DB_URL.includes("::1") ||
  DB_URL.includes("@db:") ||
  DB_URL.includes("@db/");

const useSSL =
  process.env.DB_SSL === "true"
    ? true
    : process.env.DB_SSL === "false"
      ? false
      : !isLocalOrDockerDB;

const dbConfig = {
  connectionString: DB_URL,
  ssl: useSSL ? { rejectUnauthorized: false } : false,
  max: 10,
  idleTimeoutMillis: 30000,
  keepAlive: true,
};

const db = pgp(dbConfig);

export default db;
/*
export const connectDB = async () => {
  try {
    await db.connect();
    console.log("Database is connected");
    return db;
  } catch (error) {
    console.error("Database connection error: ", error);
    throw error;
  }
};
*/
