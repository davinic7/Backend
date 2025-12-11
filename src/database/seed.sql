-- Insert sample data for parque industrial
INSERT INTO parques_industriales (nombre, ubicacion, superficie, infraestructura, latitud, longitud)
VALUES (
    'Parque Industrial El Pantanillo',
    'Ruta Nacional 38, Km 1235, Catamarca Capital',
    1500.00,
    'Energía eléctrica (Media Tensión), agua potable, gas natural, red de cloacas, calles pavimentadas, iluminación, seguridad 24hs, internet fibra óptica',
    -28.4950,
    -65.8050
);

-- Insert sample admin user (password: admin123)
-- Note: In production, use a proper bcrypt hash. This is just a placeholder or dev hash.
INSERT INTO usuarios (nombre, email, contrasena_hash, rol, activo)
VALUES (
    'Administrador Ministerio',
    'admin@catamarca.gob.ar',
    '$2b$10$LjMYte7eAzUoKTCg80NiZO.0S57CiiNx6Nxiv/FgHSDdDwExwx6MG', -- admin123
    'admin',
    true
);

-- Insert sample companies
INSERT INTO empresas (
    parque_id, razon_social, rubro, contacto, telefono, cuit, direccion, 
    fecha_instalacion, masculino, femenino, capacidad_instalada, 
    consumo_energia, consumo_agua, conexion_red_agua, pozo_agua, 
    exporta, productos_exporta, importa, productos_importa, latitud, longitud
) VALUES
(
    1, 'Textil Catamarca S.A.', 'Textil', 'Juan Pérez', '3834-123456', '30-11111111-1',
    'Calle 1, Lote 5', '2010-03-15', 80, 70, 80.00, 
    12000.50, 500.00, true, false, 
    true, 'Ropa de trabajo', true, 'Telas especiales',
    -28.4960, -65.8060
),
(
    1, 'AgroIndustrias del Valle', 'Alimenticio', 'Maria Gomez', '3834-654321', '30-22222222-2',
    'Calle 2, Lote 10', '2015-06-20', 25, 20, 100.00, 
    8000.00, 1200.00, true, true, 
    true, 'Aceitunas, Aceite', false, NULL,
    -28.4970, -65.8070
),
(
    1, 'Metalúrgica Andina', 'Metalúrgico', 'Carlos Ruiz', '3834-987654', '30-33333333-3',
    'Calle 3, Lote 2', '2005-01-10', 28, 2, 60.00, 
    15000.00, 100.00, true, false, 
    false, NULL, true, 'Acero',
    -28.4980, -65.8080
),
(
    1, 'TecnoCat', 'Tecnología', 'Ana Lopez', '3834-112233', '30-44444444-4',
    'Calle 1, Lote 8', '2020-11-05', 10, 5, 0.00, 
    2000.00, 50.00, true, false, 
    true, 'Software', false, NULL,
    -28.4955, -65.8055
),
(
    1, 'Plásticos del Norte', 'Plástico', 'Pedro Diaz', '3834-445566', '30-55555555-5',
    'Calle 4, Lote 12', '2012-08-30', 40, 20, 90.00, 
    10000.00, 300.00, true, false, 
    false, NULL, true, 'Polímeros',
    -28.4990, -65.8090
);

-- Insert company users
INSERT INTO usuarios (nombre, email, contrasena_hash, rol, empresa_id, activo)
SELECT 
    'Usuario ' || razon_social, 
    'contacto@' || lower(regexp_replace(split_part(razon_social, ' ', 1), '[^a-zA-Z0-9]', '', 'g')) || '.com',
    '$2b$10$rKvVXqQxQxQxQxQxQxQxQeJ5YqYqYqYqYqYqYqYqYqYqYqYqYqYqY', -- admin123
    'empresa',
    id,
    true
FROM empresas;

-- Insert services/incentives
INSERT INTO servicios_incentivos (tipo, nombre, descripcion, disponibilidad, requisitos)
VALUES 
    ('incentivo_fiscal', 'Exención Impuesto Inmobiliario', 'Exención del 100% del impuesto inmobiliario por 5 años', true, 'Estar radicado en el parque industrial'),
    ('capacitacion', 'Programa de Capacitación Técnica', 'Capacitación gratuita para personal técnico', true, 'Mínimo 10 empleados'),
    ('asistencia_tecnica', 'Asesoramiento en Calidad', 'Asesoramiento para implementación de normas ISO', true, 'Solicitud formal'),
    ('financiamiento', 'Línea de Crédito PyME', 'Créditos a tasa preferencial para inversión', true, 'Proyecto de inversión aprobado'),
    ('otro', 'Subsidio Energía', 'Descuento del 20% en tarifa eléctrica', true, 'Consumo eficiente');

-- Assign services to companies
INSERT INTO empresa_servicios (empresa_id, servicio_id, estado, notas)
VALUES 
    (1, 5, 'activo', 'Otorgado por resolución 123/2024'),
    (2, 2, 'activo', 'En curso - Grupo 1'),
    (3, 1, 'activo', 'Vigente hasta 2026'),
    (5, 3, 'activo', 'Auditoría programada');

-- Insert news/projects
INSERT INTO noticias_proyectos (titulo, descripcion, estado, empresa_id, fecha)
VALUES 
    ('Nueva línea de producción', 'Textil Catamarca inaugura línea de ropa ignífuga.', 'validado', 1, '2024-03-15'),
    ('Exportación récord', 'AgroIndustrias supera las 100 toneladas de aceitunas exportadas.', 'validado', 2, '2024-04-20'),
    ('Búsqueda de personal', 'TecnoCat busca desarrolladores Full Stack.', 'pendiente', 4, CURRENT_DATE),
    ('Ampliación de planta', 'Plásticos del Norte construirá nuevo galpón de almacenamiento.', 'pendiente', 5, CURRENT_DATE);

