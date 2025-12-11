import fs from 'fs';
import path from 'path';
import Database from '../config/database';

async function setupDatabase() {
    const db = Database.getInstance();

    try {
        console.log('🔌 Connecting to database...');
        await db.connect();

        // Read schema file
        const schemaPath = path.join(__dirname, '../database/schema.sql');
        console.log(`📖 Reading schema from ${schemaPath}...`);
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        // Execute schema
        console.log('⚙️ Executing schema...');
        await db.query(schemaSql);
        console.log('✅ Schema executed successfully');

        // Read seed file
        const seedPath = path.join(__dirname, '../database/seed.sql');
        console.log(`📖 Reading seed data from ${seedPath}...`);
        const seedSql = fs.readFileSync(seedPath, 'utf8');

        // Execute seed
        console.log('🌱 Seeding database...');
        await db.query(seedSql);
        console.log('✅ Database seeded successfully');

    } catch (error) {
        console.error('❌ Error setting up database:', error);
        process.exit(1);
    } finally {
        await db.disconnect();
    }
}

setupDatabase();
