import { Pool } from 'pg';
import { BaseRepository } from './BaseRepository';
import { ServicioIncentivo } from '../models/ServicioIncentivo';
import { ServicioIncentivoData, ServicioTipo } from '../types';

export class ServicioIncentivoRepository extends BaseRepository<ServicioIncentivo> {
    constructor(pool: Pool) {
        super(pool, 'servicios_incentivos');
    }

    /**
     * Obtiene todos los servicios
     */
    async findAll(): Promise<ServicioIncentivo[]> {
        const query = `
      SELECT 
        id, tipo, nombre, descripcion, disponibilidad, requisitos,
        created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      ORDER BY tipo, nombre ASC
    `;

        const result = await this.pool.query(query);
        return result.rows.map(row => this.mapRowToServicio(row));
    }

    /**
     * Busca un servicio por ID
     */
    async findById(id: number): Promise<ServicioIncentivo | null> {
        const query = `
      SELECT 
        id, tipo, nombre, descripcion, disponibilidad, requisitos,
        created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      WHERE id = $1
    `;

        const result = await this.pool.query(query, [id]);
        return result.rows.length > 0 ? this.mapRowToServicio(result.rows[0]) : null;
    }

    /**
     * Busca servicios disponibles
     */
    async findDisponibles(): Promise<ServicioIncentivo[]> {
        const query = `
      SELECT 
        id, tipo, nombre, descripcion, disponibilidad, requisitos,
        created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      WHERE disponibilidad = true
      ORDER BY tipo, nombre ASC
    `;

        const result = await this.pool.query(query);
        return result.rows.map(row => this.mapRowToServicio(row));
    }

    /**
     * Busca servicios por tipo
     */
    async findByTipo(tipo: ServicioTipo): Promise<ServicioIncentivo[]> {
        const query = `
      SELECT 
        id, tipo, nombre, descripcion, disponibilidad, requisitos,
        created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      WHERE tipo = $1
      ORDER BY nombre ASC
    `;

        const result = await this.pool.query(query, [tipo]);
        return result.rows.map(row => this.mapRowToServicio(row));
    }

    /**
     * Crea un nuevo servicio
     */
    async create(data: Partial<ServicioIncentivoData>): Promise<ServicioIncentivo> {
        const query = `
      INSERT INTO ${this.tableName} (
        tipo, nombre, descripcion, disponibilidad, requisitos
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING 
        id, tipo, nombre, descripcion, disponibilidad, requisitos,
        created_at as "createdAt", updated_at as "updatedAt"
    `;

        const values = [
            data.tipo,
            data.nombre,
            data.descripcion || null,
            data.disponibilidad !== undefined ? data.disponibilidad : true,
            data.requisitos || null
        ];

        const result = await this.pool.query(query, values);
        return this.mapRowToServicio(result.rows[0]);
    }

    /**
     * Actualiza un servicio
     */
    async update(id: number, data: Partial<ServicioIncentivoData>): Promise<ServicioIncentivo | null> {
        const fields: string[] = [];
        const values: any[] = [];
        let paramIndex = 1;

        const fieldMap: Record<string, string> = {
            tipo: 'tipo',
            nombre: 'nombre',
            descripcion: 'descripcion',
            disponibilidad: 'disponibilidad',
            requisitos: 'requisitos'
        };

        for (const [key, dbField] of Object.entries(fieldMap)) {
            if (data[key as keyof ServicioIncentivoData] !== undefined) {
                fields.push(`${dbField} = $${paramIndex}`);
                values.push(data[key as keyof ServicioIncentivoData]);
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
        id, tipo, nombre, descripcion, disponibilidad, requisitos,
        created_at as "createdAt", updated_at as "updatedAt"
    `;

        const result = await this.pool.query(query, values);
        return result.rows.length > 0 ? this.mapRowToServicio(result.rows[0]) : null;
    }

    /**
     * Elimina un servicio
     */
    async delete(id: number): Promise<boolean> {
        const query = `DELETE FROM ${this.tableName} WHERE id = $1`;
        const result = await this.pool.query(query, [id]);
        return (result.rowCount ?? 0) > 0;
    }

    /**
     * Asigna un servicio a una empresa
     */
    async asignarAEmpresa(servicioId: number, empresaId: number, notas?: string): Promise<boolean> {
        const query = `
      INSERT INTO empresa_servicios (empresa_id, servicio_id, notas)
      VALUES ($1, $2, $3)
      ON CONFLICT (empresa_id, servicio_id) DO NOTHING
      RETURNING id
    `;

        const result = await this.pool.query(query, [empresaId, servicioId, notas || null]);
        return result.rowCount !== null && result.rowCount > 0;
    }

    /**
     * Obtiene servicios asignados a una empresa
     */
    async findByEmpresa(empresaId: number): Promise<ServicioIncentivo[]> {
        const query = `
      SELECT 
        s.id, s.tipo, s.nombre, s.descripcion, s.disponibilidad, s.requisitos,
        s.created_at as "createdAt", s.updated_at as "updatedAt"
      FROM ${this.tableName} s
      INNER JOIN empresa_servicios es ON s.id = es.servicio_id
      WHERE es.empresa_id = $1 AND es.estado = 'activo'
      ORDER BY s.tipo, s.nombre ASC
    `;

        const result = await this.pool.query(query, [empresaId]);
        return result.rows.map(row => this.mapRowToServicio(row));
    }

    /**
     * Mapea una fila de la BD a un objeto ServicioIncentivo
     */
    private mapRowToServicio(row: any): ServicioIncentivo {
        const data: ServicioIncentivoData = {
            id: row.id,
            tipo: row.tipo,
            nombre: row.nombre,
            descripcion: row.descripcion,
            disponibilidad: row.disponibilidad,
            requisitos: row.requisitos,
            createdAt: row.createdAt,
            updatedAt: row.updatedAt
        };

        return new ServicioIncentivo(data);
    }
}
