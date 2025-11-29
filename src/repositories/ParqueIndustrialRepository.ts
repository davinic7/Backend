import { Pool } from 'pg';
import { BaseRepository } from './BaseRepository';
import { ParqueIndustrial } from '../models/ParqueIndustrial';
import { ParqueIndustrialData, Coordenadas } from '../types';

export class ParqueIndustrialRepository extends BaseRepository<ParqueIndustrial> {
    constructor(pool: Pool) {
        super(pool, 'parques_industriales');
    }

    /**
     * Obtiene todos los parques industriales
     */
    async findAll(): Promise<ParqueIndustrial[]> {
        const query = `
      SELECT 
        id, nombre, ubicacion, superficie, infraestructura,
        ST_Y(coordenadas::geometry) as lat, ST_X(coordenadas::geometry) as lng,
        created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      ORDER BY nombre ASC
    `;

        const result = await this.pool.query(query);
        return result.rows.map(row => this.mapRowToParque(row));
    }

    /**
     * Busca un parque por ID
     */
    async findById(id: number): Promise<ParqueIndustrial | null> {
        const query = `
      SELECT 
        id, nombre, ubicacion, superficie, infraestructura,
        ST_Y(coordenadas::geometry) as lat, ST_X(coordenadas::geometry) as lng,
        created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      WHERE id = $1
    `;

        const result = await this.pool.query(query, [id]);
        return result.rows.length > 0 ? this.mapRowToParque(result.rows[0]) : null;
    }

    /**
     * Crea un nuevo parque industrial
     */
    async create(data: Partial<ParqueIndustrialData>): Promise<ParqueIndustrial> {
        const query = `
      INSERT INTO ${this.tableName} (
        nombre, ubicacion, superficie, infraestructura, coordenadas
      ) VALUES (
        $1, $2, $3, $4,
        ${data.coordenadas ? `ST_GeogFromText('POINT(${data.coordenadas.lng} ${data.coordenadas.lat})')` : 'NULL'}
      )
      RETURNING 
        id, nombre, ubicacion, superficie, infraestructura,
        ST_Y(coordenadas::geometry) as lat, ST_X(coordenadas::geometry) as lng,
        created_at as "createdAt", updated_at as "updatedAt"
    `;

        const values = [
            data.nombre,
            data.ubicacion || null,
            data.superficie || null,
            data.infraestructura || null
        ];

        const result = await this.pool.query(query, values);
        return this.mapRowToParque(result.rows[0]);
    }

    /**
     * Actualiza un parque industrial
     */
    async update(id: number, data: Partial<ParqueIndustrialData>): Promise<ParqueIndustrial | null> {
        const fields: string[] = [];
        const values: any[] = [];
        let paramIndex = 1;

        const fieldMap: Record<string, string> = {
            nombre: 'nombre',
            ubicacion: 'ubicacion',
            superficie: 'superficie',
            infraestructura: 'infraestructura'
        };

        for (const [key, dbField] of Object.entries(fieldMap)) {
            if (data[key as keyof ParqueIndustrialData] !== undefined) {
                fields.push(`${dbField} = $${paramIndex}`);
                values.push(data[key as keyof ParqueIndustrialData]);
                paramIndex++;
            }
        }

        if (data.coordenadas) {
            fields.push(`coordenadas = ST_GeogFromText('POINT(${data.coordenadas.lng} ${data.coordenadas.lat})')`);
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
        id, nombre, ubicacion, superficie, infraestructura,
        ST_Y(coordenadas::geometry) as lat, ST_X(coordenadas::geometry) as lng,
        created_at as "createdAt", updated_at as "updatedAt"
    `;

        const result = await this.pool.query(query, values);
        return result.rows.length > 0 ? this.mapRowToParque(result.rows[0]) : null;
    }

    /**
     * Elimina un parque industrial
     */
    async delete(id: number): Promise<boolean> {
        const query = `DELETE FROM ${this.tableName} WHERE id = $1`;
        const result = await this.pool.query(query, [id]);
        return (result.rowCount ?? 0) > 0;
    }

    /**
     * Mapea una fila de la BD a un objeto ParqueIndustrial
     */
    private mapRowToParque(row: any): ParqueIndustrial {
        const data: ParqueIndustrialData = {
            id: row.id,
            nombre: row.nombre,
            ubicacion: row.ubicacion,
            superficie: row.superficie,
            infraestructura: row.infraestructura,
            coordenadas: row.lat && row.lng ? { lat: row.lat, lng: row.lng } : undefined,
            createdAt: row.createdAt,
            updatedAt: row.updatedAt
        };

        return new ParqueIndustrial(data);
    }
}
