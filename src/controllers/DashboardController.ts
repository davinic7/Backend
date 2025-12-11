import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import Database from '../config/database';

export class DashboardController {
    private pool = Database.getInstance().getPool();

    getStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            // Run queries in parallel for better performance
            const [
                empresasCount,
                usuariosCount,
                noticiasCount,
                serviciosCount,
                empresasPorRubro,
                noticiasPendientes
            ] = await Promise.all([
                this.pool.query('SELECT COUNT(*) FROM empresas'),
                this.pool.query('SELECT COUNT(*) FROM usuarios'),
                this.pool.query('SELECT COUNT(*) FROM noticias_proyectos'),
                this.pool.query('SELECT COUNT(*) FROM servicios_incentivos'),
                this.pool.query('SELECT rubro, COUNT(*) as count FROM empresas GROUP BY rubro'),
                this.pool.query("SELECT COUNT(*) FROM noticias_proyectos WHERE estado = 'pendiente'")
            ]);

            res.json({
                success: true,
                data: {
                    totalEmpresas: parseInt(empresasCount.rows[0].count),
                    totalUsuarios: parseInt(usuariosCount.rows[0].count),
                    totalNoticias: parseInt(noticiasCount.rows[0].count),
                    totalServicios: parseInt(serviciosCount.rows[0].count),
                    empresasPorRubro: empresasPorRubro.rows,
                    noticiasPendientes: parseInt(noticiasPendientes.rows[0].count)
                }
            });
        } catch (error) {
            next(error);
        }
    };

    getMapData = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const result = await this.pool.query(`
                SELECT id, razon_social, rubro, latitud, longitud 
                FROM empresas 
                WHERE latitud IS NOT NULL AND longitud IS NOT NULL
            `);

            res.json({
                success: true,
                data: result.rows
            });
        } catch (error) {
            next(error);
        }
    };
}
