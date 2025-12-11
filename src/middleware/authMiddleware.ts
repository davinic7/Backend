import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface TokenPayload {
    id: number;
    email: string;
    rol: string;
    empresaId: number | null;
}

// Extend Express Request type to include user
declare global {
    namespace Express {
        interface Request {
            user?: TokenPayload;
        }
    }
}

/**
 * Middleware to verify JWT access token
 */
export const verifyToken = (req: Request, res: Response, next: NextFunction): void => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        res.status(401).json({ message: 'Acceso denegado. No se proporcionó token.' });
        return;
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || 'default_secret'
        ) as TokenPayload;

        req.user = decoded;
        next();
    } catch (error) {
        res.status(403).json({ message: 'Token inválido.' });
        return;
    }
};

/**
 * Middleware to authorize based on user roles
 */
export const authorize = (roles: string | string[]) => {
    if (typeof roles === 'string') {
        roles = [roles];
    }

    return (req: Request, res: Response, next: NextFunction): void => {
        if (!req.user) {
            res.status(401).json({ message: 'No autorizado.' });
            return;
        }

        if (roles.length && !roles.includes(req.user.rol)) {
            res.status(403).json({
                message: 'Prohibido. Permisos insuficientes.',
                requiredRoles: roles,
                userRole: req.user.rol
            });
            return;
        }

        next();
    };
};
