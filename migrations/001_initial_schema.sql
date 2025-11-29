-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- Create enum types
CREATE TYPE user_role AS ENUM ('admin', 'empresa', 'visitante');
CREATE TYPE noticia_estado AS ENUM ('pendiente', 'validado', 'rechazado');
CREATE TYPE servicio_tipo AS ENUM ('incentivo_fiscal', 'capacitacion', 'asistencia_tecnica', 'financiamiento', 'otro');

-- Table: parques_industriales
CREATE TABLE parques_industriales (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    ubicacion VARCHAR(500),
    superficie DECIMAL(10, 2), -- en hectáreas
    infraestructura TEXT,
    coordenadas GEOGRAPHY(POINT, 4326),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: empresas
CREATE TABLE empresas (
    id SERIAL PRIMARY KEY,
    parque_id INTEGER REFERENCES parques_industriales(id) ON DELETE SET NULL,
    razon_social VARCHAR(255) NOT NULL,
    rubro VARCHAR(100) NOT NULL,
    contacto VARCHAR(255),
    telefono VARCHAR(50),
    cuit VARCHAR(13) UNIQUE NOT NULL,
    direccion VARCHAR(500),
    fecha_instalacion DATE,
    dotacion_total INTEGER DEFAULT 0,
    masculino INTEGER DEFAULT 0,
    femenino INTEGER DEFAULT 0,
    capacidad_instalada DECIMAL(10, 2),
    consumo_energia DECIMAL(10, 2), -- en kWh
    consumo_agua DECIMAL(10, 2), -- en m³
    conexion_red_agua BOOLEAN DEFAULT false,
    pozo_agua BOOLEAN DEFAULT false,
    exporta BOOLEAN DEFAULT false,
    productos_exporta TEXT,
    importa BOOLEAN DEFAULT false,
    productos_importa TEXT,
    coordenadas GEOGRAPHY(POINT, 4326),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: usuarios
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    contrasena_hash VARCHAR(255) NOT NULL,
    rol user_role NOT NULL DEFAULT 'visitante',
    empresa_id INTEGER REFERENCES empresas(id) ON DELETE SET NULL,
    activo BOOLEAN DEFAULT true,
    ultimo_acceso TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: servicios_incentivos
CREATE TABLE servicios_incentivos (
    id SERIAL PRIMARY KEY,
    tipo servicio_tipo NOT NULL,
    nombre VARCHAR(255) NOT NULL,
    descripcion TEXT,
    disponibilidad BOOLEAN DEFAULT true,
    requisitos TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: empresa_servicios (relación muchos a muchos)
CREATE TABLE empresa_servicios (
    id SERIAL PRIMARY KEY,
    empresa_id INTEGER REFERENCES empresas(id) ON DELETE CASCADE,
    servicio_id INTEGER REFERENCES servicios_incentivos(id) ON DELETE CASCADE,
    fecha_asignacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(50) DEFAULT 'activo',
    notas TEXT,
    UNIQUE(empresa_id, servicio_id)
);

-- Table: noticias_proyectos
CREATE TABLE noticias_proyectos (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    descripcion TEXT NOT NULL,
    estado noticia_estado NOT NULL DEFAULT 'pendiente',
    empresa_id INTEGER REFERENCES empresas(id) ON DELETE CASCADE,
    validado_por INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
    fecha_validacion TIMESTAMP,
    motivo_rechazo TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_empresas_parque ON empresas(parque_id);
CREATE INDEX idx_empresas_cuit ON empresas(cuit);
CREATE INDEX idx_empresas_rubro ON empresas(rubro);
CREATE INDEX idx_empresas_exporta ON empresas(exporta);
CREATE INDEX idx_empresas_coordenadas ON empresas USING GIST(coordenadas);

CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_rol ON usuarios(rol);
CREATE INDEX idx_usuarios_empresa ON usuarios(empresa_id);

CREATE INDEX idx_noticias_estado ON noticias_proyectos(estado);
CREATE INDEX idx_noticias_empresa ON noticias_proyectos(empresa_id);
CREATE INDEX idx_noticias_fecha ON noticias_proyectos(fecha);

CREATE INDEX idx_servicios_tipo ON servicios_incentivos(tipo);
CREATE INDEX idx_servicios_disponibilidad ON servicios_incentivos(disponibilidad);

CREATE INDEX idx_empresa_servicios_empresa ON empresa_servicios(empresa_id);
CREATE INDEX idx_empresa_servicios_servicio ON empresa_servicios(servicio_id);

-- Trigger to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_parques_updated_at BEFORE UPDATE ON parques_industriales
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_empresas_updated_at BEFORE UPDATE ON empresas
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_usuarios_updated_at BEFORE UPDATE ON usuarios
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_servicios_updated_at BEFORE UPDATE ON servicios_incentivos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_noticias_updated_at BEFORE UPDATE ON noticias_proyectos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Trigger to auto-calculate dotacion_total
CREATE OR REPLACE FUNCTION calculate_dotacion_total()
RETURNS TRIGGER AS $$
BEGIN
    NEW.dotacion_total = COALESCE(NEW.masculino, 0) + COALESCE(NEW.femenino, 0);
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER calculate_empresa_dotacion BEFORE INSERT OR UPDATE ON empresas
    FOR EACH ROW EXECUTE FUNCTION calculate_dotacion_total();

-- Insert sample data for parque industrial
INSERT INTO parques_industriales (nombre, ubicacion, superficie, infraestructura, coordenadas)
VALUES (
    'Parque Industrial Catamarca',
    'Ruta Nacional 38, Km 1235, Catamarca Capital',
    150.00,
    'Energía eléctrica, agua potable, gas natural, red de cloacas, calles pavimentadas, iluminación, seguridad 24hs',
    ST_GeogFromText('POINT(-65.7852 -28.4696)')
);

-- Insert sample admin user (password: admin123)
INSERT INTO usuarios (nombre, email, contrasena_hash, rol)
VALUES (
    'Administrador Ministerio',
    'admin@catamarca.gob.ar',
    '$2b$10$rKvVXqQxQxQxQxQxQxQxQeJ5YqYqYqYqYqYqYqYqYqYqYqYqYqYqY', -- This should be properly hashed
    'admin'
);

-- Insert sample servicios/incentivos
INSERT INTO servicios_incentivos (tipo, nombre, descripcion, disponibilidad, requisitos)
VALUES 
    ('incentivo_fiscal', 'Exención Impuesto Inmobiliario', 'Exención del 100% del impuesto inmobiliario por 5 años', true, 'Estar radicado en el parque industrial'),
    ('capacitacion', 'Programa de Capacitación Técnica', 'Capacitación gratuita para personal técnico', true, 'Mínimo 10 empleados'),
    ('asistencia_tecnica', 'Asesoramiento en Calidad', 'Asesoramiento para implementación de normas ISO', true, 'Solicitud formal'),
    ('financiamiento', 'Línea de Crédito PyME', 'Créditos a tasa preferencial para inversión', true, 'Proyecto de inversión aprobado');
