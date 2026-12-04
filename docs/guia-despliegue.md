# Guía de Despliegue en Producción — MentalSync

Esta guía describe paso a paso cómo construir, levantar y verificar el entorno de producción de **MentalSync** usando Docker Compose.

---

## 1. Estructura de Archivos

```text
MentalSync-PPP/
├── .dockerignore
├── Dockerfile.server
├── docker-compose.yml
├── client/
│   └── Dockerfile
├── database/
│   ├── schema.sql
│   └── seed/
│       ├── 02_load_csv.sql
│       ├── diagnosticos.csv
│       ├── especialidad.csv
│       ├── pacientes.csv
│       ├── psicologos.csv
│       └── turnos.csv
├── docs/
│   └── guia-despliegue.md
└── nginx/
    └── nginx.conf
```

---

## 2. Resolución de Conflicto con Nginx Nativo

Si el host ya tiene instalado Nginx nativo ocupando los puertos `80`/`443`, tienes dos opciones:

### Opción A (Por defecto): Usar el puerto alternativo `8080`

El archivo `docker-compose.yml` ya está configurado para exponer el contenedor `mentalsync_nginx` en el puerto `8080:80`.

- **Frontend:** `http://mentalsync.local:8080/`
- **API:** `http://mentalsync.local:8080/api`

### Opción B: Usar el puerto estándar `80` deteniendo Nginx nativo

1. Detén el servicio Nginx nativo en el host:

   ```bash
   sudo systemctl stop nginx
   sudo systemctl disable nginx   # opcional, para evitar que inicie al reiniciar
   ```

2. En `docker-compose.yml`, cambia el mapeo de puertos del servicio `nginx` de `"8080:80"` a `"80:80"` y actualiza `FRONTEND_URL` en el servicio `server` a `http://mentalsync.local`.
3. Accede directamente mediante `http://mentalsync.local/` y `http://mentalsync.local/api`.

---

## 3. Construcción y Levantamiento de Contenedores

Desde la raíz del proyecto (`<dir>/MentalSync-PPP`):

1. **Construir las imágenes (`mentalsync/app:v1` y `mentalsync/server:v1`):**

   ```bash
   docker compose build
   ```

2. **Levantar todos los servicios en segundo plano:**

   ```bash
   docker compose up -d
   ```

3. **Verificar el estado de los contenedores:**

   ```bash
   docker compose ps
   ```

   Todos los servicios (`mentalsync_db`, `mentalsync_server`, `mentalsync_app`, `mentalsync_nginx`) deben aparecer como `Up` (y `mentalsync_db` como `healthy`).

---

## 4. Verificación del Routing

Asegúrate de que `127.0.0.1 mentalsync.local` esté registrado en `/etc/hosts` (WSL/Linux) y/o en `C:\Windows\System32\drivers\etc\hosts` (Windows).

- **Frontend (React):**

  ```bash
  curl -I http://mentalsync.local:8080/
  ```

- **API (Express):**

  ```bash
  curl -I http://mentalsync.local:8080/api
  ```

---

## 5. Verificación de Base de Datos y Carga Inicial (CSV)

Al iniciar por primera vez, PostgreSQL (`postgres:18-alpine`) ejecuta automáticamente `01_schema.sql` y `02_load_csv.sql`.

Para verificar los datos cargados (usuario `Administrador` y registros CSV):

```bash
docker exec -it mentalsync_db psql -U postgres -d mentalsync -c "SELECT idusuario, rol, correo FROM usuario;"
docker exec -it mentalsync_db psql -U postgres -d mentalsync -c "SELECT * FROM turno;"
docker exec -it mentalsync_db psql -U postgres -d mentalsync -c "SELECT * FROM especialidad;"
docker exec -it mentalsync_db psql -U postgres -d mentalsync -c "SELECT * FROM diagnostico;"
```

> **Nota:** Si necesitas recargar los datos desde cero, elimina el volumen persistente y vuelve a levantar:
>
> ```bash
> docker compose down -v
> docker compose up -d
> ```
