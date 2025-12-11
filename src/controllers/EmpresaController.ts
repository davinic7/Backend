import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { EmpresaService } from '../services/EmpresaService';

export class EmpresaController {
    private empresaService: EmpresaService;

    constructor(empresaService: EmpresaService) {
        this.empresaService = empresaService;
    }

    /**
     * GET /empresas - Obtiene todas las empresas con filtros y paginación
     */
    obtenerTodas = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 20;
            const filters = {
                rubro: req.query.rubro,
                ubicacion: req.query.ubicacion,
                exporta: req.query.exporta === 'true' ? true : req.query.exporta === 'false' ? false : undefined,
                importa: req.query.importa === 'true' ? true : req.query.importa === 'false' ? false : undefined,
                validado: req.query.validado === 'true' ? true : req.query.validado === 'false' ? false : undefined,
                search: req.query.search
            };

            const result = await this.empresaService.obtenerTodas(filters, page, limit);
            res.json({
                success: true,
                data: result.empresas.map(e => e.toJSON()),
                total: result.total,
                page,
                limit
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * GET /empresas/:id - Obtiene una empresa por ID
     */
    /**
     * GET /empresas/:id - Obtiene una empresa por ID
     */
    obtenerPorId = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const id = parseInt(req.params.id);
            const empresa = await this.empresaService.obtenerPorId(id);

            if (!empresa) {
                res.status(404).json({
                    success: false,
                    error: 'Empresa no encontrada'
                });
                return;
            }

            res.json({
                success: true,
                data: empresa.toJSON()
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * POST /empresas - Crea una nueva empresa
     */
    crear = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const empresa = await this.empresaService.crear(req.body);
            res.status(201).json({
                success: true,
                data: empresa.toJSON(),
                message: 'Empresa creada exitosamente'
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * PUT /empresas/:id - Actualiza una empresa
     */
    actualizar = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const id = parseInt(req.params.id);
            const empresa = await this.empresaService.actualizar(id, req.body);

            if (!empresa) {
                res.status(404).json({
                    success: false,
                    error: 'Empresa no encontrada'
                });
                return;
            }

            res.json({
                success: true,
                data: empresa.toJSON(),
                message: 'Empresa actualizada exitosamente'
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * DELETE /empresas/:id - Elimina una empresa
     */
    eliminar = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const id = parseInt(req.params.id);
            await this.empresaService.eliminar(id);

            res.json({
                success: true,
                message: 'Empresa eliminada exitosamente'
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * PUT /empresas/:id/validar - Valida o invalida una empresa
     */
    validar = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const id = parseInt(req.params.id);
            const { validado } = req.body;

            if (validado === undefined) {
                res.status(400).json({
                    success: false,
                    error: 'El campo validado es requerido'
                });
                return;
            }

            const empresa = await this.empresaService.validar(id, validado);

            res.json({
                success: true,
                data: empresa.toJSON(),
                message: `Empresa ${validado ? 'validada' : 'invalidada'} exitosamente`
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * GET /empresas/rubro/:rubro - Obtiene empresas por rubro
     */
    obtenerPorRubro = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const { rubro } = req.params;
            const empresas = await this.empresaService.obtenerPorRubro(rubro);

            res.json({
                success: true,
                data: empresas.map(e => e.toJSON())
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * GET /empresas/exportadoras - Obtiene empresas exportadoras
     */
    obtenerExportadoras = async (_req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const empresas = await this.empresaService.obtenerExportadoras();

            res.json({
                success: true,
                data: empresas.map(e => e.toJSON())
            });
        } catch (error) {
            next(error);
        }
    };

    /**
     * GET /empresas/estadisticas - Obtiene estadísticas de empresas
     */
    obtenerEstadisticas = async (_req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const stats = await this.empresaService.obtenerEstadisticas();

            res.json({
                success: true,
                data: stats
            });
        } catch (error) {
            next(error);
        }
    };
}
