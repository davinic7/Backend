import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { ServicioIncentivoService } from '../services/ServicioIncentivoService';

export class ServicioIncentivoController {
    private servicioService: ServicioIncentivoService;

    constructor(servicioService: ServicioIncentivoService) {
        this.servicioService = servicioService;
    }

    /**
     * GET /servicios - Obtiene todos los servicios
     */
    obtenerTodos = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const servicios = await this.servicioService.obtenerTodos();
            res.json({
                success: true,
                data: servicios.map(s => s.toJSON())
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * GET /servicios/disponibles - Obtiene servicios disponibles
     */
    obtenerDisponibles = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const servicios = await this.servicioService.obtenerDisponibles();
            res.json({
                success: true,
                data: servicios.map(s => s.toJSON())
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * GET /servicios/:id - Obtiene un servicio por ID
     */
    obtenerPorId = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const id = parseInt(req.params.id);
            const servicio = await this.servicioService.obtenerPorId(id);

            if (!servicio) {
                return res.status(404).json({
                    success: false,
                    error: 'Servicio no encontrado'
                });
            }

            res.json({
                success: true,
                data: servicio.toJSON()
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * GET /servicios/empresa/:empresaId - Obtiene servicios de una empresa
     */
    obtenerPorEmpresa = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const empresaId = parseInt(req.params.empresaId);
            const servicios = await this.servicioService.obtenerPorEmpresa(empresaId);

            res.json({
                success: true,
                data: servicios.map(s => s.toJSON())
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * POST /servicios - Crea un nuevo servicio (admin)
     */
    crear = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const servicio = await this.servicioService.crear(req.body);

            res.status(201).json({
                success: true,
                data: servicio.toJSON(),
                message: 'Servicio creado exitosamente'
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * PUT /servicios/:id - Actualiza un servicio (admin)
     */
    actualizar = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const id = parseInt(req.params.id);
            const servicio = await this.servicioService.actualizar(id, req.body);

            if (!servicio) {
                return res.status(404).json({
                    success: false,
                    error: 'Servicio no encontrado'
                });
            }

            res.json({
                success: true,
                data: servicio.toJSON(),
                message: 'Servicio actualizado exitosamente'
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * DELETE /servicios/:id - Elimina un servicio (admin)
     */
    eliminar = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const id = parseInt(req.params.id);
            await this.servicioService.eliminar(id);

            res.json({
                success: true,
                message: 'Servicio eliminado exitosamente'
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * POST /servicios/:id/asignar - Asigna un servicio a una empresa (admin)
     */
    asignar = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const servicioId = parseInt(req.params.id);
            const { empresaId, notas } = req.body;

            await this.servicioService.asignarAEmpresa(servicioId, empresaId, notas);

            res.json({
                success: true,
                message: 'Servicio asignado exitosamente'
            });
        } catch (error) {
            next(error);
        }
    };
}
