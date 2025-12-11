import { Router } from 'express';
import Database from '../config/database';
import { NoticiaProyectoRepository } from '../repositories/NoticiaProyectoRepository';
import { NoticiaProyectoService } from '../services/NoticiaProyectoService';
import { NoticiaProyectoController } from '../controllers/NoticiaProyectoController';
import { UsuarioService } from '../services/UsuarioService';
import { UsuarioRepository } from '../repositories/UsuarioRepository';
import { authenticate, optionalAuthenticate } from '../middleware/auth';
import { authorize } from '../middleware/authorize';
import { validate, noticiaSchemas } from '../middleware/validate';
import { upload } from '../middleware/upload';

const router = Router();
const db = Database.getInstance();
const pool = db.getPool();

// Inicializar dependencias
const noticiaRepository = new NoticiaProyectoRepository(pool);
const noticiaService = new NoticiaProyectoService(noticiaRepository);
const noticiaController = new NoticiaProyectoController(noticiaService);

const usuarioRepository = new UsuarioRepository(pool);
const usuarioService = new UsuarioService(usuarioRepository);

/**
 * @swagger
 * /noticias:
 *   get:
 *     summary: Obtiene noticias (validadas para público, todas para admin)
 *     tags: [Noticias]
 */
router.get('/', optionalAuthenticate(usuarioService), noticiaController.obtenerTodas);

/**
 * @swagger
 * /noticias/pendientes:
 *   get:
 *     summary: Obtiene noticias pendientes de validación
 *     tags: [Noticias]
 *     security:
 *       - bearerAuth: []
 */
router.get(
    '/pendientes',
    authenticate(usuarioService),
    authorize(['admin']),
    noticiaController.obtenerPendientes
);

/**
 * @swagger
 * /noticias/empresa/:empresaId:
 *   get:
 *     summary: Obtiene noticias de una empresa
 *     tags: [Noticias]
 */
router.get('/empresa/:empresaId', noticiaController.obtenerPorEmpresa);

/**
 * @swagger
 * /noticias/:id:
 *   get:
 *     summary: Obtiene una noticia por ID
 *     tags: [Noticias]
 */
router.get('/:id', optionalAuthenticate(usuarioService), noticiaController.obtenerPorId);

/**
 * @swagger
 * /noticias:
 *   post:
 *     summary: Crea una nueva noticia
 *     tags: [Noticias]
 *     security:
 *       - bearerAuth: []
 */
router.post(
    '/',
    authenticate(usuarioService),
    authorize(['empresa']),
    upload.single('imagen'),
    validate(noticiaSchemas.create),
    noticiaController.crear
);

/**
 * @swagger
 * /noticias/:id:
 *   put:
 *     summary: Actualiza una noticia
 *     tags: [Noticias]
 *     security:
 *       - bearerAuth: []
 */
router.put(
    '/:id',
    authenticate(usuarioService),
    authorize(['admin', 'empresa']),
    upload.single('imagen'),
    validate(noticiaSchemas.update),
    noticiaController.actualizar
);

/**
 * @swagger
 * /noticias/:id/validar:
 *   put:
 *     summary: Valida o rechaza una noticia
 *     tags: [Noticias]
 *     security:
 *       - bearerAuth: []
 */
router.put(
    '/:id/validar',
    authenticate(usuarioService),
    authorize(['admin']),
    validate(noticiaSchemas.validate),
    noticiaController.validarNoticia
);

/**
 * @swagger
 * /noticias/:id:
 *   delete:
 *     summary: Elimina una noticia
 *     tags: [Noticias]
 *     security:
 *       - bearerAuth: []
 */
router.delete(
    '/:id',
    authenticate(usuarioService),
    authorize(['admin']),
    noticiaController.eliminar
);

export default router;
