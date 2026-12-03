-- ============================================================
-- MentalSync - Esquema de Base de Datos PostgreSQL y Datos de Prueba
-- ============================================================

-- Limpiar tablas si existen (orden inverso a dependencias)
DROP TABLE IF EXISTS calificacion CASCADE;
DROP TABLE IF EXISTS notificaciones CASCADE;
DROP TABLE IF EXISTS cita CASCADE;
DROP TABLE IF EXISTS horario CASCADE;
DROP TABLE IF EXISTS especialidad_psicologo CASCADE;
DROP TABLE IF EXISTS diagnostico CASCADE;
DROP TABLE IF EXISTS turno CASCADE;
DROP TABLE IF EXISTS especialidad CASCADE;
DROP TABLE IF EXISTS psicologo CASCADE;
DROP TABLE IF EXISTS paciente CASCADE;
DROP TABLE IF EXISTS usuario CASCADE;

-- ============================================================
-- 1. TABLAS
-- ============================================================

CREATE TABLE usuario (
    idusuario SERIAL PRIMARY KEY,
    rol VARCHAR(50) NOT NULL CHECK (rol IN ('Paciente', 'Psicologo', 'Administrador')),
    correo VARCHAR(150) UNIQUE NOT NULL,
    contrasenia VARCHAR(255) NOT NULL
);

CREATE TABLE paciente (
    idpaciente SERIAL PRIMARY KEY,
    idusuario INT NOT NULL UNIQUE REFERENCES usuario(idusuario) ON DELETE CASCADE,
    nombre VARCHAR(100) NOT NULL,
    apellidop VARCHAR(100) NOT NULL,
    apellidom VARCHAR(100) NOT NULL,
    dni VARCHAR(20) UNIQUE NOT NULL,
    genero VARCHAR(50),
    foto TEXT DEFAULT 'https://i.ibb.co/kyNqMYh/user.png'
);

