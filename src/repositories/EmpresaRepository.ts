import { Pool } from 'pg';
import { BaseRepository } from './BaseRepository';
import { Empresa } from '../models/Empresa';
import { EmpresaData, Coordenadas } from '../types';

export class EmpresaRepository extends BaseRepository<Empresa> {
  constructor(pool: Pool) {
    super(pool, 'empresas');
  }

  /**
   * Obtiene todas las empresas
   */
  /**
   * Obtiene todas las empresas
   */
  async findAll(): Promise<Empresa[]> {
    const query = `
      SELECT 
        id, parque_id as "parqueId", razon_social as "razonSocial", rubro, contacto, telefono, cuit,
        direccion, fecha_instalacion as "fechaInstalacion", dotacion_total as "dotacionTotal",
        masculino, femenino, capacidad_instalada as "capacidadInstalada",
        consumo_energia as "consumoEnergia", consumo_agua as "consumoAgua",
        conexion_red_agua as "conexionRedAgua", pozo_agua as "pozoAgua",
        exporta, productos_exporta as "productosExporta",
        importa, productos_importa as "productosImporta",
        ST_Y(coordenadas::geometry) as lat, ST_X(coordenadas::geometry) as lng,
        created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      ORDER BY razon_social ASC
    `;

    const result = await this.pool.query(query);
    return result.rows.map(row => this.mapRowToEmpresa(row));
  }

