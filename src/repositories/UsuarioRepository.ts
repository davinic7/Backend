import { Pool } from 'pg';
import { BaseRepository } from './BaseRepository';
import { Usuario } from '../models/Usuario';
import { UsuarioData, UserRole } from '../types';

export class UsuarioRepository extends BaseRepository<Usuario> {
  constructor(pool: Pool) {
    super(pool, 'usuarios');
  }

  /**
   * Obtiene todos los usuarios
   */
  async findAll(): Promise<Usuario[]> {
    const query = `
      SELECT 
        id, nombre, email, contrasena_hash as "contrasenaHash", rol,
        empresa_id as "empresaId", activo, ultimo_acceso as "ultimoAcceso",
        created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      ORDER BY nombre ASC
    `;

    const result = await this.pool.query(query);
    return result.rows.map(row => this.mapRowToUsuario(row));
  }

  /**
   * Obtiene usuarios con filtros y paginación
   */
  async findWithFilters(filters: any, page: number = 1, limit: number = 20): Promise<{ usuarios: Usuario[], total: number }> {
    const offset = (page - 1) * limit;
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (filters.rol) {
      conditions.push(`rol = $${paramIndex}`);
      values.push(filters.rol);
      paramIndex++;
    }

    if (filters.empresaId) {
      conditions.push(`empresa_id = $${paramIndex}`);
      values.push(filters.empresaId);
      paramIndex++;
    }

    if (filters.search) {
      conditions.push(`(nombre ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`);
      values.push(`%${filters.search}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const query = `
            SELECT 
                id, nombre, email, contrasena_hash as "contrasenaHash", rol,
                empresa_id as "empresaId", activo, ultimo_acceso as "ultimoAcceso",
                created_at as "createdAt", updated_at as "updatedAt"
            FROM ${this.tableName}
            ${whereClause}
            ORDER BY nombre ASC
            LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
        `;

    const countQuery = `SELECT COUNT(*) FROM ${this.tableName} ${whereClause}`;

    const [result, countResult] = await Promise.all([
      this.pool.query(query, [...values, limit, offset]),
      this.pool.query(countQuery, values)
    ]);

    return {
      usuarios: result.rows.map(row => this.mapRowToUsuario(row)),
      total: parseInt(countResult.rows[0].count)
    };
  }

  /**
   * Busca un usuario por ID
   */
  async findById(id: number): Promise<Usuario | null> {
    const query = `
      SELECT 
        id, nombre, email, contrasena_hash as "contrasenaHash", rol,
        empresa_id as "empresaId", activo, ultimo_acceso as "ultimoAcceso",
        created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      WHERE id = $1
    `;

    const result = await this.pool.query(query, [id]);
    return result.rows.length > 0 ? this.mapRowToUsuario(result.rows[0]) : null;
  }

  /**
   * Busca un usuario por email
   */
  async findByEmail(email: string): Promise<Usuario | null> {
    const query = `
      SELECT 
        id, nombre, email, contrasena_hash as "contrasenaHash", rol,
        empresa_id as "empresaId", activo, ultimo_acceso as "ultimoAcceso",
        created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      WHERE email = $1
    `;

    const result = await this.pool.query(query, [email]);
    return result.rows.length > 0 ? this.mapRowToUsuario(result.rows[0]) : null;
  }

  /**
   * Busca usuarios por rol
   */
  async findByRole(rol: UserRole): Promise<Usuario[]> {
    const query = `
      SELECT 
        id, nombre, email, contrasena_hash as "contrasenaHash", rol,
        empresa_id as "empresaId", activo, ultimo_acceso as "ultimoAcceso",
        created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      WHERE rol = $1
      ORDER BY nombre ASC
    `;

    const result = await this.pool.query(query, [rol]);
    return result.rows.map(row => this.mapRowToUsuario(row));
  }

  /**
   * Crea un nuevo usuario
   */
  async create(data: Partial<UsuarioData>): Promise<Usuario> {
    const query = `
      INSERT INTO ${this.tableName} (
        nombre, email, contrasena_hash, rol, empresa_id, activo
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING 
        id, nombre, email, contrasena_hash as "contrasenaHash", rol,
        empresa_id as "empresaId", activo, ultimo_acceso as "ultimoAcceso",
        created_at as "createdAt", updated_at as "updatedAt"
    `;

    const values = [
      data.nombre,
      data.email,
      data.contrasenaHash,
      data.rol || 'visitante',
      data.empresaId || null,
      data.activo !== undefined ? data.activo : true
    ];

    const result = await this.pool.query(query, values);
    return this.mapRowToUsuario(result.rows[0]);
  }

  /**
   * Actualiza un usuario
   */
  async update(id: number, data: Partial<UsuarioData>): Promise<Usuario | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    const fieldMap: Record<string, string> = {
      nombre: 'nombre',
      email: 'email',
      contrasenaHash: 'contrasena_hash',
      rol: 'rol',
      empresaId: 'empresa_id',
      activo: 'activo',
      ultimoAcceso: 'ultimo_acceso'
    };

    for (const [key, dbField] of Object.entries(fieldMap)) {
      if (data[key as keyof UsuarioData] !== undefined) {
        fields.push(`${dbField} = $${paramIndex}`);
        values.push(data[key as keyof UsuarioData]);
        paramIndex++;
      }
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    values.push(id);

    const query = `
      UPDATE ${this.tableName}
      SET ${fields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING 
        id, nombre, email, contrasena_hash as "contrasenaHash", rol,
        empresa_id as "empresaId", activo, ultimo_acceso as "ultimoAcceso",
        created_at as "createdAt", updated_at as "updatedAt"
    `;

    const result = await this.pool.query(query, values);
    return result.rows.length > 0 ? this.mapRowToUsuario(result.rows[0]) : null;
  }

  /**
   * Elimina un usuario
   */
  async delete(id: number): Promise<boolean> {
    const query = `DELETE FROM ${this.tableName} WHERE id = $1`;
    const result = await this.pool.query(query, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  /**
   * Actualiza el último acceso del usuario
   */
  async updateLastAccess(id: number): Promise<void> {
    const query = `
      UPDATE ${this.tableName}
      SET ultimo_acceso = CURRENT_TIMESTAMP
      WHERE id = $1
    `;
    await this.pool.query(query, [id]);
  }

  /**
   * Mapea una fila de la BD a un objeto Usuario
   */
  private mapRowToUsuario(row: any): Usuario {
    const data: UsuarioData = {
      id: row.id,
      nombre: row.nombre,
      email: row.email,
      contrasenaHash: row.contrasenaHash,
      rol: row.rol,
      empresaId: row.empresaId,
      activo: row.activo,
      ultimoAcceso: row.ultimoAcceso,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt
    };

    return new Usuario(data);
  }
}
