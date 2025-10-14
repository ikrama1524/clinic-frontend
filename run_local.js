
import { spawn } from 'child_process';
import { dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('Starting Frontend Development Server...');
console.log('Frontend will be available at: http://localhost:5000');
console.log('Make sure your backend is running on: http://localhost:8000');
console.log('Press Ctrl+C to stop the server\n');

// Start the Vite dev server
const viteProcess = spawn('npm', ['run', 'dev'], {
    stdio: 'inherit',
    cwd: __dirname,
    shell: true
});

// Handle process termination
process.on('SIGINT', () => {
    console.log('\nShutting down frontend server...');
    viteProcess.kill('SIGINT');
    process.exit(0);
});

process.on('SIGTERM', () => {
    viteProcess.kill('SIGTERM');
    process.exit(0);
});

viteProcess.on('error', (error) => {
    console.error('Failed to start frontend server:', error);
    process.exit(1);
});

viteProcess.on('close', (code) => {
    console.log(`Frontend server exited with code ${code}`);
    process.exit(code);
});