  /**
   * Obtiene empresas con filtros y paginación
   */
  async findWithFilters(filters: any, page: number = 1, limit: number = 20): Promise<{ empresas: Empresa[], total: number }> {
    const offset = (page - 1) * limit;
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (filters.rubro) {
      conditions.push(`rubro ILIKE $${paramIndex}`);
      values.push(`%${filters.rubro}%`);
      paramIndex++;
    }

    if (filters.ubicacion) {
      conditions.push(`direccion ILIKE $${paramIndex}`);
      values.push(`%${filters.ubicacion}%`);
      paramIndex++;
    }

    if (filters.exporta !== undefined) {
      conditions.push(`exporta = $${paramIndex}`);
      values.push(filters.exporta);
      paramIndex++;
    }

    if (filters.importa !== undefined) {
      conditions.push(`importa = $${paramIndex}`);
      values.push(filters.importa);
      paramIndex++;
    }

    if (filters.search) {
      conditions.push(`(razon_social ILIKE $${paramIndex} OR cuit ILIKE $${paramIndex})`);
      values.push(`%${filters.search}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const query = `
            SELECT 
                id, parque_id as "parqueId", razon_social as "razonSocial", rubro, contacto, telefono, cuit,
                direccion, fecha_instalacion as "fechaInstalacion", dotacion_total as "dotacionTotal",
                masculino, femenino, capacidad_instalada as "capacidadInstalada",
                consumo_energia as "consumoEnergia", consumo_agua as "consumoAgua",
                conexion_red_agua as "conexionRedAgua", pozo_agua as "pozoAgua",
                exporta, productos_exporta as "productosExporta",
                importa, productos_importa as "productosImporta",
                ST_Y(coordenadas::geometry) as lat, ST_X(coordenadas::geometry) as lng,
                created_at as "createdAt", updated_at as "updatedAt"
            FROM ${this.tableName}
            ${whereClause}
            ORDER BY razon_social ASC
            LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
        `;

    const countQuery = `SELECT COUNT(*) FROM ${this.tableName} ${whereClause}`;

    const [result, countResult] = await Promise.all([
      this.pool.query(query, [...values, limit, offset]),
      this.pool.query(countQuery, values)
    ]);

    return {
      empresas: result.rows.map(row => this.mapRowToEmpresa(row)),
      total: parseInt(countResult.rows[0].count)
    };
  }

  /**
   * Busca una empresa por ID
   */
  async findById(id: number): Promise<Empresa | null> {
    const query = `
      SELECT 
        id, parque_id as "parqueId", razon_social as "razonSocial", rubro, contacto, telefono, cuit,
        direccion, fecha_instalacion as "fechaInstalacion", dotacion_total as "dotacionTotal",
        masculino, femenino, capacidad_instalada as "capacidadInstalada",
        consumo_energia as "consumoEnergia", consumo_agua as "consumoAgua",
        conexion_red_agua as "conexionRedAgua", pozo_agua as "pozoAgua",
        exporta, productos_exporta as "productosExporta",
        importa, productos_importa as "productosImporta",
        ST_Y(coordenadas::geometry) as lat, ST_X(coordenadas::geometry) as lng,
        created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      WHERE id = $1
    `;

    const result = await this.pool.query(query, [id]);
    return result.rows.length > 0 ? this.mapRowToEmpresa(result.rows[0]) : null;
  }

  /**
   * Busca una empresa por CUIT
   */
  async findByCuit(cuit: string): Promise<Empresa | null> {
    const query = `
      SELECT 
        id, parque_id as "parqueId", razon_social as "razonSocial", rubro, contacto, telefono, cuit,
        direccion, fecha_instalacion as "fechaInstalacion", dotacion_total as "dotacionTotal",
        masculino, femenino, capacidad_instalada as "capacidadInstalada",
        consumo_energia as "consumoEnergia", consumo_agua as "consumoAgua",
        conexion_red_agua as "conexionRedAgua", pozo_agua as "pozoAgua",
        exporta, productos_exporta as "productosExporta",
        importa, productos_importa as "productosImporta",
        ST_Y(coordenadas::geometry) as lat, ST_X(coordenadas::geometry) as lng,
        created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      WHERE cuit = $1
    `;

    const result = await this.pool.query(query, [cuit]);
    return result.rows.length > 0 ? this.mapRowToEmpresa(result.rows[0]) : null;
  }

  /**
   * Crea una nueva empresa
   */
  async create(data: Partial<EmpresaData>): Promise<Empresa> {
    const query = `
      INSERT INTO ${this.tableName} (
        parque_id, razon_social, rubro, contacto, telefono, cuit, direccion,
        fecha_instalacion, masculino, femenino, capacidad_instalada,
        consumo_energia, consumo_agua, conexion_red_agua, pozo_agua,
        exporta, productos_exporta, importa, productos_importa, coordenadas
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19,
        ${data.coordenadas ? `ST_GeogFromText('POINT(${data.coordenadas.lng} ${data.coordenadas.lat})')` : 'NULL'}
      )
      RETURNING 
        id, parque_id as "parqueId", razon_social as "razonSocial", rubro, contacto, telefono, cuit,
        direccion, fecha_instalacion as "fechaInstalacion", dotacion_total as "dotacionTotal",
        masculino, femenino, capacidad_instalada as "capacidadInstalada",
        consumo_energia as "consumoEnergia", consumo_agua as "consumoAgua",
        conexion_red_agua as "conexionRedAgua", pozo_agua as "pozoAgua",
        exporta, productos_exporta as "productosExporta",
        importa, productos_importa as "productosImporta",
        ST_Y(coordenadas::geometry) as lat, ST_X(coordenadas::geometry) as lng,
        created_at as "createdAt", updated_at as "updatedAt"
    `;

    const values = [
      data.parqueId || null,
      data.razonSocial,
      data.rubro,
      data.contacto || null,
      data.telefono || null,
      data.cuit,
      data.direccion || null,
      data.fechaInstalacion || null,
      data.masculino || 0,
      data.femenino || 0,
      data.capacidadInstalada || null,
      data.consumoEnergia || 0,
      data.consumoAgua || 0,
      data.conexionRedAgua || false,
      data.pozoAgua || false,
      data.exporta || false,
      data.productosExporta || null,
      data.importa || false,
      data.productosImporta || null
    ];

    const result = await this.pool.query(query, values);
    return this.mapRowToEmpresa(result.rows[0]);
  }

  /**
   * Actualiza una empresa
   */
  async update(id: number, data: Partial<EmpresaData>): Promise<Empresa | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    const fieldMap: Record<string, string> = {
      parqueId: 'parque_id',
      razonSocial: 'razon_social',
      rubro: 'rubro',
      contacto: 'contacto',
      telefono: 'telefono',
      cuit: 'cuit',
      direccion: 'direccion',
      fechaInstalacion: 'fecha_instalacion',
      masculino: 'masculino',
      femenino: 'femenino',
      capacidadInstalada: 'capacidad_instalada',
      consumoEnergia: 'consumo_energia',
      consumoAgua: 'consumo_agua',
      conexionRedAgua: 'conexion_red_agua',
      pozoAgua: 'pozo_agua',
      exporta: 'exporta',
      productosExporta: 'productos_exporta',
      importa: 'importa',
      productosImporta: 'productos_importa'
    };

    for (const [key, dbField] of Object.entries(fieldMap)) {
      if (data[key as keyof EmpresaData] !== undefined) {
        fields.push(`${dbField} = $${paramIndex}`);
        values.push(data[key as keyof EmpresaData]);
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
        id, parque_id as "parqueId", razon_social as "razonSocial", rubro, contacto, telefono, cuit,
        direccion, fecha_instalacion as "fechaInstalacion", dotacion_total as "dotacionTotal",
        masculino, femenino, capacidad_instalada as "capacidadInstalada",
        consumo_energia as "consumoEnergia", consumo_agua as "consumoAgua",
        conexion_red_agua as "conexionRedAgua", pozo_agua as "pozoAgua",
        exporta, productos_exporta as "productosExporta",
        importa, productos_importa as "productosImporta",
        ST_Y(coordenadas::geometry) as lat, ST_X(coordenadas::geometry) as lng,
        created_at as "createdAt", updated_at as "updatedAt"
    `;

    const result = await this.pool.query(query, values);
    return result.rows.length > 0 ? this.mapRowToEmpresa(result.rows[0]) : null;
  }

  /**
   * Elimina una empresa
   */
  async delete(id: number): Promise<boolean> {
    const query = `DELETE FROM ${this.tableName} WHERE id = $1`;
    const result = await this.pool.query(query, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  /**
   * Busca empresas por rubro
   */
  async findByRubro(rubro: string): Promise<Empresa[]> {
    const query = `
      SELECT 
        id, parque_id as "parqueId", razon_social as "razonSocial", rubro, contacto, telefono, cuit,
        direccion, fecha_instalacion as "fechaInstalacion", dotacion_total as "dotacionTotal",
        masculino, femenino, capacidad_instalada as "capacidadInstalada",
        consumo_energia as "consumoEnergia", consumo_agua as "consumoAgua",
        conexion_red_agua as "conexionRedAgua", pozo_agua as "pozoAgua",
        exporta, productos_exporta as "productosExporta",
        importa, productos_importa as "productosImporta",
        ST_Y(coordenadas::geometry) as lat, ST_X(coordenadas::geometry) as lng,
        created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      WHERE rubro = $1
      ORDER BY razon_social ASC
    `;

    const result = await this.pool.query(query, [rubro]);
    return result.rows.map(row => this.mapRowToEmpresa(row));
  }

  /**
   * Busca empresas exportadoras
   */
  async findExportadoras(): Promise<Empresa[]> {
    const query = `
      SELECT 
        id, parque_id as "parqueId", razon_social as "razonSocial", rubro, contacto, telefono, cuit,
        direccion, fecha_instalacion as "fechaInstalacion", dotacion_total as "dotacionTotal",
        masculino, femenino, capacidad_instalada as "capacidadInstalada",
        consumo_energia as "consumoEnergia", consumo_agua as "consumoAgua",
        conexion_red_agua as "conexionRedAgua", pozo_agua as "pozoAgua",
        exporta, productos_exporta as "productosExporta",
        importa, productos_importa as "productosImporta",
        ST_Y(coordenadas::geometry) as lat, ST_X(coordenadas::geometry) as lng,
        created_at as "createdAt", updated_at as "updatedAt"
      FROM ${this.tableName}
      WHERE exporta = true
      ORDER BY razon_social ASC
    `;

    const result = await this.pool.query(query);
    return result.rows.map(row => this.mapRowToEmpresa(row));
  }

  /**
   * Mapea una fila de la BD a un objeto Empresa
   */
  private mapRowToEmpresa(row: any): Empresa {
    const data: EmpresaData = {
      id: row.id,
      parqueId: row.parqueId,
      razonSocial: row.razonSocial,
      rubro: row.rubro,
      contacto: row.contacto,
      telefono: row.telefono,
      cuit: row.cuit,
      direccion: row.direccion,
      fechaInstalacion: row.fechaInstalacion,
      dotacionTotal: row.dotacionTotal,
      masculino: row.masculino,
      femenino: row.femenino,
      capacidadInstalada: row.capacidadInstalada,
      consumoEnergia: row.consumoEnergia,
      consumoAgua: row.consumoAgua,
      conexionRedAgua: row.conexionRedAgua,
      pozoAgua: row.pozoAgua,
      exporta: row.exporta,
      productosExporta: row.productosExporta,
      importa: row.importa,
      productosImporta: row.productosImporta,
      coordenadas: row.lat && row.lng ? { lat: row.lat, lng: row.lng } : undefined,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt
    };

    return new Empresa(data);
  }
}
