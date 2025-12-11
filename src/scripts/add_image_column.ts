import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: parseInt(process.env.DB_PORT || '5432'),
});

async function addImageColumn() {
    try {
        await pool.query(`
      ALTER TABLE noticias_proyectos 
      ADD COLUMN IF NOT EXISTS imagen_url VARCHAR(500);
    `);
        console.log("Column 'imagen_url' added successfully.");
    } catch (error) {
        console.error("Error adding column:", error);
    } finally {
        await pool.end();
    }
}

addImageColumn();
