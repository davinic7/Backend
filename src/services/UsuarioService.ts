import { UsuarioRepository } from '../repositories/UsuarioRepository';
import { Usuario } from '../models/Usuario';
import { UsuarioData, UserRole } from '../types';
import jwt from 'jsonwebtoken';

export interface LoginResult {
    usuario: Omit<UsuarioData, 'contrasenaHash'>;
    token: string;
    refreshToken: string;
}

export class UsuarioService {
    private usuarioRepository: UsuarioRepository;

    constructor(usuarioRepository: UsuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    /**
     * Obtiene todos los usuarios
     */
    /**
     * Obtiene todos los usuarios
     */
    async obtenerTodos(filters: any = {}, page: number = 1, limit: number = 20): Promise<{ usuarios: Usuario[], total: number }> {
        return await this.usuarioRepository.findWithFilters(filters, page, limit);
    }

    /**
     * Obtiene un usuario por ID
     */
    async obtenerPorId(id: number): Promise<Usuario | null> {
        return await this.usuarioRepository.findById(id);
    }

    /**
     * Crea un nuevo usuario
     */
    async crear(data: Partial<UsuarioData>, contrasena: string): Promise<Usuario> {
        // Validar nombre
        if (!data.nombre || data.nombre.trim().length === 0) {
            throw new Error('El nombre es obligatorio');
        }

        // Validar email
        if (!data.email || !Usuario.validarEmail(data.email)) {
            throw new Error('El email no es válido');
        }

        // Verificar que el email no exista
        const usuarioExistente = await this.usuarioRepository.findByEmail(data.email);
        if (usuarioExistente) {
            throw new Error('Ya existe un usuario con ese email');
        }

        // Validar contraseña
        if (!contrasena || contrasena.length < 8) {
            throw new Error('La contraseña debe tener al menos 8 caracteres');
        }

        // Hash de la contraseña
        const contrasenaHash = await Usuario.hashContrasena(contrasena);

        // Crear usuario
        const usuarioData: Partial<UsuarioData> = {
            ...data,
            contrasenaHash,
            rol: data.rol || 'visitante',
            activo: data.activo !== undefined ? data.activo : true
        };

        return await this.usuarioRepository.create(usuarioData);
    }

    /**
     * Actualiza un usuario
     */
    async actualizar(id: number, data: Partial<UsuarioData>): Promise<Usuario | null> {
        // Verificar que el usuario existe
        const usuarioExistente = await this.usuarioRepository.findById(id);
        if (!usuarioExistente) {
            throw new Error('Usuario no encontrado');
        }

        // Si se está actualizando el email, validarlo
        if (data.email) {
            if (!Usuario.validarEmail(data.email)) {
                throw new Error('El email no es válido');
            }

            // Verificar que no exista otro usuario con ese email
            const otroUsuario = await this.usuarioRepository.findByEmail(data.email);
            if (otroUsuario && otroUsuario.id !== id) {
                throw new Error('Ya existe otro usuario con ese email');
            }
        }

        return await this.usuarioRepository.update(id, data);
    }

    /**
     * Elimina un usuario
     */
    async eliminar(id: number): Promise<boolean> {
        const usuarioExistente = await this.usuarioRepository.findById(id);
        if (!usuarioExistente) {
            throw new Error('Usuario no encontrado');
        }

        return await this.usuarioRepository.delete(id);
    }

    /**
     * Cambia la contraseña de un usuario
     */
    async cambiarContrasena(
        id: number,
        contrasenaActual: string,
        nuevaContrasena: string
    ): Promise<boolean> {
        const usuario = await this.usuarioRepository.findById(id);
        if (!usuario) {
            throw new Error('Usuario no encontrado');
        }

        await usuario.cambiarContrasena(nuevaContrasena, contrasenaActual);
        await this.usuarioRepository.update(id, { contrasenaHash: usuario.contrasenaHash });

        return true;
    }

    /**
     * Resetea la contraseña de un usuario (Admin)
     */
    async resetPassword(id: number, nuevaContrasena: string): Promise<boolean> {
        const usuario = await this.usuarioRepository.findById(id);
        if (!usuario) {
            throw new Error('Usuario no encontrado');
        }

        const contrasenaHash = await Usuario.hashContrasena(nuevaContrasena);
        await this.usuarioRepository.update(id, { contrasenaHash });

        return true;
    }

    /**
     * Asigna un rol a un usuario (Admin)
     */
    async assignRole(id: number, rol: UserRole): Promise<Usuario> {
        const usuario = await this.usuarioRepository.findById(id);
        if (!usuario) {
            throw new Error('Usuario no encontrado');
        }

        const updatedUser = await this.usuarioRepository.update(id, { rol });
        if (!updatedUser) {
            throw new Error('Error al actualizar el rol');
        }

        return updatedUser;
    }

    /**
     * Autentica un usuario y genera tokens JWT
     */
    async login(email: string, contrasena: string): Promise<LoginResult> {
        // Buscar usuario por email
        const usuario = await this.usuarioRepository.findByEmail(email);
        if (!usuario) {
            throw new Error('Credenciales inválidas');
        }

        // Verificar que el usuario esté activo
        if (!usuario.activo) {
            throw new Error('Usuario inactivo');
        }

        // Validar contraseña
        const esValida = await usuario.validarCredenciales(contrasena);
        if (!esValida) {
            throw new Error('Credenciales inválidas');
        }

        // Actualizar último acceso
        usuario.registrarAcceso();
        await this.usuarioRepository.updateLastAccess(usuario.id!);

        // Generar tokens
        const token = this.generarToken(usuario);
        const refreshToken = this.generarRefreshToken(usuario);

        return {
            usuario: usuario.toJSON(),
            token,
            refreshToken
        };
    }

    /**
     * Verifica si un usuario tiene un permiso específico
     */
    async verificarPermiso(usuarioId: number, accion: string, recursoEmpresaId?: number): Promise<boolean> {
        const usuario = await this.usuarioRepository.findById(usuarioId);
        if (!usuario) {
            return false;
        }

        return usuario.puedeAcceder(accion, recursoEmpresaId);
    }

    /**
     * Genera un token JWT
     */
    private generarToken(usuario: Usuario): string {
        const secret = process.env.JWT_SECRET || 'secret';
        const expiresIn = process.env.JWT_EXPIRES_IN || '1h';

        return jwt.sign(
            {
                id: usuario.id,
                email: usuario.email,
                rol: usuario.rol,
                empresaId: usuario.empresaId
            },
            secret,
            { expiresIn }
        );
    }

    /**
     * Genera un refresh token JWT
     */
    private generarRefreshToken(usuario: Usuario): string {
        const secret = process.env.JWT_REFRESH_SECRET || 'refresh_secret';
        const expiresIn = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

        return jwt.sign(
            {
                id: usuario.id,
                email: usuario.email
            },
            secret,
            { expiresIn }
        );
    }

    /**
     * Verifica un token JWT
     */
    verificarToken(token: string): any {
        const secret = process.env.JWT_SECRET || 'secret';
        try {
            return jwt.verify(token, secret);
        } catch (error) {
            throw new Error('Token inválido o expirado');
        }
    }
}
