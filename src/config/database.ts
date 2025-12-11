import { Pool, PoolConfig } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const poolConfig: PoolConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'inducat_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
    max: parseInt(process.env.DB_MAX_CONNECTIONS || '20'),
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000, // Aumentado para conexiones remotas
    ssl: process.env.DB_HOST !== 'localhost' || process.env.DB_SSL === 'true' 
        ? { rejectUnauthorized: false } 
        : false,
};

class Database {
    private static instance: Database;
    private pool: Pool;

    private constructor() {
        this.pool = new Pool(poolConfig);

        this.pool.on('error', (err) => {
            console.error('Unexpected error on idle client', err);
            process.exit(-1);
        });
    }

    public static getInstance(): Database {
        if (!Database.instance) {
            Database.instance = new Database();
        }
        return Database.instance;
    }

    public getPool(): Pool {
        return this.pool;
    }

    public async connect(): Promise<void> {
        try {
            const client = await this.pool.connect();
            console.log('✅ Database connected successfully');

            // Try to enable PostGIS extension (optional)
            try {
                await client.query('CREATE EXTENSION IF NOT EXISTS postgis;');
                console.log('✅ PostGIS extension enabled');
            } catch (postgisError: any) {
                if (postgisError.code === '0A000' || postgisError.message.includes('not available')) {
                    console.log('⚠️  PostGIS no está disponible (continuando sin funciones geoespaciales)');
                } else {
                    throw postgisError;
                }
            }

            client.release();
        } catch (error) {
            console.error('❌ Database connection error:', error);
            throw error;
        }
    }

    public async disconnect(): Promise<void> {
        await this.pool.end();
        console.log('Database connection closed');
    }

    public async query(text: string, params?: any[]) {
        const start = Date.now();
        try {
            const result = await this.pool.query(text, params);
            const duration = Date.now() - start;
            console.log('Executed query', { text, duration, rows: result.rowCount });
            return result;
        } catch (error) {
            console.error('Query error:', { text, error });
            throw error;
        }
    }
}

export default Database;
