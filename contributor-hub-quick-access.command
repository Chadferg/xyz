#!/bin/bash
# Contributor Hub Quick Access Script
# This script provides multiple ways to access the contributor hub

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HUB_PATH="client/src/pages/00000-contributor-hub/00000-contributor-hub-page.js"
FULL_PATH="$SCRIPT_DIR/$HUB_PATH"

echo "🎯 Contributor Hub Quick Access"
echo "============================"
echo ""

# Check if VS Code is available
if command -v code &> /dev/null; then
    echo "✅ Opening contributor hub in VS Code..."
    code "$FULL_PATH"
elif command -v codium &> /dev/null; then
    echo "✅ Opening contributor hub in VS Codium..."
    codium "$FULL_PATH"
else
    echo "❌ VS Code not found. Opening folder instead..."
    open "$SCRIPT_DIR/client/src/pages/00000-contributor-hub"
fi

# Also open browser preview if server is running
if pgrep -f "npm.*start\|node.*server" > /dev/null; then
    echo "🌐 Opening browser preview..."
    open "http://localhost:3000/00000-contributor-hub"
else
    echo "ℹ️  To preview in browser, run: npm start"
    echo "   Then visit: http://localhost:3000/00000-contributor-hub"
fi

echo ""
echo "📋 Quick commands:"
echo "   VS Code: Ctrl+P → paste: $HUB_PATH"
echo "   Terminal: code $HUB_PATH"
echo "   Browser: http://localhost:3000/00000-contributor-hub"
