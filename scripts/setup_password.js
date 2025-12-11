const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const envPath = path.join(__dirname, '..', '.env');

function updatePassword(password) {
    try {
        let envContent = fs.readFileSync(envPath, 'utf8');
        
        // Actualizar o agregar DB_PASSWORD
        if (envContent.includes('DB_PASSWORD=')) {
            envContent = envContent.replace(/DB_PASSWORD=.*/, `DB_PASSWORD=${password}`);
        } else {
            envContent += `\nDB_PASSWORD=${password}\n`;
        }
        
        fs.writeFileSync(envPath, envContent, 'utf8');
        console.log('✅ Contraseña configurada en .env');
        return true;
    } catch (error) {
        console.error('❌ Error al actualizar .env:', error.message);
        return false;
    }
}

console.log('🔐 Configuración de Contraseña de PostgreSQL');
console.log('==========================================\n');

rl.question('Ingresa la contraseña de PostgreSQL (o presiona Enter si no tienes contraseña): ', (password) => {
    const pwd = password.trim() || '';
    
    if (updatePassword(pwd)) {
        console.log('\n✅ Configuración completada');
        console.log('Ahora puedes ejecutar: node scripts/create_db.js');
    }
    
    rl.close();
});

