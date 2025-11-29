import { Request, Response, NextFunction } from 'express';
import { UsuarioService } from '../services/UsuarioService';

export interface AuthRequest extends Request {
    user?: {
        id: number;
        email: string;
        rol: 'admin' | 'empresa' | 'visitante';
        empresaId?: number;
    };
}

/**
 * Middleware de autenticación JWT
 */
export const authenticate = (usuarioService: UsuarioService) => {
    return async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            // Obtener token del header Authorization
            const authHeader = req.headers.authorization;

            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                return res.status(401).json({
                    error: 'No se proporcionó token de autenticación'
                });
            }

            const token = authHeader.substring(7); // Remover 'Bearer '

            // Verificar el token
            const decoded = usuarioService.verificarToken(token);

            // Agregar información del usuario al request
            req.user = {
                id: decoded.id,
                email: decoded.email,
                rol: decoded.rol,
                empresaId: decoded.empresaId
            };

            next();
        } catch (error) {
            return res.status(401).json({
                error: 'Token inválido o expirado'
            });
        }
    };
};

/**
 * Middleware opcional de autenticación (no falla si no hay token)
 */
export const optionalAuthenticate = (usuarioService: UsuarioService) => {
    return async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const authHeader = req.headers.authorization;

            if (authHeader && authHeader.startsWith('Bearer ')) {
                const token = authHeader.substring(7);
                const decoded = usuarioService.verificarToken(token);

                req.user = {
                    id: decoded.id,
                    email: decoded.email,
                    rol: decoded.rol,
                    empresaId: decoded.empresaId
                };
            }
        } catch (error) {
            // Ignorar errores en autenticación opcional
        }

        next();
    };
};
