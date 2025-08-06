import dotenv from 'dotenv';
import { spawn } from 'child_process';
import path from 'path';

// Load environment variables
dotenv.config();

console.log('=== Construct AI Development Server ===');
console.log('Starting API server on port 3003...');
console.log('Starting client development server on port 3001...');
console.log();
console.log('🚀 Development servers will be available at:');
console.log('   Main Application: http://localhost:3003');
console.log('   Development Server: http://localhost:3001');
console.log('   API Endpoints: http://localhost:3003/api/');
console.log();

// Start API server
const apiProcess = spawn('node', ['start-server.js'], {
  stdio: 'inherit',
  env: process.env
});

// Start client development server after a delay
setTimeout(() => {
  console.log('Starting client development server...');
  const clientProcess = spawn('npx', ['webpack', 'serve', '--config', 'config/webpack.config.cjs'], {
    cwd: path.join(process.cwd(), 'client'),
    stdio: 'inherit',
    env: process.env
  });

  clientProcess.on('close', (code) => {
    console.log(`Client process exited with code ${code}`);
  });

  clientProcess.on('error', (err) => {
    console.error('Failed to start client:', err);
  });
}, 3000);

apiProcess.on('close', (code) => {
  console.log(`API server process exited with code ${code}`);
});

apiProcess.on('error', (err) => {
  console.error('Failed to start API server:', err);
});

console.log('Press Ctrl+C to stop all servers');
