import { spawn } from 'child_process';
import path from 'path';

console.log('=== Construct AI Build and Serve ===');

// Function to execute a command and return a promise
function execCommand(command, options = {}) {
  return new Promise((resolve, reject) => {
    const [cmd, ...args] = command.split(' ');
    const process = spawn(cmd, args, {
      stdio: 'inherit',
      ...options
    });

    process.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Command failed with exit code ${code}: ${command}`));
      }
    });

    process.on('error', (err) => {
      reject(err);
    });
  });
}

async function buildAndServe() {
  try {
    console.log('Building client application...');
    
    // Build the client
    await execCommand('npm run build', { cwd: path.join(process.cwd(), 'client') });
    
    console.log('Client build completed successfully!');
    console.log('Starting server...');
    console.log('🚀 Application will be available at:');
    console.log('   Main Application: http://localhost:3003');
    console.log('   API Endpoints: http://localhost:3003/api/');
    console.log();
    
    // Start the server
    await execCommand('node start-server.js');
    
  } catch (error) {
    console.error('Error during build and serve:', error.message);
    process.exit(1);
  }
}

// Run the build and serve process
buildAndServe();
