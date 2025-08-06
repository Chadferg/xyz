#!/bin/bash

# Simple serve script that provides remote-accessible links without building
# This script assumes the application is already built

set -e

# Load environment variables
if [ -f .env ]; then
    set -a
    source .env
    set +a
fi

# Define ports
API_PORT=${API_PORT:-3060}
CLIENT_PORT=${CLIENT_PORT:-3001}

# Get local IP address for remote access
LOCAL_IP=$(ifconfig | grep -E "inet.*broadcast" | awk '{print $2}' | head -1)
if [ -z "$LOCAL_IP" ]; then
    LOCAL_IP=$(hostname -I | awk '{print $1}' 2>/dev/null || echo "localhost")
fi

echo "=== SIMANDOU AI - SERVE WITH REMOTE LINKS ==="
echo "🚀 Starting servers without building..."
echo "=============================================="

# Function to kill process on port
kill_port() {
    local port=$1
    local service_name=$2
    echo "Checking port $port for $service_name..."
    
    PID=$(lsof -t -i :$port 2>/dev/null || true)
    if [ -n "$PID" ]; then
        echo "Killing process $PID on port $port..."
        kill -9 $PID
        sleep 2
    fi
    echo "Port $port is ready."
}

# Clean up ports
kill_port $API_PORT "API Server"
kill_port $CLIENT_PORT "Client Server"

echo "Starting API server on port $API_PORT..."
node server/src/index.js &
API_PID=$!

# Wait for API server to be ready
echo "Waiting for API server to start..."
sleep 5

# Check if API server is running
if ! curl -s http://localhost:$API_PORT > /dev/null 2>&1; then
    echo "⚠️  API server may not be fully ready yet, but continuing..."
fi

echo "Starting client server on port $CLIENT_PORT..."
cd client
npm run dev &
CLIENT_PID=$!
cd ..

# Wait a moment for client server to start
sleep 3

echo ""
echo "✅ SERVERS STARTED!"
echo "==================="
echo ""
echo "📱 LOCAL ACCESS:"
echo "   Main App: http://localhost:$API_PORT"
echo "   Dev Server: http://localhost:$CLIENT_PORT"
echo ""
echo "🌐 REMOTE ACCESS (for other devices on network):"
echo "   Main App: http://$LOCAL_IP:$API_PORT"
echo "   Dev Server: http://$LOCAL_IP:$CLIENT_PORT"
echo ""
echo "📋 QUICK COPY LINKS:"
echo "   Local:  http://localhost:$API_PORT"
echo "   Remote: http://$LOCAL_IP:$API_PORT"
echo ""
echo "💡 Share the remote links to access from other devices"
echo "🔧 API Endpoints available at: http://$LOCAL_IP:$API_PORT/api/"
echo ""
echo "Press Ctrl+C to stop all servers"

# Keep the script running and handle cleanup
trap 'echo ""; echo "🛑 Shutting down all servers..."; kill $API_PID $CLIENT_PID 2>/dev/null || true; exit 0' INT TERM

# Wait for either process to exit
wait
