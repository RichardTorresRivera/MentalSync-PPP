import dotenv from "dotenv";

dotenv.config();

export const TOKEN_SECRET = process.env.TOKEN_SECRET || "mytoken";
export const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
export const PORT = Number(process.env.PORT) || 4000;
export const APP_VERSION = process.env.APP_VERSION || "1.0.0";
export const INSTANCE_NAME = process.env.INSTANCE_NAME || "local";
export const SENTRY_DSN = process.env.SENTRY_DSN || "";

export const DB_HOST = process.env.DB_HOST;
export const DB_URL = process.env.DB_URL;
export const DB_PORT = process.env.DB_PORT;
export const DB_NAME = process.env.DB_NAME;
export const DB_USER = process.env.DB_USER;
export const DB_PASSWORD = process.env.DB_PASSWORD;
export const DB_SSL = process.env.DB_SSL;
export const MONGODB_URI = process.env.MONGODB_URI;
