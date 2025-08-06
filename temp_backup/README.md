# Construct AI - Build and Serve Guide

## Development Environment Setup

### Prerequisites
- Node.js (version 16 or higher)
- npm (comes with Node.js)

### Environment Configuration
The application requires environment variables to be set. Copy the `.env.example` file to `.env` and update the values:

```bash
cp .env.example .env
```

Update the `.env` file with your configuration values.

## Running the Application

### Development Mode

To run the application in development mode with hot reloading:

1. **Start the API Server** (port 3003):
   ```bash
   node start-server.js
   ```

2. **Start the Client Development Server** (port 3001):
   ```bash
   cd client
   npm run dev
   ```

### Access URLs
Once both servers are running, you can access:

- **Main Application**: http://localhost:3003
- **Development Server** (with hot reload): http://localhost:3001
- **API Endpoints**: http://localhost:3003/api/

### Production Build

To build and serve for production:

1. **Build the Client Application**:
   ```bash
   cd client
   npm run build
   ```

2. **Start the Server** (serves both API and built client):
   ```bash
   node start-server.js
   ```

The production application will be available at: http://localhost:3003

## Project Structure

- `client/` - React frontend application
- `server/` - Node.js Express API server
- `client/dist2/` - Built client application (served by the server)
- `client/src/` - Client source code
- `server/src/` - Server source code

## Troubleshooting

### Common Issues

1. **Port Conflicts**: If ports 3001 or 3003 are already in use, you can:
   - Kill the processes using those ports: `taskkill /f /im node.exe` (Windows) or `kill -9 $(lsof -t -i :3001)` (Mac/Linux)
   - Or modify the port configuration in the respective config files

2. **Missing Dependencies**: If you encounter module not found errors:
   ```bash
   npm install
   cd client
   npm install
   ```

3. **Cross-Platform Issues**: The project is configured to work on both Mac and Windows. If you encounter environment variable issues, ensure you're using the correct syntax for your platform.

### Environment Variables

Key environment variables that need to be configured:
- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_ANON_KEY` - Your Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY` - Your Supabase service role key
- `PG_HOST` - PostgreSQL database host
- `FLOWISE_URL` - Flowise API URL
- `FLOWISE_API_KEY` - Flowise API key

## Scripts

### Root Directory Scripts
- `node start-server.js` - Start the API server
- `node start-dev.js` - Start both API and client development servers
- `node build_and_serve.js` - Build client and serve with API server

### Client Directory Scripts
- `npm run dev` - Start development server with hot reloading
- `npm run build` - Build production version of client
- `npm run build:prod` - Build production version with optimizations

## Cross-Platform Compatibility

This project is configured to work on both Mac and Windows systems. Environment variables and build scripts use cross-platform compatible syntax.
