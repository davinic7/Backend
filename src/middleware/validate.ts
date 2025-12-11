import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

/**
 * Middleware de validación usando Joi
 */
export const validate = (schema: Joi.ObjectSchema) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const { error, value } = schema.validate(req.body, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error) {
            const errors = error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message
            }));

            return res.status(400).json({
                error: 'Error de validación',
                details: errors
            });
        }

        // Reemplazar req.body con el valor validado
        req.body = value;
        next();
    };
};

/**
 * Esquemas de validación para Empresa
 */
export const empresaSchemas = {
    create: Joi.object({
        parqueId: Joi.number().integer().optional(),
        razonSocial: Joi.string().required().trim().min(1).max(255),
        rubro: Joi.string().required().trim().min(1).max(100),
        contacto: Joi.string().optional().trim().max(255),
        telefono: Joi.string().optional().trim().max(50),
        cuit: Joi.string().required().pattern(/^\d{11}$/),
        direccion: Joi.string().optional().trim().max(500),
        fechaInstalacion: Joi.date().optional(),
        masculino: Joi.number().integer().min(0).optional(),
        femenino: Joi.number().integer().min(0).optional(),
        capacidadInstalada: Joi.number().min(0).optional(),
        consumoEnergia: Joi.number().min(0).optional(),
        consumoAgua: Joi.number().min(0).optional(),
        conexionRedAgua: Joi.boolean().optional(),
        pozoAgua: Joi.boolean().optional(),
        exporta: Joi.boolean().optional(),
        productosExporta: Joi.string().optional().trim(),
        importa: Joi.boolean().optional(),
        productosImporta: Joi.string().optional().trim(),
        coordenadas: Joi.object({
            lat: Joi.number().min(-90).max(90).required(),
            lng: Joi.number().min(-180).max(180).required()
        }).optional()
    }),

    update: Joi.object({
        parqueId: Joi.number().integer().optional(),
        razonSocial: Joi.string().optional().trim().min(1).max(255),
        rubro: Joi.string().optional().trim().min(1).max(100),
        contacto: Joi.string().optional().trim().max(255),
        telefono: Joi.string().optional().trim().max(50),
        cuit: Joi.string().optional().pattern(/^\d{11}$/),
        direccion: Joi.string().optional().trim().max(500),
        fechaInstalacion: Joi.date().optional(),
        masculino: Joi.number().integer().min(0).optional(),
        femenino: Joi.number().integer().min(0).optional(),
        capacidadInstalada: Joi.number().min(0).optional(),
        consumoEnergia: Joi.number().min(0).optional(),
        consumoAgua: Joi.number().min(0).optional(),
        conexionRedAgua: Joi.boolean().optional(),
        pozoAgua: Joi.boolean().optional(),
        exporta: Joi.boolean().optional(),
        productosExporta: Joi.string().optional().trim(),
        importa: Joi.boolean().optional(),
        productosImporta: Joi.string().optional().trim(),
        coordenadas: Joi.object({
            lat: Joi.number().min(-90).max(90).required(),
            lng: Joi.number().min(-180).max(180).required()
        }).optional()
    }).min(1)
};

/**
 * Esquemas de validación para Usuario
 */
export const usuarioSchemas = {
    create: Joi.object({
        nombre: Joi.string().required().trim().min(1).max(255),
        email: Joi.string().required().email().trim().max(255),
        contrasena: Joi.string().required().min(8).max(100),
        rol: Joi.string().valid('admin', 'empresa', 'visitante').optional(),
        empresaId: Joi.number().integer().optional(),
        activo: Joi.boolean().optional()
    }),

    update: Joi.object({
        nombre: Joi.string().optional().trim().min(1).max(255),
        email: Joi.string().optional().email().trim().max(255),
        rol: Joi.string().valid('admin', 'empresa', 'visitante').optional(),
        empresaId: Joi.number().integer().optional(),
        activo: Joi.boolean().optional()
    }).min(1),

    login: Joi.object({
        email: Joi.string().required().email().trim(),
        contrasena: Joi.string().required()
    }),

    changePassword: Joi.object({
        contrasenaActual: Joi.string().required(),
        nuevaContrasena: Joi.string().required().min(8).max(100)
    })
};

/**
 * Esquemas de validación para Noticia/Proyecto
 */
export const noticiaSchemas = {
    create: Joi.object({
        titulo: Joi.string().required().trim().min(1).max(255),
        descripcion: Joi.string().required().trim().min(1),
        fecha: Joi.date().optional()
    }),

    update: Joi.object({
        titulo: Joi.string().optional().trim().min(1).max(255),
        descripcion: Joi.string().optional().trim().min(1),
        fecha: Joi.date().optional()
    }).min(1),

    validate: Joi.object({
        accion: Joi.string().valid('validar', 'rechazar').required(),
        motivo: Joi.string().when('accion', {
            is: 'rechazar',
            then: Joi.string().required().trim().min(1),
            otherwise: Joi.optional()
        })
    })
};

/**
 * Esquemas de validación para Servicio/Incentivo
 */
export const servicioSchemas = {
    create: Joi.object({
        tipo: Joi.string().valid('incentivo_fiscal', 'capacitacion', 'asistencia_tecnica', 'financiamiento', 'otro').required(),
        nombre: Joi.string().required().trim().min(1).max(255),
        descripcion: Joi.string().optional().trim(),
        disponibilidad: Joi.boolean().optional(),
        requisitos: Joi.string().optional().trim()
    }),

    update: Joi.object({
        tipo: Joi.string().valid('incentivo_fiscal', 'capacitacion', 'asistencia_tecnica', 'financiamiento', 'otro').optional(),
        nombre: Joi.string().optional().trim().min(1).max(255),
        descripcion: Joi.string().optional().trim(),
        disponibilidad: Joi.boolean().optional(),
        requisitos: Joi.string().optional().trim()
    }).min(1),

    assign: Joi.object({
        empresaId: Joi.number().integer().required(),
        notas: Joi.string().optional().trim()
    })
};
