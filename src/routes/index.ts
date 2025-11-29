import { Router } from 'express';
import empresasRouter from './empresas';
import usuariosRouter from './usuarios';
import noticiasRouter from './noticias';
import serviciosRouter from './servicios';

const router = Router();

// Montar rutas
router.use('/empresas', empresasRouter);
router.use('/usuarios', usuariosRouter);
router.use('/noticias', noticiasRouter);
router.use('/servicios', serviciosRouter);

// Ruta de health check
router.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'API funcionando correctamente',
        timestamp: new Date().toISOString()
    });
});

export default router;
