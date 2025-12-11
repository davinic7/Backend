import { Router } from 'express';
import Database from '../config/database';
import { EmpresaRepository } from '../repositories/EmpresaRepository';
import { EmpresaService } from '../services/EmpresaService';
import { EmpresaController } from '../controllers/EmpresaController';
import { UsuarioService } from '../services/UsuarioService';
import { UsuarioRepository } from '../repositories/UsuarioRepository';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/authorize';
import { validate, empresaSchemas } from '../middleware/validate';

const router = Router();
const db = Database.getInstance();
const pool = db.getPool();

// Inicializar dependencias
const empresaRepository = new EmpresaRepository(pool);
const empresaService = new EmpresaService(empresaRepository);
const empresaController = new EmpresaController(empresaService);

const usuarioRepository = new UsuarioRepository(pool);
const usuarioService = new UsuarioService(usuarioRepository);

/**
 * @swagger
 * /empresas:
 *   get:
 *     summary: Obtiene todas las empresas
 *     tags: [Empresas]
 *     responses:
 *       200:
 *         description: Lista de empresas
 */
router.get('/', empresaController.obtenerTodas);

/**
 * @swagger
 * /empresas/estadisticas:
 *   get:
 *     summary: Obtiene estadísticas de empresas
 *     tags: [Empresas]
 *     security:
 *       - bearerAuth: []
 */
router.get('/estadisticas', authenticate(usuarioService), empresaController.obtenerEstadisticas);

/**
 * @swagger
 * /empresas/exportadoras:
 *   get:
 *     summary: Obtiene empresas exportadoras
 *     tags: [Empresas]
 */
router.get('/exportadoras', empresaController.obtenerExportadoras);

/**
 * @swagger
 * /empresas/rubro/:rubro:
 *   get:
 *     summary: Obtiene empresas por rubro
 *     tags: [Empresas]
 */
router.get('/rubro/:rubro', empresaController.obtenerPorRubro);

/**
 * @swagger
 * /empresas/:id:
 *   get:
 *     summary: Obtiene una empresa por ID
 *     tags: [Empresas]
 */
router.get('/:id', empresaController.obtenerPorId);

/**
 * @swagger
 * /empresas:
 *   post:
 *     summary: Crea una nueva empresa
 *     tags: [Empresas]
 *     security:
 *       - bearerAuth: []
 */
router.post(
    '/',
    authenticate(usuarioService),
    authorize(['admin']),
    validate(empresaSchemas.create),
    empresaController.crear
);

/**
 * @swagger
 * /empresas/:id:
 *   put:
 *     summary: Actualiza una empresa
 *     tags: [Empresas]
 *     security:
 *       - bearerAuth: []
 */
router.put(
    '/:id',
    authenticate(usuarioService),
    authorize(['admin', 'empresa']),
    validate(empresaSchemas.update),
    empresaController.actualizar
);

/**
 * @swagger
 * /empresas/:id/validar:
 *   put:
 *     summary: Valida o invalida una empresa
 *     tags: [Empresas]
 *     security:
 *       - bearerAuth: []
 */
router.put(
    '/:id/validar',
    authenticate(usuarioService),
    authorize(['admin']),
    empresaController.validar
);

/**
 * @swagger
 * /empresas/:id:
 *   delete:
 *     summary: Elimina una empresa
 *     tags: [Empresas]
 *     security:
 *       - bearerAuth: []
 */
router.delete(
    '/:id',
    authenticate(usuarioService),
    authorize(['admin']),
    empresaController.eliminar
);

export default router;
