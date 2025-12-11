-- Try to enable PostGIS extension (optional - will fail gracefully if not available)
DO $$ 
BEGIN
    CREATE EXTENSION IF NOT EXISTS postgis;
    RAISE NOTICE 'PostGIS extension enabled';
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'PostGIS not available, using alternative coordinate storage';
END $$;

-- Create enum types
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('admin', 'empresa', 'visitante');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE noticia_estado AS ENUM ('pendiente', 'validado', 'rechazado', 'archivada');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE servicio_tipo AS ENUM ('incentivo_fiscal', 'capacitacion', 'asistencia_tecnica', 'financiamiento', 'otro');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Table: parques_industriales
CREATE TABLE IF NOT EXISTS parques_industriales (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    ubicacion VARCHAR(500),
    superficie DECIMAL(10, 2), -- en hectáreas
    infraestructura TEXT,
    latitud DECIMAL(10, 8),
    longitud DECIMAL(11, 8),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: empresas
CREATE TABLE IF NOT EXISTS empresas (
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
    latitud DECIMAL(10, 8),
    longitud DECIMAL(11, 8),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: usuarios
CREATE TABLE IF NOT EXISTS usuarios (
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
CREATE TABLE IF NOT EXISTS servicios_incentivos (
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
CREATE TABLE IF NOT EXISTS empresa_servicios (
    id SERIAL PRIMARY KEY,
    empresa_id INTEGER REFERENCES empresas(id) ON DELETE CASCADE,
    servicio_id INTEGER REFERENCES servicios_incentivos(id) ON DELETE CASCADE,
    fecha_asignacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(50) DEFAULT 'activo',
    notas TEXT,
    UNIQUE(empresa_id, servicio_id)
);

-- Table: noticias_proyectos
CREATE TABLE IF NOT EXISTS noticias_proyectos (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    descripcion TEXT NOT NULL,
    imagen_url VARCHAR(500),
    estado noticia_estado NOT NULL DEFAULT 'pendiente',
    empresa_id INTEGER REFERENCES empresas(id) ON DELETE CASCADE,
    validado_por INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
    fecha_validacion TIMESTAMP,
    motivo_rechazo TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: audit_log (from Admin Panel)
CREATE TABLE IF NOT EXISTS audit_log (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  action VARCHAR(50) NOT NULL CHECK (action IN ('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'APPROVE', 'REJECT', 'ARCHIVE')),
  entity_type VARCHAR(50) NOT NULL CHECK (entity_type IN ('empresa', 'usuario', 'noticia', 'servicio', 'sistema')),
  entity_id INTEGER,
  changes JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_empresas_parque ON empresas(parque_id);
CREATE INDEX IF NOT EXISTS idx_empresas_cuit ON empresas(cuit);
CREATE INDEX IF NOT EXISTS idx_empresas_rubro ON empresas(rubro);
CREATE INDEX IF NOT EXISTS idx_empresas_exporta ON empresas(exporta);
CREATE INDEX IF NOT EXISTS idx_empresas_coordenadas ON empresas(latitud, longitud);

CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);
CREATE INDEX IF NOT EXISTS idx_usuarios_rol ON usuarios(rol);
CREATE INDEX IF NOT EXISTS idx_usuarios_empresa ON usuarios(empresa_id);

CREATE INDEX IF NOT EXISTS idx_noticias_estado ON noticias_proyectos(estado);
CREATE INDEX IF NOT EXISTS idx_noticias_empresa ON noticias_proyectos(empresa_id);
CREATE INDEX IF NOT EXISTS idx_noticias_fecha ON noticias_proyectos(fecha);

CREATE INDEX IF NOT EXISTS idx_servicios_tipo ON servicios_incentivos(tipo);
CREATE INDEX IF NOT EXISTS idx_servicios_disponibilidad ON servicios_incentivos(disponibilidad);

CREATE INDEX IF NOT EXISTS idx_empresa_servicios_empresa ON empresa_servicios(empresa_id);
CREATE INDEX IF NOT EXISTS idx_empresa_servicios_servicio ON empresa_servicios(servicio_id);

CREATE INDEX IF NOT EXISTS idx_audit_log_user_id ON audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_entity ON audit_log(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_created_at ON audit_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_log_action ON audit_log(action);

-- Trigger to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_parques_updated_at ON parques_industriales;
CREATE TRIGGER update_parques_updated_at BEFORE UPDATE ON parques_industriales
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_empresas_updated_at ON empresas;
CREATE TRIGGER update_empresas_updated_at BEFORE UPDATE ON empresas
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_usuarios_updated_at ON usuarios;
CREATE TRIGGER update_usuarios_updated_at BEFORE UPDATE ON usuarios
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_servicios_updated_at ON servicios_incentivos;
CREATE TRIGGER update_servicios_updated_at BEFORE UPDATE ON servicios_incentivos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_noticias_updated_at ON noticias_proyectos;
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

DROP TRIGGER IF EXISTS calculate_empresa_dotacion ON empresas;
CREATE TRIGGER calculate_empresa_dotacion BEFORE INSERT OR UPDATE ON empresas
    FOR EACH ROW EXECUTE FUNCTION calculate_dotacion_total();

-- Comments
COMMENT ON TABLE audit_log IS 'Registro de auditoría de todas las acciones administrativas';
COMMENT ON COLUMN audit_log.changes IS 'Objeto JSON con los cambios realizados (before/after)';
