import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { NoticiaProyectoService } from '../services/NoticiaProyectoService';

export class NoticiaProyectoController {
    private noticiaService: NoticiaProyectoService;

    constructor(noticiaService: NoticiaProyectoService) {
        this.noticiaService = noticiaService;
    }

    /**
     * GET /noticias - Obtiene noticias (validadas para público, todas para admin)
     */
    /**
     * GET /noticias - Obtiene noticias (validadas para público, todas para admin)
     */
    obtenerTodas = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 20;

            const filters: any = {
                search: req.query.search,
                empresaId: req.query.empresaId
            };

            // Admin puede ver todas y filtrar por estado
            if (req.user && req.user.rol === 'admin') {
                if (req.query.estado) {
                    filters.estado = req.query.estado;
                }
            } else {
                // Usuarios no admin solo ven validadas
                filters.estado = 'validado';
            }

            const result = await this.noticiaService.obtenerTodas(filters, page, limit);

            res.json({
                success: true,
                data: result.noticias.map(n => n.toJSON()),
                total: result.total,
                page,
                limit
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * GET /noticias/pendientes - Obtiene noticias pendientes (solo admin)
     */
    obtenerPendientes = async (_req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const noticias = await this.noticiaService.obtenerPendientes();

            res.json({
                success: true,
                data: noticias.map(n => n.toJSON())
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * GET /noticias/:id - Obtiene una noticia por ID
     */
    obtenerPorId = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const id = parseInt(req.params.id);
            const noticia = await this.noticiaService.obtenerPorId(id);

            if (!noticia) {
                res.status(404).json({
                    success: false,
                    error: 'Noticia no encontrada'
                });
                return;
            }

            // Verificar permisos: solo admin o empresa dueña puede ver noticias no validadas
            if (noticia.estado !== 'validado') {
                if (!req.user || (req.user.rol !== 'admin' && req.user.empresaId !== noticia.empresaId)) {
                    res.status(403).json({
                        success: false,
                        error: 'No tiene permisos para ver esta noticia'
                    });
                    return;
                }
            }

            res.json({
                success: true,
                data: noticia.toJSON()
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * GET /noticias/empresa/:empresaId - Obtiene noticias de una empresa
     */
    obtenerPorEmpresa = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const empresaId = parseInt(req.params.empresaId);
            const noticias = await this.noticiaService.obtenerPorEmpresa(empresaId);

            res.json({
                success: true,
                data: noticias.map(n => n.toJSON())
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * POST /noticias - Crea una nueva noticia (empresa)
     */
    crear = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            if (!req.user || !req.user.empresaId) {
                res.status(403).json({
                    success: false,
                    error: 'Debe estar asociado a una empresa para crear noticias'
                });
                return;
            }

            const data = { ...req.body };
            if ((req as any).file) {
                data.imagenUrl = `/uploads/${(req as any).file.filename}`;
            }

            const noticia = await this.noticiaService.crear(data, req.user.empresaId);

            res.status(201).json({
                success: true,
                data: noticia.toJSON(),
                message: 'Noticia creada exitosamente. Pendiente de validación.'
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * PUT /noticias/:id - Actualiza una noticia
     */
    actualizar = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const id = parseInt(req.params.id);
            const empresaId = req.user?.rol === 'empresa' ? req.user.empresaId : undefined;

            const data = { ...req.body };
            if ((req as any).file) {
                data.imagenUrl = `/uploads/${(req as any).file.filename}`;
            }

            const noticia = await this.noticiaService.actualizar(id, data, empresaId);

            if (!noticia) {
                res.status(404).json({
                    success: false,
                    error: 'Noticia no encontrada'
                });
                return;
            }

            res.json({
                success: true,
                data: noticia.toJSON(),
                message: 'Noticia actualizada exitosamente'
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * PUT /noticias/:id/validar - Valida o rechaza una noticia (admin)
     */
    validarNoticia = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const id = parseInt(req.params.id);
            const { accion, motivo } = req.body;

            if (!req.user) {
                res.status(401).json({
                    success: false,
                    error: 'No autenticado'
                });
                return;
            }

            let noticia;
            if (accion === 'validar') {
                noticia = await this.noticiaService.validar(id, req.user.id);
            } else if (accion === 'rechazar') {
                noticia = await this.noticiaService.rechazar(id, req.user.id, motivo);
            } else if (accion === 'archivar') {
                noticia = await this.noticiaService.archivar(id, req.user.id);
            } else {
                res.status(400).json({
                    success: false,
                    error: 'Acción inválida'
                });
                return;
            }

            res.json({
                success: true,
                data: noticia?.toJSON(),
                message: `Noticia ${accion === 'validar' ? 'validada' : 'rechazada'} exitosamente`
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * DELETE /noticias/:id - Elimina una noticia (admin)
     */
    eliminar = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const id = parseInt(req.params.id);
            await this.noticiaService.eliminar(id);

            res.json({
                success: true,
                message: 'Noticia eliminada exitosamente'
            });
        } catch (error) {
            next(error);
        }
    };
}
