# Reporte de Implementación y Pruebas — Escenarios de Mantenimiento Moderno (MentalSync)

Este documento resume la arquitectura implementada, las mejoras previas de seguridad y compatibilidad, y los resultados reales obtenidos al ejecutar los 3 escenarios descritos en `mantenimiento.md` sobre **MentalSync**.

---

## 1. Modificaciones Previas de Seguridad y Compatibilidad

Antes de contenerizar y probar los escenarios, se realizaron los siguientes ajustes técnicos:

1. **Secreto JWT parametrizado (`server/src/config.js`):** Se eliminó el secreto fijo en código y se lee desde `process.env.TOKEN_SECRET` (con fallback local para desarrollo). Se añadieron también variables `APP_VERSION`, `INSTANCE_NAME`, `SENTRY_DSN` y `DB_SSL`.
2. **Cabeceras de seguridad HTTP (`server/src/app.js`):** Se desactivó `x-powered-by` y se agregaron `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN` y `Referrer-Policy: strict-origin-when-cross-origin`, además de `X-MentalSync-Instance` y `X-MentalSync-Version` para trazabilidad en despliegues Blue-Green.
3. **Compatibilidad SSL en PostgreSQL (`server/src/db.js`):** Se configuró la desactivación automática de SSL para hosts locales e internos de Docker (`localhost`, `127.0.0.1`, `@postgres:`), manteniéndolo activo para entornos cloud o cuando `DB_SSL=true`.
4. **Cookies compatibles con HTTP/HTTPS (`client/src/context/AuthContext.jsx` y `server/controllers/auth.controller.js`):** Se detectó durante la prueba real detrás de Nginx que `NODE_ENV=production` forzaba `secure: true` en la cookie de sesión impidiendo autenticar por HTTP local (`http://localhost:8080`). Se corrigió en frontend (`window.location.protocol === 'https:'`) y backend (`req.secure || req.headers["x-forwarded-proto"] === "https"`), manteniendo `Secure` y `SameSite=None` automáticamente bajo HTTPS.
5. **Reconexión automática de WebSockets (`client/src/components/principales.jsx`):** Se resolvió dinámicamente la URL de WebSocket cuando el frontend opera detrás de Nginx (`/api`) y se añadió reconexión automática cada 3 segundos para soportar cambios Blue-Green sin intervención del usuario.
6. **Healthcheck de producción (`GET /api/health`):** Verifica conectividad real con PostgreSQL (`SELECT 1`), devolviendo instancia activa, versión, estado de BD y `uptime`.

---

## 2. Arquitectura Contenerizada Implementada

Todos los servicios operan en Docker Compose (`docker-compose.yml`) sobre una red privada `mentalsync-net` detrás del gateway **Nginx** expuesto en `http://localhost:8080`:

| Contenedor | Imagen / Base | Función | Estado en pruebas |
| --- | --- | --- | --- |
| `mentalsync-gateway` | `nginx:1.27-alpine` | Proxy inverso (`/`, `/api/`, WebSocket) con cambio en caliente Blue/Green | Up (`8080->80`) |
| `mentalsync-frontend` | `node:20-alpine` → `nginx:1.27-alpine` | Build estático de React/Vite (multi-stage) | Up (`80/tcp`) |
| `mentalsync-backend-blue` | `node:20-alpine` | API Express + WebSocket (`v1.0.0-blue`) con `HEALTHCHECK` | Up (`healthy`) |
| `mentalsync-backend-green` | `node:20-alpine` | API Express + WebSocket (`v1.1.0-green`) con `HEALTHCHECK` | Up (`healthy`) |
| `mentalsync-postgres` | `postgres:16-alpine` | BD inicializada automáticamente con `database/mentalsync.sql` | Up (`healthy`) |

### Archivos creados para la arquitectura
- `Dockerfile` (backend con healthcheck) y `.dockerignore`
- `client/Dockerfile` (multi-stage) y `client/nginx.conf`
- `docker-compose.yml`
- `nginx/nginx.conf`, `nginx/upstream-blue.conf`, `nginx/upstream-green.conf`, `nginx/active-upstream.conf`
- `scripts/deploy-blue-green.ps1` y `scripts/test-zero-downtime.ps1`
- `server/src/sentry.js` y `Sentry.ErrorBoundary` en `client/src/main.jsx`
- `tests/api.test.js` y `.github/workflows/ci.yml`

---

## 3. Resultados de Pruebas por Escenario

### Escenario 1: Mantenimiento Correctivo Reactivo/Proactivo (Observabilidad)
- **Implementación:** Se integró `@sentry/node` en el backend (`server/src/sentry.js` + `server/src/app.js` + contexto de usuario en `server/libs/auth.middleware.js`) y `@sentry/react` (`ErrorBoundary`) en el frontend (`client/src/main.jsx`). Cuando `SENTRY_DSN` está configurado en `.env`, los eventos se envían directamente a Sentry; si no hay DSN, el sistema mantiene telemetría JSON estructurada en logs (`[OBSERVABILITY_EVENT]`).
- **Prueba ejecutada:** Petición a `GET http://localhost:8080/api/debug-sentry` a través de Nginx.
- **Resultado obtenido:**
  - Respuesta controlada `HTTP 500` con `eventId`, `instance: "blue"`, `version: "1.0.0-blue"`.
  - Registro inmediato en los logs del contenedor `mentalsync-backend-blue`:
    ```json
    {
      "eventId": "local-1796405039832",
      "level": "error",
      "instance": "blue",
      "version": "1.0.0-blue",
      "method": "GET",
      "path": "/api/debug-sentry",
      "user": "anonymous",
      "message": "Error controlado de demostración (instancia=blue, versión=1.0.0-blue)",
      "stack": ["Error: Error controlado de demostración...", "at file:///app/server/src/app.js:83:15", "..."]
    }
    ```
