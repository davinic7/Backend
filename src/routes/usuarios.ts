import { Router } from 'express';
import Database from '../config/database';
import { UsuarioRepository } from '../repositories/UsuarioRepository';
import { UsuarioService } from '../services/UsuarioService';
import { UsuarioController } from '../controllers/UsuarioController';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/authorize';
import { validate, usuarioSchemas } from '../middleware/validate';

const router = Router();
const db = Database.getInstance();
const pool = db.getPool();

// Inicializar dependencias
const usuarioRepository = new UsuarioRepository(pool);
const usuarioService = new UsuarioService(usuarioRepository);
const usuarioController = new UsuarioController(usuarioService);

/**
 * @swagger
 * /usuarios/login:
 *   post:
 *     summary: Autenticación de usuario
 *     tags: [Usuarios]
 */
router.post('/login', validate(usuarioSchemas.login), usuarioController.login);

/**
 * @swagger
 * /usuarios/me:
 *   get:
 *     summary: Obtiene el perfil del usuario actual
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 */
router.get('/me', authenticate(usuarioService), usuarioController.obtenerPerfil);

/**
 * @swagger
 * /usuarios:
 *   get:
 *     summary: Obtiene todos los usuarios
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 */
router.get(
    '/',
    authenticate(usuarioService),
    authorize(['admin']),
    usuarioController.obtenerTodos
);

/**
 * @swagger
 * /usuarios/:id:
 *   get:
 *     summary: Obtiene un usuario por ID
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 */
router.get(
    '/:id',
    authenticate(usuarioService),
    authorize(['admin']),
    usuarioController.obtenerPorId
);

/**
 * @swagger
 * /usuarios:
 *   post:
 *     summary: Crea un nuevo usuario
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 */
router.post(
    '/',
    authenticate(usuarioService),
    authorize(['admin']),
    validate(usuarioSchemas.create),
    usuarioController.crear
);

/**
 * @swagger
 * /usuarios/:id:
 *   put:
 *     summary: Actualiza un usuario
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 */
router.put(
    '/:id',
    authenticate(usuarioService),
    authorize(['admin']),
    validate(usuarioSchemas.update),
    usuarioController.actualizar
);

/**
 * @swagger
 * /usuarios/:id:
 *   delete:
 *     summary: Elimina un usuario
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 */
router.delete(
    '/:id',
    authenticate(usuarioService),
    authorize(['admin']),
    usuarioController.eliminar
);

/**
 * @swagger
 * /usuarios/:id/cambiar-contrasena:
 *   post:
 *     summary: Cambia la contraseña de un usuario
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 */
router.post(
    '/:id/cambiar-contrasena',
    authenticate(usuarioService),
    validate(usuarioSchemas.changePassword),
    usuarioController.cambiarContrasena
);

/**
 * @swagger
 * /usuarios/:id/reset-password:
 *   post:
 *     summary: Resetea la contraseña de un usuario (Admin)
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 */
router.post(
    '/:id/reset-password',
    authenticate(usuarioService),
    authorize(['admin']),
    usuarioController.resetPassword
);

/**
 * @swagger
 * /usuarios/:id/assign-role:
 *   put:
 *     summary: Asigna un rol a un usuario (Admin)
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 */
router.put(
    '/:id/assign-role',
    authenticate(usuarioService),
    authorize(['admin']),
    usuarioController.assignRole
);

export default router;
