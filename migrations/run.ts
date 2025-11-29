import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import Database from '../src/config/database';

async function runMigrations() {
    const db = Database.getInstance();

    try {
        await db.connect();
        console.log('Running migrations...');

        const migrationFile = path.join(__dirname, '001_initial_schema.sql');
        const sql = fs.readFileSync(migrationFile, 'utf8');

        await db.query(sql);

        console.log('✅ Migrations completed successfully');
        await db.disconnect();
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        await db.disconnect();
        process.exit(1);
    }
}

runMigrations();
