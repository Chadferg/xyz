#!/bin/bash
# Build and serve script for Construct AI application
# Handles process management and port allocation for both API and client servers

# NOTE: Environment variables should be set in Render environment or system environment
# Local .env files with placeholder values (containing "your-") will cause "Invalid API key" errors
# If you need local development keys, set them as system environment variables or use a proper .env file
# with valid keys (not the placeholder values from .env.example)

set -e  # Exit on any error

# Configuration
API_PORT=${API_PORT:-3060}
CLIENT_PORT=${CLIENT_PORT:-3001}
MAX_WAIT_TIME=30  # Maximum time to wait for ports to be free (seconds)

echo "=== Construct AI Development Server ==="
echo "API Port: $API_PORT"
echo "Client Port: $CLIENT_PORT"
echo

# Function to kill processes using a specific port
kill_port_processes() {
    local port=$1
    local port_name=$2
    
    echo "Checking and freeing port $port ($port_name)..."
    
    # Get PIDs using the port
    local pids=$(lsof -t -i :$port 2>/dev/null || true)
    
    if [ -n "$pids" ]; then
        echo "Found processes using port $port: $pids"
        for pid in $pids; do
            if kill -0 $pid 2>/dev/null; then
                echo "Killing process $pid..."
                kill -9 $pid || echo "Warning: Failed to kill process $pid"
            else
                echo "Process $pid already terminated"
            fi
        done
        
        # Wait for port to be released
        echo "Waiting for port $port to be released..."
        local wait_time=0
        while [ -n "$(lsof -t -i :$port 2>/dev/null)" ] && [ $wait_time -lt $MAX_WAIT_TIME ]; do
            sleep 1
            wait_time=$((wait_time + 1))
        done
        
        if [ $wait_time -ge $MAX_WAIT_TIME ]; then
            echo "Warning: Port $port may still be in use after waiting"
        else
            echo "Port $port is now free"
        fi
    else
        echo "Port $port is already free"
    fi
    echo
}

# Kill webpack-dev-server processes
echo "Ensuring no lingering webpack-dev-server processes..."
pkill -f "webpack serve" 2>/dev/null || true
sleep 2

# Kill processes using API and client ports
kill_port_processes $API_PORT "API server"
kill_port_processes $CLIENT_PORT "client development server"

# Kill any remaining Node.js processes that might conflict
echo "Checking for conflicting Node.js processes..."
pkill -f "node.*server/src/index.js" 2>/dev/null || true
sleep 2

echo "Starting API server on port $API_PORT..."
# Start API server in the background with proper error handling
if [ -f "server/src/index.js" ]; then
    # Change to server directory and start node with proper process management
    cd server
    DOTENV_CONFIG_PATH="../.env" nohup node src/index.js > ../api-server.log 2>&1 &
    API_PID=$!
    cd ..
    echo "API server started with PID: $API_PID"
    echo "API server logs will be written to api-server.log"
else
    echo "Error: server/src/index.js not found"
    exit 1
fi

# Wait for API server to start (with timeout and health check)
echo "Waiting for API server to initialize..."
sleep 5

# Check if API server is still running and responsive
if ! kill -0 $API_PID 2>/dev/null; then
    echo "Error: API server process terminated"
    echo "Checking API server logs:"
    tail -n 20 api-server.log
    exit 1
fi

# Additional health check - try to curl the server
echo "Performing health check on API server..."
if curl -s --max-time 10 http://localhost:$API_PORT/api/organizations >/dev/null 2>&1; then
    echo "API server health check passed"
else
    echo "Warning: API server health check failed, but process is running"
    echo "Checking API server logs:"
    tail -n 20 api-server.log
fi

echo "Starting client development server on port $CLIENT_PORT..."
# Start client development server
if [ -d "client" ] && [ -f "client/package.json" ]; then
    # Change to client directory and start npm with proper process management
    cd client
    PORT=$CLIENT_PORT nohup npm run dev > ../client-server.log 2>&1 &
    CLIENT_PID=$!
    cd ..
    echo "Client development server started with PID: $CLIENT_PID"
    echo "Client server logs will be written to client-server.log"
else
    echo "Error: client directory or package.json not found"
    # Kill API server if client fails to start
    kill $API_PID 2>/dev/null || true
    exit 1
fi

echo
echo "=== Development servers are now running ==="
echo "API Server:     http://localhost:$API_PORT"
echo "Client Server:  http://localhost:$CLIENT_PORT"
echo "Press Ctrl+C to stop both servers"
echo

# Open browser with Elements tab focus
echo "Opening browser with DevTools (Elements tab)..."
sleep 3
open -a "Google Chrome" --args --auto-open-devtools-for-tabs --devtools-flags="panel=elements" "http://localhost:$CLIENT_PORT"

# Wait for both processes
wait $API_PID $CLIENT_PID
