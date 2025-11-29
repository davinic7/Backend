import { Pool } from 'pg';

/**
 * Interface base para todos los repositorios
 */
export interface IBaseRepository<T> {
    findAll(): Promise<T[]>;
    findById(id: number): Promise<T | null>;
    create(data: Partial<T>): Promise<T>;
    update(id: number, data: Partial<T>): Promise<T | null>;
    delete(id: number): Promise<boolean>;
}

/**
 * Clase base abstracta para repositorios
 */
export abstract class BaseRepository<T> implements IBaseRepository<T> {
    protected pool: Pool;
    protected tableName: string;

    constructor(pool: Pool, tableName: string) {
        this.pool = pool;
        this.tableName = tableName;
    }

    abstract findAll(): Promise<T[]>;
    abstract findById(id: number): Promise<T | null>;
    abstract create(data: Partial<T>): Promise<T>;
    abstract update(id: number, data: Partial<T>): Promise<T | null>;
    abstract delete(id: number): Promise<boolean>;

    /**
     * Ejecuta una consulta dentro de una transacción
     */
    protected async executeInTransaction<R>(
        callback: (client: any) => Promise<R>
    ): Promise<R> {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const result = await callback(client);
            await client.query('COMMIT');
            return result;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Construye una cláusula WHERE a partir de filtros
     */
    protected buildWhereClause(filters: Record<string, any>): { clause: string; values: any[] } {
        const conditions: string[] = [];
        const values: any[] = [];
        let paramIndex = 1;

        for (const [key, value] of Object.entries(filters)) {
            if (value !== undefined && value !== null) {
                conditions.push(`${key} = $${paramIndex}`);
                values.push(value);
                paramIndex++;
            }
        }

        const clause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
        return { clause, values };
    }
}
