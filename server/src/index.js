import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from 'dotenv';

// Load environment variables FIRST, before any other imports or code execution
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from root directory (two levels up from server/src/)
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });
import express from "express";
import fs from "node:fs";
import cors from "cors";
import { createServer } from "node:http";
import { setupWebSocketServer } from "./routes/streaming-routes.js";

// Enhanced error logging
process.on('uncaughtException', (error) => {
  console.error('UNCAUGHT EXCEPTION:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('UNHANDLED REJECTION:', reason);
  process.exit(1);
});

// Comprehensive logging function
function logWithTimestamp(message, level = 'info') {
  const timestamp = new Date().toISOString();
  console[level](`[${timestamp}] ${message}`);
}

// Ensure build artifacts directory exists
try {
  const buildArtifactsPath = path.resolve(__dirname, '../../client/dist2');
  console.log(`Attempting to create build artifacts directory: ${buildArtifactsPath}`);
  console.log(`Current __dirname: ${__dirname}`);
  console.log(`Resolved path exists: ${fs.existsSync(buildArtifactsPath)}`);
  
  // Ensure parent directories exist
  const parentDir = path.dirname(buildArtifactsPath);
  if (!fs.existsSync(parentDir)) {
    console.log(`Creating parent directory: ${parentDir}`);
    fs.mkdirSync(parentDir, { recursive: true });
  }

  // Create build artifacts directory
  if (!fs.existsSync(buildArtifactsPath)) {
    fs.mkdirSync(buildArtifactsPath, { recursive: true });
    console.warn(`Created missing build artifacts directory: ${buildArtifactsPath}`);
  }
} catch (error) {
  console.error('Error creating build artifacts directory:', error);
  console.error('Error details:', {
    message: error.message,
    code: error.code,
    path: error.path,
    syscall: error.syscall
  });
}

// Verify environment variables are loaded (for debugging purposes)
console.log(`[server/src/index.js] Environment loaded - SUPABASE_URL: ${process.env.SUPABASE_URL ? 'SET' : 'MISSING'}`);
console.log(`[server/src/index.js] Environment loaded - SUPABASE_ANON_KEY: ${process.env.SUPABASE_ANON_KEY ? 'SET' : 'MISSING'}`);
console.log(`[server/src/index.js] Environment loaded - SUPABASE_SERVICE_KEY: ${process.env.SUPABASE_SERVICE_KEY ? 'SET' : 'MISSING'}`);
console.log(`[server/src/index.js] Environment loaded - SUPABASE_SERVICE_ROLE_KEY: ${process.env.SUPABASE_SERVICE_ROLE_KEY ? 'SET' : 'MISSING'}`);
console.log(`[server/src/index.js] Environment loaded - POSTGRES_HOST: ${process.env.POSTGRES_HOST ? 'SET' : 'MISSING'}`);
console.log(`[server/src/index.js] Environment loaded - FLOWISE_API_ENDPOINT: ${process.env.FLOWISE_API_ENDPOINT ? 'SET' : 'MISSING'}`);
console.log(`[server/src/index.js] Environment loaded - FLOWISE_API_KEY: ${process.env.FLOWISE_API_KEY ? 'SET' : 'MISSING'}`);
console.log(`[server/src/index.js] Environment loaded - ANTHROPIC_API_KEY: ${process.env.ANTHROPIC_API_KEY ? 'SET' : 'MISSING'}`);
console.log(`[server/src/index.js] Environment loaded - OPENAI_API_KEY: ${process.env.OPENAI_API_KEY ? 'SET' : 'MISSING'}`);
console.log(`[server/src/index.js] DEV MODE BYPASS: NODE_ENV=${process.env.NODE_ENV}, BYPASS_AUTH=${process.env.BYPASS_AUTH}`);

// Main server initialization
async function initializeServer() {
  try {
    logWithTimestamp('Starting server initialization...');

    // Import app with error handling
    const { app, getCustomerConfig, getCustomerId } = await import('../app.js')
      .catch(err => {
        logWithTimestamp(`Failed to import app.js: ${err.message}`, 'error');
        throw err;
      });

    // Add additional middleware to the imported app
    app.use(cors());
    
    // Health check route
    app.get('/health', (req, res) => {
      res.status(200).json({ status: 'healthy' });
    });

    // Create HTTP server for WebSocket support
    const server = createServer(app);
    
    // Setup WebSocket server for streaming
    const wss = setupWebSocketServer(server);
    logWithTimestamp('WebSocket streaming server initialized');
    
    // Start server using the imported app that already has all routes configured
    // Render provides PORT automatically, fallback to API_PORT for local dev
    const PORT = process.env.PORT || process.env.API_PORT || 3060;
    server.listen(PORT, () => {
      logWithTimestamp(`Server running on port ${PORT}`);
      logWithTimestamp('All routes loaded from app.js');
      logWithTimestamp('WebSocket streaming available at /api/ws/streaming');
    });

  } catch (error) {
    logWithTimestamp(`Server initialization failed: ${error.message}`, 'error');
    console.error(error);
    process.exit(1);
  }
}

// Execute server initialization
initializeServer().catch(err => {
  logWithTimestamp(`Initialization error: ${err.message}`, 'error');
  process.exit(1);
});
