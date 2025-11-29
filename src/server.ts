import dotenv from 'dotenv';
import app from './app';
import Database from './config/database';

// Cargar variables de entorno
dotenv.config();

const PORT = process.env.PORT || 3000;
const db = Database.getInstance();

/**
 * Inicia el servidor
 */
async function startServer() {
    try {
        // Conectar a la base de datos
        await db.connect();
        console.log('✅ Base de datos conectada');

        // Iniciar servidor
        app.listen(PORT, () => {
            console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
            console.log(`📚 Documentación API: http://localhost:${PORT}/api-docs`);
            console.log(`🔗 API Base URL: http://localhost:${PORT}/api/v1`);
            console.log(`🌍 Entorno: ${process.env.NODE_ENV || 'development'}`);
        });
    } catch (error) {
        console.error('❌ Error al iniciar el servidor:', error);
        process.exit(1);
    }
}

// Manejo de señales de terminación
process.on('SIGTERM', async () => {
    console.log('SIGTERM recibido. Cerrando servidor...');
    await db.disconnect();
    process.exit(0);
});

process.on('SIGINT', async () => {
    console.log('SIGINT recibido. Cerrando servidor...');
    await db.disconnect();
    process.exit(0);
});

// Iniciar servidor
startServer();
