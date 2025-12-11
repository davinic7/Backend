# Guía de Configuración y Ejecución - Backend InduCat

## Requisitos Previos

- Node.js (v18 o superior)
- PostgreSQL (v14 o superior) con extensión PostGIS
- npm o yarn

## Configuración Inicial

### 1. Instalar Dependencias

```bash
cd Backend
npm install
```

### 2. Configurar Base de Datos

#### Crear la base de datos:

```bash
# Conectarse a PostgreSQL
psql -U postgres

# Crear la base de datos
CREATE DATABASE inducat_db;

# Salir
\q
```

#### Configurar variables de entorno:

```bash
# Copiar el archivo de ejemplo
cp .env.example .env

# Editar .env y configurar:
# - DB_PASSWORD: tu contraseña de PostgreSQL
# - JWT_SECRET: una clave secreta segura
# - JWT_REFRESH_SECRET: otra clave secreta diferente
```

### 3. Inicializar Base de Datos

```bash
# Ejecutar el script de setup
npx ts-node src/scripts/setup_db.ts
```

Este script creará:
- Todas las tablas necesarias
- Índices y triggers
- Datos de prueba (admin, empresas, servicios)

### 4. Iniciar el Servidor

```bash
# Modo desarrollo (con hot-reload)
npm run dev

# El servidor estará disponible en http://localhost:3000
```

## Verificación

### Probar la API

1. **Health Check**:
   ```bash
   curl http://localhost:3000/health
   ```

2. **Login de Admin**:
   ```bash
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@catamarca.gob.ar","contrasena":"admin123"}'
   ```

3. **Documentación API**:
   Abrir en navegador: http://localhost:3000/api-docs

## Credenciales de Prueba

### Admin
- Email: `admin@catamarca.gob.ar`
- Password: `admin123`

### Empresas
Los usuarios de empresa se generan automáticamente con el formato:
- Email: `contacto@[nombre-empresa].com`
- Password: `admin123`

## Estructura de la Base de Datos

- `parques_industriales`: Información de parques
- `empresas`: Datos de empresas radicadas
- `usuarios`: Usuarios del sistema (admin, empresa, visitante)
- `servicios_incentivos`: Servicios e incentivos disponibles
- `empresa_servicios`: Relación empresa-servicio
- `noticias_proyectos`: Noticias y proyectos de empresas
- `audit_log`: Registro de auditoría

## Solución de Problemas

### Error de conexión a base de datos
- Verificar que PostgreSQL esté ejecutándose
- Verificar credenciales en `.env`
- Verificar que la base de datos `inducat_db` exista

### Error "PostGIS extension not found"
```bash
# Instalar PostGIS en PostgreSQL
# Ubuntu/Debian:
sudo apt-get install postgresql-14-postgis-3

# Windows: Instalar desde el instalador de PostgreSQL
```

### Puerto 3000 en uso
Cambiar `PORT` en `.env` a otro puerto disponible.

## Scripts Disponibles

- `npm run dev`: Inicia servidor en modo desarrollo
- `npm run build`: Compila TypeScript a JavaScript
- `npm start`: Inicia servidor en producción
- `npm test`: Ejecuta tests
- `npm run lint`: Verifica código con ESLint

## Próximos Pasos

1. Configurar el frontend (si aplica)
2. Revisar la documentación API en `/api-docs`
3. Probar los diferentes endpoints con las credenciales de prueba
