#!/bin/bash

# Clear Port Management Script
# This script ensures deterministic port usage for the application

set -e

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
fi

# Define ports clearly
API_PORT=${API_PORT:-3060}
CLIENT_DEV_PORT=${CLIENT_DEV_PORT:-3001}

echo "=== SIMANDOU AI APPLICATION STARTUP ==="
echo "API Server will run on: http://localhost:$API_PORT"
echo "Client Dev Server will run on: http://localhost:$CLIENT_DEV_PORT"
echo "Main Application URL: http://localhost:$API_PORT"
echo "========================================"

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

# Build client assets
echo "Building client assets..."
cd client
node ../scripts/generateModalRegistry.js
npm run build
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

echo ""
echo "✅ APPLICATION READY!"
echo "🌐 Main Application: http://localhost:$API_PORT"
echo "📊 API Endpoints: http://localhost:$API_PORT/api/"
echo ""
echo "Press Ctrl+C to stop the application"

# Keep the script running and handle cleanup
trap 'echo "Shutting down..."; kill $API_PID 2>/dev/null || true; exit 0' INT TERM

# Wait for the API server process
wait $API_PID
