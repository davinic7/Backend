import { Router } from 'express';
import authRouter from './auth';
import empresasRouter from './empresas';
import usuariosRouter from './usuarios';
import noticiasRouter from './noticias';
import serviciosRouter from './servicios';
import dashboardRouter from './dashboard';

const router = Router();

// Montar rutas
router.use('/auth', authRouter);
router.use('/empresas', empresasRouter);
router.use('/usuarios', usuariosRouter);
router.use('/noticias', noticiasRouter);
router.use('/servicios', serviciosRouter);
router.use('/dashboard', dashboardRouter);

// Ruta de health check
router.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'API funcionando correctamente',
        timestamp: new Date().toISOString()
    });
});

export default router;
