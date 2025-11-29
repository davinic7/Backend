import { Request, Response, NextFunction } from 'express';

/**
 * Middleware global de manejo de errores
 */
export const errorHandler = (
    err: any,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    console.error('Error:', err);

    // Error de validación
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            error: 'Error de validación',
            details: err.message
        });
    }

    // Error de JWT
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
        return res.status(401).json({
            error: 'Token inválido o expirado'
        });
    }

    // Error de base de datos
    if (err.code === '23505') { // Unique violation
        return res.status(409).json({
            error: 'El recurso ya existe',
            details: err.detail
        });
    }

    if (err.code === '23503') { // Foreign key violation
        return res.status(400).json({
            error: 'Referencia inválida',
            details: err.detail
        });
    }

    // Error personalizado con status
    if (err.status) {
        return res.status(err.status).json({
            error: err.message || 'Error en la solicitud'
        });
    }

    // Error genérico
    return res.status(500).json({
        error: 'Error interno del servidor',
        message: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
};

/**
 * Middleware para rutas no encontradas
 */
export const notFoundHandler = (req: Request, res: Response) => {
    res.status(404).json({
        error: 'Ruta no encontrada',
        path: req.path
    });
};
