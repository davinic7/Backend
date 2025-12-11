import { Pool } from 'pg';
import { BaseRepository } from './BaseRepository';
import { NoticiaProyecto } from '../models/NoticiaProyecto';
import { NoticiaProyectoData, NoticiaEstado } from '../types';

export class NoticiaProyectoRepository extends BaseRepository<NoticiaProyecto> {
  constructor(pool: Pool) {
    super(pool, 'noticias_proyectos');
  }

  /**
   * Obtiene todas las noticias
   */
  async findAll(): Promise<NoticiaProyecto[]> {
    const query = `
      SELECT 
        id, titulo, fecha, descripcion, imagen_url as "imagenUrl", estado,
        empresa_id as "empresaId", validado_por as "validadoPor",
        fecha_validacion as "fechaValidacion", motivo_rechazo as "motivoRechazo",
        created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      ORDER BY fecha DESC, created_at DESC
    `;

    const result = await this.pool.query(query);
    return result.rows.map(row => this.mapRowToNoticia(row));
  }

  /**
   * Obtiene noticias con filtros y paginación
   */
  async findWithFilters(filters: any, page: number = 1, limit: number = 20): Promise<{ noticias: NoticiaProyecto[], total: number }> {
    const offset = (page - 1) * limit;
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (filters.estado) {
      conditions.push(`estado = $${paramIndex}`);
      values.push(filters.estado);
      paramIndex++;
    }

    if (filters.empresaId) {
      conditions.push(`empresa_id = $${paramIndex}`);
      values.push(filters.empresaId);
      paramIndex++;
    }

    if (filters.search) {
      conditions.push(`(titulo ILIKE $${paramIndex} OR descripcion ILIKE $${paramIndex})`);
      values.push(`%${filters.search}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const query = `
            SELECT 
                id, titulo, fecha, descripcion, imagen_url as "imagenUrl", estado,
                empresa_id as "empresaId", validado_por as "validadoPor",
                fecha_validacion as "fechaValidacion", motivo_rechazo as "motivoRechazo",
                created_at as "createdAt", updated_at as "updatedAt"
            FROM ${this.tableName}
            ${whereClause}
            ORDER BY fecha DESC, created_at DESC
            LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
        `;

    const countQuery = `SELECT COUNT(*) FROM ${this.tableName} ${whereClause}`;

    const [result, countResult] = await Promise.all([
      this.pool.query(query, [...values, limit, offset]),
      this.pool.query(countQuery, values)
    ]);

    return {
      noticias: result.rows.map(row => this.mapRowToNoticia(row)),
      total: parseInt(countResult.rows[0].count)
    };
  }

  /**
   * Busca una noticia por ID
   */
  async findById(id: number): Promise<NoticiaProyecto | null> {
    const query = `
      SELECT 
        id, titulo, fecha, descripcion, imagen_url as "imagenUrl", estado,
        empresa_id as "empresaId", validado_por as "validadoPor",
        fecha_validacion as "fechaValidacion", motivo_rechazo as "motivoRechazo",
        created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      WHERE id = $1
    `;

    const result = await this.pool.query(query, [id]);
    return result.rows.length > 0 ? this.mapRowToNoticia(result.rows[0]) : null;
  }

  /**
   * Busca noticias por estado
   */
  async findByEstado(estado: NoticiaEstado): Promise<NoticiaProyecto[]> {
    const query = `
      SELECT 
        id, titulo, fecha, descripcion, imagen_url as "imagenUrl", estado,
        empresa_id as "empresaId", validado_por as "validadoPor",
        fecha_validacion as "fechaValidacion", motivo_rechazo as "motivoRechazo",
        created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      WHERE estado = $1
      ORDER BY fecha DESC, created_at DESC
    `;

    const result = await this.pool.query(query, [estado]);
    return result.rows.map(row => this.mapRowToNoticia(row));
  }

  /**
   * Busca noticias por empresa
   */
  async findByEmpresa(empresaId: number): Promise<NoticiaProyecto[]> {
    const query = `
      SELECT 
        id, titulo, fecha, descripcion, imagen_url as "imagenUrl", estado,
        empresa_id as "empresaId", validado_por as "validadoPor",
        fecha_validacion as "fechaValidacion", motivo_rechazo as "motivoRechazo",
        created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      WHERE empresa_id = $1
      ORDER BY fecha DESC, created_at DESC
    `;

    const result = await this.pool.query(query, [empresaId]);
    return result.rows.map(row => this.mapRowToNoticia(row));
  }

  /**
   * Busca noticias validadas (públicas)
   */
  async findValidadas(): Promise<NoticiaProyecto[]> {
    return this.findByEstado('validado');
  }

  /**
   * Crea una nueva noticia
   */
  async create(data: Partial<NoticiaProyectoData>): Promise<NoticiaProyecto> {
    const query = `
      INSERT INTO ${this.tableName} (
        titulo, fecha, descripcion, imagen_url, estado, empresa_id
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING 
        id, titulo, fecha, descripcion, imagen_url as "imagenUrl", estado,
        empresa_id as "empresaId", validado_por as "validadoPor",
        fecha_validacion as "fechaValidacion", motivo_rechazo as "motivoRechazo",
        created_at as "createdAt", updated_at as "updatedAt"
    `;

    const values = [
      data.titulo,
      data.fecha || new Date(),
      data.descripcion,
      data.imagenUrl,
      data.estado || 'pendiente',
      data.empresaId
    ];

    const result = await this.pool.query(query, values);
    return this.mapRowToNoticia(result.rows[0]);
  }

  /**
   * Actualiza una noticia
   */
  async update(id: number, data: Partial<NoticiaProyectoData>): Promise<NoticiaProyecto | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    const fieldMap: Record<string, string> = {
      titulo: 'titulo',
      fecha: 'fecha',
      descripcion: 'descripcion',
      imagenUrl: 'imagen_url',
      estado: 'estado',
      validadoPor: 'validado_por',
      fechaValidacion: 'fecha_validacion',
      motivoRechazo: 'motivo_rechazo'
    };

    for (const [key, dbField] of Object.entries(fieldMap)) {
      if (data[key as keyof NoticiaProyectoData] !== undefined) {
        fields.push(`${dbField} = $${paramIndex}`);
        values.push(data[key as keyof NoticiaProyectoData]);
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
        id, titulo, fecha, descripcion, imagen_url as "imagenUrl", estado,
        empresa_id as "empresaId", validado_por as "validadoPor",
        fecha_validacion as "fechaValidacion", motivo_rechazo as "motivoRechazo",
        created_at as "createdAt", updated_at as "updatedAt"
    `;

    const result = await this.pool.query(query, values);
    return result.rows.length > 0 ? this.mapRowToNoticia(result.rows[0]) : null;
  }

  /**
   * Elimina una noticia
   */
  async delete(id: number): Promise<boolean> {
    const query = `DELETE FROM ${this.tableName} WHERE id = $1`;
    const result = await this.pool.query(query, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  /**
   * Mapea una fila de la BD a un objeto NoticiaProyecto
   */
  private mapRowToNoticia(row: any): NoticiaProyecto {
    const data: NoticiaProyectoData = {
      id: row.id,
      titulo: row.titulo,
      fecha: row.fecha,
      descripcion: row.descripcion,
      imagenUrl: row.imagenUrl,
      estado: row.estado,
      empresaId: row.empresaId,
      validadoPor: row.validadoPor,
      fechaValidacion: row.fechaValidacion,
      motivoRechazo: row.motivoRechazo,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt
    };

    return new NoticiaProyecto(data);
  }
}
