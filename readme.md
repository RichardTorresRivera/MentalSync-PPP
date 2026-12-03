## Requisitos para levantar localmente el proyecto en su estado actual

### Prerrequisitos

Asegúrate de tener instalados estos elementos:

- [Node.js](https://nodejs.org/)
- [PostgreSQL](https://www.postgresql.org/download/)
- [Git](https://git-scm.com/downloads)

### Configurar la Base de Datos

1. Copia `.env.example` a `.env` en la raíz del proyecto y coloca tus credenciales locales de PostgreSQL (`DB_URL`, `DB_USER`, `DB_PASSWORD`).
2. Crea la estructura de la base de datos junto con los datos de muestra ejecutando:

   ```bash
   npm run db:init
   ```

   *(Alternativamente, puedes ejecutar manualmente el archivo `database/mentalsync.sql` desde pgAdmin o `psql` sobre una base de datos llamada `mentalsync`.)*

### Cómo levantar el proyecto localmente

1. Ubicate en la carpeta de desarrollo de código de MentalSync, para ello ejecuta el siguiente comando en la terminal:
   ```bash
   cd desarrollo/mentalsync/fuentes
   ```
1. Después, descarga los módulos necesarios de node para el backend con el siguiente comando:

   ```bash
   npm ci
   ```

1. Dirígete a la carpeta client, en la misma terminal, ejecutando el comando:

   ```bash
   cd client
   ```

   En la carpeta client, ejecuta el siguiente comando en la terminal:

   ```bash
   npm ci
   ```

1. Luego, dirígete a la carpeta principal del código fuente. Puedes hacerlo ejecutando en la misma terminal abierta, el siguiente comando:

   ```bash
   cd ..
   ```

   En la carpeta principal del código fuente, ejecuta en la terminal el siguiente comando:

   ```bash
   npm run start
   ```

   Con ello, se ejecutará el servidor local para el backend. Recuerda tener configurado el archivo _.env_

   Si quieres ejecutar el servidor y que este se actualice automaticamente con cada cambio realizado, ejecuta el siguiente comando en lugar del anterior:

   ```bash
   npm run dev
   ```

1. En la carpeta client, a la que puedes desplazarte otra vez, con el comando:

   ```bash
   cd client
   ```

   Ejecuta el siguiente comando en la terminal:

   ```bash
   npm run dev
   ```

   Con ello, se ejecutará el servidor local para el frontend.

1. Dirígete al al servidor local ingresando el siguiente link en tu navegador: http://localhost:5173/

### Cuentas disponibles
Datos de prueba:
- 'paciente1@mail.com', 'pass123'
- 'psico1@mail.com', 'psico123'
- 'admin@mail.com', 'admin123'