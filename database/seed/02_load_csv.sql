-- ============================================================
-- MentalSync - Carga inicial de catálogos y usuarios desde CSV
-- ============================================================

-- 1. Especialidades
COPY especialidad (nombre)
FROM '/docker-entrypoint-initdb.d/seed/especialidad.csv'
WITH (FORMAT csv, HEADER true, ENCODING 'UTF8');

-- 2. Diagnósticos
COPY diagnostico (nombre)
FROM '/docker-entrypoint-initdb.d/seed/diagnosticos.csv'
WITH (FORMAT csv, HEADER true, ENCODING 'UTF8');

-- 3. Turnos
COPY turno (hora_inicio, hora_fin)
FROM '/docker-entrypoint-initdb.d/seed/turnos.csv'
WITH (FORMAT csv, HEADER true, ENCODING 'UTF8');

-- 4. Pacientes (usuario + paciente)
CREATE TEMP TABLE tmp_pacientes (
    correo VARCHAR(150),
    contrasenia VARCHAR(255),
    nombre VARCHAR(100),
    apellidop VARCHAR(100),
    apellidom VARCHAR(100),
    dni VARCHAR(20),
    genero VARCHAR(50),
    foto TEXT
);

COPY tmp_pacientes
FROM '/docker-entrypoint-initdb.d/seed/pacientes.csv'
WITH (FORMAT csv, HEADER true, ENCODING 'UTF8');

WITH inserted_users AS (
    INSERT INTO usuario (rol, correo, contrasenia)
    SELECT 'Paciente', correo, contrasenia
    FROM tmp_pacientes
    RETURNING idusuario, correo
)
INSERT INTO paciente (idusuario, nombre, apellidop, apellidom, dni, genero, foto)
SELECT u.idusuario, p.nombre, p.apellidop, p.apellidom, p.dni, p.genero, p.foto
FROM tmp_pacientes p
JOIN inserted_users u ON u.correo = p.correo;

DROP TABLE tmp_pacientes;

-- 5. Psicólogos (usuario + psicologo)
CREATE TEMP TABLE tmp_psicologos (
    correo VARCHAR(150),
    contrasenia VARCHAR(255),
    nombre VARCHAR(100),
    apellidop VARCHAR(100),
    apellidom VARCHAR(100),
    dni VARCHAR(20),
    foto TEXT,
    firma TEXT,
    sede VARCHAR(100),
    descripcion TEXT,
    consulta_online BOOLEAN,
    disponibilidad BOOLEAN,
    cuenta_bancaria VARCHAR(80),
    cci VARCHAR(40),
    numero_yape VARCHAR(30),
    tarifa NUMERIC(10,2)
);

COPY tmp_psicologos
FROM '/docker-entrypoint-initdb.d/seed/psicologos.csv'
WITH (FORMAT csv, HEADER true, ENCODING 'UTF8');

WITH inserted_users AS (
    INSERT INTO usuario (rol, correo, contrasenia)
    SELECT 'Psicologo', correo, contrasenia
    FROM tmp_psicologos
    RETURNING idusuario, correo
)
INSERT INTO psicologo (
    idusuario, nombre, apellidop, apellidom, dni, foto, firma,
    sede, descripcion, consulta_online, disponibilidad,
    cuenta_bancaria, cci, numero_yape, tarifa
)
SELECT
    u.idusuario, p.nombre, p.apellidop, p.apellidom, p.dni, p.foto, p.firma,
    p.sede, p.descripcion, p.consulta_online, p.disponibilidad,
    p.cuenta_bancaria, p.cci, p.numero_yape, p.tarifa
FROM tmp_psicologos p
JOIN inserted_users u ON u.correo = p.correo;

DROP TABLE tmp_psicologos;
