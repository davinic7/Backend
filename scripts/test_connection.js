const { Client } = require('pg');
require('dotenv').config();

async function testConnection() {
    const configs = [
        {
            name: 'Usuario postgres (default)',
            config: {
                host: process.env.DB_HOST || 'localhost',
                port: parseInt(process.env.DB_PORT || '5432'),
                database: 'postgres',
                user: 'postgres',
                password: process.env.DB_PASSWORD,
            }
        },
        {
            name: 'Usuario actual del sistema',
            config: {
                host: process.env.DB_HOST || 'localhost',
                port: parseInt(process.env.DB_PORT || '5432'),
                database: 'postgres',
                user: process.env.USERNAME || process.env.USER,
                password: process.env.DB_PASSWORD,
            }
        }
    ];

    for (const { name, config } of configs) {
        console.log(`\n🔍 Probando: ${name}...`);
        const client = new Client(config);
        
        try {
            await client.connect();
            console.log(`✅ ¡Conexión exitosa con ${name}!`);
            
            const version = await client.query('SELECT version()');
            console.log(`📊 Versión: ${version.rows[0].version.split(',')[0]}`);
            
            // Verificar si la base de datos ya existe
            const dbCheck = await client.query(
                "SELECT 1 FROM pg_database WHERE datname = $1",
                [process.env.DB_NAME || 'inducat_db']
            );
            
            if (dbCheck.rows.length > 0) {
                console.log(`ℹ️  La base de datos '${process.env.DB_NAME || 'inducat_db'}' ya existe`);
            } else {
                console.log(`ℹ️  La base de datos '${process.env.DB_NAME || 'inducat_db'}' NO existe (se creará)`);
            }
            
            await client.end();
            return config; // Retornar la configuración que funcionó
        } catch (error) {
            console.log(`❌ Falló: ${error.message}`);
            await client.end().catch(() => {});
        }
    }
    
    console.log('\n❌ No se pudo conectar con ninguna configuración.');
    console.log('\n💡 Posibles soluciones:');
    console.log('1. Verifica que PostgreSQL esté ejecutándose');
    console.log('2. Verifica que la contraseña sea correcta');
    console.log('3. Verifica el usuario de PostgreSQL (puede no ser "postgres")');
    console.log('4. Revisa el archivo pg_hba.conf de PostgreSQL');
    return null;
}

testConnection().then(workingConfig => {
    if (workingConfig) {
        console.log('\n✅ ¡Configuración encontrada! Puedes continuar con los siguientes pasos.');
    }
    process.exit(workingConfig ? 0 : 1);
});

