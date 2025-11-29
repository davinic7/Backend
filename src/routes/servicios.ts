import { Router } from 'express';
import Database from '../config/database';
import { ServicioIncentivoRepository } from '../repositories/ServicioIncentivoRepository';
import { ServicioIncentivoService } from '../services/ServicioIncentivoService';
import { ServicioIncentivoController } from '../controllers/ServicioIncentivoController';
import { UsuarioService } from '../services/UsuarioService';
import { UsuarioRepository } from '../repositories/UsuarioRepository';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/authorize';
import { validate, servicioSchemas } from '../middleware/validate';

const router = Router();
const db = Database.getInstance();
const pool = db.getPool();

// Inicializar dependencias
const servicioRepository = new ServicioIncentivoRepository(pool);
const servicioService = new ServicioIncentivoService(servicioRepository);
const servicioController = new ServicioIncentivoController(servicioService);

const usuarioRepository = new UsuarioRepository(pool);
const usuarioService = new UsuarioService(usuarioRepository);

/**
 * @swagger
 * /servicios:
 *   get:
 *     summary: Obtiene todos los servicios
 *     tags: [Servicios]
 */
router.get('/', servicioController.obtenerTodos);

/**
 * @swagger
 * /servicios/disponibles:
 *   get:
 *     summary: Obtiene servicios disponibles
 *     tags: [Servicios]
 */
router.get('/disponibles', servicioController.obtenerDisponibles);

/**
 * @swagger
 * /servicios/empresa/:empresaId:
 *   get:
 *     summary: Obtiene servicios asignados a una empresa
 *     tags: [Servicios]
 */
router.get('/empresa/:empresaId', servicioController.obtenerPorEmpresa);

/**
 * @swagger
 * /servicios/:id:
 *   get:
 *     summary: Obtiene un servicio por ID
 *     tags: [Servicios]
 */
router.get('/:id', servicioController.obtenerPorId);

/**
 * @swagger
 * /servicios:
 *   post:
 *     summary: Crea un nuevo servicio
 *     tags: [Servicios]
 *     security:
 *       - bearerAuth: []
 */
router.post(
    '/',
    authenticate(usuarioService),
    authorize(['admin']),
    validate(servicioSchemas.create),
    servicioController.crear
);

/**
 * @swagger
 * /servicios/:id:
 *   put:
 *     summary: Actualiza un servicio
 *     tags: [Servicios]
 *     security:
 *       - bearerAuth: []
 */
router.put(
    '/:id',
    authenticate(usuarioService),
    authorize(['admin']),
    validate(servicioSchemas.update),
    servicioController.actualizar
);

/**
 * @swagger
 * /servicios/:id:
 *   delete:
 *     summary: Elimina un servicio
 *     tags: [Servicios]
 *     security:
 *       - bearerAuth: []
 */
router.delete(
    '/:id',
    authenticate(usuarioService),
    authorize(['admin']),
    servicioController.eliminar
);

/**
 * @swagger
 * /servicios/:id/asignar:
 *   post:
 *     summary: Asigna un servicio a una empresa
 *     tags: [Servicios]
 *     security:
 *       - bearerAuth: []
 */
router.post(
    '/:id/asignar',
    authenticate(usuarioService),
    authorize(['admin']),
    validate(servicioSchemas.assign),
    servicioController.asignar
);

export default router;
