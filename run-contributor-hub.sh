#!/bin/bash

echo "🎯 Starting Contributor Hub..."

# Check if we're in the right directory
if [ ! -d "client" ]; then
    echo "❌ Please run this script from the project root directory"
    exit 1
fi

# Check if node_modules exists
if [ ! -d "client/node_modules" ]; then
    echo "📦 Installing dependencies..."
    cd client && npm install && cd ..
fi

echo "🚀 Starting development server..."
cd client

# Start the development server
npm run dev &
SERVER_PID=$!

echo "⏳ Waiting for server to start..."
sleep 8

echo "🌐 Opening Contributor Hub in browser..."
if command -v open &> /dev/null; then
    # macOS
    open "http://localhost:3001/00000-contributor-hub"
elif command -v xdg-open &> /dev/null; then
    # Linux
    xdg-open "http://localhost:3001/00000-contributor-hub"
elif command -v start &> /dev/null; then
    # Windows
    start "http://localhost:3001/00000-contributor-hub"
else
    echo "🔗 Please open: http://localhost:3001/00000-contributor-hub"
fi

echo "✅ Contributor Hub is running!"
echo "📍 URL: http://localhost:3001/00000-contributor-hub"
echo "🛑 Press Ctrl+C to stop the server"

# Wait for the server process
wait $SERVER_PID