- **Para conectarlo en vivo a Sentry:** Solo agrega tu `SENTRY_DSN` y `VITE_SENTRY_DSN` en `.env` y ejecuta `docker compose up -d --build`.

---

### Escenario 2: Mantenimiento sin Caída (Zero-Downtime Blue-Green)
- **Implementación:** Dos instancias de backend (`backend-blue` y `backend-green`) detrás de Nginx. El script `scripts/deploy-blue-green.ps1` valida el `/api/health` del contenedor destino, actualiza `nginx/active-upstream.conf` y ejecuta `nginx -s reload` sin cerrar conexiones activas.
- **Prueba ejecutada:**
  ```powershell
  .\scripts\test-zero-downtime.ps1 -Target green -RequestsBefore 10 -RequestsAfter 10
  ```
- **Resultado obtenido:**
  - Peticiones `[01]` a `[10]`: `200 OK -> blue (1.0.0-blue)`
  - Recarga en caliente de Nginx (`nginx -t` + `nginx -s reload`) tras validar `backend-green` (`healthy`).
  - Petición `[11]` (worker previo drenando): `200 OK -> blue (1.0.0-blue)`
  - Peticiones `[12]` a `[20]`: `200 OK -> green (1.1.0-green)`
  - **Resumen:**
    - **Total peticiones:** `20`
    - **Exitosas (`200 OK`):** `20`
    - **Fallidas (`502`/`503`/timeout):** `0`
  - **Validación funcional adicional a través de Nginx (`http://localhost:8080`):** Frontend HTTP `200`, `POST /api/login` (`paciente1@mail.com`) exitoso y `GET /api/psicologos` devolviendo los 3 psicólogos de muestra.

---

### Escenario 3: Mantenimiento Adaptativo / Preventivo Automatizado (CI)
- **Implementación:**
  - Suite de pruebas de integración reales en `tests/api.test.js` usando `node:test` (sin dependencias externas pesadas), ejecutada con `npm test`.
  - Flujo de **GitHub Actions** en `.github/workflows/ci.yml` con:
    1. Matriz de versiones **Node 20 y Node 22** (para validar actualizaciones adaptativas del runtime) con servicio `postgres:16-alpine` e inicialización automática vía `npm run db:init`.
    2. Auditoría preventiva de dependencias (`npm audit --omit=dev --audit-level=high`).
    3. Compilación del frontend (`cd client && npm ci && npm run build`).
    4. Validación de construcción de imágenes Docker (`Dockerfile` y `client/Dockerfile`).
- **Prueba ejecutada localmente (`npm test`):**
  - `GET /api/health` → **PASS** (`200`, BD conectada)
  - `GET /api/debug-sentry` → **PASS** (`500`, error capturado con `eventId`)
  - `POST /api/login` (Paciente) → **PASS** (`200`, token JWT)
  - `GET /api/psicologos` → **PASS** (`200`, incluye `promedio_calificacion`)
  - `GET /api/citas_paciente` → **PASS** (`200`, incluye `estado_sesion` y `estado_pago`)
  - `POST /api/login` + `GET /api/turnos` (Psicólogo) → **PASS** (`200`)
  - `GET /api/psicologos` sin token → **PASS** (`401`)
  - **Resultado:** `7/7 pruebas aprobadas`, `0 fallidas` (`~1.3s`).

---

## 4. Limitaciones y Observaciones Detectadas

1. **Vulnerabilidades de dependencias reportadas por `npm audit`:** Al instalar los paquetes se detectaron vulnerabilidades en dependencias heredadas (`vite@4`, `express@4`, etc.). En el flujo CI se reportan automáticamente; resolver las de tipo *breaking* (como migrar Vite 4 → Vite 6) corresponde a una iteración planificada de mantenimiento adaptativo.
2. **WebSockets en múltiples réplicas:** Aunque se agregó reconexión automática en el cliente, `connectedPsychologists` sigue en memoria por proceso. Para múltiples instancias activas simultáneas (balanceo activo-activo) se requeriría Redis Pub/Sub.
3. **Consumo de recursos en Docker local:** Con los 5 contenedores activos en Windows ARM64, la RAM del equipo se mantuvo estable alrededor del ~85% (15.6 GB totales). Conviene ejecutar `docker compose down` al terminar la demostración para liberar memoria.

---

## 5. Comandos Rápidos para la Demostración en Vivo

```powershell
# 1. Levantar todo el sistema contenerizado (http://localhost:8080)
docker compose up -d --build

# 2. Probar Escenario 1 (Error controlado + ver telemetría en logs)
Invoke-WebRequest http://localhost:8080/api/debug-sentry
docker logs mentalsync-backend-blue --tail 10

# 3. Probar Escenario 2 (Cambio Blue -> Green sin caída)
.\scripts\test-zero-downtime.ps1 -Target green
# (O volver a blue)
.\scripts\deploy-blue-green.ps1 -Target blue

# 4. Probar Escenario 3 (Suite automatizada)
npm test

# 5. Apagar contenedores al finalizar
docker compose down
```
