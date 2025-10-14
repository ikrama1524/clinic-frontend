
import { execSync } from 'child_process';
import { existsSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('Setting up Frontend for local development...');

// Check if .env exists and create one if needed
const envPath = join(__dirname, '.env');
if (!existsSync(envPath)) {
    console.log('Creating .env file...');
    writeFileSync(envPath, 'VITE_BACKEND_URL=http://localhost:8000\n');
    console.log('✓ Created .env file with backend URL');
} else {
    console.log('✓ .env file already exists');
}

// Install dependencies
console.log('Installing dependencies...');
try {
    execSync('npm install', { stdio: 'inherit', cwd: __dirname });
    console.log('✓ Dependencies installed successfully');
} catch (error) {
    console.error('✗ Failed to install dependencies');
    process.exit(1);
}

console.log('\nSetup complete! To start the frontend, run:');
console.log('npm run dev');
console.log('\nThe frontend will be available at: http://localhost:5000');
