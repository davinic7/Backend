const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const envPath = path.join(__dirname, '..', '.env');

function updateEnvFile(variables) {
    try {
        let envContent = fs.readFileSync(envPath, 'utf8');
        
        // Actualizar o agregar variables
        const updates = {
            'DB_HOST': variables.PGHOST || variables.host,
            'DB_PORT': variables.PGPORT || variables.port || '5432',
            'DB_NAME': variables.PGDATABASE || variables.POSTGRES_DB || variables.database,
            'DB_USER': variables.PGUSER || variables.POSTGRES_USER || variables.user,
            'DB_PASSWORD': variables.PGPASSWORD || variables.POSTGRES_PASSWORD || variables.password,
        };
        
        for (const [key, value] of Object.entries(updates)) {
            if (value) {
                if (envContent.includes(`${key}=`)) {
                    envContent = envContent.replace(new RegExp(`${key}=.*`), `${key}=${value}`);
                } else {
                    envContent += `\n${key}=${value}\n`;
                }
            }
        }
        
        // Asegurar que SSL esté habilitado para conexiones remotas
        if (!envContent.includes('DB_SSL=')) {
            envContent += '\nDB_SSL=true\n';
        }
        
        fs.writeFileSync(envPath, envContent, 'utf8');
        console.log('✅ Variables de Railway configuradas en .env');
        return true;
    } catch (error) {
        console.error('❌ Error al actualizar .env:', error.message);
        return false;
    }
}

function parseDatabaseUrl(url) {
    // Formato: postgresql://user:password@host:port/database
    try {
        const parsed = new URL(url);
        return {
            user: parsed.username,
            password: parsed.password,
            host: parsed.hostname,
            port: parsed.port || '5432',
            database: parsed.pathname.replace('/', ''),
        };
    } catch (error) {
        console.error('Error al parsear DATABASE_URL:', error.message);
        return null;
    }
}

console.log('🚂 Configuración de Railway PostgreSQL');
console.log('=======================================\n');
console.log('Opciones:');
console.log('1. Ingresar DATABASE_URL completa (recomendado)');
console.log('2. Ingresar variables individuales\n');

rl.question('¿Qué prefieres? (1 o 2): ', (option) => {
    if (option.trim() === '1') {
        rl.question('\nIngresa DATABASE_URL (o DATABASE_PUBLIC_URL): ', (url) => {
            const parsed = parseDatabaseUrl(url.trim());
            if (parsed) {
                updateEnvFile(parsed);
                console.log('\n✅ Configuración completada');
                console.log('\nAhora puedes ejecutar:');
                console.log('  npx ts-node src/scripts/setup_db.ts');
            }
            rl.close();
        });
    } else {
        console.log('\nIngresa las siguientes variables (presiona Enter para omitir):\n');
        
        const questions = [
            { key: 'host', prompt: 'PGHOST o Host: ' },
            { key: 'port', prompt: 'PGPORT o Port (default 5432): ' },
            { key: 'database', prompt: 'PGDATABASE o POSTGRES_DB: ' },
            { key: 'user', prompt: 'PGUSER o POSTGRES_USER: ' },
            { key: 'password', prompt: 'PGPASSWORD o POSTGRES_PASSWORD: ' },
        ];
        
        const answers = {};
        let index = 0;
        
        function askNext() {
            if (index >= questions.length) {
                updateEnvFile(answers);
                console.log('\n✅ Configuración completada');
                console.log('\nAhora puedes ejecutar:');
                console.log('  npx ts-node src/scripts/setup_db.ts');
                rl.close();
                return;
            }
            
            const q = questions[index];
            rl.question(q.prompt, (answer) => {
                if (answer.trim()) {
                    answers[q.key] = answer.trim();
                }
                index++;
                askNext();
            });
        }
        
        askNext();
    }
});

