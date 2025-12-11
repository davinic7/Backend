import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { UsuarioService } from '../services/UsuarioService';

export class UsuarioController {
    private usuarioService: UsuarioService;

    constructor(usuarioService: UsuarioService) {
        this.usuarioService = usuarioService;
    }

    /**
     * POST /usuarios/login - Autenticación de usuario
     */
    login = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const { email, contrasena } = req.body;
            const result = await this.usuarioService.login(email, contrasena);

            res.json({
                success: true,
                data: result
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * GET /usuarios - Obtiene todos los usuarios (solo admin)
     */
    obtenerTodos = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 20;
            const filters = {
                rol: req.query.rol,
                empresaId: req.query.empresaId,
                search: req.query.search
            };

            const result = await this.usuarioService.obtenerTodos(filters, page, limit);
            res.json({
                success: true,
                data: result.usuarios.map(u => u.toJSON()),
                total: result.total,
                page,
                limit
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * POST /usuarios/:id/reset-password - Resetea la contraseña de un usuario (Admin)
     */
    resetPassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const id = parseInt(req.params.id);
            const { newPassword } = req.body;

            if (!newPassword || newPassword.length < 8) {
                res.status(400).json({
                    success: false,
                    error: 'La contraseña debe tener al menos 8 caracteres'
                });
                return;
            }

            await this.usuarioService.resetPassword(id, newPassword);

            res.json({
                success: true,
                message: 'Contraseña actualizada exitosamente'
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * PUT /usuarios/:id/assign-role - Asigna un rol a un usuario (Admin)
     */
    assignRole = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const id = parseInt(req.params.id);
            const { rol } = req.body;

            const usuario = await this.usuarioService.assignRole(id, rol);

            res.json({
                success: true,
                data: usuario.toJSON(),
                message: 'Rol asignado exitosamente'
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * GET /usuarios/:id - Obtiene un usuario por ID
     */
    obtenerPorId = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const id = parseInt(req.params.id);
            const usuario = await this.usuarioService.obtenerPorId(id);

            if (!usuario) {
                res.status(404).json({
                    success: false,
                    error: 'Usuario no encontrado'
                });
                return;
            }

            res.json({
                success: true,
                data: usuario.toJSON()
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * POST /usuarios - Crea un nuevo usuario
     */
    crear = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const { contrasena, ...userData } = req.body;
            const usuario = await this.usuarioService.crear(userData, contrasena);

            res.status(201).json({
                success: true,
                data: usuario.toJSON(),
                message: 'Usuario creado exitosamente'
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * PUT /usuarios/:id - Actualiza un usuario
     */
    actualizar = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const id = parseInt(req.params.id);
            const usuario = await this.usuarioService.actualizar(id, req.body);

            if (!usuario) {
                res.status(404).json({
                    success: false,
                    error: 'Usuario no encontrado'
                });
                return;
            }

            res.json({
                success: true,
                data: usuario.toJSON(),
                message: 'Usuario actualizado exitosamente'
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * DELETE /usuarios/:id - Elimina un usuario
     */
    eliminar = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const id = parseInt(req.params.id);
            await this.usuarioService.eliminar(id);

            res.json({
                success: true,
                message: 'Usuario eliminado exitosamente'
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * POST /usuarios/:id/cambiar-contrasena - Cambia la contraseña de un usuario
     */
    cambiarContrasena = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const id = parseInt(req.params.id);
            const { contrasenaActual, nuevaContrasena } = req.body;

            await this.usuarioService.cambiarContrasena(id, contrasenaActual, nuevaContrasena);

            res.json({
                success: true,
                message: 'Contraseña cambiada exitosamente'
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * GET /usuarios/me - Obtiene el usuario actual
     */
    obtenerPerfil = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            if (!req.user) {
                res.status(401).json({
                    success: false,
                    error: 'No autenticado'
                });
                return;
            }

            const usuario = await this.usuarioService.obtenerPorId(req.user.id);

            if (!usuario) {
                res.status(404).json({
                    success: false,
                    error: 'Usuario no encontrado'
                });
                return;
            }

            res.json({
                success: true,
                data: usuario.toJSON()
            });
        } catch (error) {
            next(error);
        }
    };
}
