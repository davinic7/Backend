# Portal del Parque Industrial de Catamarca - Backend

Backend del Portal del Parque Industrial de Catamarca desarrollado con Node.js, TypeScript, Express y PostgreSQL con PostGIS.

## 🚀 Características

- **Arquitectura OOP**: Programación orientada a objetos con clases y modelos de dominio
- **Patrón MVC + Repository**: Separación clara de responsabilidades
- **TypeScript**: Tipado estático para mayor seguridad
- **PostgreSQL + PostGIS**: Base de datos relacional con soporte geoespacial
- **Autenticación JWT**: Sistema de autenticación seguro con tokens
- **Autorización basada en roles**: Admin, Empresa, Visitante
- **Validación de datos**: Usando Joi para validación de requests
- **Documentación API**: Swagger/OpenAPI integrado
- **Seguridad**: Helmet, CORS, Rate Limiting

## 📋 Requisitos Previos

- Node.js >= 16.x
- PostgreSQL >= 13.x con extensión PostGIS
- npm o yarn

## 🛠️ Instalación

1. **Clonar el repositorio** (si aplica)

2. **Instalar dependencias**:
```bash
npm install
```

3. **Configurar variables de entorno**:
```bash
cp .env.example .env
```

Editar `.env` con tus configuraciones:
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `JWT_SECRET`, `JWT_REFRESH_SECRET`
- Otros parámetros de configuración

4. **Crear la base de datos**:
```bash
createdb inducat_db
```

5. **Ejecutar migraciones**:
```bash
npm run migrate
```

## 🏃 Ejecución

### Desarrollo
```bash
npm run dev
```

### Producción
```bash
npm run build
npm start
```

### Tests
```bash
npm test
npm run test:watch
npm run test:coverage
```

## 📚 Documentación API

Una vez iniciado el servidor, accede a la documentación interactiva en:
```
http://localhost:3000/api-docs
```

## 🔑 Endpoints Principales

### Autenticación
- `POST /api/v1/usuarios/login` - Login de usuario

### Empresas
- `GET /api/v1/empresas` - Listar empresas
- `POST /api/v1/empresas` - Crear empresa (Admin)
- `PUT /api/v1/empresas/:id` - Actualizar empresa (Admin/Empresa)
- `DELETE /api/v1/empresas/:id` - Eliminar empresa (Admin)
- `GET /api/v1/empresas/estadisticas` - Estadísticas agregadas

### Usuarios
- `GET /api/v1/usuarios` - Listar usuarios (Admin)
- `POST /api/v1/usuarios` - Crear usuario (Admin)
- `PUT /api/v1/usuarios/:id` - Actualizar usuario (Admin)
- `DELETE /api/v1/usuarios/:id` - Eliminar usuario (Admin)
- `GET /api/v1/usuarios/me` - Perfil del usuario actual

### Noticias/Proyectos
- `GET /api/v1/noticias` - Listar noticias validadas
- `POST /api/v1/noticias` - Crear noticia (Empresa)
- `PUT /api/v1/noticias/:id` - Actualizar noticia (Empresa)
- `PUT /api/v1/noticias/:id/validar` - Validar/Rechazar noticia (Admin)
- `DELETE /api/v1/noticias/:id` - Eliminar noticia (Admin)

### Servicios/Incentivos
- `GET /api/v1/servicios` - Listar servicios
- `POST /api/v1/servicios` - Crear servicio (Admin)
- `PUT /api/v1/servicios/:id` - Actualizar servicio (Admin)
- `POST /api/v1/servicios/:id/asignar` - Asignar servicio a empresa (Admin)

## 🏗️ Estructura del Proyecto

```
Backend/
├── src/
│   ├── config/          # Configuración (DB, Swagger)
│   ├── models/          # Modelos de dominio (OOP)
│   ├── repositories/    # Capa de acceso a datos (DAO)
│   ├── services/        # Lógica de negocio
│   ├── controllers/     # Controladores REST
│   ├── middleware/      # Middleware (auth, validation, errors)
│   ├── routes/          # Definición de rutas
│   ├── types/           # Tipos TypeScript
│   ├── utils/           # Utilidades
│   ├── app.ts           # Configuración Express
│   └── server.ts        # Punto de entrada
├── migrations/          # Migraciones de base de datos
├── tests/               # Tests unitarios e integración
├── package.json
├── tsconfig.json
└── README.md
```

## 🔐 Roles y Permisos

### Admin (Ministerio)
- Gestión completa de empresas
- Gestión de usuarios
- Validación de noticias/proyectos
- Gestión de servicios e incentivos
- Acceso a estadísticas

### Empresa
- Ver y editar su propia información
- Crear y editar noticias/proyectos
- Ver servicios disponibles
- Solicitar servicios

### Visitante
- Ver información pública de empresas
- Ver noticias validadas
- Ver servicios disponibles

## 🧪 Testing

El proyecto incluye tests para:
- Modelos de dominio (lógica de negocio)
- Servicios (reglas de negocio)
- Repositorios (acceso a datos)
- Endpoints API

## 🔧 Tecnologías Utilizadas

- **Node.js** - Runtime de JavaScript
- **TypeScript** - Superset tipado de JavaScript
- **Express** - Framework web
- **PostgreSQL** - Base de datos relacional
- **PostGIS** - Extensión geoespacial para PostgreSQL
- **pg** - Cliente PostgreSQL para Node.js
- **bcrypt** - Hash de contraseñas
- **jsonwebtoken** - Autenticación JWT
- **Joi** - Validación de datos
- **Swagger/OpenAPI** - Documentación de API
- **Jest** - Framework de testing
- **Helmet** - Seguridad HTTP
- **Morgan** - Logging de requests

## 📝 Licencia

MIT

## 👥 Contacto

Ministerio de Producción de Catamarca
Email: contacto@catamarca.gob.ar
