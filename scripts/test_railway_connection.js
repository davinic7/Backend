const { Client } = require('pg');
require('dotenv').config();

async function testConnection() {
    const client = new Client({
        host: process.env.DB_HOST,
        port: parseInt(process.env.DB_PORT),
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        ssl: { rejectUnauthorized: false },
        connectionTimeoutMillis: 10000,
    });

    try {
        console.log('🔌 Conectando a Railway PostgreSQL...');
        console.log(`   Host: ${process.env.DB_HOST}`);
        console.log(`   Port: ${process.env.DB_PORT}`);
        console.log(`   Database: ${process.env.DB_NAME}`);
        console.log(`   User: ${process.env.DB_USER}`);
        
        await client.connect();
        console.log('✅ Conexión exitosa!');
        
        const version = await client.query('SELECT version()');
        console.log(`📊 Versión: ${version.rows[0].version.split(',')[0]}`);
        
        const dbInfo = await client.query('SELECT current_database(), current_user');
        console.log(`📁 Base de datos: ${dbInfo.rows[0].current_database}`);
        console.log(`👤 Usuario: ${dbInfo.rows[0].current_user}`);
        
        // Verificar si PostGIS está disponible
        try {
            const postgisCheck = await client.query(
                "SELECT EXISTS(SELECT 1 FROM pg_extension WHERE extname = 'postgis')"
            );
            if (postgisCheck.rows[0].exists) {
                console.log('✅ PostGIS está instalado');
            } else {
                console.log('ℹ️  PostGIS no está instalado (se instalará automáticamente)');
            }
        } catch (err) {
            console.log('ℹ️  No se pudo verificar PostGIS:', err.message);
        }
        
        await client.end();
        console.log('\n✅ Conexión verificada correctamente');
        return true;
    } catch (error) {
        console.error('\n❌ Error de conexión:', error.message);
        if (error.message.includes('timeout')) {
            console.error('   Verifica tu conexión a internet');
        } else if (error.message.includes('password')) {
            console.error('   Verifica las credenciales en .env');
        } else if (error.message.includes('ENOTFOUND') || error.message.includes('ECONNREFUSED')) {
            console.error('   Verifica el host y puerto en .env');
        }
        await client.end().catch(() => {});
        return false;
    }
}

testConnection().then(success => {
    process.exit(success ? 0 : 1);
});

