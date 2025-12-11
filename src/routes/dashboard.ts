import { Router } from 'express';
import { DashboardController } from '../controllers/DashboardController';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/authorize';
import { UsuarioService } from '../services/UsuarioService';
import { UsuarioRepository } from '../repositories/UsuarioRepository';
import Database from '../config/database';

const router = Router();
const db = Database.getInstance();
const pool = db.getPool();

const usuarioRepository = new UsuarioRepository(pool);
const usuarioService = new UsuarioService(usuarioRepository);
const dashboardController = new DashboardController();

router.get(
    '/',
    authenticate(usuarioService),
    authorize(['admin']),
    dashboardController.getStats
);

router.get(
    '/map',
    authenticate(usuarioService),
    authorize(['admin']),
    dashboardController.getMapData
);

export default router;
