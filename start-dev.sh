#!/bin/bash

# Development Mode Script
# Runs both API server and client dev server with hot reloading

set -e

# Load environment variables
if [ -f .env ]; then
    set -a
    source .env
    set +a
fi

# Define ports clearly
API_PORT=${API_PORT:-3060}
CLIENT_DEV_PORT=${CLIENT_DEV_PORT:-3001}

echo "=== SIMANDOU AI DEVELOPMENT MODE ==="
echo "API Server: http://localhost:$API_PORT"
echo "Client Dev Server: http://localhost:$CLIENT_DEV_PORT (with hot reload)"
echo "Main Application: http://localhost:$API_PORT"
echo "Development Tools: http://localhost:$CLIENT_DEV_PORT"
echo "====================================="

# Function to kill process on port
kill_port() {
    local port=$1
    local process_name=$2
    echo "Checking port $port for $process_name..."
    
    PID=$(lsof -t -i :$port 2>/dev/null || true)
    if [ -n "$PID" ]; then
        echo "Killing process $PID on port $port..."
        kill -9 $PID
        sleep 2
        
        # Double check
        PID_CHECK=$(lsof -t -i :$port 2>/dev/null || true)
        if [ -n "$PID_CHECK" ]; then
            echo "Force killing remaining process $PID_CHECK on port $port..."
            kill -9 $PID_CHECK
            sleep 2
        fi
    fi
    echo "Port $port is now free."
}

# Clean up ports
kill_port $API_PORT "API Server"
kill_port $CLIENT_DEV_PORT "Client Dev Server"

# Generate modal registry
echo "Generating modal registry (non-fatal)..."
cd client
node ../scripts/generateModalRegistry.js || echo "Warning: Modal registry generation failed, continuing anyway..."
cd ..

echo "Starting API server on port $API_PORT..."
node server/src/index.js &
API_PID=$!

# Wait for API server to be ready
echo "Waiting for API server to start..."
sleep 5

# Check if API server is running
if ! curl -s http://localhost:$API_PORT > /dev/null; then
    echo "API server failed to start on port $API_PORT"
    kill $API_PID 2>/dev/null || true
    exit 1
fi

echo "Starting client development server on port $CLIENT_DEV_PORT..."
cd client
PORT=$CLIENT_DEV_PORT npm run dev &
CLIENT_PID=$!
cd ..

echo ""
echo "✅ DEVELOPMENT SERVERS READY!"
echo "🌐 Main Application: http://localhost:$API_PORT"
echo "🔧 Development Server: http://localhost:$CLIENT_DEV_PORT"
echo "📊 API Endpoints: http://localhost:$API_PORT/api/"
echo ""
echo "For accordion testing, use: http://localhost:$API_PORT"
echo "For development with hot reload: http://localhost:$CLIENT_DEV_PORT"
echo ""
echo "Press Ctrl+C to stop all servers"

# Keep the script running and handle cleanup
trap 'echo "Shutting down all servers..."; kill $API_PID $CLIENT_PID 2>/dev/null || true; exit 0' INT TERM

# Wait for either process to exit
wait
