const { Client } = require('pg');
require('dotenv').config();

async function createDatabase() {
    // Conectar a la base de datos 'postgres' por defecto para crear la nueva BD
    const client = new Client({
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432'),
        database: 'postgres', // Conectarse a la BD por defecto
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '',
    });

    try {
        await client.connect();
        console.log('✅ Conectado a PostgreSQL');

        // Verificar si la base de datos ya existe
        const checkDb = await client.query(
            "SELECT 1 FROM pg_database WHERE datname = $1",
            [process.env.DB_NAME || 'inducat_db']
        );

        if (checkDb.rows.length > 0) {
            console.log(`ℹ️  La base de datos '${process.env.DB_NAME || 'inducat_db'}' ya existe`);
        } else {
            // Crear la base de datos
            await client.query(`CREATE DATABASE ${process.env.DB_NAME || 'inducat_db'}`);
            console.log(`✅ Base de datos '${process.env.DB_NAME || 'inducat_db'}' creada exitosamente`);
        }

        await client.end();

        // Ahora conectar a la nueva base de datos para habilitar PostGIS
        const newClient = new Client({
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT || '5432'),
            database: process.env.DB_NAME || 'inducat_db',
            user: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASSWORD || '',
        });

        await newClient.connect();
        console.log(`✅ Conectado a la base de datos '${process.env.DB_NAME || 'inducat_db'}'`);

        // Habilitar PostGIS
        await newClient.query('CREATE EXTENSION IF NOT EXISTS postgis;');
        console.log('✅ Extensión PostGIS habilitada');

        await newClient.end();
        console.log('✅ Proceso completado');
    } catch (error) {
        console.error('❌ Error:', error.message);
        if (error.message.includes('password authentication failed')) {
            console.error('\n⚠️  Error de autenticación. Por favor:');
            console.error('1. Verifica que PostgreSQL esté ejecutándose');
            console.error('2. Configura DB_PASSWORD en el archivo .env');
            console.error('3. Verifica que el usuario y contraseña sean correctos');
        } else if (error.message.includes('ECONNREFUSED')) {
            console.error('\n⚠️  No se puede conectar a PostgreSQL. Verifica que:');
            console.error('1. PostgreSQL esté instalado y ejecutándose');
            console.error('2. El puerto 5432 esté disponible');
            console.error('3. Las credenciales en .env sean correctas');
        }
        process.exit(1);
    }
}

createDatabase();

