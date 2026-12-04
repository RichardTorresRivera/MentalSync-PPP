import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import app from "../server/src/app.js";
import db from "../server/src/db.js";

let server;
let baseUrl;
let pacienteCookie = "";
let psicoCookie = "";

before(async () => {
  await new Promise((resolve) => {
    server = http.createServer(app).listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await db.$pool.end();
});

describe("MentalSync API - Pruebas de Integración", () => {
  it("GET /api/health debe responder 200 con BD conectada", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, "ok");
    assert.equal(body.db, "connected");
    assert.ok(body.version);
    assert.ok(body.instance);
  });

  it("GET /api/debug-sentry debe capturar error controlado y devolver eventId", async () => {
    const res = await fetch(`${baseUrl}/api/debug-sentry`);
    assert.equal(res.status, 500);
    const body = await res.json();
    assert.equal(body.status, "error");
    assert.ok(body.eventId);
  });

  it("POST /api/login debe autenticar al paciente de prueba", async () => {
    const res = await fetch(`${baseUrl}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        correo: "paciente1@mail.com",
        contrasenia: "pass123",
      }),
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.rol, "Paciente");
    assert.ok(body.token);
    pacienteCookie = `token=${body.token}`;
  });

  it("GET /api/psicologos debe devolver psicólogos con calificaciones", async () => {
    const res = await fetch(`${baseUrl}/api/psicologos`, {
      headers: { Cookie: pacienteCookie },
    });
    assert.equal(res.status, 200);
    const list = await res.json();
    assert.ok(Array.isArray(list));
    assert.ok(list.length > 0);
    assert.ok("promedio_calificacion" in list[0]);
  });

  it("GET /api/citas_paciente debe devolver citas con estado de sesión y pago", async () => {
    const res = await fetch(`${baseUrl}/api/citas_paciente`, {
      headers: { Cookie: pacienteCookie },
    });
    assert.equal(res.status, 200);
    const citas = await res.json();
    assert.ok(Array.isArray(citas));
    assert.ok(citas.length > 0);
    assert.ok("estado_sesion" in citas[0]);
    assert.ok("estado_pago" in citas[0]);
  });

  it("POST /api/login + GET /api/turnos debe funcionar para Psicólogo", async () => {
    const loginRes = await fetch(`${baseUrl}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        correo: "psico1@mail.com",
        contrasenia: "psico123",
      }),
    });
    assert.equal(loginRes.status, 200);
    const loginData = await loginRes.json();
    psicoCookie = `token=${loginData.token}`;

    const turnosRes = await fetch(`${baseUrl}/api/turnos`, {
      headers: { Cookie: psicoCookie },
    });
    assert.equal(turnosRes.status, 200);
    const turnos = await turnosRes.json();
    assert.ok(Array.isArray(turnos) && turnos.length > 0);
  });

  it("GET /api/psicologos sin token debe devolver 401", async () => {
    const res = await fetch(`${baseUrl}/api/psicologos`);
    assert.equal(res.status, 401);
  });
});
