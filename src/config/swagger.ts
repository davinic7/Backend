import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Portal del Parque Industrial de Catamarca - API',
            version: '1.0.0',
            description: 'API REST para el Portal del Parque Industrial de Catamarca',
            contact: {
                name: 'Ministerio de Producción',
                email: 'contacto@catamarca.gob.ar'
            }
        },
        servers: [
            {
                url: 'http://localhost:3000/api/v1',
                description: 'Servidor de desarrollo'
            },
            {
                url: 'https://api.parqueindustrial.catamarca.gob.ar/api/v1',
                description: 'Servidor de producción'
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            },
            schemas: {
                Empresa: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer' },
                        razonSocial: { type: 'string' },
                        rubro: { type: 'string' },
                        cuit: { type: 'string' },
                        contacto: { type: 'string' },
                        telefono: { type: 'string' },
                        direccion: { type: 'string' },
                        dotacionTotal: { type: 'integer' },
                        masculino: { type: 'integer' },
                        femenino: { type: 'integer' },
                        exporta: { type: 'boolean' },
                        importa: { type: 'boolean' },
                        consumoEnergia: { type: 'number' },
                        consumoAgua: { type: 'number' }
                    }
                },
                Usuario: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer' },
                        nombre: { type: 'string' },
                        email: { type: 'string' },
                        rol: { type: 'string', enum: ['admin', 'empresa', 'visitante'] },
                        empresaId: { type: 'integer' },
                        activo: { type: 'boolean' }
                    }
                },
                NoticiaProyecto: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer' },
                        titulo: { type: 'string' },
                        fecha: { type: 'string', format: 'date' },
                        descripcion: { type: 'string' },
                        estado: { type: 'string', enum: ['pendiente', 'validado', 'rechazado'] },
                        empresaId: { type: 'integer' }
                    }
                },
                ServicioIncentivo: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer' },
                        tipo: { type: 'string', enum: ['incentivo_fiscal', 'capacitacion', 'asistencia_tecnica', 'financiamiento', 'otro'] },
                        nombre: { type: 'string' },
                        descripcion: { type: 'string' },
                        disponibilidad: { type: 'boolean' },
                        requisitos: { type: 'string' }
                    }
                }
            }
        },
        tags: [
            { name: 'Empresas', description: 'Gestión de empresas' },
            { name: 'Usuarios', description: 'Gestión de usuarios y autenticación' },
            { name: 'Noticias', description: 'Gestión de noticias y proyectos' },
            { name: 'Servicios', description: 'Gestión de servicios e incentivos' }
        ]
    },
    apis: ['./src/routes/*.ts']
};

const swaggerSpec = swaggerJsdoc(options);

export { swaggerUi, swaggerSpec };
