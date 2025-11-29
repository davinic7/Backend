import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { UserRole } from '../types';

/**
 * Middleware de autorización basado en roles
 */
export const authorize = (rolesPermitidos: UserRole[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({
                error: 'No autenticado'
            });
        }

        if (!rolesPermitidos.includes(req.user.rol)) {
            return res.status(403).json({
                error: 'No tiene permisos para realizar esta acción'
            });
        }

        next();
    };
};

/**
 * Middleware para verificar que el usuario puede acceder a recursos de su empresa
 */
export const authorizeEmpresaOwner = () => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({
                error: 'No autenticado'
            });
        }

        // Admin puede acceder a todo
        if (req.user.rol === 'admin') {
            return next();
        }

        // Para usuarios empresa, verificar que sea su propia empresa
        if (req.user.rol === 'empresa') {
            const empresaId = parseInt(req.params.id || req.params.empresaId || '0');

            if (req.user.empresaId !== empresaId) {
                return res.status(403).json({
                    error: 'No tiene permisos para acceder a este recurso'
                });
            }

            return next();
        }

        return res.status(403).json({
            error: 'No tiene permisos para realizar esta acción'
        });
    };
};
