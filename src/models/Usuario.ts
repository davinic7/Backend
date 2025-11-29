import { UsuarioData, UserRole } from '../types';
import bcrypt from 'bcrypt';

/**
 * Clase que representa un Usuario del sistema
 */
export class Usuario {
    public id?: number;
    public nombre: string;
    public email: string;
    public contrasenaHash: string;
    public rol: UserRole;
    public empresaId?: number;
    public activo: boolean;
    public ultimoAcceso?: Date;
    public createdAt?: Date;
    public updatedAt?: Date;

    // Permisos por rol
    private static readonly PERMISOS: Record<UserRole, string[]> = {
        admin: [
            'empresas:read',
            'empresas:create',
            'empresas:update',
            'empresas:delete',
            'usuarios:read',
            'usuarios:create',
            'usuarios:update',
            'usuarios:delete',
            'servicios:read',
            'servicios:create',
            'servicios:update',
            'servicios:delete',
            'noticias:read',
            'noticias:validate',
            'noticias:delete',
            'estadisticas:read'
        ],
        empresa: [
            'empresas:read',
            'empresas:update_own',
            'noticias:read',
            'noticias:create',
            'noticias:update_own',
            'servicios:read',
            'servicios:request'
        ],
        visitante: [
            'empresas:read',
            'noticias:read',
            'servicios:read'
        ]
    };

    constructor(data: UsuarioData) {
        this.id = data.id;
        this.nombre = data.nombre;
        this.email = data.email;
        this.contrasenaHash = data.contrasenaHash || '';
        this.rol = data.rol;
        this.empresaId = data.empresaId;
        this.activo = data.activo !== undefined ? data.activo : true;
        this.ultimoAcceso = data.ultimoAcceso;
        this.createdAt = data.createdAt;
        this.updatedAt = data.updatedAt;
    }

    /**
     * Valida las credenciales del usuario comparando la contraseña
     */
    public async validarCredenciales(contrasena: string): Promise<boolean> {
        try {
            return await bcrypt.compare(contrasena, this.contrasenaHash);
        } catch (error) {
            console.error('Error validando credenciales:', error);
            return false;
        }
    }

    /**
     * Cambia la contraseña del usuario
     */
    public async cambiarContrasena(nuevaContrasena: string, contrasenaActual?: string): Promise<boolean> {
        // Si se proporciona contraseña actual, validarla primero
        if (contrasenaActual) {
            const esValida = await this.validarCredenciales(contrasenaActual);
            if (!esValida) {
                throw new Error('Contraseña actual incorrecta');
            }
        }

        // Validar longitud mínima
        if (nuevaContrasena.length < 8) {
            throw new Error('La contraseña debe tener al menos 8 caracteres');
        }

        // Hash de la nueva contraseña
        const rounds = parseInt(process.env.BCRYPT_ROUNDS || '10');
        this.contrasenaHash = await bcrypt.hash(nuevaContrasena, rounds);

        return true;
    }

    /**
     * Verifica si el usuario tiene un permiso específico
     */
    public tienePermiso(accion: string): boolean {
        if (!this.activo) {
            return false;
        }

        const permisosRol = Usuario.PERMISOS[this.rol] || [];
        return permisosRol.includes(accion);
    }

    /**
     * Verifica si el usuario puede realizar una acción sobre un recurso específico
     */
    public puedeAcceder(accion: string, recursoEmpresaId?: number): boolean {
        if (!this.activo) {
            return false;
        }

        // Admin tiene acceso a todo
        if (this.rol === 'admin') {
            return this.tienePermiso(accion.replace('_own', ''));
        }

        // Para acciones sobre recursos propios
        if (accion.endsWith('_own')) {
            if (this.rol === 'empresa' && recursoEmpresaId) {
                return this.empresaId === recursoEmpresaId && this.tienePermiso(accion);
            }
            return false;
        }

        return this.tienePermiso(accion);
    }

    /**
     * Actualiza el último acceso del usuario
     */
    public registrarAcceso(): void {
        this.ultimoAcceso = new Date();
    }

    /**
     * Verifica si el usuario es administrador
     */
    public esAdmin(): boolean {
        return this.rol === 'admin';
    }

    /**
     * Verifica si el usuario es de tipo empresa
     */
    public esEmpresa(): boolean {
        return this.rol === 'empresa';
    }

    /**
     * Valida el formato del email
     */
    public static validarEmail(email: string): boolean {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Genera un hash de contraseña
     */
    public static async hashContrasena(contrasena: string): Promise<string> {
        const rounds = parseInt(process.env.BCRYPT_ROUNDS || '10');
        return await bcrypt.hash(contrasena, rounds);
    }

    /**
     * Convierte la instancia a un objeto plano (sin contraseña)
     */
    public toJSON(): Omit<UsuarioData, 'contrasenaHash'> {
        return {
            id: this.id,
            nombre: this.nombre,
            email: this.email,
            rol: this.rol,
            empresaId: this.empresaId,
            activo: this.activo,
            ultimoAcceso: this.ultimoAcceso,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }

    /**
     * Convierte a objeto con hash (para guardar en DB)
     */
    public toDatabase(): UsuarioData {
        return {
            id: this.id,
            nombre: this.nombre,
            email: this.email,
            contrasenaHash: this.contrasenaHash,
            rol: this.rol,
            empresaId: this.empresaId,
            activo: this.activo,
            ultimoAcceso: this.ultimoAcceso,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }
}