CREATE TABLE psicologo (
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

CREATE TABLE especialidad (
    idespecialidad SERIAL PRIMARY KEY,
    nombre VARCHAR(120) UNIQUE NOT NULL
);

CREATE TABLE especialidad_psicologo (
    idpsicologo INT NOT NULL REFERENCES psicologo(idpsicologo) ON DELETE CASCADE,
    idespecialidad INT NOT NULL REFERENCES especialidad(idespecialidad) ON DELETE CASCADE,
    PRIMARY KEY (idpsicologo, idespecialidad)
);

CREATE TABLE turno (
    idturno SERIAL PRIMARY KEY,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL
);

CREATE TABLE horario (
    idhorario SERIAL PRIMARY KEY,
    idpsicologo INT NOT NULL REFERENCES psicologo(idpsicologo) ON DELETE CASCADE,
    idturno INT NOT NULL REFERENCES turno(idturno) ON DELETE CASCADE,
    dia VARCHAR(20) NOT NULL,
    disponible BOOLEAN DEFAULT TRUE,
    UNIQUE (idpsicologo, idturno, dia)
);

CREATE TABLE diagnostico (
    iddiagnostico SERIAL PRIMARY KEY,
    nombre VARCHAR(150) UNIQUE NOT NULL
);

CREATE TABLE cita (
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

CREATE TABLE notificaciones (
    idnotificaciones SERIAL PRIMARY KEY,
    idemisor INT NOT NULL REFERENCES usuario(idusuario) ON DELETE CASCADE,
    idreceptor INT NOT NULL REFERENCES usuario(idusuario) ON DELETE CASCADE,
    mensaje TEXT NOT NULL,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE calificacion (
    idcalificacion SERIAL PRIMARY KEY,
    idcita INT NOT NULL UNIQUE REFERENCES cita(idcita) ON DELETE CASCADE,
    idpaciente INT NOT NULL REFERENCES paciente(idpaciente) ON DELETE CASCADE,
    idpsicologo INT NOT NULL REFERENCES psicologo(idpsicologo) ON DELETE CASCADE,
    puntuacion INT NOT NULL CHECK (puntuacion BETWEEN 1 AND 5),
    comentario TEXT,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 2. DATOS DE PRUEBA (SEED)
-- ============================================================

-- Usuarios (incluye cuentas del README)
INSERT INTO usuario (rol, correo, contrasenia) VALUES
('Administrador', 'admin@mail.com', 'admin123'),
('Paciente', 'paciente1@mail.com', 'pass123'),
('Paciente', 'paciente2@mail.com', 'pass123'),
('Psicologo', 'psico1@mail.com', 'psico123'),
('Psicologo', 'psico2@mail.com', 'psico123'),
('Psicologo', 'psico3@mail.com', 'psico123');

-- Pacientes
INSERT INTO paciente (idusuario, nombre, apellidop, apellidom, dni, genero, foto) VALUES
(2, 'Ana', 'García', 'López', '70123456', 'Femenino', 'https://i.ibb.co/kyNqMYh/user.png'),
(3, 'Luis', 'Mendoza', 'Ríos', '70654321', 'Masculino', 'https://i.ibb.co/kyNqMYh/user.png');

-- Psicólogos
INSERT INTO psicologo (idusuario, nombre, apellidop, apellidom, dni, foto, firma, sede, descripcion, consulta_online, disponibilidad, cuenta_bancaria, cci, numero_yape, tarifa) VALUES
(4, 'Carlos', 'Salazar', 'Huamán', '45123456', 'https://i.ibb.co/kyNqMYh/user.png', 'firma_carlos.png', 'Lima Centro', 'Psicólogo clínico con más de 8 años de experiencia en terapia cognitivo-conductual y manejo del estrés.', TRUE, TRUE, 'BCP 191-98451234-0-12', '00219100984512340125', '987 654 321', 80.00),
(5, 'Valeria', 'Torres', 'Paredes', '45987654', 'https://i.ibb.co/kyNqMYh/user.png', 'firma_valeria.png', 'Miraflores', 'Especialista en psicología infantil, adolescencia y orientación familiar.', TRUE, TRUE, 'Interbank 200-3045128910', '00320001304512891032', '912 345 678', 90.00),
(6, 'Diego', 'Rojas', 'Quispe', '46112233', 'https://i.ibb.co/kyNqMYh/user.png', 'firma_diego.png', 'San Isidro', 'Psicoterapeuta de pareja y bienestar emocional en adultos.', FALSE, TRUE, 'BBVA 0011-0123-0200456789', '01112300020045678911', '945 112 233', 85.00);

-- Especialidades
INSERT INTO especialidad (nombre) VALUES
('Psicología Clínica'),
('Psicología Infantil'),
('Terapia Familiar'),
('Psicología de Pareja'),
('Psicología Educativa'),
('Psicología Organizacional');

-- Especialidades por psicólogo
INSERT INTO especialidad_psicologo (idpsicologo, idespecialidad) VALUES
(1, 1),
(1, 6),
(2, 2),
(2, 3),
(2, 5),
(3, 1),
(3, 4);

-- Turnos
INSERT INTO turno (hora_inicio, hora_fin) VALUES
('08:00:00', '10:00:00'),
('10:00:00', '12:00:00'),
('12:00:00', '14:00:00'),
('14:00:00', '16:00:00'),
('16:00:00', '18:00:00'),
('18:00:00', '20:00:00');

-- Horarios disponibles
INSERT INTO horario (idpsicologo, idturno, dia, disponible) VALUES
(1, 1, 'Lunes', TRUE),
(1, 2, 'Lunes', TRUE),
(1, 3, 'Miércoles', TRUE),
(1, 4, 'Viernes', TRUE),
(2, 2, 'Martes', TRUE),
(2, 4, 'Jueves', TRUE),
(2, 5, 'Viernes', TRUE),
(3, 1, 'Martes', TRUE),
(3, 3, 'Jueves', TRUE);

-- Diagnósticos
INSERT INTO diagnostico (nombre) VALUES
('Estrés laboral'),
('Trastorno de ansiedad generalizada'),
('Episodio depresivo leve'),
('Problemas de adaptación'),
('Trastorno del sueño'),
('Evaluación preventiva sin hallazgos clínicos');

-- Citas de prueba
INSERT INTO cita (idpaciente, idpsicologo, idhorario, iddiagnostico, fecha, hora, online, motivo, comentario, estado) VALUES
(1, 1, 1, 1, CURRENT_DATE - INTERVAL '7 days', '08:00:00', TRUE, 'Dificultad para dormir por carga laboral', 'Se recomiendan técnicas de relajación y seguimiento semanal.', 'Realizado'),
(1, 2, 5, NULL, CURRENT_DATE + INTERVAL '3 days', '10:00:00', TRUE, 'Orientación familiar y manejo de comunicación', NULL, 'Pendiente'),
(2, 1, 2, NULL, CURRENT_DATE + INTERVAL '2 days', '10:00:00', FALSE, 'Ansiedad ante exámenes universitarios', NULL, 'Pendiente');

-- Notificaciones de prueba
INSERT INTO notificaciones (idemisor, idreceptor, mensaje) VALUES
(4, 2, 'Tu cita ha sido marcada como realizada. Diagnóstico: Estrés laboral.'),
(2, 4, 'Nueva cita con Ana García para evaluación psicológica.'),
(3, 4, 'Nueva cita con Luis Mendoza por ansiedad ante exámenes universitarios.');

-- Calificaciones de prueba
INSERT INTO calificacion (idcita, idpaciente, idpsicologo, puntuacion, comentario) VALUES
(1, 1, 1, 5, 'Excelente atención, muy claro y empático en las recomendaciones.');
