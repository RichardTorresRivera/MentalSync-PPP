-- ============================================================
-- MentalSync - Esquema Base de PostgreSQL (Producción)
-- ============================================================

CREATE TABLE IF NOT EXISTS usuario (
    idusuario SERIAL PRIMARY KEY,
    rol VARCHAR(50) NOT NULL CHECK (rol IN ('Paciente', 'Psicologo', 'Administrador')),
    correo VARCHAR(150) UNIQUE NOT NULL,
    contrasenia VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS paciente (
    idpaciente SERIAL PRIMARY KEY,
    idusuario INT NOT NULL UNIQUE REFERENCES usuario(idusuario) ON DELETE CASCADE,
    nombre VARCHAR(100) NOT NULL,
    apellidop VARCHAR(100) NOT NULL,
    apellidom VARCHAR(100) NOT NULL,
    dni VARCHAR(20) UNIQUE NOT NULL,
    genero VARCHAR(50),
    foto TEXT DEFAULT 'https://i.ibb.co/kyNqMYh/user.png'
);

CREATE TABLE IF NOT EXISTS psicologo (
    idpsicologo SERIAL PRIMARY KEY,
    idusuario INT NOT NULL UNIQUE REFERENCES usuario(idusuario) ON DELETE CASCADE,
    nombre VARCHAR(100) NOT NULL,
    apellidop VARCHAR(100) NOT NULL,
    apellidom VARCHAR(100) NOT NULL,
    dni VARCHAR(20) UNIQUE NOT NULL,
    foto TEXT DEFAULT 'https://i.ibb.co/kyNqMYh/user.png',
    firma TEXT,
    sede VARCHAR(100),
    descripcion TEXT,
    consulta_online BOOLEAN DEFAULT TRUE,
    disponibilidad BOOLEAN DEFAULT TRUE,
    cuenta_bancaria VARCHAR(80),
    cci VARCHAR(40),
    numero_yape VARCHAR(30),
    tarifa NUMERIC(10,2) DEFAULT 80.00
);

CREATE TABLE IF NOT EXISTS especialidad (
    idespecialidad SERIAL PRIMARY KEY,
    nombre VARCHAR(120) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS especialidad_psicologo (
    idpsicologo INT NOT NULL REFERENCES psicologo(idpsicologo) ON DELETE CASCADE,
    idespecialidad INT NOT NULL REFERENCES especialidad(idespecialidad) ON DELETE CASCADE,
    PRIMARY KEY (idpsicologo, idespecialidad)
);

CREATE TABLE IF NOT EXISTS turno (
    idturno SERIAL PRIMARY KEY,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL
);

CREATE TABLE IF NOT EXISTS horario (
    idhorario SERIAL PRIMARY KEY,
    idpsicologo INT NOT NULL REFERENCES psicologo(idpsicologo) ON DELETE CASCADE,
    idturno INT NOT NULL REFERENCES turno(idturno) ON DELETE CASCADE,
    dia VARCHAR(20) NOT NULL,
    disponible BOOLEAN DEFAULT TRUE,
    UNIQUE (idpsicologo, idturno, dia)
);

CREATE TABLE IF NOT EXISTS diagnostico (
    iddiagnostico SERIAL PRIMARY KEY,
    nombre VARCHAR(150) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS cita (
    idcita SERIAL PRIMARY KEY,
    idpaciente INT NOT NULL REFERENCES paciente(idpaciente) ON DELETE CASCADE,
    idpsicologo INT NOT NULL REFERENCES psicologo(idpsicologo) ON DELETE CASCADE,
    idhorario INT REFERENCES horario(idhorario) ON DELETE SET NULL,
    iddiagnostico INT REFERENCES diagnostico(iddiagnostico) ON DELETE SET NULL,
    fecha DATE NOT NULL,
    hora TIME NOT NULL,
    online BOOLEAN DEFAULT FALSE,
    motivo TEXT,
    comentario TEXT,
    estado VARCHAR(30) NOT NULL DEFAULT 'Pendiente',
    enlace_reunion TEXT,
    estado_sesion VARCHAR(30) DEFAULT 'Esperando enlace',
    estado_pago VARCHAR(30) DEFAULT 'No aplica',
    metodo_pago_usado VARCHAR(50),
    codigo_operacion VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS notificaciones (
    idnotificaciones SERIAL PRIMARY KEY,
    idemisor INT NOT NULL REFERENCES usuario(idusuario) ON DELETE CASCADE,
    idreceptor INT NOT NULL REFERENCES usuario(idusuario) ON DELETE CASCADE,
    mensaje TEXT NOT NULL,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS calificacion (
    idcalificacion SERIAL PRIMARY KEY,
    idcita INT NOT NULL UNIQUE REFERENCES cita(idcita) ON DELETE CASCADE,
    idpaciente INT NOT NULL REFERENCES paciente(idpaciente) ON DELETE CASCADE,
    idpsicologo INT NOT NULL REFERENCES psicologo(idpsicologo) ON DELETE CASCADE,
    puntuacion INT NOT NULL CHECK (puntuacion BETWEEN 1 AND 5),
    comentario TEXT,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Usuario inicial con rol Administrador
-- ============================================================
INSERT INTO usuario (rol, correo, contrasenia)
VALUES ('Administrador', 'admin@mentalsync.local', 'admin123')
ON CONFLICT (correo) DO NOTHING;
