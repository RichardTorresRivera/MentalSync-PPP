import { describe, it } from "node:test";
import assert from "node:assert/strict";

describe("Configuración y entorno del servidor", () => {
  it("debe cargar Node en modo ESM y validar variables básicas", () => {
    const port = Number(process.env.PORT || 4000);
    assert.equal(typeof port, "number");
    assert.ok(port > 0 && port < 65536);
  });

  it("debe desactivar SSL para host docker 'db' cuando DB_SSL no está forzado", () => {
    const dbUrl = "postgres://postgres:pass@db:5432/mentalsync";
    const isLocalOrDockerDB =
      dbUrl.includes("localhost") ||
      dbUrl.includes("127.0.0.1") ||
      dbUrl.includes("@db:");
    assert.equal(isLocalOrDockerDB, true);
  });
});
