#!/bin/bash

# Change to the project root directory
cd "/Users/_PropAI/simandou-ai-bundle"

# Install dependencies if needed (for both client and server)
echo "Installing dependencies..."
npm install
cd server
npm install
cd ..

# Build client assets
echo "Building client assets..."
cd client && npm run build && cd ..

# Start the backend server
echo "Starting backend server..."
# Remove previous log file
rm -f server_output.log
# Run server.js in background and capture its output to find the port
(node "/Users/_PropAI/simandou-ai-bundle/server.js" > server_output.log 2>&1 &)
SERVER_PID=$! # Get PID of the background process

# Wait for the server to start and get its port
BACKEND_PORT=""
TIMEOUT=60 # 30 seconds timeout (60 * 0.5s)
COUNT=0
while [ -z "$BACKEND_PORT" ] && [ "$COUNT" -lt "$TIMEOUT" ]; do
    if [ -f server_output.log ]; then
        PORT_LINE=$(grep "Server running on port" server_output.log)
        if [ -n "$PORT_LINE" ]; then
            BACKEND_PORT=$(echo "$PORT_LINE" | sed -n 's/.*Server running on port \([0-9]*\).*/\1/p')
        fi
    fi
    if [ -z "$BACKEND_PORT" ]; then
        sleep 0.5
        COUNT=$((COUNT + 1))
    fi
done

if [ -z "$BACKEND_PORT" ]; then
    echo "Error: Backend server did not start or port not found in logs within timeout."
    cat server_output.log # Print server output for debugging
    exit 1
else
    echo "Backend server started on port $BACKEND_PORT"
fi

# Update webpack.config.js with the correct backend port
echo "Updating webpack.config.js with backend port $BACKEND_PORT..."
WEBPACK_CONFIG_PATH="/Users/_PropAI/simandou-ai-bundle/client/config/webpack.config.js"
# Use sed to replace the hardcoded port with the actual backend port
sed "s|target: 'http://localhost:3001'|target: 'http://localhost:'"$BACKEND_PORT"''|g" "$WEBPACK_CONFIG_PATH" > "$WEBPACK_CONFIG_PATH.tmp" && mv "$WEBPACK_CONFIG_PATH.tmp" "$WEBPACK_CONFIG_PATH"
echo "webpack.config.js updated."

# Start the webpack development server
echo "Starting webpack development server..."
# Pass the backend port as an environment variable (still keep this, though direct modification is primary)
cd client && BACKEND_PORT=$BACKEND_PORT npm run dev
>>>>>>> REPLACE

# The webpack development server will keep the terminal open

# NOTE: Supabase credentials (SUPABASE_URL, SUPABASE_ANON_KEY) are expected to be configured
# in the Render environment for production deployments. For local development,
# ensure these variables are set in your project's .env file if Supabase
# functionality (like authentication) is required.
