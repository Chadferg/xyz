import dotenv from 'dotenv';
import { spawn } from 'child_process';
import path from 'path';

// Load environment variables
dotenv.config();

// Change to server directory and start the server
const serverProcess = spawn('node', ['src/index.js'], {
  cwd: path.join(process.cwd(), 'server'),
  stdio: 'inherit',
  env: process.env
});

serverProcess.on('close', (code) => {
  console.log(`Server process exited with code ${code}`);
});

serverProcess.on('error', (err) => {
  console.error('Failed to start server:', err);
});
