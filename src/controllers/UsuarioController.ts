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
            const usuarios = await this.usuarioService.obtenerTodos();
            res.json({
                success: true,
                data: usuarios.map(u => u.toJSON())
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
                return res.status(404).json({
                    success: false,
                    error: 'Usuario no encontrado'
                });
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
                return res.status(404).json({
                    success: false,
                    error: 'Usuario no encontrado'
                });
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
                return res.status(401).json({
                    success: false,
                    error: 'No autenticado'
                });
            }

            const usuario = await this.usuarioService.obtenerPorId(req.user.id);

            if (!usuario) {
                return res.status(404).json({
                    success: false,
                    error: 'Usuario no encontrado'
                });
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
